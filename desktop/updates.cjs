'use strict';
const {createHash}=require('node:crypto');
const fs=require('node:fs/promises');
const {join,dirname}=require('node:path');
const github=require('./github.cjs');
const {api,apiHeaders,error,status,verifyRepo,names}=github;
const maxSize=512*1024*1024;
const acceptedDomains=new Set(['release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com']);
function parseVersion(v){
  if(typeof v!=='string'||!/^(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})$/.test(v))throw error('format');
  const parts=v.split('.').map(Number);
  if(parts.some(n=>n>65535))throw error('format');
  return parts;
}
function compare(a,b){
  const x=parseVersion(a),y=parseVersion(b);
  return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];
}
function select(release,installed){
  if(!release||release.draft!==false||release.prerelease!==false||!/^v[0-9]/.test(release.tag_name))
    throw error('format');
  const version=release.tag_name.slice(1);
  const cmp=compare(version,installed);
  if(cmp<=0)return {state:'current',version:installed};
  const name=names(version).setup;
  const matches=release.assets?.filter(a=>a.name===name);
  if(matches?.length!==1)throw error('format');
  const a=matches[0];
  if(a.state!=='uploaded'||!Number.isSafeInteger(a.id)||a.id<=0||
    !Number.isSafeInteger(a.size)||a.size<=0||a.size>maxSize||
    !/^sha256:[a-f0-9]{64}$/.test(a.digest))throw error('format');
  return {state:'available',version,id:a.id,size:a.size,sha256:a.digest.slice(7),name};
}
async function check(token,installed,request=fetch,signal=AbortSignal.timeout(24000)){
  const options={headers:apiHeaders(token),signal,redirect:'error'};
  const repo=await request(api,options);status(repo);verifyRepo(await repo.json());
  const latest=await request(api+'/releases/latest',options);
  if(latest.status===404)throw error('noRelease');
  status(latest);return select(await latest.json(),installed);
}
async function getAsset(a,token,signal,request){
  const url=api+'/releases/assets/'+a.id;
  const headers={...apiHeaders(token),Accept:'application/octet-stream'};
  let r=await request(url,{headers,redirect:'manual',signal});
  if(r.status===302){
    const dest=new URL(r.headers.get('location'));
    if(dest.protocol!=='https:'||!acceptedDomains.has(dest.hostname)||dest.port||dest.username||dest.password)
      throw error('identity');
    // A signed asset URL requires no GitHub token. Never forward Authorization.
    r=await request(dest.href,{redirect:'error',signal});
  }
  status(r);if(r.status!==200||!r.body)throw error('network');
  return r;
}
async function download(a,token,dir,progress=()=>{},signal=AbortSignal.timeout(600000),request=fetch){
  if(!Number.isSafeInteger(a.id)||a.id<=0||a.name!==names(a.version).setup||
    !Number.isSafeInteger(a.size)||a.size<=0||a.size>maxSize||!/^[0-9a-f]{64}$/.test(a.sha256))throw error('format');
  parseVersion(a.version);
  const res=await getAsset(a,token,signal,request);
  const folder=await fs.mkdtemp(join(dir,'ReverieUpdate-'));
  const file=join(folder,a.name),partial=file+'.part';
  const hash=createHash('sha256');
  let n=0,last=-1,magic='',handle;
  try{
    handle=await fs.open(partial,'wx',0o600);
    for await(const data of res.body){
      signal.throwIfAborted();n+=data.length;
      if(n>a.size)throw error('checksum');
      if(magic.length<2)magic+=Buffer.from(data.subarray(0,2-magic.length)).toString('latin1');
      hash.update(data);await handle.writeFile(data);
      const percent=Math.floor(100*n/a.size);
      if(last!==percent){progress(percent);last=percent;}
    }
    await handle.close();handle=null;
    if(magic!=='MZ'||n!==a.size||hash.digest('hex')!==a.sha256)throw error('checksum');
    signal.throwIfAborted();
    await fs.rename(partial,file);
    return file;
  }catch(e){
    await handle?.close().catch(()=>{});
    await fs.unlink(partial).catch(()=>{});await fs.rmdir(folder).catch(()=>{});
    throw e;
  }
}
const reasons={
  access:'未找到可访问此私有仓库的 GitHub 登录。可在浏览器登录后下载，或先在 Git for Windows 或 GitHub CLI 中登录。',
  rate:'GitHub 暂时限制了查询次数，请稍后再试。',
  identity:'发布仓库或下载地址与预期不符，已停止更新。',
  format:'发布文件不完整或缺少校验信息，请在发布页查看。',
  noRelease:'暂时没有正式发布的版本。',
  checksum:'安装包未通过完整性校验，下载已丢弃。',
  network:'暂时无法连接 GitHub，请检查网络后重试。',
  open:'无法打开安装向导，请前往发布页下载。',
  expired:'版本信息已过期，请重新检查更新。',
  ENOSPC:'临时文件所在磁盘空间不足。'
};
function register({app,ipcMain,dialog,shell},game,isLocal){
  let busy=null,offer=null,consented=false;
  const version=app.getVersion(),portable=process.argv.includes('--portable');
  const local=(e)=>!game.isDestroyed()&&isLocal(e);
  ipcMain.handle('update:releases',e=>{if(local(e))return shell.openExternal(github.releases);});
  ipcMain.on('update:cancel',e=>{if(local(e))busy?.abort();});
  game.on('closed',()=>busy?.abort());
  ipcMain.handle('update:request',async (e,task)=>{
    if(!local(e)||!['check','install'].includes(task)||busy)return {state:'cancelled'};
    const current=busy=new AbortController();
    let pendingFile;
    const signal=AbortSignal.any([current.signal,AbortSignal.timeout(task==='check'?45000:600000)]);
    try{
      if(task==='check'){
        offer=null;
        if(!consented){
          const permission=await dialog.showMessageBox(game,{
            type:'question',title:'检查更新',message:'使用本机的 GitHub 登录检查私有版本？',
            detail:'将通过 GitHub CLI 或 Git for Windows 已登录的账户访问 '+github.slug+' 的发布文件。登录凭据只用于本次运行，不会写入游戏或存档。也可以选择浏览器查看。',
            buttons:['允许本次运行','浏览器查看','取消'],cancelId:2,defaultId:0,noLink:true
          });
          if(permission.response===1)await shell.openExternal(github.releases);
          if(permission.response!==0||signal.aborted)return {state:'cancelled'};
          consented=true;
        }
        const token=await github.login();
        const result=await check(token,version,fetch,signal);
        if(result.state==='available')offer=result;
        return {state:result.state,version:result.version,size:result.size,portable};
      }
      if(!offer||!consented)throw error('expired');
      const token=await github.login();
      const asset=await check(token,version,fetch,signal);
      if(asset.state!=='available'||offer.id!==asset.id||asset.sha256!==offer.sha256||asset.version!==offer.version)
        throw error('expired');
      pendingFile=await download(asset,token,app.getPath('temp'),n=>{
        if(local(e))e.sender.send('update:progress',n);
      },signal);
      signal.throwIfAborted();
      if(!local(e))throw error('expired');
      const why=await shell.openPath(pendingFile);
      if(why)throw error('open');
      pendingFile=null;
      setTimeout(()=>app.quit(),300);
      return {state:'opening'};
    }catch(ex){
      if(current.signal.aborted)return {state:'cancelled'};
      return {state:'error',message:reasons[ex.code]||reasons.network};
    }finally{
      if(pendingFile){
        await fs.unlink(pendingFile).catch(()=>{});
        await fs.rmdir(dirname(pendingFile)).catch(()=>{});
      }
      busy=null;
    }
  });
}
module.exports={register,select,check,download,compare};

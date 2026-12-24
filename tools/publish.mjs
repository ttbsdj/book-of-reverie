// Publish a previously verified Windows build. Only a matching draft in the target
// public repository can be changed. No git pushes or local changes here.
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {request as httpsRequest} from 'node:https';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import github from '../desktop/github.cjs';
import updates from '../desktop/updates.cjs';
import {files,inputs,readJSON,receipt,root,sha256} from './pack.mjs';
import {nextPatch,readVersions,seriesStart,validateVersion} from './version.mjs';

import auth from './release-auth.cjs';

const {api,apiHeaders,verifyRepo,names,slug}=github;
const uploadBase='https://uploads.github.com/repos/'+slug;
const check=(ok,reason)=>{if(!ok)throw Error(reason);};
const id=n=>{check(Number.isSafeInteger(n)&&n>0,'GitHub 返回了无效的对象编号。');return n;};
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']}).trim();
function cleanHead(){
  check(git('branch','--show-current')==='main','发布前请切换到 main。');
  check(!git('status','--porcelain','--untracked-files=all'),'发布前请先提交本地改动并推送 main。');
  return git('rev-parse','--verify','HEAD');
}
async function artifactData(a){
  const data=await readFile(join('dist',a.file));
  check(a.size===data.length&&a.sha256===sha256(data),'成品与打包清单不一致，请重新执行 npm run pack:win。');
  return data;
}
export async function validatedBuild(){
  const {version}=await readVersions();
  const build=await readJSON(receipt);
  check(build.version===version&&JSON.stringify(build.inputs)===JSON.stringify(await inputs()),
    '版本或构建输入已变更，请重新执行 npm run pack:win。');
  const artifacts=[],expected=names(version);
  for(const [key,file] of Object.entries(files)){
    const a=build.artifacts?.[key];
    check(a?.file===file&&a.name===expected[key]&&a.size>0&&a.size<=512*1024*1024,'打包清单缺少正确的 '+file);
    await artifactData(a);
    artifacts.push(a);
  }
  const notes=(await readFile('RELEASE.md','utf8')).trim();
  check(notes.length>0,'请先填写 RELEASE.md。');
  return {version,artifacts,notes};
}

// Build URLs here rather than following server-provided links. Native HTTPS
// has no implicit redirects and supports long transfers without a short
// fetch headers timeout. Never echo request headers or response bodies.
export function transport(token,request=httpsRequest){
  return async (method,path,{json,asset,optional=false}={})=>{
    const url=new URL((asset?uploadBase:api)+path);
    check(url.origin===(asset?'https://uploads.github.com':'https://api.github.com')&&
      url.pathname.startsWith('/repos/'+slug)&&!url.username&&!url.password,'发布地址无效。');
    const headers={...apiHeaders(token),'Cache-Control':'no-cache'};
    const body=asset?await artifactData(asset):json?Buffer.from(JSON.stringify(json)):undefined;
    if(body){
      headers['Content-Length']=body.length;
      headers['Content-Type']=asset?(asset.name.endsWith('.zip')?'application/zip':'application/octet-stream'):'application/json';
    }
    return new Promise((resolve,reject)=>{
      const req=request(url,{method,headers,signal:AbortSignal.timeout(asset?20*60*1000:90000)},res=>{
        const status=res.statusCode;
        if(status===404&&optional){res.resume();resolve(null);return;}
        if(status<200||status>=300){
          res.resume();
          reject(Error('GitHub '+method+' '+path+' 返回 HTTP '+status+'。请确认网络和仓库权限，再重试。'));
          return;
        }
        let text='';
        res.setEncoding('utf8');
        res.on('data',chunk=>{text+=chunk;});
        res.on('error',()=>reject(Error('GitHub 响应中断，可重新运行发布命令。')));
        res.on('end',()=>{
          try{resolve(text?JSON.parse(text):null);}
          catch{reject(Error('GitHub 响应格式错误。'));}
        });
      });
      req.on('error',e=>reject(Error('连接 GitHub 失败 ('+(e.code||e.name)+')，可重新运行发布命令。')));
      req.end(body);
    });
  };
}

async function checkRemote(send,sha,tag){
  const repo=verifyRepo(await send('GET',''));
  check(repo.private===false&&repo.visibility==='public'&&repo.default_branch==='main',
    '目标仓库必须为预期的公开仓库，且默认分支为 main。');
  const branch=await send('GET','/git/ref/heads/main');
  check(branch.object?.type==='commit'&&branch.object.sha===sha,'本地提交与 GitHub main 不一致，请先同步。');
  const ref=await send('GET','/git/ref/tags/'+tag,{optional:true});
  let obj=ref?.object;
  if(obj?.type==='tag'&&/^[0-9a-f]{40}$/.test(obj.sha))obj=(await send('GET','/git/tags/'+obj.sha)).object;
  check(!ref||(obj?.type==='commit'&&obj.sha===sha),'同名标签已指向其他提交，无法发布。');
}
function verifyDraft(d,tag,sha,title){
  id(d.id);
  check(d.draft===true&&d.tag_name===tag&&d.target_commitish===sha&&d.name===title&&!d.prerelease,
    '同版本已发布或现有草稿与该提交不一致，未覆盖。');
}
async function findDraft(send,version,tag,sha,title){
  let found,previous;
  for(let page=1;;page++){
    const result=await send('GET','/releases?per_page=100&page='+page);
    check(Array.isArray(result),'无法读取发布版本列表。');
    for(const r of result){
      if(r.tag_name===tag){
        verifyDraft(r,tag,sha,title);check(!found,'发现多个同名草稿。');found=r;
      }else if(!r.draft&&!r.prerelease&&/^v\d+\.\d+\.\d+$/.test(r.tag_name)){
        const released=r.tag_name.slice(1);
        if(updates.isLegacyVersion(released))continue;
        check(updates.compare(released,version)<0,'已有更高的正式版本，拒绝降级。');
        if(updates.compare(released,seriesStart)>=0&&(!previous||updates.compare(released,previous)>0))
          previous=released;
      }
    }
    if(result.length<100)break;
  }
  const expected=previous?nextPatch(previous):seriesStart;
  check(version===expected,'下一次正式发布应为 '+expected+'，不允许跳号。');
  return found;
}
function verifyFile(remote,local){
  check(remote?.name===local.name&&remote.state==='uploaded'&&remote.size===local.size&&
    remote.digest==='sha256:'+local.sha256,'附件校验失败，未覆盖 '+local.name);
  id(remote.id);
}
async function inventory(send,path,artifacts,complete){
  const entries=await send('GET',path+'/assets?per_page=100');
  check(Array.isArray(entries),'无法读取草稿附件。');
  const byName=new Map();
  for(const entry of entries){
    const file=artifacts.find(a=>a.name===entry.name);
    check(file&&!byName.has(entry.name),'草稿包含额外或重名文件，发布已停止。');
    if(complete||entry.state!=='starter'||entry.size!==0)verifyFile(entry,file);
    byName.set(entry.name,entry);
  }
  if(complete)check(entries.length===artifacts.length,'附件数量不完整，保留为草稿。');
  return byName;
}
export async function publish({version,artifacts,notes,sha},send,preflight=()=>{},log=console.log){
  validateVersion(version);
  check(/^[a-f0-9]{40}$/.test(sha),'本地提交编号无效。');
  const required=Object.values(names(version));
  check(artifacts.length===required.length&&required.every(name=>artifacts.some(a=>a.name===name)),
    '必须提供安装包、免安装版、窗口试玩 ZIP 和独立渡河试玩四个附件。');
  const tag='v'+version,title='梦隙之书 '+tag;
  const metadata={name:title,tag_name:tag,target_commitish:sha,body:notes,prerelease:false};
  await checkRemote(send,sha,tag);
  let draft=await findDraft(send,version,tag,sha,title);
  if(!draft)draft=await send('POST','/releases',{json:{...metadata,draft:true}});
  verifyDraft(draft,tag,sha,title);
  const path='/releases/'+id(draft.id);
  const existing=await inventory(send,path,artifacts,false);
  for(const file of artifacts){
    const previous=existing.get(file.name);
    if(previous?.state==='uploaded'){log('已校验，跳过 '+file.name);continue;}
    if(previous){
      // GitHub can leave an empty "starter" record after a broken upload.
      // Only remove that exact placeholder on the verified draft.
      const current=await send('GET',path);
      verifyDraft(current,tag,sha,title);
      const slot='/releases/assets/'+id(previous.id);
      const failed=await send('GET',slot);
      check(failed.state==='starter'&&failed.size===0&&failed.name===file.name&&failed.id===previous.id,
        '上传记录已有变化，停止恢复。');
      await send('DELETE',slot);
    }
    log('正在上传 '+file.name+'  '+(file.size/1048576).toFixed(2)+' MiB');
    const attached=await send('POST',path+'/assets?name='+encodeURIComponent(file.name),{asset:file});
    verifyFile(attached,file);
    log('SHA-256 校验通过 '+file.name);
  }
  // Verify the local commit, public repo, draft, and all assets again right
  // before publication. Leave an incomplete upload as a resumable draft.
  await preflight();
  await checkRemote(send,sha,tag);
  const current=await findDraft(send,version,tag,sha,title);
  check(current?.id===draft.id,'草稿已更改，请检查后重试。');
  await inventory(send,path,artifacts,true);
  const out=await send('PATCH',path,{json:{...metadata,draft:false,make_latest:'true'}});
  check(out.id===draft.id&&out.draft===false&&out.prerelease===false&&out.tag_name===tag,
    '未能确认发布状态，请查看 GitHub Releases。');
  const latest=await send('GET','/releases/latest');
  check(latest.id===out.id&&latest.tag_name===tag,'已发布，GitHub 尚未将其标为最新版，请检查发布页。');
  log('已发布 https://github.com/'+slug+'/releases/tag/'+tag);
}

async function main(){
  process.chdir(root);
  const sha=cleanHead(),build=await validatedBuild();
  const token=process.env.GH_TOKEN||process.env.GITHUB_TOKEN||await auth.login();
  const send=transport(token);
  await publish({...build,sha},send,async ()=>{
    check(cleanHead()===sha,'上传期间本地分支发生变化，请检查后重试。');
    const latest=await validatedBuild();
    check(JSON.stringify(latest)===JSON.stringify(build),'上传期间成品发生变化，已停止发布。');
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(e=>{console.error(e.code==='access'?'请先登录有发布权限的 GitHub 账户。':e.message);process.exitCode=1;});
}
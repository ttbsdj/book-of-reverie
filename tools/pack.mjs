// npm run pack:win builds the game HTML and Electron staging tree
// first. Package the two NSIS targets, browser game and standalone river ride.
import {execFile,spawn} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {copyFile,mkdir,readFile,readdir,stat,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import github from '../desktop/github.cjs';
import {copyFilm,filmFile,filmHash,verifyFilm} from './feature-film.mjs';

const run=promisify(execFile);
const here=fileURLToPath(import.meta.url);
export const root=fileURLToPath(new URL('..',import.meta.url));
export const files={setup:'梦隙之书-安装包.exe',portable:'梦隙之书.exe',trial:'梦隙之书-窗口试玩.zip',river:'梦隙之书-渡河试玩.html'};
const htmlName='梦隙之书-窗口试玩.html';
export const receipt='dist/release-manifest.json';
export const sha256=data=>createHash('sha256').update(data).digest('hex');
export const readJSON=async path=>JSON.parse(await readFile(path,'utf8'));
export async function inputs(){
  // Enumerate recursively so newly added scenes, textures, or native files
  // cannot be omitted by a stale whitelist. No generated files or user data.
  const paths=['package.json','package-lock.json','tools/build.mjs','tools/desktop.mjs','tools/pack.mjs','tools/feature-film.mjs','tools/river-build.mjs'];
  async function collect(dir){
    for(const ent of await readdir(dir,{withFileTypes:true})){
      const path=dir+'/'+ent.name;
      if(ent.isDirectory())await collect(path);
      else if(ent.isFile())paths.push(path);
      else throw Error('构建输入包含非常规文件 '+path);
    }
  }
  for(const dir of ['assets','desktop','src'])await collect(dir);
  const hashes={};
  for(const path of paths.sort())hashes[path]=sha256(await readFile(path));
  hashes[filmFile]=await verifyFilm();
  return hashes;
}
const present=async p=>stat(p).then(s=>s.isFile()).catch(()=>false);
export async function nsisCompiler(){
  if(process.env.MAKENSIS)return process.env.MAKENSIS;
  const locations=new Set([process.env.LOCALAPPDATA,join(homedir(),'AppData','Local')].filter(Boolean));
  for(const loc of locations){
    const cache=join(loc,'electron-builder','Cache');
    const dirs=(await readdir(cache).catch(()=>[])).filter(d=>/^nsis-3[\d.]*$/.test(d)).sort().reverse();
    for(const dir of dirs){
      const folder=join(cache,dir);
      const children=await readdir(folder,{withFileTypes:true}).catch(()=>[]);
      for(const path of [folder,...children.filter(d=>d.isDirectory()&&d.name.startsWith(dir+'-')).map(d=>join(folder,d.name))]){
        if(await present(join(path,'makensis.exe')))return join(path,'makensis.exe');
      }
    }
  }
  for(const base of [process.env['ProgramFiles(x86)'],process.env.ProgramFiles].filter(Boolean)){
    const path=join(base,'NSIS','makensis.exe');
    if(await present(path))return path;
  }
  return 'makensis.exe';
}
async function compile(compiler,target){
  console.log('编译 '+target+'.nsi');
  try{
    await run(compiler,['/INPUTCHARSET','UTF8','/V1',join('desktop',target+'.nsi')],
      {cwd:root,windowsHide:true,encoding:'buffer'});
  }catch(e){
    if(e.code==='ENOENT')throw Error('找不到 NSIS，请将 MAKENSIS 设为 makensis.exe 的完整路径。');
    const output=Buffer.concat([e.stdout||Buffer.alloc(0),e.stderr||Buffer.alloc(0)]);
    let detail;
    try{detail=new TextDecoder('utf-8',{fatal:true}).decode(output);}
    catch{detail=new TextDecoder('gb18030').decode(output);}
    throw Error(target+'.nsi 编译失败 ('+e.code+') '+detail.trim());
  }
  console.log('完成 '+target+'.nsi');
}
async function playtest(source){
  const zip=join('dist',files.trial);
  const options={cwd:root,windowsHide:true,encoding:'buffer',maxBuffer:128*1024*1024};
  await copyFile('index.html',join('dist',htmlName));
  await copyFilm('dist');
  await run('tar.exe',['-a','-c','-f',zip,'index.html',filmFile],options);
  const entries=await run('tar.exe',['-tf',zip],options);
  const data=await run('tar.exe',['-xOf',zip,'index.html'],options);
  if(entries.stdout.toString().trim().split(/\r?\n/).join('|')!=='index.html|'+filmFile||!source.equals(data.stdout))throw Error('窗口试玩压缩包校验失败。');
  const tar=spawn('tar.exe',['-xOf',zip,filmFile],{cwd:root,windowsHide:true,stdio:['ignore','pipe','inherit']});
  const [[exit]]=await Promise.all([once(tar,'close'),verifyFilm(tar.stdout)]);
  if(exit!==0)throw Error('窗口试玩短片提取失败。');
}
async function pack(){
  process.chdir(root);
  const {version}=await readJSON('package.json');
  const stage='tmp/win-x64/resources/app/';
  const source=await readFile('index.html');
  await verifyFilm(createReadStream(stage+filmFile));
  if((await readJSON(stage+'package.json')).version!==version||!source.equals(await readFile(stage+'index.html')))
    throw Error('游戏与桌面版构建不一致，请执行 npm run pack:win。');
  await mkdir('dist',{recursive:true});
  const compiler=await nsisCompiler();
  const before=await inputs();
  await import('./river-build.mjs');
  const jobs=await Promise.allSettled([compile(compiler,'installer'),compile(compiler,'portable'),playtest(source)]);
  for(const job of jobs)if(job.status==='rejected')throw job.reason;
  if(JSON.stringify(before)!==JSON.stringify(await inputs()))throw Error('打包期间源码发生变化，请重新执行 npm run pack:win。');
  const artifacts={},names=github.names(version);
  for(const [key,file] of Object.entries(files)){
    const data=await readFile(join('dist',file));
    if(key==='river'){
      if(!data.subarray(0,768).toString('utf8').includes('渡河 | v'+version+'</title>')||
          !data.toString('utf8',0,15).startsWith('<!doctype html>'))throw Error(file+' 的版本或格式异常。');
    }else if(data.length<2||data.toString('ascii',0,2)!==(key==='trial'?'PK':'MZ'))throw Error(file+' 格式异常。');
    artifacts[key]={file,name:names[key],size:data.length,sha256:sha256(data)};
    console.log(file+'  '+(data.length/1048576).toFixed(2)+' MiB');
  }
  const listing=Object.values(artifacts).map(a=>a.sha256+'  '+a.file);
  listing.push(sha256(source)+'  '+htmlName);
  listing.push(filmHash+'  '+filmFile);
  await writeFile('dist/SHA256.txt',listing.join('\r\n')+'\r\n','utf8');
  await writeFile(receipt,JSON.stringify({version,inputs:before,artifacts},null,2)+'\n','utf8');
  console.log('已在 dist 生成 '+version+' 的成品与校验清单。');
}
if(process.argv[1]&&resolve(process.argv[1])===here){
  pack().catch(e=>{console.error(e.message);process.exitCode=1;});
}
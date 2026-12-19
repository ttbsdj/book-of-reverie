'use strict';
// Used only by the desktop main process after user consent, and by the
// separate publishing CLI. Never expose a credential or a redirect to the UI.
const fs=require('node:fs');
const {join}=require('node:path');
const {execFile}=require('node:child_process');
const cfg=require('./repository.json');
const slug=cfg.owner+'/'+cfg.repo;
const api='https://api.github.com/repos/'+slug;
const releases='https://github.com/'+slug+'/releases/latest';
const apiHeaders=token=>({
  'User-Agent':'BookOfReverie-Windows',
  'Accept':'application/vnd.github+json',
  ...(token?{'Authorization':'Bearer '+token}:{})
});
function error(code){const e=new Error(code);e.code=code;return e;}
function localAuth(program,args,input){
  return new Promise(resolve=>{
    const p=execFile(program,args,{windowsHide:true,timeout:12500,maxBuffer:32768,
      env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GH_PROMPT_DISABLED:'1'}},
      (err,out)=>resolve(err?'':out.trim()));
    p.stdin.on('error',()=>{});p.stdin.end(input);
  });
}
async function login(){
  // Only known GitHub clients in the system installation directory.
  // Never look for executables in a game folder or the working directory.
  const base=process.env.ProgramFiles;
  if(!base)throw error('access');
  const gh=join(base,'GitHub CLI','gh.exe');
  if(fs.existsSync(gh)){
    const s=await localAuth(gh,['auth','token','--hostname','github.com'],'');
    if(s)return s;
  }
  const gcm=join(base,'Git','mingw64','bin','git-credential-manager.exe');
  if(fs.existsSync(gcm)){
    const s=await localAuth(gcm,['get'],'protocol=https\nhost=github.com\n\n');
    const key=s.match(/^password=([^\r\n]+)/m)?.[1];
    if(key)return key;
  }
  throw error('access');
}
function status(r){
  if(r.status===403&&r.headers.get('x-ratelimit-remaining')==='0')throw error('rate');
  if([401,403,404].includes(r.status))throw error('access');
  if(!r.ok)throw error('network');
}
function verifyRepo(repo){
  if(repo?.id!==cfg.id||repo?.owner?.id!==cfg.ownerId||repo?.full_name?.toLowerCase()!==slug.toLowerCase())
    throw error('identity');
  return repo;
}
function names(version){
  return {
    setup:'BookOfReverie-Setup-'+version+'.exe',
    portable:'BookOfReverie-Portable-'+version+'.exe',
    trial:'BookOfReverie-Playtest-'+version+'.zip'
  };
}
module.exports={cfg,slug,api,releases,apiHeaders,verifyRepo,login,status,error,names};

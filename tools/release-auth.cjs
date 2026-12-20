'use strict';
// Build machine only. This file is deliberately excluded from the game.
const {error}=require('../desktop/github.cjs');
const fs=require('node:fs');
const {join}=require('node:path');
const {execFile}=require('node:child_process');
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
module.exports={login};

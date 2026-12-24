'use strict';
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
    trial:'BookOfReverie-Playtest-'+version+'.zip',
    river:'BookOfReverie-River-'+version+'.html'
  };
}
module.exports={cfg,slug,api,releases,apiHeaders,verifyRepo,status,error,names};
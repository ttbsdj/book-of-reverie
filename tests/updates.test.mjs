import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join,resolve} from 'node:path';
import github from '../desktop/github.cjs';
import {check,compare,download,register,select} from '../desktop/updates.cjs';

// All responses, credentials, IPC messages and launch operations are local fakes.
// This only has the two signature bytes the downloader expects; it cannot run.
const bytes=Buffer.from('MZ - offline test fixture');
const token='offline-test-placeholder';
const digest=b=>'sha256:'+createHash('sha256').update(b).digest('hex');
const installed='0.1.5',next='0.1.10';
const {api,slug,cfg,releases,names}=github;
const repo={id:cfg.id,owner:{id:cfg.ownerId},full_name:slug,private:false};
const file={name:names(next).setup,id:213,size:bytes.length,state:'uploaded',digest:digest(bytes)};
const release={draft:false,prerelease:false,tag_name:'v'+next,assets:[file]};
const asset=select(release,installed);
const assetURL=api+'/releases/assets/'+file.id;
const failure=code=>e=>e.code===code;
const json=(value,status=200)=>Response.json(value,{status});
const redirect=location=>new Response(null,{status:302,headers:{location}});

async function scratch(t){
  const base=resolve(tmpdir()),root=await mkdtemp(join(base,'ReverieOffline-'));
  t.after(async()=>{
    assert.equal(dirname(root),base);
    assert.match(basename(root),/^ReverieOffline-[a-zA-Z0-9]+$/);
    await rm(root,{recursive:true,force:true});
  });
  return root;
}

test('versions are numeric, strict Windows triples; only newer stable releases are offered',()=>{
  assert.ok(compare('1.10.0','1.9.99')>0);
  assert.ok(compare('2.0.0','1.65535.65535')>0);
  assert.equal(compare('0.0.0','0.0.0'),0);
  for(const v of ['01.2.3','1.2','1.2.3-beta','1.2.3+dev','v1.2.3','65536.0.0','1/2/3','1.2.3\n',null]){
    assert.throws(()=>compare(v,installed),failure('format'));
  }
  for(const tag_name of ['v0.1.4','v'+installed]){
    assert.deepEqual(select({...release,tag_name},installed),{state:'current',version:installed});
  }
  const other=[names(next).trial,names(next).portable].map(name=>({...file,name}));
  assert.deepEqual(select({...release,assets:[...other,file]},installed),
    {state:'available',version:next,id:file.id,size:file.size,name:file.name,sha256:file.digest.slice(7)});
  for(const changes of [{draft:true},{prerelease:true},{tag_name:next},{tag_name:'v2.0.0-rc1'},
    {assets:other},{assets:[file,file]},{assets:undefined}]){
    assert.throws(()=>select({...release,...changes},installed),failure('format'));
  }
  for(const changes of [{name:names(installed).setup},{state:'new'},{id:0},{id:1.5},{size:-1},
    {size:0},{size:1.1},{size:512*1024*1024+1},{digest:null},{digest:'sha256:00'},{digest:'md5:'+'0'.repeat(64)}]){
    assert.throws(()=>select({...release,assets:[{...file,...changes}]},installed),failure('format'));
  }
});

test('the new client never offers old 1.x builds as updates, even if marked latest',()=>{
  const selectVersion=version=>select({...release,tag_name:'v'+version,assets:[{...file,name:names(version).setup}]},installed);
  for(let i=1;i<=5;i++)assert.equal(selectVersion('1.'+i+'.0').state,'current');
  for(const v of ['0.1.6','0.1.10','0.2.0','1.0.0','1.0.1','1.5.1','1.6.0'])assert.equal(selectVersion(v).state,'available');
  assert.ok(compare('0.1.5','1.5.0')<0); // Old builds only know how to compare numeric triples.
});

test('check pins repository ID, owner ID and full name before requesting a release',async()=>{
  for(const bad of [{...repo,id:repo.id+1},{...repo,owner:{id:cfg.ownerId+1}},
    {...repo,full_name:slug+'-copy'},null]){
    const urls=[];
    await assert.rejects(check(token,installed,async url=>{urls.push(url);return json(bad);}),failure('identity'));
    assert.deepEqual(urls,[api]);
  }
  const urls=[];
  const result=await check(token,installed,async(url,init)=>{
    urls.push(url);
    assert.equal(init.redirect,'error');
    assert.equal(new Headers(init.headers).get('authorization'),'Bearer '+token);
    return json(url===api?{...repo,full_name:slug.toUpperCase()}:release);
  });
  assert.deepEqual(urls,[api,api+'/releases/latest']);
  assert.deepEqual(result,asset);
  assert.equal(new Headers(github.apiHeaders('')).has('authorization'),false);
  for(const [status,code,remaining] of [[401,'access'],[403,'access'],[404,'access'],[403,'rate','0'],[500,'network']]){
    const headers=remaining?{'x-ratelimit-remaining':remaining}:{};
    await assert.rejects(check(token,installed,async()=>new Response(null,{status,headers})),failure(code));
  }
  await assert.rejects(check(token,installed,async url=>url===api?json(repo):json({},404)),failure('noRelease'));
});

test('download handles split MZ prefix and forwards no credentials to signed asset URLs',async t=>{
  const dir=await scratch(t);
  for(const domain of [null,'release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com']){
    const target='https://'+domain+'/asset?fixture=yes',progress=[],urls=[];
    const path=await download(asset,token,dir,n=>progress.push(n),undefined,async(url,init)=>{
      urls.push(url);
      const headers=new Headers(init.headers);
      if(url===assetURL){
        assert.equal(init.redirect,'manual');
        assert.equal(headers.get('accept'),'application/octet-stream');
        assert.equal(headers.get('authorization'),'Bearer '+token);
        if(domain)return redirect(target);
      }else{
        assert.equal(url,target);
        assert.equal(init.redirect,'error');
        assert.equal(headers.has('authorization'),false);
        assert.equal(headers.has('cookie'),false);
      }
      return {ok:true,status:200,body:[bytes.subarray(0,1),bytes.subarray(1,3),bytes.subarray(3)]};
    });
    assert.deepEqual(urls,domain?[assetURL,target]:[assetURL]);
    assert.equal(dirname(dirname(path)),dir);
    assert.deepEqual(await readdir(dirname(path)),[file.name]);
    assert.deepEqual(await readFile(path),bytes);
    assert.equal(progress.at(-1),100);
    assert.deepEqual(progress,[...new Set(progress)].sort((a,b)=>a-b));
  }
});

test('download rejects untrusted redirects, paths and asset IDs without writing a file',async t=>{
  const dir=await scratch(t);
  for(const dest of ['http://objects.githubusercontent.com/file','https://other.example/file',
    'https://objects.githubusercontent.com.other.example/file','https://objects.githubusercontent.com:444/file',
    'https://user:pass@objects.githubusercontent.com/file','https://objects.githubusercontent.com@other.example/file']){
    const urls=[];
    await assert.rejects(download(asset,token,dir,undefined,undefined,async url=>{
      urls.push(url);return redirect(dest);
    }),failure('identity'));
    assert.deepEqual(urls,[assetURL]);
  }
  for(const change of [{name:'../other.exe'},{version:'1.1.99'},{id:'213'},{id:-1},
    {size:512*1024*1024+1},{size:-1},{size:0},{size:1.5},{size:NaN},{sha256:'broken'}]){
    await assert.rejects(download({...asset,...change},token,dir,undefined,undefined,
      async()=>assert.fail('invalid descriptor reached the network')),failure('format'));
  }
  assert.deepEqual(await readdir(dir),[]);
});

test('corruption, truncation, wrong file type, streaming failure and cancellation clean up partial downloads',async t=>{
  const dir=await scratch(t);
  const notExe=Buffer.from('XX - offline test fixture');
  const damaged=Buffer.from(bytes);damaged[damaged.length-1]^=1;
  for(const [content,hash] of [[bytes.subarray(0,-1)],[Buffer.concat([bytes,bytes])],[damaged],[notExe,digest(notExe).slice(7)]]){
    await assert.rejects(download({...asset,sha256:hash??asset.sha256},token,dir,undefined,undefined,
      async()=>new Response(content)),failure('checksum'));
    assert.deepEqual(await readdir(dir),[]);
  }
  async function* interrupted(){yield bytes.subarray(0,4);throw Error('stream interrupted');}
  await assert.rejects(download(asset,token,dir,undefined,undefined,
    async()=>({ok:true,status:200,body:interrupted()})),/stream interrupted/);
  assert.deepEqual(await readdir(dir),[]);
  for(const cancelAt of [1,100]){
    const controller=new AbortController();
    await assert.rejects(download(asset,token,dir,n=>{
      if(n>=cancelAt)controller.abort();
    },controller.signal,async()=>({ok:true,status:200,body:[bytes.subarray(0,4),bytes.subarray(4)]})),
    {name:'AbortError'});
    assert.deepEqual(await readdir(dir),[]);
  }
});

// Model the Electron main process entirely in memory. Do not invoke the real
// login helper, dialog, shell, browser or global network implementation.
async function desktop(t){
  const dir=await scratch(t),handlers=new Map(),ipcMain=new EventEmitter(),game=new EventEmitter();
  const seen={external:[],urls:[],opened:[],progress:[],quits:0};
  const controls={release,openError:'',onProgress(){}};
  const sender={send(channel,n){
    assert.equal(channel,'update:progress');
    seen.progress.push(n);controls.onProgress();
  }};
  const event={sender};
  ipcMain.handle=(key,fn)=>handlers.set(key,fn);
  game.isDestroyed=()=>false;
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(new Headers(init.headers).has('authorization'),false);
    seen.urls.push(url);
    if(url===api)return json(repo);
    if(url===api+'/releases/latest')return json(controls.release);
    if(url===assetURL)return new Response(bytes);
    throw Error('unexpected URL');
  });
  const shell={
    openExternal:async url=>{seen.external.push(url);},
    openPath:async path=>{
      seen.opened.push(path);
      assert.equal(dirname(dirname(path)),dir);
      assert.deepEqual(await readFile(path),bytes);
      return controls.openError;
    }
  };
  const app={getVersion:()=>installed,getPath:k=>{assert.equal(k,'temp');return dir;},quit:()=>seen.quits++};
  register({app,ipcMain,shell},game,e=>e===event);
  return {dir,seen,controls,game,external:(e=event)=>handlers.get('update:releases')(e),
    request:(task,e=event)=>handlers.get('update:request')(e,task),
    cancel:()=>ipcMain.emit('update:cancel',event)};
}

test('IPC requires a local caller and accesses the public release without GitHub credentials',async t=>{
  const d=await desktop(t);
  assert.equal((await d.request('check',{})).state,'cancelled');
  assert.equal((await d.request('unexpected')).state,'cancelled');
  await d.external({});
  assert.deepEqual(d.seen.external,[]);
  assert.equal((await d.request('install')).state,'error');
  await d.external();
  assert.deepEqual(d.seen.external,[releases]);
  assert.equal(github.login,undefined);
  assert.deepEqual(d.seen.urls,[]);
  const pending=d.request('check');
  assert.equal((await d.request('install')).state,'cancelled');
  const result=await pending;
  assert.equal(result.state,'available');
  assert.equal(result.version,next);
  assert.deepEqual(Object.keys(result).sort(),['portable','size','state','version']);
  assert.deepEqual(d.seen.opened,[]);
  assert.deepEqual(d.seen.urls,[api,api+'/releases/latest']);
});

test('installation revalidates the accepted offer; a changed release cannot be launched',async t=>{
  const d=await desktop(t);
  for(const [v,patch] of [[next,{id:file.id+1}],[next,{digest:digest(Buffer.from('replacement'))}],['2.0.0',{}],[installed,{}]]){
    d.controls.release=release;
    assert.equal((await d.request('check')).state,'available');
    d.controls.release={...release,tag_name:'v'+v,assets:[{...file,...patch,name:names(v).setup}]};
    assert.equal((await d.request('install')).state,'error');
  }
  assert.equal(d.seen.urls.includes(assetURL),false);
  assert.deepEqual(d.seen.opened,[]);
  assert.equal(d.seen.quits,0);
});

test('a second check that finds no update discards a previous offer',async t=>{
  const d=await desktop(t);
  assert.equal((await d.request('check')).state,'available');
  d.controls.release={...release,tag_name:'v'+installed};
  assert.equal((await d.request('check')).state,'current');
  d.controls.release=release;
  assert.equal((await d.request('install')).state,'error');
  assert.deepEqual(d.seen.urls,[api,api+'/releases/latest',api,api+'/releases/latest']);
  assert.deepEqual(d.seen.opened,[]);
});

test('cancelling in the UI and closing the window both stop installation',async t=>{
  const d=await desktop(t);
  for(const stop of [d.cancel,()=>d.game.emit('closed')]){
    d.controls.onProgress=stop;
    assert.equal((await d.request('check')).state,'available');
    assert.equal((await d.request('install')).state,'cancelled');
    assert.deepEqual(await readdir(d.dir),[]);
    assert.deepEqual(d.seen.opened,[]);
    assert.equal(d.seen.quits,0);
  }
});

test('failed installer launch retains the running game and removes its downloaded package',async t=>{
  const d=await desktop(t);
  d.controls.openError='synthetic launch failure';
  assert.equal((await d.request('check')).state,'available');
  assert.equal((await d.request('install')).state,'error');
  assert.equal(d.seen.opened.length,1);
  assert.deepEqual(await readdir(d.dir),[]);
  assert.equal(d.seen.quits,0);
});

test('only confirmed, verified setup is opened; game quits after successful handoff',async t=>{
  const d=await desktop(t);
  assert.equal((await d.request('check')).state,'available');
  assert.equal((await d.request('install')).state,'opening');
  assert.equal(d.seen.opened.length,1);
  assert.equal(basename(d.seen.opened[0]),file.name);
  assert.equal(d.seen.progress.at(-1),100);
  assert.deepEqual(d.seen.urls,[api,api+'/releases/latest',api,api+'/releases/latest',assetURL]);
  await new Promise(resolve=>setTimeout(resolve,375));
  assert.equal(d.seen.quits,1);
});

test('long transfers are allowed while data arrives, a stalled stream is cleaned up',async t=>{
  const dir=await scratch(t);
  const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
  const response=stream=>({ok:true,status:200,body:stream});
  async function* trickle(){
    for(let i=0;i<bytes.length;i+=3){await delay(32);yield bytes.subarray(i,i+3);}
  }
  const path=await download(asset,null,dir,undefined,undefined,async()=>response(trickle()),175);
  assert.deepEqual(await readFile(path),bytes);
  const before=await readdir(dir);
  await assert.rejects(download(asset,null,dir,undefined,undefined,async(url,{signal})=>{
    async function* stalled(){
      yield bytes.subarray(0,1);
      await new Promise((resolve,reject)=>{
        signal.throwIfAborted();
        const timer=setTimeout(resolve,700);
        signal.addEventListener('abort',()=>{clearTimeout(timer);reject(signal.reason);},{once:true});
      });
    }
    return response(stalled());
  },85),failure('idle'));
  assert.deepEqual(await readdir(dir),before);
});

test('v1.0.0 sees the next stable patch and ignores the five old prototypes',()=>{
  const choose=version=>select({...release,tag_name:'v'+version,assets:
    Object.values(names(version)).map((name,i)=>({...file,id:201+i,name}))},'1.0.0');
  for(const v of ['0.1.9','0.1.11','1.0.0','1.1.0','1.2.0','1.3.0','1.4.0','1.5.0']){
    assert.equal(choose(v).state,'current');
  }
  for(const version of ['1.0.1','1.0.10']){
    assert.equal(choose(version).state,'available');
    assert.equal(choose(version).name,'BookOfReverie-Setup-'+version+'.exe');
  }
});
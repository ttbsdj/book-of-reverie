import test from 'node:test';
import assert from 'node:assert/strict';
import github from '../desktop/github.cjs';
import {publish,transport} from '../tools/publish.mjs';
import {sha256} from '../tools/pack.mjs';

// In-memory model. No installed credentials, repository access or releases.
const sha='1'.repeat(40);
function build(version){
  const artifacts=Object.values(github.names(version)).map((name,i)=>({
    name,size:i+160,sha256:sha256(name)
  }));
  return {version,sha,artifacts,notes:'本地测试'};
}
const args=build('1.0.0');
const quiet=()=>{};
const attached=(a,i)=>({name:a.name,size:a.size,digest:'sha256:'+a.sha256,id:i+20,state:'uploaded'});
function fixture(candidate=args){
  const {version,artifacts}=candidate,tag='v'+version;
  const repo={id:github.cfg.id,full_name:github.slug,owner:{id:github.cfg.ownerId},
    private:false,visibility:'public',default_branch:'main'};
  const db={repo,main:{object:{sha,type:'commit'}},tag:null,releases:[],assets:[],writes:[]};
  async function send(method,path,opts={}){
    if(method!=='GET')db.writes.push(method+' '+path);
    if(method==='GET'){
      if(path==='')return repo;
      if(path==='/git/ref/heads/main')return db.main;
      if(path==='/git/ref/tags/'+tag)return db.tag;
      if(path.startsWith('/releases?')){
        const start=(Number(path.split('page=').at(-1))-1)*100;
        return db.releases.slice(start,start+100);
      }
      if(path==='/releases/7'||path==='/releases/latest')return db.releases[0];
      if(path==='/releases/7/assets?per_page=100')return db.assets;
      if(path==='/releases/assets/20')return db.assets.find(a=>a.id===20);
    }
    if(method==='POST'&&path==='/releases'){
      assert.equal(opts.json.draft,true);
      const r={...opts.json,id:7};db.releases.unshift(r);return r;
    }
    if(method==='POST'&&path==='/releases/7/assets?name='+opts.asset.name){
      const a=attached(opts.asset,artifacts.indexOf(opts.asset));
      db.assets.push(a);return a;
    }
    if(method==='DELETE'&&path==='/releases/assets/20'){
      db.assets=db.assets.filter(a=>a.id!==20);return null;
    }
    if(method==='PATCH'&&path==='/releases/7'){
      assert.equal(opts.json.make_latest,'true');assert.equal(opts.json.draft,false);
      assert.equal(db.assets.length,4);
      Object.assign(db.releases[0],opts.json);return db.releases[0];
    }
    assert.fail('Unexpected '+method+' '+path);
  }
  db.run=(check=quiet,dispatch=send)=>publish(candidate,dispatch,check,quiet);
  db.send=send;
  return db;
}

test('only a complete public release on matching main can become latest',async()=>{
  const db=fixture();await db.run();
  assert.equal(db.releases[0].draft,false);assert.equal(db.releases[0].target_commitish,sha);
  assert.equal(db.releases[0].body,args.notes);assert.equal(db.writes.at(-1),'PATCH /releases/7');
  const before=db.writes.length;
  await assert.rejects(db.run(),/已发布/);assert.equal(db.writes.length,before);
});

test('refuse repo identity, visibility, branch, or tag mismatch before writing',async()=>{
  for(const change of [
    d=>{d.repo.private=true;},d=>{d.repo.visibility='private';},d=>{d.repo.id++;},
    d=>{d.repo.owner.id++;},d=>{d.repo.full_name='someone-else/game';},
    d=>{d.main.object.sha='2'.repeat(40);},d=>{d.tag={object:{type:'commit',sha:'3'.repeat(40)}};},
    d=>{d.releases=[{id:6,draft:false,prerelease:false,tag_name:'v1.0.1'}];}
  ]){
    const db=fixture();change(db);await assert.rejects(db.run());assert.deepEqual(db.writes,[]);
  }
});
const stable=v=>({draft:false,prerelease:false,tag_name:'v'+v});
test('retain the original releases, then publish the new series one patch at a time',async()=>{
  const legacy=Array.from({length:5},(_,i)=>stable('1.'+(i+1)+'.0'));
  for(const [version,earlier] of [['1.0.0',['0.1.9','0.1.8','0.1.7','0.1.6','0.1.5']],['1.0.1',['1.0.0','0.1.9']],['1.0.10',['1.0.5','1.0.9','1.0.8']]]){
    const db=fixture(build(version));
    db.releases=[...legacy,...earlier.map(stable)];
    await db.run();
    assert.equal(db.releases[0].tag_name,'v'+version);
    assert.deepEqual(db.releases.slice(1),[...legacy,...earlier.map(stable)]);
    assert.ok(db.writes.every(op=>!op.startsWith('DELETE')));
  }
});
test('no unapproved renumbering, skipped patches, repeat releases or rollbacks across pages',async()=>{
  for(const [version,prev] of [
    ['0.1.11','0.1.9'],['1.0.1','1.5.0'],['1.0.2','1.0.0'],['1.0.0','1.0.0'],['1.0.0','1.0.1'],
    ['0.2.0','0.1.9'],['1.6.0','1.5.0'],['1.0.0','1.5.1'],['1.0.0','1.6.0'],['1.0.0','2.0.0']
  ]){
    const db=fixture(build(version));
    db.releases=[...Array.from({length:100},(_,i)=>({...stable('0.1.'+(100+i)),prerelease:true})),stable(prev)];
    await assert.rejects(db.run());
    assert.deepEqual(db.writes,[]);
  }
});
test('interrupt, resume, and verify uploaded assets without duplicate writes',async()=>{
  const db=fixture();
  await assert.rejects(db.run(quiet,async (method,path,opts)=>{
    if(opts?.asset===args.artifacts[1])throw Error('connection lost');
    return db.send(method,path,opts);
  }),/connection lost/);
  assert.equal(db.assets.length,1);assert.equal(db.releases[0].draft,true);
  await db.run();assert.equal(db.releases.length,1);
  assert.equal(db.writes.filter(w=>w.startsWith('POST /releases/7/assets?')).length,4);
});
test('only a verified empty starter slot can be retried',async()=>{
  for(const kind of ['starter','different','extra','size']){
    const db=fixture();
    await assert.rejects(db.run(()=>{throw Error('pause');}),/pause/);
    if(kind==='starter'){
      Object.assign(db.assets[0],{size:0,state:'starter',digest:null});
      await db.run();assert.ok(db.writes.includes('DELETE /releases/assets/20'));
    }else{
      const n=db.writes.length;
      if(kind==='different')db.assets[0].digest='sha256:'+sha256('other');
      if(kind==='extra')db.assets.push({...db.assets[0],id:33,name:'other.exe'});
      if(kind==='size')db.assets[0].size++;
      await assert.rejects(db.run());assert.equal(db.writes.length,n);
    }
  }
});
test('recheck local inputs, final asset list and remote privacy after uploads',async()=>{
  for(const change of [
    db=>{db.repo.private=true;},db=>{db.assets.pop();},db=>{db.assets[1].digest=null;},
    db=>{db.releases[0].target_commitish='3'.repeat(40);},()=>{throw Error('changed');}
  ]){
    const db=fixture();await assert.rejects(db.run(()=>change(db)));
    assert.equal(db.releases[0].draft,true);assert.ok(!db.writes.some(w=>w.startsWith('PATCH')));
  }
});
test('publishing never sends credentials to a redirect, or server details to the output',async()=>{
  const send=transport('test-only',(url,opts,done)=>{
    assert.equal(url.origin,'https://api.github.com');assert.equal(opts.headers.Authorization,'Bearer test-only');
    return {on(){},end(){done({statusCode:302,resume(){},headers:{location:'https://example.com'}});}};
  });
  await assert.rejects(send('GET',''),e=>e.message.includes('302')&&!e.message.includes('test-only'));
});

test('a stable release needs all four downloads with distinct names',async()=>{
  for(const remove of [0,1,2,3]){
    const candidate=build('1.0.0');
    candidate.artifacts.splice(remove,1);
    const db=fixture(candidate);await assert.rejects(db.run(),/四个附件/);
    assert.deepEqual(db.writes,[]);
  }
  const duplicate=build('1.0.0');duplicate.artifacts[3]=duplicate.artifacts[1];
  const db=fixture(duplicate);await assert.rejects(db.run(),/四个附件/);
  assert.deepEqual(db.writes,[]);
});
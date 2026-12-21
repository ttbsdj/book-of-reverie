import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {pathfinder} from './walk.mjs';
import {chapterStart} from '../src/chapters.js';
import {restore} from '../src/story.js';

const compact=process.argv.includes('--compact'),lock=process.argv.includes('--lock');
const base='.test-results/ocean'+(lock?'-locked':'')+(compact?'/compact':'');
const viewport=compact?{width:854,height:490}:{width:1366,height:768};
await mkdir(base,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport});
p.setDefaultTimeout(30000);
const errors=[];
p.on('pageerror',e=>{const m=e.stack?.slice(0,690)??e.message;errors.push(m);console.error(m);});
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,540));console.error(errors.at(-1));}});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
const status=()=>p.evaluate(()=>({a:game.state.sea,area:game.state.area,zone:game.w.district,aim:game.pilot.aimed?.id,pos:game.pilot.pos.toArray(),phase:game.phase,modal:game.modal,locked:game.locked,dry:game.w.quest?.dry}));
const run=seconds=>p.evaluate(n=>runFor(n,false),seconds);
const walk=pathfinder(p);
const point=()=>lock?p.waitForFunction(()=>game.locked):p.mouse.move(viewport.width/2,viewport.height/2);
const shot=async name=>{
  await p.evaluate(()=>{game.draw();game.activity?.tick?.(0,true);});
  await p.waitForTimeout(240);
  await p.screenshot({path:base+'/'+name+'.jpg',quality:93});
};
const key=async(code,t)=>{
  await p.keyboard.down(code);await run(t);await p.keyboard.up(code);
};
const swim=async y=>{
  const {pos}=await status();
  const d=y-pos[1];
  if(Math.abs(d)>.08){
    await key(d>0?'Space':'c',Math.abs(d)/3.04);await run(.524);
  }
};
const aim=async id=>{
  const a=await p.evaluate(id=>{
    const w=game.pilot,{pos}=game.w.items.find(o=>o.id===id);
    const y=Math.atan2(w.pos.x-pos.x,w.pos.z-pos.z);
    const x=Math.atan2(pos.y-w.pos.y,Math.hypot(w.pos.x-pos.x,w.pos.z-pos.z));
    w.look((w.yaw-y)/.00217,(w.pitch-x)/.00217,100);runFor(.042,false);
    return [w.aimed?.id,w.pos.toArray(),pos.toArray(),game.phase,game.modal];
  },id);
  assert.equal(a[0],id,JSON.stringify(a));
};
const reach=async(id,at,y)=>{
  await point();
  await walk(id,at,{aim:false});
  if(y!=null)await swim(y);
  await aim(id);
};
const click=async()=>{await p.mouse.down();await p.mouse.up();};
const use=async(id,button='L',at,y)=>{
  await reach(id,at,y);
  if(button==='E')await p.keyboard.press('e');else await click();
  await run(.12);
};
async function sail(zone,at){
  await use('to_'+zone,'L',at,1.62);
  assert.equal((await status()).phase,'transfer');
  await run(2.212);
  const s=await status();
  assert.equal(s.area,'ocean');assert.equal(s.zone,zone);assert.equal(s.phase,'play');
  await point();
  assert.deepEqual(errors,[]);
  console.log('arrived',s.zone,s.a.seals);
}
const resume=async(reload=false)=>{
  if(reload)await p.reload({timeout:70000});
  await p.waitForFunction(()=>window.game&&window.runFor,undefined,{timeout:80000});
  await p.click('#play');await run(.414);await point();
  assert.equal((await status()).area,'ocean');
};
const reload=async()=>{
  const before=await status();
  await resume(true);const after=await status();
  assert.equal(after.zone,before.zone);
  assert.deepEqual(after.a,before.a);
  console.log('resumed',after.zone);
};
const saved=async()=>restore(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')));
try{
  await p.addInitScript(({s,compact,lock})=>{
    if(!localStorage.getItem('reverie.v1.save')){
      localStorage.setItem('reverie.v1.save',JSON.stringify(s));
      localStorage.setItem('reverie.v1.prefs',JSON.stringify({motion:!lock,quality:compact?'low':'medium',muted:lock}));
    }
  },{s:chapterStart('ocean'),compact,lock});
  await p.goto(pathToFileURL('tmp/debug.html').href+'?manual'+(lock?'&locktest':''),{timeout:70000});
  await resume();
  await shot('arrival');
  await use('shell','E',[0,.757]);
  assert.ok((await status()).a.shell);
  await use('to_palace','L',[0,-6.526]);
  assert.equal((await status()).phase,'play');
  await sail('garden');
  await use('nursery');
  await run(2.51);
  assert.equal((await status()).dry,true);
  await key('Space',.23);
  assert.ok((await status()).pos[1]>2.09);
  await run(.95);
  for(const i of [1,2,0]){
    await use('jelly'+i,'E');
    assert.equal((await status()).a.carried,i);
    if(i===2)await reload();
    await use('lift','E');
    assert.equal((await status()).a.carried,-1);
  }
  await use('nursery');
  await run(7.63);
  assert.ok((await status()).a.raised);assert.ok(!(await status()).dry);
  await swim(9.553);
  await use('upBell','L',[0,-1.316]);
  assert.equal((await status()).a.seals,1);
  await shot('tower');
  await sail('court');
  await sail('library');
  const write=async(i,y,at)=>{
    await use('word'+i,'E',at,y);assert.equal((await status()).a.word,i);
    await use('folio','E',[.26,-.107],1.88);assert.equal((await status()).a.ink,i);
    await run(.923);
  };
  await use('stacks');
  await run(2.44);
  await write(0);
  await write(3);
  assert.equal((await status()).a.story,1);
  await use('stacks');await run(2.46);
  await write(1,3.12);
  await swim(6.331);
  await use('word2','E',[2.18,3.72]);assert.equal((await status()).a.word,-1);
  await swim(1.62);await use('stacks');await run(2.414);
  await walk('word2',[2.124,3.778],{aim:false});
  await key('Space',.978);
  assert.ok((await status()).pos[1]>5);
  await aim('word2');await p.keyboard.press('e');await run(.183);
  assert.equal((await status()).a.word,2);
  await run(5.42);await use('folio','E',[0,-.146]);
  assert.equal((await status()).a.ink,2);
  await use('bedmark','E',[3.845,-2.287]);
  assert.ok((await status()).a.bookmark);
  await reload();
  await use('stacks');await run(2.47);
  await write(4,5.54,[.247,-3.661]);
  await use('storybook','L',[0,-4.43]);
  assert.equal((await status()).modal,'activity');
  await p.keyboard.press('h');await p.keyboard.press('Escape');await run(.13);
  assert.equal((await status()).a.seals,1);
  await use('storybook','L',[0,-4.43]);
  await shot('paper');
  if(lock)await p.keyboard.press('e');
  else{
    const rect=await p.locator('.paper-wrap canvas').boundingBox();
    const drag=(x,y)=>p.mouse.move(rect.x+rect.width*x/1040,rect.y+rect.height*y/550,{steps:7});
    await drag(174,82);await p.mouse.down();await drag(396,396);await p.mouse.up();
  }
  await key('d',.87);await run(.27);
  await p.keyboard.press('e');await run(3.43);
  await shot('sail');
  await p.keyboard.down('d');await key('Space',.99);await p.keyboard.up('d');await run(.116);
  await p.keyboard.press('e');await run(.26);
  assert.equal((await status()).modal,null);
  assert.equal((await status()).a.seals,3);
  await sail('court');
  await sail('ship');
  await use('logbook','L',[-4.662,5.17],1.62);
  await swim(4.4);await use('stern','L',[-3.892,2.368]);await run(2.43);
  await use('wedge','E',[-1.183,-1.415],3.289);
  await use('bow','L',[-3.569,-1.906],3.35);
  await shot('rolling');
  await run(5.767);
  assert.ok((await status()).a.plate);
  await reload();
  await swim(4.434);
  await use('cabin','L',[1.376,1.176],3.579);
  await run(2.48);
  await use('chest','L',[1.201,2.613],3.151);await run(1.61);
  assert.equal((await status()).a.seals,7);
  await shot('pass');
  await sail('court');
  await sail('mirror');
  await use('pearl','E');
  await use('glass','E',[-1.756,4.133]);
  await run(3.664);
  await use('leverA','L',[-2.373,1.194]);await run(9.687);
  assert.equal((await status()).a.seals,7);
  await use('leverA','L',[-2.373,1.194]);
  await p.keyboard.press('Escape');await run(9.288);
  assert.equal((await status()).modal,'pause');
  await p.click('#pause [data-do="resume"]');
  await use('leverB','L',[-2.354,-4.276]);
  await run(5.3);
  assert.equal((await status()).a.seals,15);
  await shot('levers');
  await sail('court');
  await sail('palace',[0,-6.738]);
  await shot('bell');
  await use('greatBell','L',[0,2.879]);
  assert.ok((await status()).a.warned);assert.ok(!(await status()).a.rang);
  await click();await run(1.359);
  assert.equal((await status()).phase,'event');
  assert.ok((await saved()).sea.rang);
  await shot('ring');
  await run(3.77);await shot('fracture');
  await run(3.14);await shot('fall');
  await run(7.8);assert.equal((await status()).phase,'play');
  await use('greatBell','L',[1.202,-2.858]);
  await p.keyboard.press('Space');await run(.344);
  assert.equal((await status()).phase,'play');
  await sail('depth');
  await shot('train');
  await use('windowCat');
  await use('nextDoor','E',[0,-1.451]);await run(1.498);
  await shot('entrance');
  await reach('compartment',[0,-4.301]);
  await shot('cat');
  await p.keyboard.press('e');await run(.259);
  assert.equal((await status()).modal,'activity');assert.ok((await saved()).sea.finished);
  await shot('ticket');
  await p.click('#stayHere');await point();
  await use('compartment','E',[0,-4.301]);
  await p.click('#returnSea');await run(2.181);
  assert.equal((await status()).zone,'court');
  assert.ok((await saved()).sea.finished);
  await reload();
  assert.deepEqual(errors,[]);
  console.log('PASS · legacy save, air & lift, five words, paper journey, ship physics, delayed twin, bell, train, resume & return');
}catch(err){
  console.error(err.stack?.slice(0,1200));
  console.error(await status().catch(()=>null));
  await shot('error').catch(()=>{});process.exitCode=1;
}finally{await browser.close();}

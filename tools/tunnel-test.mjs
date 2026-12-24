import {stationRoute} from './station-route.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {cases,depths} from '../src/dossiers.js';

const oldSave={
  area:'station',apple:'plated',door:true,heard:true,bells:7,ended:true,
  feather:true,unsealed:31,shards:31,key:true,unlocked:true,complete:true,
  bloom:'placed',ticket:false
};
const answers=[
  ['scarf','basket','cat'],['glass','tower'],['tag','blue'],
  ['window','pencil','reel','crank'],['shell','needle'],['curtain','cork','print','stop','door','go']
];
const compact=process.argv.includes('--compact');
const locked=process.argv.includes('--lock');
const viewport=compact?{width:854,height:490}:{width:1366,height:768};
const folder='.test-results/tunnel'+(locked?'-locked':'')+(compact?'/compact':'');
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport,reducedMotion:'no-preference'});
p.setDefaultTimeout(15000);
const errors=[];
p.on('pageerror',e=>errors.push(e.stack?.slice(0,800)??e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900));});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});

const run=seconds=>p.evaluate(n=>runFor(n,false),seconds);
const status=()=>p.evaluate(()=>({...game.state,modal:game.modal,phase:game.phase,aim:game.pilot.aimed?.id}));
const shot=async name=>{
  await p.evaluate(()=>game.draw());
  await p.waitForTimeout(235);
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:93});
};
const key=async (code,seconds)=>{
  await p.keyboard.down(code);
  await run(seconds);
  await p.keyboard.up(code);
};
const click=async()=>{
  if(locked){
    await p.waitForFunction(()=>game.locked);
    await p.mouse.down();await p.mouse.up();
  }else await p.mouse.click(viewport.width/2,viewport.height/2);
};
const act=action=>p.click('#archive .ac-main[data-archive="'+action+'"]');
const walk=async(x,z)=>{
  const dist=await p.evaluate(([x,z])=>{
    const w=game.pilot;
    w.yaw=Math.atan2(w.pos.x-x,w.pos.z-z);w.pitch=0;
    return Math.hypot(x-w.pos.x,z-w.pos.z);
  },[x,z]);
  await key('KeyW',dist/2.37);await run(.34);
};
const aim=async id=>{
  await p.mouse.move(viewport.width/2,viewport.height/2);
  const actual=await p.evaluate(id=>{
    const w=game.pilot,{pos}=game.w.items.find(x=>x.id===id);
    w.yaw=Math.atan2(w.pos.x-pos.x,w.pos.z-pos.z);
    w.pitch=Math.atan2(pos.y-w.pos.y,Math.hypot(w.pos.x-pos.x,w.pos.z-pos.z));
    runFor(.037,false);
    return [w.aimed?.id,w.pos.toArray(),game.phase];
  },id);
  assert.equal(actual[0],id,JSON.stringify(actual));
};

async function ascend(i){
  await p.keyboard.down('Space');
  const depth=await p.evaluate(target=>{
    for(let n=0;n<100&&game.state.depth>target+.26;n++)runFor(.08,false);
    return game.state.depth;
  },depths[i]);
  await p.keyboard.up('Space');
  assert.ok(Math.abs(depth-depths[i])<.38,'off course at '+depth);
  await run(.16);
  await aim('memory'+i);
}

async function solve(i){
  await ascend(i);
  const before=await status();
  await click();await p.waitForSelector('#instrument');
  assert.equal(await p.textContent('#archiveName'),cases[i].name);
  await run(2);
  assert.equal((await status()).depth,before.depth,'the puzzle must stop the fall');
  await shot('case-'+(i+1));
  const obj=id=>p.locator('#archive [data-object="'+id+'"]');
  const drag=async(id,x,y)=>{
    const a=await obj(id).boundingBox(),b=await p.locator('#instrument').boundingBox();
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
    await p.mouse.down();
    await p.mouse.move(b.x+x*b.width,b.y+y*b.height,{steps:9});
    if(id==='glass')assert.ok((await p.getAttribute('#wipeTrace','d')).startsWith('M'));
    await p.mouse.up();
  };
  if(i===5){
    await obj('door').click();
    assert.equal(await p.textContent('#archiveNote'),cases[i].look.door);
    assert.equal((await status()).memories,0);
    await p.click('#archive [data-archive=hint]');
    const detail=await p.textContent('#archiveNote');
    assert.notEqual(detail,cases[i].steps[0][2]);
    await p.keyboard.press('h');
    assert.notEqual(await p.textContent('#archiveNote'),detail);
    assert.notEqual(await p.textContent('#archiveNote'),cases[i].steps[0][2]);
    await p.keyboard.press('h');
    assert.equal(await p.textContent('#archiveNote'),cases[i].steps[0][2]);
    await obj('stop').click();
    assert.match(await p.innerText('#archiveNote'),/证明/);
    await p.click('#archive [data-archive=reset]');
  }
  if(!compact&&i===5){
    await drag('stop',.47,.47);
    assert.equal(await obj('stop').count(),1);
  }
  for(const id of answers[i]){
    if(!compact&&id==='curtain')await drag(id,.948,.2);
    else if(!compact&&id==='print')await drag(id,.639,.587);
    else if(!compact&&id==='scarf')await drag(id,.73,.68);
    else if(!compact&&id==='basket')continue;
    else if(!compact&&id==='glass')await drag(id,.24,.28);
    else if(!compact&&id==='shell')await drag(id,.22,.57);
    else if(!compact&&id==='stop')await drag(id,.17,.22);
    else if(!compact&&id==='tag')await obj(id).press('Enter');
    else await obj(id).click();
    if(['glass','cork','curtain','print'].includes(id))await shot('wiped-'+id);
    if(id==='window'){
      await p.keyboard.press('Escape');await aim('memory3');await click();
      await p.waitForSelector('#instrument');
      assert.equal(await p.textContent('#archiveNote'),cases[i].steps[0][1]);
    }
  }
  if((await status()).proof?.i===i){
    assert.equal((await status()).memories,before.memories);
    const slide=async dx=>{
      const pane=p.locator('[data-proof=pane]'),r=await pane.boundingBox();
      await p.mouse.move(r.x+.56*r.width,r.y+.6*r.height);await p.mouse.down();
      await p.mouse.move(r.x+r.width*(.56+dx),r.y+.59*r.height,{steps:14});await p.mouse.up();
    };
    await shot('drawings');await slide(-1.1);assert.equal((await status()).proof.step,0);
    await p.click('[data-archive="flip"]');await slide(-1.1);assert.equal((await status()).proof.step,2);
    await shot('compare');await actionReenter();
    async function actionReenter(){
      await p.keyboard.press('Escape');await aim('memory'+i);await click();await p.waitForSelector('[data-proof=pane]');
      assert.equal((await status()).proof.step,2);
    }
    if(compact)await p.keyboard.press('ArrowRight');else await slide(.61);
    await shot('proof');await p.click('[data-proof=shadow]');assert.equal((await status()).memories,before.memories);
    await p.click('[data-proof=letter]');assert.equal((await status()).proof,undefined);
  }
  await shot('solved-'+(i+1));
  assert.ok(await p.evaluate(()=>{
    const a=document.querySelector('#archive');
    return a.scrollHeight<=a.clientHeight+1&&a.scrollWidth<=a.clientWidth+1;
  }),'dialog must fit the viewport');
  assert.equal((await status()).memories,before.memories|(1<<i),cases[i].name);
  const digit=await p.textContent('.ac-seal');
  assert.equal(digit,String(cases[i].digit));
  if(i===0)await shot('all-six');
  await act('leave');
  if(i===5){
    await aim('memory5');await click();
    assert.equal(await p.textContent('.ac-seal'),digit);
    await p.click('#archive [data-archive=replay]');
    await p.waitForSelector('#instrument');
    for(const id of answers[i])await obj(id).click();
    assert.equal(await p.textContent('.ac-seal'),digit);
    assert.equal((await status()).memories,32);
    await p.keyboard.press('Escape');
  }
  console.log('PASS archive',i+1,cases[i].name);
  return digit;
}

try{
  await p.context().setOffline(true);
  await p.addInitScript(s=>{
    if(!localStorage.getItem('reverie.v1.save'))localStorage.setItem('reverie.v1.save',JSON.stringify(s));
  },oldSave);
  const url=new URL('../tmp/debug.html?manual',import.meta.url).href+(locked?'&locktest':'');
  await p.goto(url,{timeout:60000});
  await p.waitForFunction(()=>window.game&&window.runFor,undefined,{timeout:60000});
  await p.click('#play');await run(.61);
  assert.equal((await status()).area,'station');
  await stationRoute({p,run,shot,locked}).route();
  assert.equal((await status()).phase,'event');
  assert.equal((await status()).rift,true);
  await run(3.76);await shot('02-quake');
  await run(2.75);await aim('rift');await shot('03-opening');
  await key('KeyW',.72);await run(3.08);
  assert.equal((await status()).area,'tunnel');
  assert.equal(await p.textContent('#who'),'魔法书');
  assert.match(await p.textContent('#words'),/时空隧道/);
  await click();await run(.6);await shot('04-book');
  assert.match(await p.textContent('#words'),/空格/);
  for(let n=0;n<3;n++){await click();await run(.37);}
  const fall=await status();
  assert.ok(fall.blessed&&fall.phase==='play');
  // A fragment in the crosshair slows the fall, but doesn't stop it.
  await run(1.3);assert.ok((await status()).depth>fall.depth+.4);
  await shot('05-fall');
  await run(76);assert.equal((await status()).depth,72);
  await aim('vault');await click();await p.waitForSelector('.ac-lock');
  assert.equal(await p.locator('#dialRead').count(),0);
  await shot('06-incomplete');await act('leave');
  console.log('PASS 1.4 save, blocked rail, ticket, quake, falling book, locked gate');

  const digits=[];
  for(let i=5;i>=0;i--){
    digits[i]=await solve(i);
    if(i===3){
      const mid=await status();
      await p.reload({timeout:60000});
      await p.waitForFunction(()=>window.game&&window.runFor,undefined,{timeout:60000});
      await p.click('#play');await run(.03);
      const resumed=await status();
      assert.equal(resumed.memories,mid.memories);
      assert.ok(Math.abs(resumed.depth-mid.depth)<.25);
      assert.equal(resumed.phase,'play');
    }
  }
  await run(74);await aim('vault');await shot('07-vault');await click();
  await p.waitForSelector('#dialRead');
  assert.deepEqual(await p.locator('.ac-discs b').allTextContents(),digits);
  await p.keyboard.type('000000');await act('unlock');
  await p.waitForSelector('#archiveNote.ac-error');
  assert.equal((await status()).vault,false);
  for(const d of digits)await p.click('.ac-pad [data-pad="'+d+'"]');
  await act('unlock');await p.waitForSelector('#archiveNote.ac-error');assert.equal((await status()).vault,false);
  await p.keyboard.press('h');await p.keyboard.press('h');
  for(const [n,i] of [3,0,2,4,1,5].entries())await p.click((n%2?'.ac-pad':'.ac-strip')+' [data-pad="'+digits[i]+'"]');
  await shot('08-dial');await act('unlock');
  assert.equal((await status()).vault,true);
  await run(2.12);await shot('09-unlock');await run(1.72);
  await p.waitForSelector('#afterTrain');
  assert.match(await p.textContent('.story-still h2'),/你把你爸也画上车啦/);await shot('09-reunion');
  await p.click('#afterTrain');await run(.23);
  await key('KeyW',1.18);await run(2.4);
  assert.equal((await status()).area,'ocean');
  await shot('10-ocean');
  await walk(1.39,-2.17);await aim('stele');await click();
  await run(.34);await shot('11-stele');
  await walk(0,6.33);await aim('backtime');await click();await run(2.25);
  const returned=await status();
  assert.equal(returned.area,'tunnel');
  assert.equal(returned.depth,72);
  assert.ok(returned.vault&&returned.memories===63);
  assert.deepEqual(errors,[]);
  console.log('PASS persistence, wrong and correct keypad, ocean, return and no external requests');
}catch(error){
  console.error(errors,await status().catch(()=>null));
  await shot('failure').catch(()=>{});
  throw error;
}finally{
  await browser.close();
}

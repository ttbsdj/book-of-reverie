import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {pathX,RED_MUSHROOMS} from '../src/woodland.js';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const locked=process.argv.includes('--lock'),compact=process.argv.includes('--compact');
const p=await browser.newPage({viewport:compact?{width:854,height:490}:{width:1366,height:768}});p.setDefaultTimeout(35000);
const folder='.test-results/forest'+(locked?'-lock':'')+(compact?'-compact':'');
const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
await mkdir(folder,{recursive:true});
const run=t=>p.evaluate(t=>runFor(t,false),t);
const shot=async name=>{
  await p.evaluate(()=>game.draw());await p.waitForTimeout(230);
  await p.screenshot({path:folder+'/'+name+'.jpg',quality:94});
};
const action=async key=>{if(key==='click'){await p.mouse.down();await p.mouse.up();}else await p.keyboard.press(key);await run(.1);};
const state=()=>p.evaluate(()=>({...game.state,modal:game.modal,phase:game.phase,id:game.pilot.aimed?.id}));
const trail=async()=>{
  const count=await p.evaluate(()=>game.w.scene.getObjectByName('scarlet-caps')?.count);
  assert.equal(count,8);
  assert.equal(count,RED_MUSHROOMS.length);
  // Walk down the centre of the trail. Check the actual drawn instances
  // from eye level at each bend, using the same controls as the player.
  let z=14.54;
  for(const [stop,first,last] of [[14.54,0,1],[10,2,2],[5.3,3,4],[-.4,5,5],[-5.65,6,7]]){
    const route=[];
    while(z>stop){z=Math.max(stop,z-.88);route.push([pathX(z),z]);}
    const centres=await p.evaluate(({route,first,last})=>{
      const {pilot:w,cam}=game;
      const face=(x,y,z)=>{
        const yaw=Math.atan2(w.pos.x-x,w.pos.z-z);
        const pitch=Math.atan2(y-cam.position.y,Math.hypot(x-w.pos.x,z-w.pos.z));
        w.look((w.yaw-yaw)/.00217,(w.pitch-pitch)/.00217,100);
      };
      for(const [x,z] of route){
        face(x,1.5,z);
        document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
        runFor(Math.hypot(x-w.pos.x,z-w.pos.z)/3.32,false);
        document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));runFor(.46,false);
        if(Math.hypot(x-w.pos.x,z-w.pos.z)>.2)throw Error('blocked path at '+[x,z]);
      }
      const caps=game.w.scene.getObjectByName('scarlet-caps'),points=[];
      for(let i=first;i<=last;i++){
        const m=caps.matrix.clone();caps.getMatrixAt(i,m);
        points.push(w.pos.clone().set(0,.5,0).applyMatrix4(m));
      }
      const c=points[0].clone().lerp(points.at(-1),.5);
      face(c.x,c.y,c.z);runFor(.08,false);cam.updateMatrixWorld();
      return points.map(v=>v.project(cam).toArray());
    },{route,first,last});
    assert.ok(centres.every(([x,y,d])=>Math.abs(x)<.8&&Math.abs(y)<.8&&d>0&&d<1));
    if(first!==last)assert.ok(Math.abs(centres[0][0]-centres[1][0])>.125,'red caps overlap at '+stop);
    await shot('trail-'+(first+1));
  }
};
const askGate=async()=>{
  await action('click');await p.waitForSelector('#gateAnswer');await shot('07-question');
  assert.match(await p.textContent('#riteTitle'),/几朵红色蘑菇/);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'gateAnswer');
  assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
  await p.keyboard.press('Enter');
  assert.match(await p.textContent('#sealHint'),/请先/);
  await p.keyboard.type('7');await p.click('#sealTake');await run(2);
  assert.equal((await state()).unlocked,false);assert.equal((await state()).modal,'rites');
  assert.equal(await p.evaluate(()=>game.w.treeGate.open),0);
  assert.match(await p.textContent('#sealHint'),/再数/);await shot('07-wrong');
  await p.click('[data-rite=gateHint]');
  assert.match(await p.textContent('#sealHint'),/小路/);
  const bounds=await p.locator('.gate-panel').boundingBox();
  assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=p.viewportSize().width&&bounds.y+bounds.height<=p.viewportSize().height);
  await p.click('[data-rite=leave]');await run(.2);
  if(locked)await p.waitForFunction(()=>game.locked);
  assert.equal((await state()).modal,null);assert.equal((await state()).unlocked,false);
  await reach('oak');await action('click');
  await p.fill('#gateAnswer','9');await action('Escape');
  if(locked)await p.waitForFunction(()=>game.locked);
  assert.equal((await state()).unlocked,false);
  await reach('oak');await action('click');
  assert.equal(await p.inputValue('#gateAnswer'),'');
  if(compact){await p.fill('#gateAnswer','八');await p.click('#sealTake');}
  else {await p.keyboard.type('8');await p.keyboard.press('Enter');}
  if(locked)await p.waitForFunction(()=>game.locked);
  await run(1.7);await shot('08-portal');
  assert.equal((await state()).modal,null);assert.equal((await state()).unlocked,true);
};
const visitOwl=async()=>{
  await reach('keeper');await shot('01-keeper');await action('click');
  await p.waitForSelector('#sealLayer.keeper-speech');await shot('01-dialogue');
  assert.equal(await p.locator('#sealLayer [data-rite=repeat]').count(),0);
  assert.equal(await p.evaluate(()=>typeof game.audio.say),'undefined');
  assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
  await p.click('[data-rite=next]');await p.click('[data-rite=next]');await p.click('[data-rite=accept]');
  await run(.32);assert.equal((await state()).feather,true);
  if(locked)await p.waitForFunction(()=>game.locked);
};
const answers=[
  [0,1,1,2,2,2,3,3,3,4,4,5,6,8,8,8,9,10,11],
  [0,2,1,3,1,2,2,0],
  [10,5,0,1,2,7,6,11,16,17,18,19,14,13,8,9,4],
  [0,2,4,5,7],[0,0,1,1,1,2,2]
];
const solve=async (k,pick=true)=>{
  await action('e');assert.equal((await state()).shards&(1<<k),0);
  await action('click');await p.waitForSelector('#sealBoard');
  assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
  await shot('seal-'+k);
  const cell=n=>p.locator('#sealBoard [data-cell="'+n+'"]').click();
  if(k===0){
    await cell(0);await p.click('[data-rite=reset]');await p.click('[data-rite=hint]');
    assert.ok((await p.textContent('#sealHint')).length>0);
    const before=await state();
    await action('Escape');assert.equal((await state()).unsealed,before.unsealed);
    if(locked)await p.waitForFunction(()=>game.locked);
    await action('click');
  }else if(k===1){
    await cell(2);
    assert.ok((await p.textContent('#sealHint')).includes('不同'));
  }else if(k===2){
    await cell(16);await p.click('[data-rite=undo]');await cell(10);await cell(15);
  }
  for(const n of answers[k])await cell(n);
  await p.waitForSelector('.seal-win');
  const after=await state();
  assert.ok(after.unsealed&(1<<k));assert.equal(after.shards&(1<<k),0);
  if(k===0)await shot('seal-win');
  if(!pick)return;
  await p.click('#sealTake');await run(.68);
  if(locked)await p.waitForFunction(()=>game.locked);
  assert.equal((await state()).id,'gem'+k);
  await action('e');await run(.76);
  assert.ok((await state()).shards&(1<<k));
  console.log('Solved and collected',k);
};
const reach=async id=>{
  // Compute a route around solid obstacles. Simulate only turning and holding
  // the same W key as the player, never write camera position or quest flags.
  const outcome=await p.evaluate(id=>{
    const {pilot:w,w:world,cam}=game;
    const target=world.items.find(i=>i.id===id).pos;
    const blocked=(x,z)=>world.blocks.some(o=>{
      const dx=Math.abs(x-o.x),dz=Math.abs(z-o.z);
      return o.r?Math.hypot(dx,dz)<o.r+.323:Math.hypot(Math.max(0,dx-o.w),Math.max(0,dz-o.d))<.323;
    });
    const dist=(x,z)=>Math.hypot(x-target.x,z-target.z);
    const q=[[w.pos.x,w.pos.z,null]],visited=new Set();
    let goal=null;
    for(let j=0;j<q.length;j++){
      const cell=q[j],[x,z]=cell;
      const near=id==='bloom'? Math.hypot(x-target.x-1.1,z-target.z+.15)<.22 :
        id==='wardrobe'?Math.hypot(x-target.x,z-target.z+1.57)<.24 : dist(x,z)<(id==='oak'?1.86:1.63);
      if(near){goal=cell;break;}
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const nx=x+dx*.298,nz=z+dz*.298;
        if(Math.abs(nx)>world.limits[0]-.32||Math.abs(nz)>world.limits[1]-.32||blocked(nx,nz))continue;
        const k=Math.round(nx/.298)+','+Math.round(nz/.298);
        if(visited.has(k))continue;
        visited.add(k);q.push([nx,nz,cell]);
      }
    }
    if(!goal)throw Error('no route to '+id);
    const path=[];for(let c=goal;c;c=c[2])path.unshift(c.slice(0,2));
    const face=(x,y,z)=>{
      const yaw=Math.atan2(w.pos.x-x,w.pos.z-z);
      const pitch=Math.atan2(y-cam.position.y,Math.hypot(x-w.pos.x,z-w.pos.z));
      w.look((w.yaw-yaw)/.00217,(w.pitch-pitch)/.00217,100);
    };
    let i=0;
    while(i<path.length-1){
      let last=i+1;
      for(let j=i+2;j<path.length;j++){
        const [x,z]=path[j];let good=true;
        const n=Math.ceil(Math.hypot(x-w.pos.x,z-w.pos.z)/.12);
        for(let k=1;k<=n;k++)if(blocked(w.pos.x+(x-w.pos.x)*k/n,w.pos.z+(z-w.pos.z)*k/n)){good=false;break;}
        if(!good)break;
        last=j;
      }
      const [x,z]=path[last];face(x,1.5,z);
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      runFor(Math.hypot(x-w.pos.x,z-w.pos.z)/({garden:2.68,house:2.37,forest:3.32,room:2.37,station:2.37}[world.name]),false);
      document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));runFor(.46,false);
      i=last;
    }
    face(target.x,target.y,target.z);runFor(.04,false);
    return {aim:w.aimed?.id,at:w.pos.toArray(),steps:path.length};
  },id);
  console.log('walk+aim',id,outcome.aim,outcome.steps);
  assert.equal(outcome.aim,id,JSON.stringify(outcome));
};
try{
  await p.goto(pathToFileURL('tmp/debug.html').href+'?manual'+(locked?'&locktest':''));
  await p.waitForFunction(()=>window.runFor);
  await p.click('#trial');await run(5);await shot('01-trail');
  assert.equal((await state()).area,'forest');
  assert.equal(await p.evaluate(()=>!!document.pointerLockElement),locked);
  await trail();
  await reach('gem0');await action('e');await action('click');
  assert.equal((await state()).modal,null);assert.equal((await state()).shards,0);
  await visitOwl();
  await p.keyboard.press('h');await run(.35);assert.ok((await p.isVisible('#marker'))||(await p.isVisible('#offscreen')));
  await reach('gem0');await shot('02-first');await solve(0);
  assert.equal((await state()).shards,1);
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await action('e');assert.equal((await state()).key,false);
  for(const [idx,k] of [4,2,1,3].entries()){
    await reach('gem'+k);await shot('03-gem'+k);await solve(k);
    assert.equal((await state()).shards,[17,21,23,31][idx]);
  }
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await shot('04-forge');await action('e');await run(.827);await shot('05-fusion');
  await run(2.6);assert.equal((await state()).key,true);await shot('06-key');
  await reach('oak');await shot('07-door');await askGate();
  await action('click');await run(2.5);assert.equal((await state()).area,'house');
  await run(4);await shot('09-house');
  await reach('journal');await action('click');await shot('10-end');
  assert.equal((await state()).complete,true);assert.equal((await state()).modal,'ending');
  assert.match(await p.innerText('#ending'),/游戏就这么长/);
  assert.doesNotMatch(await p.innerText('#ending'),/衣柜|车站|花|第二关/);
  await p.click('#ending [data-do=resume]');await reach('outside');await action('click');await run(2.4);
  assert.equal((await state()).area,'forest');
  await reach('garden');await action('click');await run(2.38);
  assert.equal((await state()).area,'garden');
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')),null);
  await reach('journal');await action('click');await run(2.48);
  assert.equal((await state()).area,'forest');assert.equal((await state()).shards,31);
  assert.equal((await state()).complete,true);
  await reach('bloom');await shot('11-hidden');
  for(const id of ['#prompt','#marker','#offscreen','#notice','#cross.focus'])assert.equal(await p.isVisible(id),false);
  await action('click');assert.equal((await state()).bloom,'wild');
  await action('e');await run(.56);await shot('12-held');
  assert.equal((await state()).bloom,'held');
  assert.equal(await p.evaluate(()=>game.w.scene.getObjectByName('moon-lily').visible),false);
  assert.equal(await p.isVisible('#notice'),false);
  for(const [exit,area] of [['garden','garden'],['return','room']]){
    await reach(exit);await action('click');await run(2.42);
    assert.equal((await state()).area,area);assert.equal((await state()).bloom,'held');
    assert.equal(await p.evaluate(()=>game.pilot.flower.parent===game.w.scene),true);
  }
  await reach('wardrobe');await shot('13-door');
  assert.doesNotMatch(await p.innerText('#hud'),/放入|放下花|花朵|车站|第二关/);
  await action('click');assert.equal((await state()).bloom,'held');
  assert.match(await p.textContent('#inspectText'),/花瓣/);
  assert.doesNotMatch(await p.textContent('#inspectText'),/放入|按 E|下一关|入口/);
  await action('e');await run(1.64);await shot('14-light');
  assert.equal((await state()).bloom,'placed');
  assert.equal(await p.evaluate(()=>game.w.wardrobe.ready),false);
  await run(2.2);await shot('15-sea');await run(.95);
  assert.equal(await p.evaluate(()=>game.w.wardrobe.ready),true);
  await p.keyboard.down('w');await run(.79);await p.keyboard.up('w');await run(2.6);
  assert.equal((await state()).area,'station');await shot('16-arrival');await run(4);await shot('17-station');
  await reach('ticket');await action('click');await shot('18-pass');
  assert.equal((await state()).ticket,true);assert.equal((await state()).modal,'ticket');
  await p.click('#ticket [data-do=resume]');await run(.2);
  if(locked)await p.waitForFunction(()=>game.locked);
  await reach('home');await action('click');await run(2.42);
  assert.equal((await state()).area,'room');await reach('wardrobe');await action('click');await run(2.43);
  assert.equal((await state()).area,'station');assert.equal((await state()).ticket,true);
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')),null);
  console.log('PASS unmarked pickup, carrying between zones, opening scene, walking through, ticket and return trip');
  assert.deepEqual(errors,[]);console.log('PASS forest trail and 8 mushrooms, guardian, five seals and gems, key, gate question + retry, cabin, return, trial save isolation');
  // Only the isolated browser test profile gets this 1.0 fixture. A reload
  // while the seal is broken but the crystal is unpicked must keep the win.
  await p.evaluate(()=>localStorage.setItem('reverie.v1.save',JSON.stringify({
    area:'forest',apple:'plated',bells:7,door:true,ended:true,shards:18,
    key:false,complete:false,unlocked:false
  })));
  const loadGame=async()=>{
    await p.reload();await p.waitForFunction(()=>window.runFor);
    await p.click('#play');await run(1);
    if(locked)await p.waitForFunction(()=>game.locked);
  };
  await loadGame();assert.equal((await state()).unsealed,18);
  await reach('gem0');await solve(0,false);
  await loadGame();assert.equal((await state()).unsealed,19);assert.equal((await state()).shards,18);
  await reach('gem0');await action('e');assert.equal((await state()).shards,19);
  assert.deepEqual(errors,[]);console.log('PASS old save, unsealed progress after reload, pickup');
}catch(e){console.error(await state());console.error(errors);await shot('failure');throw e;}
finally{await browser.close();}

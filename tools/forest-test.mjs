import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(35000);
const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
await mkdir('.test-results/forest',{recursive:true});
const run=t=>p.evaluate(t=>runFor(t,false),t);
const shot=async name=>{
  await p.evaluate(()=>game.draw());await p.waitForTimeout(230);
  await p.screenshot({path:'.test-results/forest/'+name+'.jpg',quality:94});
};
const action=async key=>{if(key==='click'){await p.mouse.down();await p.mouse.up();}else await p.keyboard.press(key);await run(.1);};
const state=()=>p.evaluate(()=>({...game.state,modal:game.modal,phase:game.phase,id:game.pilot.aimed?.id}));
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
      if(dist(x,z)<(id==='oak'?1.86:1.63)){goal=cell;break;}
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
      runFor(Math.hypot(x-w.pos.x,z-w.pos.z)/({garden:2.68,house:2.37,forest:3.32}[world.name]),false);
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
  await p.goto(pathToFileURL('tmp/debug.html').href+'?manual');
  await p.waitForFunction(()=>window.runFor);
  await p.click('#trial');await run(5);await shot('01-trail');
  assert.equal((await state()).area,'forest');
  assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
  await p.keyboard.press('h');await run(.35);assert.ok((await p.isVisible('#marker'))||(await p.isVisible('#offscreen')));
  await reach('gem0');await shot('02-first');await action('e');await run(.75);
  assert.equal((await state()).shards,1);
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await action('e');assert.equal((await state()).key,false);
  for(const [idx,k] of [4,2,1,3].entries()){
    await reach('gem'+k);await shot('03-gem'+k);await action('e');await run(.74);
    assert.equal((await state()).shards,[17,21,23,31][idx]);
  }
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await shot('04-forge');await action('e');await run(.827);await shot('05-fusion');
  await run(2.6);assert.equal((await state()).key,true);await shot('06-key');
  await reach('oak');await shot('07-door');await action('click');await run(1.7);await shot('08-portal');
  assert.equal((await state()).unlocked,true);
  await action('click');await run(2.5);assert.equal((await state()).area,'house');
  await run(4);await shot('09-house');
  await reach('journal');await action('click');await shot('10-end');
  assert.equal((await state()).complete,true);assert.equal((await state()).modal,'ending');
  await p.click('#ending [data-do=resume]');await reach('outside');await action('click');await run(2.4);
  assert.equal((await state()).area,'forest');
  await reach('garden');await action('click');await run(2.38);
  assert.equal((await state()).area,'garden');
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')),null);
  await reach('journal');await action('click');await run(2.48);
  assert.equal((await state()).area,'forest');assert.equal((await state()).shards,31);
  assert.equal((await state()).complete,true);
  assert.deepEqual(errors,[]);console.log('PASS forest, both gates, 5 unique gems, key, cabin, return, trial save isolation');
}catch(e){console.error(await state());console.error(errors);await shot('failure');throw e;}
finally{await browser.close();}

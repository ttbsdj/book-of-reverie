import {pathfinder} from './walk.mjs';
import {stationRoute} from './station-route.mjs';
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
const solve=async(k,pick=true)=>{
  const check=async field=>assert.equal(((await state())[field]>>k)&1,0);
  await check('shards');await check('unsealed');
  if(k===0){
    await reach('plank',[-.496,11.85]);await action('click');await check('unsealed');
    await action('e');assert.equal((await state()).grove.plank,true);
    await reach('trough',[-2.216,10.13]);await shot('02-missing');await action('e');
    assert.equal((await state()).grove.plank,false);
  }else if(k===4){
    await reach('moon',[-6.68,-11.56]);await action('e');await check('unsealed');
    await reach('sluice',[-1.51,9.565]);await action('click');
    await reach('moon',[-6.68,-11.56]);
    await shot('03-moon');await action('e');await check('unsealed');await shot('03-wake');
    await reach('eclipse',[-6.68,-11.56]);await action('click');await action('click');
    await reach('moon',[-6.68,-11.56]);await run(.82);await shot('03-blue');
    await action('e');await run(1.8);
  }else if(k===2){
    await reach('bearing',[-3.192,2.674]);await shot('03-sun');
    for(let i=0;i<3;i++)await action('click');
    await check('unsealed');await reach('height',[-3.192,2.674]);
    for(let i=0;i<2;i++)await action('click');
    await check('unsealed');await run(1);await shot('03-shadow');
    assert.equal((await state()).grove.span,false);
    await reach('lampHook',[-3.89,1.53]);await action('e');await run(1.21);
    assert.equal((await state()).grove.span,true);await shot('03-lantern');
    await action('e');assert.equal((await state()).grove.lamp,'hand');
    assert.equal((await state()).grove.span,true);
    await action('e');
    await reach('gem2',[-9.245,1.194]);await shot('03-cross');
  }else if(k===1){
    await reach('gem1',[7.512,4.089]);await action('click');await run(1.32);await check('unsealed');
    await reach('reflection',[7.512,4.089]);await run(2.5);await shot('03-choir');
    await reach('gem1',[7.512,4.089]);await run(1.23);await check('unsealed');
    await reach('reflection',[7.512,4.089]);await run(7.3);await check('unsealed');await shot('03-last');
    assert.equal((await state()).grove.verse,true);
    if(locked){
      await reach('leafFan',[7.585,4.073]);await action('e');
      await reach('reflection',[7.585,4.073]);
    }else await reach('reflection',[8.93,4.073]);
    await run(1.19);await shot('03-hidden');await run(2.95);
  }else{
    await reach('gem3',[9.545,-4.41]);await action('click');
    await p.waitForSelector('#sealBoard');
    assert.equal(await p.evaluate(()=>document.pointerLockElement===null),true);
    const cell=i=>p.locator('[data-cell="'+i+'"]').click();
    await cell(0);await p.click('[data-rite=reset]');await p.click('[data-rite=hint]');
    assert.ok((await p.textContent('#sealHint')).length>0);
    await action('Escape');if(locked)await p.waitForFunction(()=>game.locked);
    await action('click');
    for(const i of [0,2,4,5,7])await cell(i);
    await check('unsealed');await shot('03-escape');
    assert.ok((await state()).grove.spark);
    await p.click('#sealTake');if(locked)await p.waitForFunction(()=>game.locked);
    await reach('lantern',[8.32,-4.18]);await run(.851);await shot('03-aim');await check('unsealed');await run(1.45);
    await action('e');assert.equal((await state()).grove.lamp,'hand');
  }
  assert.ok((await state()).unsealed&(1<<k));await check('shards');
  if(!pick)return;
  await run(.87);await reach('gem'+k,[[ -3.354,10.562],[8.37,4.94],[-9.245,1.194],[9.545,-4.41],[-6.68,-10.129]][k]);
  await action('e');await run(.8);assert.ok((await state()).shards&(1<<k));
  console.log('Solved and collected',k);
};
const reach=pathfinder(p);
try{
  await p.goto(pathToFileURL('tmp/debug.html').href+'?manual'+(locked?'&locktest':''));
  await p.waitForFunction(()=>window.runFor);
  await p.click('#trial');await run(5);await shot('01-trail');
  assert.equal((await state()).area,'forest');
  assert.equal(await p.evaluate(()=>!!document.pointerLockElement),locked);
  await trail();
  await reach('gem0',[-3.354,10.562]);await action('e');await action('click');
  assert.equal((await state()).modal,null);assert.equal((await state()).shards,0);
  await visitOwl();
  await p.keyboard.press('h');await run(.35);
  assert.match(await p.innerText('#inspectName'),/观察/);
  assert.doesNotMatch(await p.innerText('#inspectText'),/按 E|取下/);
  await p.keyboard.press('h');await run(.1);assert.match(await p.innerText('#inspectName'),/规律/);
  await p.keyboard.press('h');await run(.1);assert.match(await p.innerText('#inspectName'),/做法/);
  assert.ok((await p.isVisible('#marker'))||(await p.isVisible('#offscreen')));
  await reach('gem0',[-3.354,10.562]);await shot('02-first');await solve(0);
  assert.equal((await state()).shards,1);
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await action('e');assert.equal((await state()).key,false);
  for(const [idx,k] of [4,1,3,2].entries()){
    await solve(k);
    assert.equal((await state()).shards,[17,19,27,31][idx]);
  }
  await reach('oak');await action('click');assert.equal((await state()).unlocked,false);
  await reach('forge');await shot('04-forge');await action('e');
  await p.click('#photoCheck');assert.equal((await state()).key,false);await shot('04-frame');
  for(const i of [1,3])await p.click('[data-turn="'+i+'"]');
  for(const i of [0,1,1,4,2,3,3,4])await p.click('[data-pane="'+i+'"]');
  await p.click('#photoCheck');assert.ok((await state()).key);await shot('04-photo');
  await p.click('#takeKey');if(locked)await p.waitForFunction(()=>game.locked);
  await run(.827);await shot('05-fusion');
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
  await stationRoute({p,run,shot,locked}).sale();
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
  await solve(0,false);
  await loadGame();assert.equal((await state()).unsealed,19);assert.equal((await state()).shards,18);
  await reach('gem0',[-3.354,10.562]);await action('e');assert.equal((await state()).shards,19);
  assert.deepEqual(errors,[]);console.log('PASS old save, unsealed progress after reload, pickup');
}catch(e){console.error(await state());console.error(errors);await shot('failure');throw e;}
finally{await browser.close();}

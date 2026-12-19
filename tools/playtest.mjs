// End-to-end control tests. Only the clock is simulated. Movement, aiming,
// actions, pointer lock and persistence all run through the game's input path.
import {chromium,firefox} from 'playwright-core';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const engine=process.env.BROWSER||'chrome';
const options={headless:true,channel:engine,args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']};
if(process.env.BROWSER_PATH){delete options.channel;options.executablePath=process.env.BROWSER_PATH;}
const browser=await chromium.launch(options);
const folder='.test-results/'+engine;
await mkdir(folder,{recursive:true});
const page=await browser.newPage({viewport:{width:1366,height:768}});
const errors=[];
page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,280));errors.push(m.text());}});
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected request '+r.url());});
page.setDefaultTimeout(14000);
const ready=async()=>page.waitForFunction(()=>window.game && window.runFor,undefined,{timeout:65000});
const run=(secs=0,draw=false)=>page.evaluate(([t,draw])=>window.runFor(t,draw),[secs,draw]);
const status=()=>page.evaluate(()=>{
  const g=window.game,p=g.pilot;
  return {phase:g.phase,modal:g.modal,locked:g.locked,keyboardLook:g.keyboardLook,
    state:g.state,scene:g.w.name,aimed:p.aimed?.id,far:p.far?.id,
    x:p.pos.x,z:p.pos.z,y:p.pos.y,yaw:p.yaw,pitch:p.pitch,
    goal:document.querySelector('#goal').textContent};
});
const key=k=>page.keyboard.press(k);
const click=async()=>{await page.mouse.down();await page.mouse.up();};
const btn=sel=>page.locator(sel).click();
const shot=async(name)=>{
  await run(0,true);
  await page.waitForTimeout(230);
  await page.screenshot({path:folder+'/'+name+'.jpg',quality:93});
};
const press=async(k,secs)=>{
  if(secs<.0001)return;
  await page.keyboard.down(k);
  await run(secs);
  await page.keyboard.up(k);
};
const turn=async(yaw,pitch)=>{
  const p=await status();
  const a=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw));
  const b=pitch-p.pitch;
  await press(a>0?'ArrowLeft':'ArrowRight',Math.abs(a)/1.65);
  await press(b>0?'ArrowUp':'ArrowDown',Math.abs(b)/1.18);
  await run(.018);
};
const walk=async(x,z)=>{
  const p=await status(),d=Math.hypot(x-p.x,z-p.z);
  await turn(Math.atan2(p.x-x,p.z-z),-.105);
  await press('w',d/(p.scene==='room'?2.37:2.68));await run(.451);
  const q=await status();
  assert.ok(Math.hypot(q.x-x,q.z-z)<.098,'Blocked on route to '+x+','+z+' from '+p.x+','+p.z+' at '+q.x+','+q.z);
};
const aim=async(id)=>{
  const p=await status();
  const a=await page.evaluate(id=>game.w.items.find(o=>o.id===id).pos.toArray(),id);
  await turn(Math.atan2(p.x-a[0],p.z-a[2]),Math.atan2(a[1]-p.y,Math.hypot(p.x-a[0],p.z-a[2])));
  const n=await status();assert.equal(n.aimed,id,JSON.stringify(n));
};
const readyAfterReload=async()=>{
  await page.reload();await ready();
  assert.equal(await page.textContent('#playCaption'),'继续旅程');
  await btn('#play');await run(.31);
};
try{
  await page.goto(pathToFileURL('tmp/debug.html').href+'?manual&locktest');
  await ready();
  assert.equal((await status()).phase,'title');
  await page.waitForTimeout(960);await shot('01-menu');
  await btn('[data-do="settings"]:visible');
  await page.selectOption('#quality','low');await page.selectOption('#quality','high');
  await page.locator('#guides').uncheck();await page.locator('#guides').check();
  await btn('#settings [data-do=back]');await btn('[data-do="controls"]:visible');await key('Escape');
  await btn('#play');await run(.89);
  assert.equal((await status()).phase,'intro');
  await press('w',.47);await key('e');assert.equal((await status()).state.apple,'desk');
  await run(3.87);await shot('02-awake');await run(4.4);await shot('03-codex');
  assert.equal(await page.textContent('#who'),'魔法书');
  const line=await page.textContent('#words');await click();await run(.48);assert.notEqual(await page.textContent('#words'),line);
  await run(2.45);await shot('04-turn');await run(16.97);await shot('05-hint');
  await run(9.53);assert.equal((await status()).phase,'play');await shot('06-entry');
  const initial=await status();assert.ok(initial.locked && !initial.keyboardLook);
  if(initial.locked){
    await page.mouse.move(552,477);await run(.091);
    assert.notEqual((await status()).yaw,initial.yaw);
  }
  await turn(0,-.139);await press('d',.206);await run(.351);assert.ok((await status()).x>initial.x+.34);
  await press('a',.206);await run(.351);assert.ok(Math.abs((await status()).x-initial.x)<.091);
  await press('s',.219);await run(.351);assert.ok((await status()).z>initial.z+.35);
  await key('e');assert.equal((await status()).state.apple,'desk');
  await walk(2.287,-1.82);await aim('door');await click();await run(.19);
  assert.equal((await status()).state.door,false);
  await press('w',1.53);await run(.33);
  assert.ok((await status()).z>=-3.42);
  await press('s',.691);await run(.43);
  console.log('OK  Intro, mouse look, WASD, sealed door and collisions');
  await walk(-.725,-1.417);await aim('apple');await shot('07-apple');
  await click();assert.equal((await status()).state.apple,'desk');
  await key('e');await key('e');await run(.59);assert.equal((await status()).state.apple,'held');
  await shot('08-held');
  await key('Escape');await page.waitForTimeout(110);
  assert.equal((await status()).modal,'pause');
  const paused=await status();await press('s',1.09);assert.equal((await status()).z,paused.z);
  await btn('#pause [data-do=resume]');await run(.295);
  await readyAfterReload();assert.equal((await status()).state.apple,'held');
  await walk(1.125,1.146);await aim('plate');await shot('09-plate');
  await click();assert.equal((await status()).state.apple,'held');
  await key('e');await run(.7);assert.equal((await status()).state.apple,'plated');await shot('10-placed');
  await walk(1.155,-1.094);await walk(2.306,-1.698);await aim('door');
  await run(.43);await shot('11-seal');await click();await run(1.64);
  assert.equal((await status()).state.door,true);await shot('12-portal');
  await press('w',.959);assert.equal((await status()).phase,'transfer');
  await run(2.065);assert.equal((await status()).scene,'garden');
  console.log('OK  E pickup and placement, save/resume, door, threshold and transition');
  await run(4.4);await shot('13-garden');
  await walk(-2.103,2.698);await aim('bell0');await click();await run(.497);
  assert.equal((await status()).state.bells,1);await shot('14-bell');
  await click();assert.equal((await status()).state.bells,1);
  await walk(2.306,2.503);await aim('bell1');await click();assert.equal((await status()).state.bells,3);
  await walk(2.354,-2.588);await aim('bell2');await click();await run(1.331);
  assert.equal((await status()).state.bells,7);await shot('15-bell');
  await walk(-.941,-2.488);await aim('journal');await click();
  assert.equal((await status()).modal,'chapter');assert.equal((await status()).state.ended,true);
  await shot('16-finish');await btn('#chapter [data-do=resume]');
  await readyAfterReload();
  assert.equal((await status()).scene,'garden');assert.equal((await status()).state.ended,true);
  await run(1.36);await shot('17-spring');
  await aim('return');await click();await run(2.17);assert.equal((await status()).scene,'room');
  assert.equal((await status()).state.apple,'plated');
  await key('Escape');await btn('#pause [data-do=menu]');await btn('#new');
  await btn('#confirm [data-do=restart]');await run(.451);await key('Space');await run(.207);
  assert.equal((await status()).phase,'play');assert.equal((await status()).state.apple,'desk');
  assert.equal((await status()).state.door,false);
  console.log('OK  Three distinct chimes, finale, returning, restart and Space skip');
  assert.deepEqual(errors,[]);
  console.log('PASS '+engine+' local file / no external requests / no page or WebGL errors');
}catch(e){
  console.error('at',await status().catch(()=>null));
  await shot('failure').catch(()=>{});throw e;
}finally{await browser.close();}

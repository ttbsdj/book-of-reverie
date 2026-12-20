import {chromium} from 'playwright-core';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const channel=process.env.BROWSER||'chrome';
const browser=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1152,height:702}});
  page.setDefaultTimeout(9000);
  page.setDefaultNavigationTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    if(location.search.includes('blocked')){
      const real=HTMLCanvasElement.prototype.requestPointerLock;
      HTMLCanvasElement.prototype.requestPointerLock=function(...args){
        if(!window.retry)return Promise.reject(new DOMException('Disabled for this test','NotAllowedError'));
        return real.apply(this,args);
      };
    }
  });
  const go=async (blocked=false)=>{
    await page.goto(pathToFileURL('tmp/debug.html').href+'?manual&locktest'+(blocked?'&blocked':''));
    await page.waitForFunction(()=>window.runFor,undefined,{timeout:65000});
    await page.locator('#play').click();await page.keyboard.press('Space');
  };
  const sample=()=>page.evaluate(()=>{
    runFor(.03,false);
    const {pilot,locked,phase,modal,keyboardLook}=game;
    return {phase,modal,locked,keyboardLook,yaw:pilot.yaw,pitch:pilot.pitch};
  });
  const waitLock=()=>page.waitForFunction(()=>game.locked && !game.modal && game.phase==='play');
  const pause=async()=>{
    await page.waitForFunction(()=>game.modal==='pause'&&!game.locked);
    const s=await sample();
    await page.mouse.move(690,189,{steps:4});
    assert.deepEqual(await sample(),s);
    await page.locator('#pause [data-do=resume]').click();await waitLock();
    assert.equal((await sample()).yaw,s.yaw);
  };
  const relative=({dx,dy,n})=>page.evaluate(({dx,dy,n})=>{
    for(let i=0;i<n;i++){
      // Fixed OS cursor (even the last pixel on a monitor); no button, no drag.
      const args={bubbles:true,buttons:0,clientX:innerWidth-1,clientY:1,movementX:dx,movementY:dy};
      game.canvas.dispatchEvent(new PointerEvent('pointermove',args));
      game.canvas.dispatchEvent(new MouseEvent('mousemove',args));
    }
  },{dx,dy,n});
  await go();await waitLock();
  // Real browser input, no buttons. A duplicate pointermove/mousemove pair
  // must not double the speed. Movement reverses at the same sensitivity.
  await page.mouse.move(422,330,{steps:6});const a=await sample();
  await page.mouse.move(542,390,{steps:8});const b=await sample();
  await page.mouse.move(422,330,{steps:8});const c=await sample();
  assert.ok(b.yaw<a.yaw-.2 && b.pitch<a.pitch-.1,'right / down');
  assert.ok(c.yaw>b.yaw+.2&&c.pitch>b.pitch+.1,'left / up');
  assert.ok(Math.abs(a.yaw-c.yaw)<.008 && Math.abs(a.pitch-c.pitch)<.008);
  assert.ok(Math.abs(a.yaw-b.yaw-120*.00217)<.005,'one physical input changed yaw twice');
  // Simulate large relative deltas that cannot fit in desktop coordinates.
  for(const mode of ['window','fullscreen']){
    if(mode==='fullscreen'){
      await page.keyboard.press('F11');
      await page.waitForFunction(()=>document.fullscreenElement!==null);
    }
    await waitLock();
    const start=await sample();
    await relative({n:800,dx:37,dy:0});
    const right=await sample(),turns=(start.yaw-right.yaw)/(Math.PI*2);
    assert.ok(turns>10 && turns<10.3,'turn without a horizontal limit');
    assert.equal(right.pitch,start.pitch);
    await page.evaluate(()=>runFor(4,false));assert.equal((await sample()).yaw,right.yaw);
    await relative({n:800,dx:-37,dy:0});
    const left=await sample();assert.ok(Math.abs(left.yaw-start.yaw)<.000001);
    await relative({n:300,dx:0,dy:18});
    const floor=await sample();assert.ok(floor.pitch< -1.4 && floor.pitch> -Math.PI/2);
    await relative({n:300,dx:0,dy:-18});
    const sky=await sample();assert.ok(sky.pitch>1.4 && sky.pitch<Math.PI/2);
    await relative({n:1,dx:0,dy:20});assert.ok((await sample()).pitch<sky.pitch);
    console.log(mode,turns.toFixed(2),'revolutions each direction; pitch, no idle drift and reversal OK');
  }
  await page.keyboard.press('Alt+Enter');
  await page.waitForFunction(()=>!document.fullscreenElement);await waitLock();
  await page.keyboard.press('Escape');await pause();
  await page.evaluate(()=>document.exitPointerLock());await pause();
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await pause();
  console.log('Esc, external lock loss, blur and resume OK');
  await go(true);await page.waitForSelector('#capture');
  const denied=await sample();
  assert.ok(!denied.locked && !denied.keyboardLook);
  await page.mouse.move(1151,35,{steps:6});await relative({n:100,dx:80,dy:10});
  assert.deepEqual(await sample(),denied);
  await page.evaluate(()=>window.retry=true);
  await page.locator('#capture [data-do=resume]').click();await waitLock();
  await relative({n:5,dx:50,dy:0});assert.ok((await sample()).yaw<denied.yaw-.5);
  assert.deepEqual(errors,[]);
  console.log('PASS',channel,'unbounded mouse look, blocked preview and successful retry');
}finally{await browser.close();}

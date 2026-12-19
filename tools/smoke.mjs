import { chromium } from 'playwright-core';
import { pathToFileURL,fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const channel=process.env.BROWSER||'chrome';
const b=await chromium.launch({channel,headless:true,args:['--enable-unsafe-swiftshader']});
const folder='.test-results/'+channel;
await mkdir(folder,{recursive:true});
try{
  const p=await b.newPage({viewport:{width:1440,height:900}});
  const errors=[],network=[];
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300));});
  p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
  p.setDefaultTimeout(30000);
  const start=Date.now(),click=selector=>p.locator(selector).click();
  const shot=async(name)=>{await p.waitForTimeout(440);await p.screenshot({path:folder+'/'+name+'.jpg',quality:93});};
  await p.goto(pathToFileURL('index.html').href);
  await p.waitForSelector('#play',{timeout:65000});
  console.log('offline startup',Date.now()-start,'ms; debug globals',await p.evaluate(()=>('game'in window)||('runFor'in window)));
  assert.equal(await p.evaluate(()=>window.game||window.runFor),undefined);
  await p.waitForTimeout(1020);
  const sizes=[[1440,900],[1280,720],[1024,768],[920,536],[700,680],[412,870],[1920,1080]];
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    await shot('title-'+width);
    assert.ok(await p.evaluate(()=>['play','.subactions','h1'].every(s=>{
      const r=document.querySelector(s==='play'?'#play':s).getBoundingClientRect();
      return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
    })));
  }
  await click('[data-do=audio]');await click('[data-do=audio]');await click('[data-do=controls]:visible');
  await shot('controls');await click('#controls .back');
  await click('#play');await p.waitForSelector('#intro');await p.waitForTimeout(1281);await p.keyboard.press('Space');
  await p.waitForSelector('#hud');await shot('release-play');
  const stats=async ()=>p.evaluate(async()=>{
    let prev=performance.now(),data=[];
    for(let i=0;i<50;i++){
      await new Promise(requestAnimationFrame);
      const t=performance.now();data.push(t-prev);prev=t;
    }
    data=data.slice(3).sort((a,b)=>a-b);
    return {medianFPS:Math.round(1000/data[23]),slowFPS:Math.round(1000/data[42]),size:[world.width,world.height]};
  });
  console.log('high',await stats());
  await p.keyboard.down('w');await p.waitForTimeout(970);await p.keyboard.up('w');
  await p.keyboard.press('Escape');await p.waitForSelector('#pause');await shot('release-paused');
  await click('#pause [data-do=settings]');
  await p.selectOption('#quality','medium');await click('#settings .back');await click('#pause [data-do=resume]');
  console.log('medium',await stats());
  await p.keyboard.press('Escape');await p.waitForSelector('#pause');await click('#pause [data-do=menu]');
  assert.equal(await p.textContent('#playCaption'),'继续旅程');await shot('release-save');
  // In the window test build the cursor is always free.
  await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>{window.lockTried=true;};});
  await p.reload();await p.waitForSelector('#play');await click('#play');await p.waitForSelector('#hud');
  assert.equal(await p.evaluate(()=>!!window.lockTried||!!document.pointerLockElement),false);
  await p.waitForTimeout(180);
  const marker=()=>p.locator('#marker').evaluate(n=>n.style.transform);
  const first=await marker();
  await p.mouse.move(613,595);await p.mouse.move(722,611,{steps:4});await p.waitForTimeout(200);
  assert.notEqual(first,await marker(),'Window preview could not rotate camera');
  await p.keyboard.press('Escape');await p.waitForSelector('#pause');
  console.log('requests',network,'errors',errors);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('PASS release build',channel);
}finally{await b.close();}

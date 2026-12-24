import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {row} from './river-drive.mjs';

const opts=new Set(process.argv.slice(2)),compact=opts.has('--compact'),tall=opts.has('--tall');
const quality=opts.has('--low')?'low':opts.has('--medium')?'medium':'high';
const base='.test-results/river-'+quality+(compact?'-window':tall?'-portrait':'');
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
await mkdir(base,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=d3d11','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:compact?{width:854,height:490}:tall?{width:430,height:927}:{width:1600,height:900}});
const error=[];
p.on('pageerror',e=>{console.error(e.message);error.push(e.message);});
p.on('console',m=>{if(m.type()==='error'){error.push(m.text().slice(0,512));console.error(error.at(-1));}});
p.on('request',req=>{if(/^https?:/i.test(req.url()))error.push('Unrequested network operation');});
async function run(t,draw=true){return p.evaluate(([t,draw])=>runFor(t,draw),[t,draw]);}
async function shot(name){
  const overflow=await p.evaluate(()=>{
    river.draw();
    return Array.from(document.querySelectorAll('.rv-root button:not([hidden])')).filter(node=>{
      const r=node.getBoundingClientRect();
      return r.width&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1);
    }).map(n=>n.dataset.cmd||n.dataset.hold);
  });
  assert.deepEqual(overflow,[],name+' clipped a control: '+overflow);
  await p.screenshot({path:base+'/'+name+'.jpg',quality:94});
}
const pos=()=>p.evaluate(()=>{const {phase,age,s,x,speed,bumps,passed,answers,marks}=river.q;return {phase,age,s,x,speed,bumps,passed,answers,marks,paused:river.state.paused,look:river.state.lookX}});
try{
  await p.goto(new URL('../tmp/river.html?manual&marks='+(compact?'120':tall?'211':'002')+'&quality='+quality,import.meta.url).href);
  await p.waitForFunction(()=>window.runFor);
  await run(1.55);await shot('welcome');
  assert.equal((await pos()).phase,'ready');
  await p.click('[data-cmd=go]');await run(.016);
  // Holding the central area is not a request to slow down.
  const mid=p.viewportSize();await p.mouse.move(mid.width/2,mid.height/2);
  await p.mouse.down();await run(.12);
  assert.equal(await p.evaluate(()=>river.state.slow),false);
  await p.mouse.up();
  await row(p,shot,true);
  assert.equal(await p.locator('.rv-reel canvas').count(),3);
  for(let i=0;i<3;i++){
    await p.click('[data-cmd=reel'+i+']');await run(2.5);
    assert.equal((await pos()).phase,'review');await p.keyboard.press('Escape');await run(.25);
    assert.equal((await pos()).phase,'ending');
    assert.equal((await pos()).answers.length,3);
  }
  await p.click('[data-cmd=again]');await run(.51);assert.equal((await pos()).phase,'ready');
  await p.keyboard.press('Enter');await run(.561);assert.equal((await pos()).phase,'sail');
  const dim=p.viewportSize(),x=dim.width/2,y=dim.height/2;
  await p.mouse.move(x,y);await p.mouse.down({button:'right'});await p.mouse.move(x-181,y-41);
  await run(.62);assert.ok((await pos()).look<-.28);await shot('look');await p.mouse.up({button:'right'});
  await run(.68);assert.ok(Math.abs((await pos()).look)<.09);
  await p.mouse.move(x*.32,y);await p.mouse.down();await run(.7);
  await p.mouse.up();assert.ok((await pos()).x<-3);
  await p.keyboard.press('Escape');await run(.1);
  await p.click('[data-cmd=restart]');await run(.1);await shot('restart');
  await p.click('[data-cmd=restartYes]');await p.click('[data-cmd=go]');
  for(let n=0;n<200&&(await pos()).phase==='sail';n++)await run(.08,false);
  let q=await pos();assert.equal(q.phase,'hit');await run(.27);await shot('hit');
  await run(1.34);q=await pos();assert.ok(q.s<13);assert.equal(q.bumps,1);
  const baseline=await p.evaluate(()=>river.display.renderer.info.memory);
  for(let i=0;i<4;i++){
    await p.keyboard.press('Escape');await p.click('[data-cmd=restart]');
    await p.click('[data-cmd=restartYes]');await p.click('[data-cmd=go]');
    await run(1.2);
  }
  const final=await p.evaluate(()=>river.display.renderer.info.memory);
  assert.ok(final.geometries<=baseline.geometries+1,'geometries '+JSON.stringify([baseline,final]));
  assert.ok(final.textures<=baseline.textures+2,'textures '+JSON.stringify([baseline,final]));
  assert.deepEqual(error,[]);
  console.log('PASS: pause, slow, steering, review, reel, hits, restart, no network or console errors ',base,final);
}catch(e){console.error(e.stack);console.error(await pos().catch(()=>null));await p.screenshot({path:base+'/error.jpg'}).catch(()=>{});process.exitCode=1;}
finally{await browser.close();}
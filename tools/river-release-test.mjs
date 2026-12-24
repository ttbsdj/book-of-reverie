import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const base='.test-results/river-final';
await mkdir(base,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']});
try{
 const p=await browser.newPage({viewport:{width:1600,height:900}});
 const err=[];
 p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,150));});
 p.on('pageerror',e=>err.push(e.message));
 p.on('request',req=>{if(/^https?:/.test(req.url()))err.push('used network');});
 const path=new URL('../dist/梦隙之书-渡河试玩.html',import.meta.url).href;
 await p.goto(path);
 await p.waitForSelector('[data-cmd=go]');
 assert.equal(await p.evaluate(()=>!!window.river||!!window.game||!!window.runFor),false);
 await p.screenshot({path:base+'/ready.jpg',quality:94});
 await p.click('[data-cmd=go]');
 await p.keyboard.down('a');await p.waitForTimeout(642);await p.keyboard.up('a');
 const result=await p.evaluate(async()=>{
  let counts=0,start=performance.now(),t=start;
  while(t-start<3500){await new Promise(resolve=>requestAnimationFrame(resolve));t=performance.now();counts++}
  return [Math.round(1000*counts/(t-start)),document.querySelector('.rv-root').dataset.mode,getComputedStyle(document.querySelector('.rv-track i')).transform];
 });
 console.log(result);assert.equal(result[1],'sail');
 await p.keyboard.press('Escape');await p.waitForSelector('.rv-root[data-mode=pause]');
 await p.click('[data-cmd=resume]');await p.waitForSelector('.rv-root[data-mode=sail]');
 await p.click('[data-cmd=full]');await p.waitForFunction(()=>!!document.fullscreenElement);
 await p.click('[data-cmd=full]');await p.waitForFunction(()=>!document.fullscreenElement);
 assert.deepEqual(err,[]);console.log('PASS · offline, standalone release first run, steering, pause, fullscreen, no test hooks');
}finally{await browser.close();}
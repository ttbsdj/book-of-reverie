import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {row} from './river-drive.mjs';
import {chapterStart} from '../src/chapters.js';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking','--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200));});
  const base='.test-results/river-encore';await mkdir(base,{recursive:true});
  const shot=async name=>{
    await p.evaluate(()=>game.draw());await p.waitForTimeout(300);await p.screenshot({path:base+'/'+name+'.jpg',quality:93});
  };
  const save=JSON.stringify(chapterStart('harbour'));
  const load=()=>p.waitForFunction(()=>window.game&&window.runFor);
  await p.goto(new URL('../tmp/debug.html?manual',import.meta.url).href);await load();
  await p.click('#selectChapter');assert.ok(await p.locator('#riverEncore').isHidden());
  await p.evaluate(data=>localStorage.setItem('reverie.v1.save',data),save);
  await p.reload();await load();await p.click('#selectChapter');await shot('encore');
  await p.click('#riverEncore');await p.evaluate(()=>runFor(.4));
  await row(p,shot,true);await p.click('.rv-root [data-cmd=leave]');
  const state=await p.evaluate(()=>[localStorage.getItem('reverie.v1.save'),game.phase,game.modal,!!game.activity]);
  assert.deepEqual(state,[save,'title','chapters',false]);
  await p.setViewportSize({width:854,height:490});await shot('encore-small');
  await p.click('#riverEncore');await p.keyboard.press('Escape');
  await p.click('[data-cmd=exit]');await p.click('[data-cmd=exitYes]');
  await p.keyboard.press('Escape');await p.evaluate(()=>runFor(.5));await shot('title');
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')),save);
  assert.deepEqual(errors,[]);
  console.log('PASS · replay after legacy clear at two window sizes, returning to chapters, main save unchanged');
}finally{await browser.close();}
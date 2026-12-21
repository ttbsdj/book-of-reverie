import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {tourAreas,tourStart} from '../src/tour.js';
import {restore,AREAS} from '../src/story.js';
import {districts,sea} from '../src/sea-progress.js';

const folder='.test-results/tour';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:{width:940,height:542}});
const errors=[];
p.setDefaultTimeout(65000);
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512));});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
try{
  await p.addInitScript(()=>{
    localStorage.setItem('reverie.v1.save','ordinary');
    localStorage.setItem('reverie.v1.chapters','not-a-tour');
    localStorage.setItem('reverie.v1.tour.prefs',JSON.stringify({quality:'low',muted:true}));
  });
  await p.goto(pathToFileURL('dist/梦隙之书-全关卡试玩.html').href);
  await p.locator('#selectChapter').waitFor({state:'visible'});
  assert.equal(await p.evaluate(()=>Boolean(window.game||window.runFor)),false);
  await p.screenshot({path:folder+'/title.jpg'});
  const entries=tourAreas();
  for(const [i,key] of entries.entries()){
    const start=tourStart(key);
    assert.deepEqual(restore(JSON.stringify(start)),start);
    await p.click('#selectChapter');
    const menu=await p.locator('#chapterList button').evaluateAll(nodes=>nodes.map(n=>n.dataset.area));
    assert.deepEqual(menu,entries);
    const row=p.locator('#chapterList button[data-area="'+key+'"]');
    if(i===0||i===entries.length-1){
      await row.scrollIntoViewIfNeeded();
      await p.waitForTimeout(286);
      await p.screenshot({path:folder+'/chapter-'+i+'.jpg'});
    }
    await row.click();
    if(key==='room'||key==='tunnel')await p.keyboard.press('Space');
    await p.locator('#hud').waitFor({state:'visible'});
    const title=start.area==='ocean'?districts[sea(start).zone]:AREAS[start.area].name;
    assert.equal((await p.textContent('#areaName')).trim(),title);
    assert.equal(await p.evaluate(()=>!!document.pointerLockElement),false);
    await p.keyboard.press('Escape');await p.click('#pause [data-do=menu]');
    assert.deepEqual(errors,[]);
    console.log('tour',title);
  }
  const stored=await p.evaluate(()=>['save','chapters','tour.save','tour.chapters'].map(k=>localStorage.getItem('reverie.v1.'+k)));
  assert.deepEqual(stored,['ordinary','not-a-tour',null,null]);
  console.log('PASS · all '+entries.length+' local review routes, saves isolated, unlocked mouse, no network');
}catch(err){
  console.error(err.message.slice(0,1100),errors.slice(0,2));
  await p.screenshot({path:folder+'/error.jpg'}).catch(()=>{});process.exitCode=1;
}finally{await browser.close();}

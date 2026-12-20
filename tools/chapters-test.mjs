import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {chapterStart,visitedAreas} from '../src/chapters.js';

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const out='.test-results/chapters';
const source=new URL('../tmp/'+(process.argv[2]||'debug')+'.html?manual',import.meta.url);
const main='reverie.v1.save',history='reverie.v1.chapters';
const raw=JSON.stringify(chapterStart('ocean'));
const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
const read=k=>p.evaluate(k=>localStorage.getItem(k),k);
const shot=async name=>{
  await p.evaluate(()=>game.draw());
  await p.screenshot({path:out+'/'+name+'.jpg',quality:91});
};
const menu=async()=>{
  await p.keyboard.press('Escape');
  await p.click('#pause [data-do="menu"]');
};
const run=t=>p.evaluate(t=>runFor(t,false),t);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250));});
try{
  await mkdir(out,{recursive:true});
  await p.goto(source.href);
  await p.click('#selectChapter');
  assert.equal(await p.locator('#chapterList button').count(),0);
  await p.keyboard.press('Escape');
  await p.click('#trial');await menu();
  assert.equal(await read(history),null);
  await p.click('#play');await p.keyboard.press('Space');await run(.1);await menu();
  const first=await read(main);
  assert.equal(await read(history),JSON.stringify('room'));
  await p.click('#selectChapter');
  assert.equal(await p.locator('#chapterList button').count(),1);
  await p.click('#chapterList [data-area="room"]');await p.keyboard.press('Space');
  const goToGarden=()=>p.evaluate(()=>{
    for(const action of ['take','place','open'])game.change(action);
    game.transfer('enter');runFor(2.1,false);
    return game.state.area;
  });
  assert.equal(await goToGarden(),'garden');
  await menu();
  assert.equal(await read(history),JSON.stringify('room'));
  assert.equal(await read(main),first);
  await p.click('#play');
  assert.equal(await goToGarden(),'garden');
  assert.equal(await read(history),JSON.stringify('garden'));
  await p.evaluate(()=>{game.transfer('return');runFor(2.1,false);});
  await menu();await p.click('#selectChapter');
  assert.equal(await p.locator('#chapterList button').count(),2);
  assert.equal(JSON.parse(await read(main)).area,'room');
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[main,raw]);
  await p.reload();
  await p.waitForSelector('#selectChapter');
  await shot('title');
  await p.click('#selectChapter');
  await shot('index');
  await p.setViewportSize({width:360,height:640});await shot('narrow');
  await p.keyboard.press('Escape');await shot('narrow-title');
  await p.setViewportSize({width:812,height:375});
  await p.click('#selectChapter');await shot('short');
  assert.equal(await p.locator('#chapterList button').count(),7);
  await p.keyboard.press('Escape');
  for(const area of visitedAreas(null,'ocean').reverse()){
    await p.click('#selectChapter');
    await p.click('#chapterList button[data-area="'+area+'"]');
    if(area==='room'||area==='tunnel')await p.keyboard.press('Space');
    await run(.14);
    assert.deepEqual(await p.evaluate(()=>[game.phase,game.trial,game.state.area]),['play',true,area]);
    assert.equal(await p.isVisible('#replayHint'),true);
    await menu();
    assert.equal(await read(main),raw);
  }
  await p.click('#play');await run(.11);
  assert.deepEqual(await p.evaluate(()=>[game.trial,game.state.area]),[false,'ocean']);
  await menu();await p.click('#new');await p.click('[data-do="restart"]');
  await p.keyboard.press('Space');await run(.1);
  await p.reload();await p.click('#selectChapter');
  assert.equal(await p.locator('#chapterList button').count(),7);
  assert.equal(JSON.parse(await read(main)).area,'room');
  assert.equal(await read(history),JSON.stringify('ocean'));
  assert.deepEqual(errors,[]);
  console.log('PASS empty index, trial isolation, old save, seven chapter replays, continue and restart');
}finally{await browser.close();}

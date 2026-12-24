// First-person route through the later chapters. Walk around the colliders,
// aim the same ray as the player, then operate the actual DOM and key bindings.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';

import {pathfinder} from './walk.mjs';
import {chapterStart} from '../src/chapters.js';
import {tourStart} from '../src/tour.js';
import {restore,step} from '../src/story.js';

const lock=process.argv.includes('--lock'),compact=process.argv.includes('--compact');
const args=process.argv.slice(2).filter(k=>!k.startsWith('--'));
const out='.test-results/folio'+(lock?'-lock':'')+(compact?'-compact':'');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await browser.newPage({viewport:compact?{width:854,height:490}:{width:1280,height:720}});
p.setDefaultTimeout(30000);p.setDefaultNavigationTimeout(80000);
const source=new URL('../tmp/debug.html?manual'+(lock?'&locktest':''),import.meta.url);
const ready=async()=>{
  if(lock)await p.waitForFunction(()=>game.locked&&!game.modal,{}, {timeout:5000});
  else assert.ok(await p.evaluate(()=>!document.pointerLockElement&&!game.modal));
};
const walk=pathfinder(p);
const errors=[];
p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));errors.push(m.text());}});
const run=(t,draw=false)=>p.evaluate(([t,draw])=>runFor(t,draw),[t,draw]);
const read=()=>p.evaluate(()=>game.state);
const leaf=async()=>(await read()).leaf;
const snap=async(name,draw=true)=>{
  if(draw)await p.evaluate(()=>game.draw());
  const panel=await p.evaluate(()=>document.querySelector('.folio-page article')?.getBoundingClientRect().toJSON());
  if(panel)assert.ok(panel.x>=0&&panel.x+panel.width<=p.viewportSize().width+1,name+' overflows horizontally');
  await p.waitForTimeout(295);
  await p.screenshot({path:out+'/'+name+'.jpg',quality:92});
};
const checkpoint=async area=>{
  const s=await read();
  assert.equal(s.area,area);
  assert.deepEqual(s,restore(JSON.stringify(s)));
  const latest=await p.evaluate(()=>JSON.parse(localStorage.getItem('reverie.v1.save')));
  assert.deepEqual(latest,s);
  console.log('save OK',area);
};
const reload=async area=>{
  const s=await read();
  await checkpoint(area);await p.reload();await p.waitForFunction(()=>!!window.game);
  const beforeLoad=await p.evaluate(()=>[game.saved?.area,JSON.parse(localStorage.getItem('reverie.v1.save'))?.area]);
  assert.deepEqual(beforeLoad,[area,area]);
  await p.click('#play');await run(.25);
  assert.deepEqual(await read(),s);
};
const use=async(id,key='e',at=null)=>{
  if(Array.isArray(key)){at=key;key='e';}
  await ready();
  await walk(id,at);
  if(key==='click'&&lock){await p.mouse.down();await p.mouse.up();}
  else if(key==='click')await p.dispatchEvent('#world','mousedown',{button:0});
  else await p.keyboard.press(key);
  await run(1.4);
};
const click=(id,at)=>use(id,'click',at);
const close=async()=>{await p.keyboard.press('Escape');await run(.14);};
const untilNext=async()=>{
  for(let i=0;i<24&&await p.locator('#nextLine').count();i++)await p.click('#nextLine');
  await run(.15);
};
async function depth(){
  await use('compartment');await p.click('#toHarbour');await run(2.5);
  await checkpoint('harbour');
}
async function harbour(){
  await run(9);await snap('04-arrive');
  await ready();await p.keyboard.press('j');await snap('04-journal',false);
  assert.match(await p.innerText('.j-words'),/长椅/);
  assert.doesNotMatch(await p.innerText('.j-words'),/外堤/);
  await p.click('#jFirst');assert.match(await p.innerText('.j-words'),/明早九点/);
  await p.keyboard.press('ArrowRight');assert.match(await p.innerText('.j-words'),/两支铅笔/);
  await p.keyboard.press('j');await ready();
  await click('portrait');await p.click('#reversePrint');await p.click('#reversePrint');
  assert.equal((await leaf()).portrait,1);
  await click('bench');assert.equal((await leaf()).map,false);
  await use('yellow','e',[-.6,10.59]);
  await click('weather',[-.88,10.272]);
  assert.equal((await leaf()).rain,true);assert.equal((await leaf()).portrait,2);
  await click('portrait');await snap('04-photo',false);await p.click('#reversePrint');
  assert.match(await p.textContent('.script'),/重拍一次/);await close();
  await use('hitch');
  await click('weather');
  assert.equal((await leaf()).lock,true);
  await use('fruit','e',[1.55,8.026]);
  assert.equal((await leaf()).cart,true);
  await reload('harbour');
  await use('yellow','e',[2.455,10.711]);
  await use('left');
  await click('weather',[-.606,9.112]);
  assert.equal((await leaf()).right,true);
  assert.equal((await leaf()).left,true);
  await reload('harbour');
  await use('yellow');
  await ready();await walk('bench',[-.22,-5.55]);await snap('04-waiting');
  assert.ok(await p.evaluate(()=>game.w.scene.getObjectByName('小满 · 九岁').visible));
  await use('bench');
  await p.click('#mapOne');await run(3);
  assert.equal((await leaf()).map,false);
  for(const i of [2,8])await p.click('[data-stop="'+i+'"]');
  await p.click('#checkWalk');assert.equal((await leaf()).map,false);
  await snap('04-wrong-bridge',false);await close();await use('bench');
  await p.click('#clearWalk');
  for(const i of [1,4,6,8])await p.click('[data-stop="'+i+'"]');
  await p.click('#checkWalk');await run(2);
  assert.equal((await leaf()).map,true);
  await snap('04-map',false);
  await close();await reload('harbour');
  await click('foldedBird');await run(1.1);
  await checkpoint('theatre');
}

async function theatre(){
  await run(9);await snap('05-arrive');
  await click('paperGirl');await untilNext();
  assert.ok((await leaf()).wish);
  await use('frontSeat');assert.ok((await leaf()).paper);
  await click('spot');await p.click('#cut');assert.ok(!(await leaf()).copy);
  await p.click('#assist');await p.click('#assist');await p.click('#cut');
  assert.ok(!(await leaf()).copy);
  const adjust=async(selector,value)=>p.locator(selector).evaluate((el,value)=>{
    el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  await adjust('#align',62);await close();
  await click('spot');assert.equal(await p.inputValue('#align'),'62');
  await adjust('#size',34);await snap('05-copy',false);await p.click('#cut');await run(.1);
  assert.ok((await leaf()).copy);
  await use('paperGirl');
  assert.equal((await leaf()).girl,'hand');
  await use('frontSeat');await untilNext();assert.equal((await leaf()).girl,'seat');
  await click('sideSeam');assert.ok((await leaf()).seam);
  await click('spot');
  await adjust('#align',38);await adjust('#size',80);
  await p.click('#cut');assert.ok(!(await leaf()).cut);
  await p.keyboard.press('e');await p.keyboard.press('e');
  await p.click('#cut');assert.ok(!(await leaf()).cut);
  await p.keyboard.press('r');await snap('05-door',false);await p.click('#cut');await run(.26);
  await checkpoint('theatre');
  assert.ok((await leaf()).cut);
  await use('sideSeam');await run(1.5);
  await checkpoint('snow');
}
async function snow(){
  await run(9);await snap('06-arrive');
  await click('receiver');assert.equal((await leaf()).records,4);
  await use('row2');
  await click('ear2',[-6.44,4.124]);assert.equal((await leaf()).records,6);
  await use('row1');
  await click('ear1',[6.49,4.018]);assert.equal((await leaf()).records,7);
  await reload('snow');
  await click('archiveLog');await snap('06-log',false);await close();
  await use('row0');await click('ear0',[-6.44,1.407]);await untilNext();
  assert.ok((await leaf()).quiet);
  await use('lens');assert.ok((await leaf()).screen);
  await use('written');await p.click('#inkCheck');assert.ok(!(await leaf()).lit);
  await p.click('[data-hear="2"]');await p.click('#hearAll');
  for(const i of [0,2,1,3])await p.click('[data-tape="'+i+'"]');
  for(const [i,v] of [0,1,2].entries())await p.selectOption('[data-change="'+i+'"]',String(v));
  await p.click('#inkCheck');assert.ok(!(await leaf()).lit);await snap('06-evidence',false);
  for(const [i,v] of [2,1,0].entries())await p.selectOption('[data-change="'+i+'"]',String(v));
  await p.click('#inkCheck');await snap('06-ink',false);await untilNext();assert.ok((await leaf()).lit);
  await checkpoint('snow');
  await use('printerGate');await run(1.093);
  await checkpoint('press');
}

async function press(){
  await run(9);await snap('07-arrive');
  await click('typecase');await p.click('#notBlock');
  assert.equal((await leaf()).negative,false);
  await p.click('#notBlock');await p.click('#quoteL');await snap('07-proof',false);
  await p.click('#leaveProof');await use('phone');assert.equal((await leaf()).quotes,1);
  await click('typecase',[-.977,3.966]);await p.click('#quoteR');await p.click('#leaveProof');
  await use('phone');assert.equal((await leaf()).quotes,3);
  await use('phone');await close();assert.equal((await leaf()).heard,false);
  await use('phone');for(let i=0;i<6;i++)await p.click('#nextLine');
  await snap('07-together',false);await untilNext();assert.equal((await leaf()).heard,true);
  await click('signature',[.078,-.663]);
  for(let i=0;i<6;i++)await p.click('[data-scrap="'+i+'"][data-bin="print"]');
  await p.click('#previewPage');assert.equal((await leaf()).signed,false);await snap('07-privacy',false);
  for(const [i,v] of [[1,'return'],[2,'keep'],[4,'return'],[5,'keep']])await p.click('[data-scrap="'+i+'"][data-bin="'+v+'"]');
  await p.click('#previewPage');await p.click('#reviewProof');
  assert.equal(await p.locator('.proof-reasons>div').count(),6);
  assert.equal((await leaf()).signed,false);
  await snap('07-reasons',false);await p.click('#againLayout');await p.click('#previewPage');
  assert.ok(await p.locator('.proof-reasons').isHidden());
  await snap('07-ship',false);await p.click('#signPage');await run(.278);
  await use('pen',[1.67,-1.087]);assert.equal((await leaf()).pen,true);
  await use('signboard',[-4.876,.298]);await untilNext();await run(2.42);
  assert.ok((await leaf()).authors);await reload('press');
  await use('seatWord');await p.click('#giveSeat');await p.click('#remainSeated');
  await p.click('#copyWindow');assert.equal((await leaf()).bookmark,true);
  await use('blankWall');assert.ok((await leaf()).window);
  await snap('07-morning');await checkpoint('press');
  await use('blankWall');await run(1.23);await checkpoint('dawn');
}
async function dawn(){
  await run(9);await snap('08-arrive');
  await use('plate');await snap('08-talk',false);await untilNext();await run(1.84);assert.ok((await leaf()).shared);
  await snap('08-breakfast');await click('drawing');
  await p.click('#unroll');await run(1.45);await snap('08-paper',false);
  await run(2.3);await snap('08-reveal',false);await p.click('#unroll');
  await snap('08-edit',false);
  assert.equal(await p.locator('#exportFilm').isDisabled(),true);
  await p.click('#withoutInterview');
  assert.equal((await leaf()).interview,undefined);
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.getAttribute('#withInterview','aria-pressed'),'true');
  await snap('08-interview',false);await p.click('#exportFilm');await run(2.04);
  assert.equal((await leaf()).interview,true);
  assert.ok((await leaf()).screening);assert.ok(!(await leaf()).finished);await checkpoint('dawn');
  await snap('08-cinema');await use('startFilm');assert.ok((await leaf()).projecting);await reload('dawn');
  await snap('08-desktop');await use('ourSeat',[1.517,.875]);await run(1.8);
  await snap('08-woods');await close();assert.equal((await leaf()).finished,false);
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.story-film')),null);
  await ready();await snap('08-seat');await use('ourSeat',[1.517,.875]);await run(9.04);
  await snap('08-underwater');await run(12.4);
  assert.equal(await p.textContent('.projected-film small'),'银幕上的爸爸　·　昨天');
  await snap('08-cut');await run(2.83);
  assert.ok((await leaf()).finished);
  await snap('08-final',false);await checkpoint('dawn');
  assert.match(await p.innerText('.end-of-show'),/这句你也留啦/);
  await p.click('#recut');await p.click('#withoutInterview');await snap('08-cut-black',false);
  await p.keyboard.press('e');
  assert.equal((await leaf()).interview,false);
  await run(23.7);
  assert.equal(await p.textContent('.projected-film small'),'身旁的爸爸');
  await snap('08-black');await run(2.12);
  assert.match(await p.innerText('.end-of-show'),/三遍都叫我看镜头/);
  await snap('08-another',false);await checkpoint('dawn');
  await p.click('#readEnd');
  assert.equal(await p.textContent('#jStory'),'全片回顾');
  assert.equal(await p.locator('.folio-page').count(),1);
  assert.match(await p.innerText('.j-words'),/鞋盒[\s\S]*笑场[\s\S]*录音[\s\S]*银幕/);
  await snap('08-retrospective',false);
  await p.click('#jNotes');await p.keyboard.press('ArrowLeft');
  assert.equal(await p.getAttribute('.j-picture','alt'),'长大后的小满与爸爸分一个苹果。');
  await p.keyboard.press('j');await ready();await reload('dawn');
  await ready();await p.keyboard.press('j');
  assert.match(await p.innerText('.j-words'),/银幕/);
  await p.keyboard.press('j');await ready();
  await click('ourSeat',[1.517,.875]);await p.keyboard.press('Space');await p.click('#againFilm');await run(3);
  await p.click('#filmSkip');assert.match(await p.innerText('.end-of-show'),/三遍都叫我看镜头/);await p.click('#toMain');
  assert.equal(await p.textContent('#playCaption'),'重温尾声');
  assert.ok(await p.isVisible('#play + #storyFilm'));
  const titleAudio=await p.evaluate(()=>game.audio.ctx?.state);
  await p.click('#storyFilm');
  await p.waitForFunction(()=>document.getElementById('featureFilm').currentTime>.1);
  if(titleAudio==='running')await p.waitForFunction(()=>game.audio.ctx.state==='suspended');
  const frozen=await p.evaluate(()=>game.time);
  await run(.5);
  assert.equal(await p.evaluate(()=>game.time),frozen);
  await p.keyboard.press('Escape');
  if(titleAudio==='running')await p.waitForFunction(()=>game.audio.ctx.state==='running');
  assert.ok(await p.isVisible('#play'));
  assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.story-film')),'true');
  await p.click('#selectChapter');assert.equal(await p.locator('#chapterList button').count(),12);
  await snap('08-chapters',false);
}
const chapters={depth,harbour,theatre,snow,press,dawn};
const start=args[0]||'depth';
try{
 await p.addInitScript(s=>{
   if(localStorage.getItem('reverie.v1.save'))return;
   localStorage.setItem('reverie.v1.save',JSON.stringify(s));
   localStorage.setItem('reverie.v1.prefs',JSON.stringify({quality:'medium',muted:true}));
 },start==='depth'?step(tourStart('sea-depth'),'depart'):chapterStart(start));
 await p.goto(source.href);await p.waitForFunction(()=>!!window.game);
 await p.click('#play');await run(.36);
 for(const chapter of Object.keys(chapters).slice(Object.keys(chapters).indexOf(start))){
   await chapters[chapter]();
   if(chapter===args[1])break;
 }
 assert.deepEqual(errors,[]);
 console.log('Folio first person tests passed');
}catch(error){
 console.log(await p.evaluate(()=>[game.phase,game.modal,game.state?.area,game.state?.leaf,game.pilot?.pos,game.pilot?.aimed?.id]));
 await snap('failure',false).catch(()=>{});throw error;
}finally{await browser.close()}

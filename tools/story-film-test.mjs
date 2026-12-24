import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {chapterStart} from '../src/chapters.js';
import {restore,step} from '../src/story.js';

const target=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const out='.test-results/movie';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
const context=await browser.newContext({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce'});
const p=await context.newPage(),errors=[],requests=[];
p.setDefaultTimeout(20000);
p.setDefaultNavigationTimeout(80000);
p.on('pageerror',err=>errors.push(err.message));
p.on('request',r=>{if(r.resourceType()==='media')requests.push(r.url());});
const db='reverie.v1.save',mark='reverie.v1.story-film';
const ready=()=>p.waitForSelector('#play',{state:'visible'});
const opened=()=>p.waitForFunction(()=>{const m=document.getElementById('featureFilm');return !m.paused&&m.currentTime>.12&&m.readyState>=2;});
const closed=async()=>{
  await p.waitForSelector('#cinemaPlayer',{state:'hidden'});
  assert.ok(await p.isVisible('#storyFilm'));
  assert.ok(await p.evaluate(()=>{const f=document.getElementById('featureFilm');return f.paused&&!f.hasAttribute('src')&&document.activeElement.id==='storyFilm'&&!document.getElementById('title').inert;}));
};
const run=async s=>{
  await p.evaluate(([db,s])=>{
    localStorage.clear(); localStorage.setItem(db,JSON.stringify(s));
    localStorage.setItem('reverie.v1.prefs',JSON.stringify({quality:'low',motion:false,volume:37,muted:true}));
  },[db,s]);
  await p.reload();await ready();
};
const sample=()=>p.evaluate(()=>{const f=document.getElementById('featureFilm');return [f.currentTime,f.paused,f.volume,f.muted,f.duration,f.videoWidth,f.videoHeight,f.error?.message];});
const storage=()=>p.evaluate(()=>Object.entries(localStorage).sort());
const entry=async label=>{
  const button=p.locator('#storyFilm'),play=p.locator('#play');
  assert.ok(await button.isVisible(),label);
  const a=await play.boundingBox(),b=await button.boundingBox();
  assert.ok(b.y>a.y+a.height-1&&Math.abs(a.x-b.x)<1,'button directly under replay');
  const blocked=await p.evaluate(()=>['#play','#storyFilm','#new','#selectChapter','#trial','.subactions button'].flatMap(k=>{
    const e=document.querySelector(k),b=e.getBoundingClientRect();
    const n=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
    return b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&e.contains(n)?[]:[{k,rect:b.toJSON(),hit:n?.outerHTML.slice(0,64)}];
  }));
  assert.deepEqual(blocked,[],label+' controls on screen');
  await p.screenshot({path:out+'/'+label+'.jpg',quality:90});
};
try{
  await p.goto(target);await ready();
  assert.ok(await p.isHidden('#storyFilm'));
  await p.evaluate(()=>document.getElementById('storyFilm').click());
  assert.ok(await p.isHidden('#cinemaPlayer'));
  const breakfast=chapterStart('dawn');
  const hall=step(step(step(breakfast,'slice'),{type:'splice',interview:false}),'cinema');
  const pending=step(hall,'project');
  assert.ok(restore(JSON.stringify(pending))?.leaf.projecting);
  await run(pending);
  assert.ok(await p.isHidden('#storyFilm'));
  assert.equal(await p.textContent('#playCaption'),'继续旅程');
  const legacy={...breakfast,leaf:{shared:true,finished:true}};
  await run(legacy);
  assert.ok(await p.isVisible('#storyFilm'));
  await run(step(pending,'curtain'));
  assert.equal(await p.textContent('#playCaption'),'重温尾声');
  assert.ok(await p.isVisible('#play + #storyFilm'));
  assert.deepEqual(requests,[],'no film requests until clicked');
  await p.waitForTimeout(1020);
  for(const [w,h,name] of [[1366,768,'title'],[854,490,'compact'],[720,405,'small'],[390,844,'portrait'],[1280,720,'wide']]){
    await p.setViewportSize({width:w,height:h});
    await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
    await entry(name);
  }
  const before=await storage();
  console.log('PASS locked before credits, both old and new completed saves, layouts and lazy load');
  await p.click('#storyFilm');await opened();
  const data=await sample();
  assert.equal(data[2],.37);assert.equal(data[3],true);
  assert.ok(Math.abs(data[4]-502.917)<.04&&data[5]===1920&&data[6]===1080);
  assert.ok(requests.length&&requests.every(x=>x.startsWith('file:')&&x.endsWith('/media/last-show.mp4')));
  await p.keyboard.press('Space');
  assert.ok((await sample())[1]);
  await p.keyboard.press('ArrowRight');
  await p.waitForFunction(()=>document.getElementById('featureFilm').currentTime>=5);
  await p.click('#filmSound');assert.equal((await sample())[3],false);
  await p.locator('#filmVolume').fill('68');
  assert.equal((await sample())[2],.68);
  await p.locator('#filmProgress').fill('322.2');
  await p.waitForFunction(()=>{const f=document.getElementById('featureFilm');return !f.seeking&&f.currentTime>322&&f.readyState>=2;});
  await p.screenshot({path:out+'/pause.jpg',quality:94});
  await p.click('#toggleFilm');await opened();
  await p.mouse.move(580,343);
  await p.waitForSelector('#cinemaPlayer.quiet');
  await p.screenshot({path:out+'/screen.jpg',quality:94});
  await p.mouse.move(700,151);await p.click('#leaveFilm');await closed();
  assert.deepEqual(await storage(),before);
  console.log('PASS pause, volume, seek, controls, return and save isolation');
  await p.click('#storyFilm');await opened();
  assert.ok((await sample())[0]<4);
  if(await p.isVisible('#filmFull')){
    await p.click('#filmFull');
    await p.waitForFunction(()=>document.fullscreenElement===document.documentElement);
    await p.waitForFunction(()=>document.getElementById('filmFullIcon').getAttribute('href')==='#shrink');
    await p.keyboard.press('f');
    await p.waitForFunction(()=>!document.fullscreenElement);
  }
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.ok((await sample())[1],'pause when deactivated');
  await p.click('#featureFilm');await opened();
  await p.keyboard.press('m');assert.equal((await sample())[3],false);
  await p.keyboard.press('Escape');await closed();
  await p.reload();await ready();await p.click('#storyFilm');await opened();
  await p.evaluate(()=>{const v=document.getElementById('featureFilm');v.currentTime=v.duration-.52;});
  await closed();assert.deepEqual(await storage(),before);
  console.log('PASS full screen, blur, mute, Esc, replay, reload and natural ended event');
  // Simulate a player opening the HTML without extracting the media folder.
  // Only redirect the first attempt. Retry must use the real file again.
  await p.evaluate(()=>{
    const f=document.getElementById('featureFilm');
    Object.defineProperty(f,'src',{configurable:true,set(){
      delete this.src;
      this.src='media/missing-fixture.mp4';
    }});
  });
  await p.click('#storyFilm');
  await p.waitForSelector('#retryFilm');
  assert.match(await p.innerText('#filmNote'),/完整解压.*media/);
  await p.click('#retryFilm');await opened();
  assert.ok(await p.isHidden('#filmFeedback'));
  await p.click('#leaveFilm');await closed();
  assert.deepEqual(await storage(),before);
  console.log('PASS missing media message and retry');
  await p.click('#new');await p.click('[data-do=restart]');
  await p.reload();await ready();
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),mark),'true');
  assert.equal(await p.textContent('#playCaption'),'开始游戏');
  assert.ok(await p.isVisible('#storyFilm'));assert.deepEqual(errors,[]);
  console.log('PASS independent unlock after main reset, zero uncaught errors');
}catch(e){
  console.log(await sample().catch(()=>null),errors,requests.slice(-1));
  await p.screenshot({path:out+'/error.jpg',quality:88}).catch(()=>{});throw e;
}finally{await browser.close();}

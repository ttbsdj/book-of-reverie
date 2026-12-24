import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const {version}=JSON.parse(await readFile('package.json','utf8'));
const folder='.test-results/story';
await mkdir(folder,{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720},offline:true});
p.setDefaultTimeout(25000);p.setDefaultNavigationTimeout(80000);
const errors=[];
p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message);});
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
const shot=async name=>{await p.waitForTimeout(390);await p.screenshot({path:folder+'/'+name+'.jpg',quality:92})};
const books=['#prologue','#hud','#photoCheck','#archiveName','#hud','#mapOne','#inkCheck','#nextLine','#nextLine','#hud'];
try{
  await p.addInitScript(()=>{
    for(const key of ['save','chapters','tour.save','prefs'])localStorage.setItem('reverie.v1.'+key,'keep');
    localStorage.setItem('reverie.v1.story-preview.prefs',JSON.stringify({quality:'medium',muted:true}));
  });
  await p.goto(pathToFileURL('dist/梦隙之书-v'+version+'-故事试玩.html').href);
  await p.waitForSelector('#play');
  assert.equal(await p.textContent('#playCaption'),'读故事，玩片段');
  await shot('title');
  await p.click('#play');await p.waitForSelector('#storyNext');
  const n=await p.locator('[data-reel]').count();
  assert.equal(n,10);
  await shot('read');
  for(let i=0;i<n;i++){
    await p.click('[data-reel="'+i+'"]');
    assert.equal(await p.getAttribute('[aria-current=true]','data-reel'),String(i));
    assert.ok(await p.evaluate(()=>document.querySelector('.screening-slot img').naturalWidth>=1200));
    assert.ok(await p.evaluate(()=>document.querySelector('.reel-review').scrollWidth<=innerWidth));
    await p.click(i===9?'#storyNext':'#tryScene');
    if([2,5,6,7,8].includes(i)){
      await p.waitForSelector('#prompt',{timeout:12000});await shot('aim'+i);
      await p.keyboard.press('e');
    }
    await p.waitForSelector(books[i],{timeout:14000});
    await shot('jump'+i);await p.keyboard.press('p');await p.waitForSelector('#storyNext');
    assert.equal(await p.getAttribute('[aria-current=true]','data-reel'),String(i));
    assert.equal(await p.evaluate(()=>Boolean(window.game||window.runFor||document.pointerLockElement)),false);
    console.log('Story',i,books[i],await p.locator('#reelPart').textContent());
  }
  await p.click('#tryScene');await p.waitForSelector('#exportFilm');
  assert.ok(await p.locator('#exportFilm').isDisabled());
  await p.click('#withoutInterview');await p.click('#exportFilm');await p.waitForSelector('#prompt');
  await p.keyboard.press('p');await p.waitForSelector('#storyNext');
  assert.equal(await p.getAttribute('[aria-current=true]','data-reel'),'9');
  for(const [width,height] of [[854,490],[1366,768],[1920,1080],[390,844]]){
    await p.setViewportSize({width,height});await p.click('[data-reel="6"]');
    await shot('read-'+width);
    const dims=await p.evaluate(()=>[...document.querySelectorAll('[data-reel]')].map(b=>{
      b.click();const el=document.querySelector('.reel-review');
      return [el.scrollWidth-innerWidth,Math.round(el.querySelector('footer').getBoundingClientRect().bottom-innerHeight)];
    }));
    console.log('Story layout',width,height,JSON.stringify(dims));
    assert.ok(dims.every(([x,y])=>x<=0&&y<=0));
  }
  await p.setViewportSize({width:1280,height:720});await p.keyboard.press('Escape');
  await p.click('#trial');await p.waitForSelector('#prompt');await p.keyboard.press('e');
  await p.waitForFunction(()=>document.querySelector('#hud').textContent.includes('坐到爸爸身边'));
  await p.keyboard.press('p');await p.waitForSelector('#storyNext');await p.keyboard.press('Escape');
  await p.click('#selectChapter');assert.equal(await p.locator('#chapterList button').count(),18);
  assert.deepEqual(await p.evaluate(()=>['save','chapters','tour.save','prefs','story-preview.save','story-preview.chapters'].map(k=>localStorage.getItem('reverie.v1.'+k))),['keep','keep','keep','keep',null,null]);
  assert.deepEqual(errors,[]);
  console.log('PASS 10/10 playable story jumps, editing, 18 replays, 4 layouts, no network, no save changes, no debug, no pointer lock');
}catch(e){
  console.error(e,errors);
  await shot('error').catch(()=>{});process.exitCode=1;
}finally{await b.close()}

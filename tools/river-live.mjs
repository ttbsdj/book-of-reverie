// A real-time acceptance run of a production file using only its visible
// progress bar and keyboard controls. This driver is not part of the game.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {chapterStart} from '../src/chapters.js';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const full=process.argv.includes('--full');
const base='.test-results/live'+(full?'-main':'-demo');
await mkdir(base,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking']});
const p=await browser.newPage({viewport:{width:1536,height:864}});
const problems=[];
p.on('pageerror',e=>problems.push(e.message));
p.on('request',req=>{if(/^https?:/i.test(req.url()))problems.push('unexpected network');});
p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,250));});
const press=key=>p.keyboard.press(key);
const saved=JSON.stringify(chapterStart('harbour'));
const snap=async label=>p.screenshot({path:base+'/'+label+'.jpg',quality:95});
try{
 if(full)await p.addInitScript(save=>localStorage.setItem('reverie.v1.save',save),saved);
 await p.goto(new URL(full?'../index.html':'../dist/梦隙之书-渡河试玩.html',import.meta.url).href);
 if(full){await p.click('#selectChapter');await p.waitForTimeout(368);await snap('menu');await p.click('#riverEncore');}
 else await p.click('[data-cmd=go]');
 await p.waitForSelector('.rv-root[data-mode=sail]');
 assert.equal(await p.evaluate(()=>!!window.game||!!window.river||!!window.runFor),false);
 await p.evaluate(()=>{
  const root=document.querySelector('.rv-root'),progress=document.querySelector('.rv-track i');
  const tell=(type,code)=>document.dispatchEvent(new KeyboardEvent(type,{code,key:code==='KeyD'?'d':'a',cancelable:true,bubbles:true}));
  let last=0,key='',x=0,v=0,mode='sail',start=performance.now(),n=0;
  const trace=window.raceTrace={m:0,bumps:0,fps:[],secs:0,events:[],segments:[],cueText:[],done:false};
  const whirl=[[75,3.95,4.35],[207,-6.74,4.08],[246,.22,4.56],[378,-5.46,4.5],[378,6.12,4.75],[453,.6,4.72]];
  const line=[[40,5],[80,-1.18],[172,5],[212,-1.17],[251,5.8],[344,-5.1],[383,0],[421,6.25],[458,-5.4],[999,0]];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const loop=ms=>{
    const dt=Math.min(.083,Math.max(.0001,(ms-(last||ms))*.001));last=ms;
    const m=parseFloat(progress.style.transform.slice(7))*546;
    const state=root.dataset.mode;
    if(mode!==state){
      trace.events.push([state,Math.round(m)]);
      if(state==='hit'){trace.bumps++;x=0;v=0;}
      mode=state;
    }
    trace.m=m;trace.secs=(ms-start)*.001;
    if(state==='sail'){
      if(m>80&&m<530){
        const caption=root.querySelector('.rv-caption');
        if(!caption.hidden&&!trace.cueText.includes(caption.textContent))trace.cueText.push(caption.textContent);
      }
      if(m>=([83,123,251,291,454,494][trace.segments.length]??Infinity))trace.segments.push({m,t:trace.secs});
    }
    if(state==='quiz'||trace.bumps>2||trace.secs>157){trace.done=true;return;}
    if(state==='sail'){
      for(let i=0;i<dt;i+=1/90){
        const t=Math.min(dt-i,1/90);
        let pull=0;
        for(const [s,wx,r] of whirl){
          const dist=Math.hypot(m+2.68-s,x-wx);
          pull+=clamp((r*1.86-dist)/(r*1.14))*clamp((wx-x)*.55,-1,1)*2.85;
        }
        const desired=(key==='KeyD'?1:key==='KeyA'?-1:0)*6.72+pull;
        v+=(desired-v)*(1-Math.exp(-t*7.65));
        x=clamp(x+t*v,-8.15,8.15);
        if(Math.abs(x)>=8.15)v=0;
      }
      const target=line.find(([s])=>m<s)[1];
      const diff=target-x-v*.121;
      const next=Math.abs(diff)<.227?'':diff>0?'KeyD':'KeyA';
      if(next!==key){
        if(key)tell('keyup',key);if(next)tell('keydown',next);key=next;
      }
    }else if(key){tell('keyup',key);key='';}
    if(n++%120===119)trace.fps.push(Math.round(n/trace.secs));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
 });
 for(const at of [6,50,81,100,126,155,191,234,269,293,358,391,444,475,514,541]){
   await p.waitForFunction(at=>raceTrace.done||raceTrace.m>=at,at,{timeout:50000,polling:167});
   if(await p.evaluate(()=>raceTrace.done))break;
   await snap('reach-'+at);
   const summary=await p.evaluate(()=>[Math.floor(raceTrace.m),raceTrace.bumps,raceTrace.fps.at(-1)]);
   console.log('metres, collisions, average fps',...summary);
 }
 await p.waitForFunction(()=>raceTrace.done,null,{timeout:60000});
 const report=await p.evaluate(()=>raceTrace);
 await writeFile(base+'/run.json',JSON.stringify(report));console.log(JSON.stringify(report).slice(-520));
 await snap('pier');
 assert.equal(report.segments.length,6);assert.deepEqual(report.cueText,[]);
 for(let i=0;i<6;i+=2){
   const a=report.segments[i],b=report.segments[i+1];
   const speed=(b.m-a.m)/(b.t-a.t);
   console.log('through '+Math.round(b.m)+'m: '+speed.toFixed(3)+' m/s');
   assert.ok(speed>6.25&&speed<6.94,'unexpected travel speed '+speed);
 }
 assert.equal(report.events.at(-1)?.[0],'quiz');assert.equal(report.bumps,0);
 if(full)assert.equal(await p.evaluate(()=>localStorage.getItem('reverie.v1.save')),saved);
 assert.deepEqual(problems,[]);
}finally{await browser.close();}
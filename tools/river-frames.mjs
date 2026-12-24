import {chromium} from 'playwright-core';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const [quality='high',positions='0,18,49,61,95,109,180,241,273,362,422,483,529,546',prefix='shot',size='1366x768',marks='000']=process.argv.slice(2);
const [width,height]=size.split('x').map(Number);
const output='.test-results/river-frames';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 p.on('pageerror',e=>console.error('EXCEPTION',e.stack));
 p.on('console',m=>{if(m.type()!=='warning'||!m.text().includes('ReadPixels'))console.log(m.type(),m.text().slice(0,1600))});
 await p.goto(new URL('../tmp/river.html?manual&quality='+quality+'&marks='+marks,import.meta.url).href);
 await p.waitForFunction(()=>window.runFor||/error|undefined/i.test(document.querySelector('#loading')?.textContent||''),undefined,{timeout:25000});
 console.log(await p.evaluate(()=>{
  const r=river.display.renderer,gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  return [(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'),r.info.memory];
 }));
 for(let item of positions.split(',')){
  const [s,x=0]=item.split(':').map(Number);
  const result=await p.evaluate(([s,x,marks])=>{
    const {q,display}=river;
    Object.assign(q,{s,x,age:s>=546?4.5:s/6.75,phase:s===546?'quiz':'sail',time:2+s*.155,speed:s===546?0:6.75,arrived:s===546,seen:s===546?7:0});
    for(let i=0;i<3;i++)q.marks[i]=Number(marks[i]);
    river.draw();const c=display.renderer.domElement;return c.toDataURL('image/jpeg',.947).split(',')[1];
  },[s,x,marks]);
  const name=(prefix+item).replace(/[^a-z0-9_.-]/gi,'_');
  await writeFile(output+'/'+name+'.jpg',Buffer.from(result,'base64'));
  console.log('frame',item);
 }
}finally{await browser.close();}
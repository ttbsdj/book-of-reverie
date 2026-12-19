// Produce a deterministic play-through of the actual build, including dialogue,
// HUD and Web Audio. The recording uses the app's own virtual clock only.
import {chromium} from 'playwright-core';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const short=process.argv.includes('--check');
const width=short?960:1600,height=short?540:900,fps=short?2:30,seconds=66;
const sampleRate=48000,frameCount=seconds*fps;
const folder=short?'tmp/check':'preview';
await mkdir(folder,{recursive:true});
const output=resolve(folder,'梦隙之书-开场与试玩.mp4');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const p=await b.newPage({viewport:{width,height},acceptDownloads:true});
  p.setDefaultTimeout(60000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('TAKE'))console.log(m.text().slice(0,350));});
  await p.addInitScript(({seconds,sampleRate})=>{
    window.frameTime=0;
    window.AudioContext=class RecordingAudio extends OfflineAudioContext {
      constructor(){super(2,sampleRate*seconds,sampleRate);window.soundtrack=this;}
      get currentTime(){return frameTime;}
      get state(){return 'running';}
    };
  },{seconds,sampleRate});
  await p.goto(pathToFileURL('tmp/debug.html').href+'?manual');
  await p.waitForFunction(()=>window.game && window.runFor);
  await p.addScriptTag({path:'node_modules/mp4-muxer/build/mp4-muxer.js'});
  await p.evaluate(async({width,height,fps,seconds,sampleRate})=>{
    const mux=new Mp4Muxer.Muxer({
      target:new Mp4Muxer.ArrayBufferTarget(),
      video:{codec:'avc',width,height,frameRate:fps},
      audio:{codec:'aac',sampleRate,numberOfChannels:2},
      fastStart:'in-memory', firstTimestampBehavior:'offset'
    });
    const config={codec:'avc1.640028',width,height,framerate:fps,bitrate:fps>5?5750000:1500000,latencyMode:'quality',avc:{format:'avc'}};
    const audio={codec:'mp4a.40.2',sampleRate,numberOfChannels:2,bitrate:160000};
    if(!(await VideoEncoder.isConfigSupported(config)).supported||!(await AudioEncoder.isConfigSupported(audio)).supported)throw Error('WebCodecs unavailable');
    let failed=null;
    const videoEncoder=new VideoEncoder({output:(chunk,meta)=>mux.addVideoChunk(chunk,meta),error:e=>{failed=e;}});
    videoEncoder.configure(config);
    const soundEncoder=new AudioEncoder({output:(chunk,meta)=>mux.addAudioChunk(chunk,meta),error:e=>{failed=e;}});
    soundEncoder.configure(audio);
    const g=game,pilot=g.pilot;
    const ev=(type,code)=>document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
    const click=()=>g.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));
    const objects=id=>g.w.items.find(o=>o.id===id).pos;
    const startTimes=new WeakMap();
    let pt=0,phase='title',start=0,walking=false;
    const cues=new Set();
    function once(time,cb){
      if(pt>=time&&!cues.has(time)){cues.add(time);cb();}
    }
    function steer(target,dt,s=5){
      const dx=pilot.pos.x-target.x,dz=pilot.pos.z-target.z;
      const yaw=Math.atan2(dx,dz);
      const pitch=Math.atan2(target.y-pilot.pos.y,Math.hypot(dx,dz));
      const a=Math.atan2(Math.sin(yaw-pilot.yaw),Math.cos(yaw-pilot.yaw));
      const f=1-Math.exp(-dt*s);
      pilot.look(-f*a/.00217,-f*(pitch-pilot.pitch)/.00217,100);
    }
    function route(t,dt){
      if(g.phase==='play'&&g.state.area==='room'){
        pt=t-start;
        const wDown=(pt>=.93&&pt<2.18)||(pt>=6.68&&pt<7.58)||(pt>=12.27&&pt<13.12)||(pt>=16.87);
        if(wDown!==walking){ev(wDown?'keydown':'keyup','KeyW');walking=wDown;}
        if(pt<4.54)steer(objects('apple'),dt,5.72);
        else if(pt<10.32)steer(objects('plate'),dt,Math.min(5,.17+2.91*(pt-4.54)));
        else steer(objects('door'),dt,Math.min(5,.14+2.81*(pt-10.32)));
        once(3.46,()=>{ev('keydown','KeyE');ev('keyup','KeyE');console.log('TAKE '+t.toFixed(2)+' '+g.state.apple);});
        once(8.72,()=>{ev('keydown','KeyE');ev('keyup','KeyE');console.log('TAKE '+t.toFixed(2)+' '+g.state.apple);});
        once(14.77,()=>{click();console.log('TAKE '+t.toFixed(2)+' door '+g.state.door);});
      }else if(g.phase==='play'&&g.state.area==='garden'){
        if(walking){ev('keyup','KeyW');walking=false;}
        const t0=t-start-19.6;
        steer({x:Math.sin(t0*1.18)*.61,y:1.624+.207*Math.sin(t0*.786),z:0},dt,1.81);
      }
    }
    function step(dt){
      if(g.phase!==phase) {
        phase=g.phase;
        if(phase==='play'&&g.state.area==='room')start=frameTime;
      }
      route(frameTime,dt);g.tick(dt,false);frameTime+=dt;
    }
    window.simulate=(time)=>{
      while(frameTime<time-1e-7)step(Math.min(1/60,time-frameTime));
      g.draw();
      for(const a of document.getAnimations()){
        if(!startTimes.has(a))startTimes.set(a,time);
        a.pause();a.currentTime=(time-startTimes.get(a))*1000;
      }
      if(time>=seconds-1) {
        const el=document.querySelector('#curtain');
        el.style.zIndex=10;el.style.opacity=String(Math.min(1,(time-seconds+1)*1.1));
      }
      if(failed)throw failed;
    };
    window.pushFrame=async([i,bytes])=>{
      let data=Uint8Array.from(atob(bytes),ch=>ch.charCodeAt(0));
      const image=await createImageBitmap(new Blob([data],{type:'image/jpeg'}));
      const frame=new VideoFrame(image,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
      videoEncoder.encode(frame,{keyFrame:i%(fps*2)===0});frame.close();image.close();
      if(videoEncoder.encodeQueueSize>24)await videoEncoder.flush();
      if(failed)throw failed;
    };
    window.finishMovie=async()=>{
      await videoEncoder.flush();videoEncoder.close();
      if(!g.state.door||g.state.area!=='garden')throw Error('Walkthrough incomplete: '+JSON.stringify(g.state));
      const c=window.soundtrack;
      g.audio.master.gain.setTargetAtTime(0,seconds-1.08,.173);
      const audioBuf=await c.startRendering();
      const frames=1024, left=audioBuf.getChannelData(0),right=audioBuf.getChannelData(1);
      let peak=0,rms=0;
      for(const v of left){peak=Math.max(peak,Math.abs(v));rms+=v*v;}
      rms=Math.sqrt(rms/left.length);
      const gain=Math.min(3,.84/peak);
      for(let i=0;i<left.length;i+=frames){
        const n=Math.min(frames,left.length-i),pcm=new Float32Array(n*2);
        for(let j=0;j<n;j++){pcm[j]=left[i+j]*gain;pcm[j+n]=right[i+j]*gain;}
        const chunk=new AudioData({format:'f32-planar',sampleRate,numberOfChannels:2,numberOfFrames:n,
          timestamp:Math.round(i/sampleRate*1e6),data:pcm});
        soundEncoder.encode(chunk);chunk.close();
        if(soundEncoder.encodeQueueSize>85)await soundEncoder.flush();
      }
      await soundEncoder.flush();soundEncoder.close();if(failed)throw failed;
      mux.finalize();
      const data=mux.target.buffer;
      const a=document.createElement('a');a.download='preview.mp4';a.href=URL.createObjectURL(new Blob([data],{type:'video/mp4'}));a.click();
      return {audioPeak:peak,average:rms,bytes:data.byteLength,ending:g.state};
    };
  },{width,height,fps,seconds,sampleRate});
  const start=Date.now();
  for(let i=0;i<frameCount;i++){
    if(i===fps*2)await p.click('#play');
    await p.evaluate(t=>window.simulate(t),i/fps);
    const shot=await p.screenshot({type:'jpeg',quality:96});
    if([1,7,12,24,36,43,45,47,50,52,56,58,64].includes(i/fps)){
      await writeFile('tmp/take-'+i/fps+'.jpg',shot);
    }
    await p.evaluate(windowData=>window.pushFrame(windowData),[i,shot.toString('base64')]);
    if(i%(fps*5)===0)console.log('frame',i,'/',frameCount,((Date.now()-start)/1000).toFixed(1)+'s');
    assert.deepEqual(errors,[]);
  }
  const done=p.waitForEvent('download');
  const info=await p.evaluate(()=>window.finishMovie());
  console.log(info);
  await (await done).saveAs(output);
  assert.ok(info.audioPeak>.01&&info.average>.0001);
  assert.deepEqual(errors,[]);
  console.log(output);
}finally{await b.close();}

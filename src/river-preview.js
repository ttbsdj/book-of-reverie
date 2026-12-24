import {createRenderer} from './render.js';
import {loadArt} from './materials.js';
import {voyage} from './river.js';
import {Soundscape} from './audio.js';

async function main(){
  const params=new URLSearchParams(location.search);
  const display=createRenderer(document.querySelector('#world'));
  const opts={quality:['low','medium','high'].includes(params.get('quality'))?params.get('quality'):'high',
    motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,muted:false};
  const audio=new Soundscape();audio.ocean=true;
  const g={opts,audio,display,last:0,toggleFullscreen(){
    if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  },action(op){
    if(op==='audio'){opts.muted=!opts.muted;audio.muted=opts.muted;audio.start();audio.set();}
  }};
  const resize=()=>display.resize(innerWidth,innerHeight,opts.quality);
  resize();await loadArt(GAME_ART);
  const ride=voyage(g,true);
  if(__TEST__){
    if(/^[012]{3}$/.test(params.get('marks')))ride.q.marks=params.get('marks').split('').map(Number);
    window.river={...ride,display};
  }
  document.querySelector('#loading').hidden=true;
  ride.show();
  window.addEventListener('resize',()=>{resize();ride.draw();});
  window.addEventListener('blur',()=>ride.blur());
  document.addEventListener('visibilitychange',()=>{
    g.last=0;
    if(document.hidden){ride.blur();audio.pause();}
    else if(audio.ctx)audio.start();
  });
  document.addEventListener('keydown',e=>{
    if(e.code==='F11'||(e.altKey&&e.code==='Enter')){
      e.preventDefault();if(!e.repeat)g.toggleFullscreen();return;
    }
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){if(!e.repeat)ride.escape();return;}
    ride.key(e);
  });
  document.addEventListener('keyup',e=>ride.keyup(e));
  if(__TEST__&&params.has('manual')){
    window.runFor=(dt,draw=true)=>{
      while(dt>1e-6){const n=Math.min(1/60,dt);ride.tick(n,false);dt-=n;}
      if(draw)ride.draw();
    };
    return;
  }
  function loop(ms){
    const dt=g.last?Math.min(.083,Math.max(0,(ms-g.last)*.001)):0;g.last=ms;
    if(!document.hidden)ride.tick(dt,true);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
main().catch(e=>{
  console.error(e);
  const el=document.querySelector('#loading');el.hidden=false;
  el.textContent='请使用支持 WebGL 2 的新版 Edge 或 Chrome，并开启硬件加速。';
});
import * as T from 'three';
import {PI,TAU,V,group,lit,mat,ball,star,bar,lathe,ring,glow,batch,noCast,cyl} from './geometry.js';
import {sites,terrain} from './woodland.js';
import {gameLine,marker,note,track} from './scenery.js';
import {hand,click,forSeal,sealed} from './quest.js';
import {range,damp,clamp} from './motion.js';

import {grove} from './grove-progress.js';

const tint=['#6acfff','#ba88ff','#ffe470','#67f6b4'];
const score=[0,1,2,0,2,1,2,3,2,3,1,3];
const {cos,sin,hypot}=Math;
// The same four voices drive the real caps, the rippled image sampled by
// the water shader, the musical phrase and the silent timing indicators.
function sing(p,i,reflected=false){
  const b=group(p),cap=group(b,0,.519,0);
  const root=reflected?[[0,.018],[.149,.027]]:[[.128,-.23],[.149,.01]];
  lathe(b,'#ffeaca',0,0,0,[...root,[.097,.382],[.134,.542]],12);
  for(const k of [-1,1]){
    ball(b,'ink',.054*k,.311,-.087,.021,.029,.019);
    ball(b,'#fab880',.084*k,.27,-.057,.023,.016,.021);
  }
  const mouth=ball(b,'#5a2736',0,.253,-.102,.019,.021,.011);
  const cloth=mat(tint[i],{emissive:tint[i],emissiveIntensity:.126,roughness:.461});
  lathe(cap,'#ffecb9',0,0,0,[[0,-.067],[.309,-.035],[.341,0]],22);
  lathe(cap,cloth,0,0,0,[[.341,0],[.344,.057],[.26,.157],[.153,.244],[0,.271]],22);
  for(let j=0;j<11;j++){
    const a=j*TAU/11;
    ball(cap,'#fffde9',sin(a)*.27,.137,cos(a)*.27,.036,.026,.032,8);
  }
  star(cap,lit('#fff8dd',1.8),0,.273,0,.127,.53,4+i).rotation.x=-PI/2;
  const light=glow(cap,0,.233,0,1.33,tint[i],0);
  batch(cap);noCast(b);
  return {b,cap,light,mouth};
}
// In this lake the view behind the player is sung onto the surface. A
// small transparent render target keeps the actual meshes, their articulated
// caps and the score in sync. Nothing is drawn when the lake is out of use.
function singingWater(q,pool,caps){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.926,1.926,1.063,-1.063,.1,11);
  const target=new T.WebGLRenderTarget(672,368,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  pool.song.value=target.texture;
  scene.add(new T.HemisphereLight('#fffaed','#ccb28c',1.596));
  const sun=new T.DirectionalLight('#fff5d2',2.291);
  sun.position.set(-2.24,3.023,-3.172);scene.add(sun);
  camera.position.set(0,.664,-4.528);camera.lookAt(0,.664,0);
  const singers=caps.map((_,i)=>{
    const stand=group(scene,(1.5-i)*.87,.019,0);
    const singer=sing(stand,i,true);
    const icon=group(stand,-.02,1.29,0);
    const tint=lit('#fff6c1',1.564);
    ball(icon,tint,.071,.037,0,.091,.059,.034).rotation.z=-.457;
    bar(icon,tint,[0,.043,0],[0,.34,0],.019);
    bar(icon,tint,[0,.34,0],[-.122,.289,0],.027);
    bar(icon,tint,[-.122,.289,0],[-.154,.181,0],.023,.008);
    glow(icon,0,.123,0,1.19,'#ffe962',.644);
    return {...singer,icon};
  });
  const steps=score.map((j,i)=>ball(scene,lit('#a5b6b3'),(5.5-i)*.236,-.196,-.079,.034,.05,.029,9));
  const back=new T.Color();
  let last=-99;
  q.w.beforeDraw=g=>{
    if(pool.shimmer.value<.013||g.time-last<1/36)return;
    const r=g.display.renderer;
    last=g.time;
    const current=r.getRenderTarget(),a=r.getClearAlpha(),refresh=r.shadowMap.needsUpdate;
    r.getClearColor(back);
    try{
      r.setRenderTarget(target);r.setClearColor(0x000000,0);
      r.render(scene,camera);
    }finally{
      r.setClearColor(back,a);r.setRenderTarget(current);r.shadowMap.needsUpdate=refresh;
    }
  };
  q.exits.push(()=>{target.dispose();last=-99;});
  return (active,age,beat,t)=>{
    singers.forEach(({b,cap,mouth,light,icon},i)=>{
      const s=caps[i],a=active===i?sin(age*PI):0;
      b.scale.copy(s.b.scale);cap.position.copy(s.cap.position);cap.rotation.copy(s.cap.rotation);
      mouth.scale.copy(s.mouth.scale);light.material.opacity=.143+.536*a;
      icon.visible=a>.036;icon.position.y=1.019+.155*age;
      icon.rotation.z=-.236+.292*sin(t*6.615);icon.scale.setScalar(.412+.639*a);
    });
    steps.forEach((s,i)=>{
      s.material.color.set(i<=beat?tint[score[i]]:'#468a67').multiplyScalar(i<=beat?1:.337);
      s.scale.x=i<=beat?.071:.033;
    });
  };
}

export function mushroomSong(q){
  const w=q.w,[x,z]=sites[1],pool=w.choirWater.material.uniforms;
  const caps=tint.map((_,i)=>{
    const u=6.732+i*.819,v=6.287+.38*sin(i*PI/3);
    const n=sing(group(w.scene,u,terrain(u,v)-.014,v),i);
    w.circle(u,v,.188);
    return n;
  });
  const reflect=singingWater(q,pool,caps);
  const guest=w.guest={watch:false,blocked:false,yawn:0};
  q.on('keeper',undefined,undefined,()=>w.keeperHome());
  const fan=group(w.scene,9.61,terrain(9.61,3.13)-.05,3.13);
  const stem=group(fan);
  bar(stem,'#598645',[0,0,0],[0,.882,0],.043,.019);
  const leaf=group(stem,0,.855,0);
  for(let i=0;i<7;i++){
    const b=group(leaf);b.rotation.z=(i-3)*.416;
    ball(b,i%2?'#50a658':'#6ebd61',0,.336,0,.164,.438,.058);
    bar(b,'#aed061',[0,0,.052],[0,.667,.047],.018,.005);
  }
  ring(leaf,'gold',0,0,.013,.115,.019);
  ball(leaf,'#ffc858',0,0,.07,.065);
  batch(stem);noCast(stem);
  const frond=q.bind('leafFan',[9.61,1.14,3.13],[.971,1.29,.45,2.92],hand('湖畔的阔叶'),g=>{
    if(g.change('screen'))g.audio.play('take');
  },s=>s.feather&&sealed(s,1));
  let arrival=0,lean=0;
  const split=7,period=.548;
  const sx=7.543,sz=4.084;
  const y=terrain(sx,sz);
  cyl(w.statics,'#adbaac',sx,y-.078,sz,.683,.245,.728,32);
  marker(w.statics,sx,y+.055,sz,.587,'#dffdc5');
  const gem=w.items.find(o=>o.id==='gem1');
  gem.half.set(1.808,.739,.647);gem.pos.set(8.277,terrain(x,z)+.697,6.477);
  const eye=V(),focus=V(7.32,.041,.19),direction=V(),toLake=V();
  let tune=0,aroused=0,lastBeat=-1,interrupted=false,pulse=0,unfold=-50,ambient=0;
  const hush=g=>gameLine(g,'害羞的合唱团','刚才还有歌声。我一低头，四顶小伞齐刷刷地缩进了土里。湖边那块石头上倒是洒满了花粉。',6);
  q.on('gem1',forSeal(1,click('俯身听一听')),hush);
  q.bind('reflection',[7.33,.048,.086],[3.85,.228,2.856,6.87],s=>s.feather?click('看湖面'):null,g=>{
    if(grove(g.state).verse&&!guest.blocked)gameLine(g,'休止符','青绿的小伞总是刚吸足一口气，又把歌声咽了回去。远处传来一声长长的哈欠。');
    else if(aroused<.1)gameLine(g,'湖光','云影里好像有四个小圆点。一回头，它们就藏起来了。');
    else gameLine(g,'水中倒影','那些小家伙都以为我走了。');
  },s=>s.feather&&sealed(s,1));
  q.resets.push(s=>{ambient=tune=aroused=pulse=arrival=0;
    w.returnKeeper();guest.watch=guest.blocked=false;guest.yawn=0;lean=+grove(s).screen;lastBeat=-1;interrupted=false;unfold=-50;});
  q.frames.push((g,dt)=>{
    const {state:s,cam,time:t}=g;
    const solved=!sealed(s,1);
    const near=hypot(cam.position.x-sx,cam.position.z-sz)<2.1;
    cam.getWorldDirection(eye);
    const direct=direction.set(x,.75,z).sub(cam.position).normalize().dot(eye)>.484&&hypot(cam.position.x-x,cam.position.z-z)<6.1;
    const inView=toLake.copy(focus).sub(cam.position).normalize().dot(eye)>.867;
    const v=grove(s);
    lean=damp(lean,+v.screen,7,dt);
    stem.rotation.z=-.214+lean*.824+.029*sin(t*1.8);
    track(frond,fan.position.x-1.143*sin(stem.rotation.z),fan.position.y+1.143*cos(stem.rotation.z),3.13);
    // Between the far bough and the green singer, the line of sight
    // passes just to the right of the listening stone.
    const px=cam.position.x,pz=cam.position.z;
    const sight=8.12+(9.189-8.12)*(pz+3.5)/9.787;
    const shield=pz>2.14&&pz<5.92&&Math.abs(px-sight)<.556;
    guest.watch=v.verse&&!solved&&hypot(px-sx,pz-sz)<6.23;
    arrival=guest.watch?arrival+dt:0;
    guest.blocked=arrival>1.718&&(shield||v.screen);
    guest.yawn=arrival>1.718&&!guest.blocked?range(cos((arrival-2.73)*1.697),.449,.921):0;
    const perform=!solved&&near&&!direct&&s.feather&&inView;
    if(perform){
      if(v.verse&&!guest.blocked){
        tune=0;lastBeat=split-1;
      }else{
        tune+=dt;interrupted=false;
        const beat=(v.verse?split:0)+Math.floor((tune-.424)/period);
        if(!v.verse&&beat>=split){
          g.change('verse');tune=0;lastBeat=split-1;
          g.audio.play('page');
        }else if(beat>=0&&beat<score.length&&beat!==lastBeat&&(!v.verse||beat>=split)){
          g.audio.play('echo',score[beat]);lastBeat=beat;
        }
        if(beat>=score.length&&g.change('choir')){
          unfold=t;
          g.audio.play('end');note(g,'掌声响起，领唱的小伞托起了暮霞水晶',4.2);
        }
      }
    }else if(!solved){
      if(tune>1.2&&!interrupted&&direct){note(g,'四顶菌伞一缩，歌声又停了');interrupted=true;}
      const far=hypot(cam.position.x-x,cam.position.z-z);
      if(!direct&&far<9.04&&t>ambient){
        if(tune===0&&!v.verse)g.audio.play('echo',score[Math.floor(t/1.332)%score.length]);
        ambient=t+1.332;
      }
      tune=0;lastBeat=-1;
    }
    aroused=damp(aroused,+(perform||solved&&near),4.8,dt);
    pool.shimmer.value=.982*aroused;
    const age=clamp((tune-.424)/period+(v.verse?split:0)-lastBeat,0,1);
    const active=v.verse&&lastBeat<split?-1:score[lastBeat];
    pulse=damp(pulse,solved?1:direct?.04:near?.93:.637,6.5,dt);
    caps.forEach(({b,cap,light,mouth},i)=>{
      const a=i===active?sin(age*PI):0;
      const shy=i===3&&!solved&&!guest.blocked;
      const lift=shy?pulse*(.119+.859*guest.yawn):pulse;
      b.scale.y=.32+lift*(.74+.089*sin(i*3.72+t*2.01))+.29*a;
      b.scale.x=b.scale.z=.615+lift*.378;
      const blossom=i===2&&solved?range(t-unfold,.017,.921):0;
      cap.position.y=.421+lift*.082+.083*blossom;cap.position.x=-.207*blossom;
      cap.rotation.z=.15*a+.05*sin(t*2+i)+.976*blossom;
      mouth.scale.y=.015+.033*a+(shy?.035*guest.yawn:0);
      light.material.opacity=.07+lift*.29+a*.62;
    });
    if(pool.shimmer.value>.012)reflect(active,age,lastBeat,t);
    w.pieces[1].anchor.scale.setScalar(range(t-unfold,.105,.938));
    if(solved){
      gem.box.min.set(x-.505,terrain(x,z)+.58,z-.503);gem.box.max.set(x+.505,terrain(x,z)+1.849,z+.503);
      gem.pos.set(x,terrain(x,z)+1.207,z);
    }else{
      gem.pos.set(8.277,terrain(x,z)+.697,6.477);
      gem.box.min.copy(gem.pos).sub(gem.half);gem.box.max.copy(gem.pos).add(gem.half);
    }
  });
}

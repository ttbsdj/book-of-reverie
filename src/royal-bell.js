import * as T from 'three';
import {PI,TAU,V,group,box,bar,ring,ball,lathe,lit,mat,mesh,shade,star,cyl,point,glow,curve,batch,noCast} from './geometry.js';
import {range,mix} from './motion.js';
import {gameLine,inscription} from './scenery.js';
import {click} from './quest.js';
import {sea} from './sea-progress.js';
import {passage,fire,aqua,indigo,lagoon} from './sea-world.js';
import {palaceWindow} from './palace-window.js';
import {stationMemory} from './station-memory.js';

const {sin,cos,exp}=Math;
function belfry(w,textures){
  const p=w.statics;
  const lime=textures.tile('#bedccd'),moss=textures.tile('#277685');
  const brass=mat('#fdb345',{metalness:.591,roughness:.301,emissive:'#b55413',emissiveIntensity:.238});
  const bronze=mat('#b36834',{metalness:.561,roughness:.406});
  const dial=group(p,0,.041,.095);
  shade(dial,0,.019,0,5.662,5.662,.83);
  mesh(dial,new T.CircleGeometry(2.661,96),textures.compass,0,.008,0).rotation.x=-PI/2;
  for(const r of [1.091,1.21,2.187,2.538,2.676])ring(dial,'gold',0,.022,0,r,.026,PI/2,0,TAU,96);
  for(const side of [-1,1]){
    const porch=group(p,side*3.547,0,-.141);
    w.circle(side*3.547,-.141,.763);
    for(const [m,r,h,y] of [[moss,.816,.289,.141],['antique',.742,.157,.343],[lime,.683,.408,.606],['gold',.617,.106,.844]]){
      cyl(porch,m,0,y,0,r,h,r,12);
    }
    lathe(porch,moss,0,0,0,[[.583,.83],[.44,1.322],[.349,4.81],[.688,5.347],[.696,5.754],[0,5.769]],24);
    for(let i=0;i<12;i++){
      const f=group(porch,0,0,0,i*PI/6);
      curve(f,'gold',[[0,1.017,.566],[0,1.529,.437],[0,4.764,.36],[0,5.347,.674]],.024,14);
      star(f,i%2?'gold':fire,0,1.172,.538,.153,.28,4);
    }
    for(const [r,y] of [[.479,1.319],[.489,1.434],[.381,4.735],[.526,5.077],[.696,5.446],[.697,5.699]]){
      ring(porch,brass,0,y,0,r,.053,PI/2);
    }
    ball(porch,lagoon,0,5.814,0,.521,.418,.521);
    star(porch,fire,0,6.459,0,.462,.275,6,.155);
    glow(porch,0,6.406,0,2.35,'#ffd477',.469);
    for(const z of [-5.092,4.343]){
      const x=side*5.091,b=group(p,x,0,z);
      cyl(b,indigo,0,.126,0,.618,.283,.659,10);
      lathe(b,lime,0,0,0,[[.538,.269],[.432,.373],[.376,.422],[.18,1.839],[.338,2.03],[.522,2.113],[0,2.222]],18);
      for(const i of [0,1,2,3,4]){
        const stem=group(b,0,2.117,0,i*TAU/5);
        ball(stem,'gold',0,.187,.426,.12,.331,.085).rotation.x=.489;
      }
      ball(b,fire,0,2.559,0,.296,.531,.296,16);
      glow(b,0,2.493,0,2.911,'#ffab52',.71);
      w.circle(x,z,.659);
    }
  }
  box(p,'walnut',0,5.413,-.129,7.549,.357,.41,.068);
  for(const y of [5.244,5.565])box(p,'polished',0,y,-.127,7.649,.041,.44);
  for(const s of [-1,1])for(const z of [-.26,.033]){
    curve(p,'gold',[[s*3.411,5.134,z],[s*3.026,4.833,z],[s*2.139,4.477,z],[s*1.196,4.666,z],[s*.305,5.231,z]],.034,22);
    for(let i=0;i<9;i++){
      const a=i/8;
      const l=group(p,s*(.453+2.723*a),4.999-.616*sin(PI*a),z);
      bar(l,'gold',[0,0,0],[0,-.263,0],.013);
      ball(l,i%2?fire:aqua,0,-.281,0,.048,.128,.048,9);
    }
  }
  const bell=group(w.scene,0,5.275,-.126);
  const shell=group(bell,0,-3.982,0);
  // Hollow profile with a heavy flared lip, patinated bands and enamel waves.
  lathe(shell,brass,0,0,0,[[1.406,0],[1.57,.016],[1.584,.151],[1.433,.268],[1.28,.421],[1.147,.722],
    [1.011,1.227],[.966,1.708],[.937,2.053],[.92,2.532],[.807,2.747],[.612,2.913],[.316,3.012],[0,3.082],
    [0,2.841],[.454,2.79],[.681,2.607],[.782,2.36],[.842,1.621],[.878,1.216],[1.112,.428],[1.406,0]],72);
  for(const [r,y,d] of [[1.585,.109,.051],[1.404,.293,.044],[1.252,.488,.038],[1.022,1.296,.039],
    [1.005,1.424,.028],[.936,2.263,.032],[.943,2.426,.038],[.863,2.696,.041]]){
    ring(shell,'polished',0,y,0,r,d,PI/2,0,TAU,68);
  }
  for(let k=0;k<24;k++){
    const a=k*PI/12,b=group(shell,0,0,0,a);
    const c=group(b,0,.902,1.105);
    c.rotation.x=-.263;
    ball(c,k%2?bronze:'polished',0,0,0,.132,k%2?.257:.364,.037,11);
    ball(c,lagoon,0,0,.021,.103,k%2?.215:.319,.048,11);
    star(c,k%2?brass:fire,0,.014,.071,k%2?.08:.123,.368,4);
    if(k%3===0){
      const coin=group(b,0,1.864,.965);
      coin.rotation.x=-.081;
      cyl(coin,indigo,0,0,0,.316,.028,.316,28).rotation.x=PI/2;
      ring(coin,'polished',0,0,.024,.31,.031);
      star(coin,'gold',0,0,.037,.252,.346,8,.017);
      ball(coin,aqua,0,0,.064,.063,.069,.029,12);
    }else{
      for(const h of [1.631,1.859,2.089])ball(b,bronze,0,h,.983-(h-1.63)*.1,.071,.073,.067,9);
    }
    ball(b,bronze,0,2.812,.743,.068,.13,.039,9).rotation.x=-.767;
  }
  for(const z of [-.176,.176])ring(shell,bronze,0,3.35,z,.518,.112);
  for(const r of [.243,.43])ring(shell,'gold',0,3.102,0,r,.054,PI/2);
  noCast(batch(shell));
  const clapper=group(bell,0,-1.646,0);
  cyl(clapper,'antique',0,-1.218,0,.072,2.45,.093,14);
  ball(clapper,bronze,0,-2.446,0,.423,.456,.423,26);
  ring(clapper,fire,0,-2.413,0,.429,.036,PI/2);
  glow(clapper,0,-2.494,0,2.91,'#ffab49',.494);
  noCast(batch(clapper));
  w.circle(0,-.126,1.478);
  const light=point(w.scene,'#ffb562',9.6,6.8,1.56,2.448,2.516);
  point(w.scene,'#ffa147',8.1,6.49,-1.821,3.41,2.372);
  const pulses=[];
  for(let i=0;i<6;i++){
    const h=group(w.scene),m=lit(i%2?'#85f8fe':'#ffce6f',2.939,{transparent:true,depthWrite:false});
    ring(h,m,0,0,0,1,.012,0,0,TAU,76);
    ring(h,m,0,0,0,.954,.004,0,0,TAU,76);
    pulses.push(h);h.visible=false;
  }
  return (t,move)=>{
    const hit=range(t,0,.61);
    const age=Math.max(0,t-.61);
    const bend=exp(-age*.433)*sin(age*4.016);
    bell.rotation.z=-.173*move*bend;
    clapper.rotation.z=hit*(.487*cos(age*5.746)*exp(-.539*age))*(move?.95:.123);
    light.intensity=9.6+18.1*hit*exp(-2.021*age);
    pulses.forEach((g,i)=>{
      const u=range(t,.606+.237*i,2.798+.237*i);
      g.visible=u>0&&u<1;
      g.position.set(0,1.527+7.255*u,-.163-4.929*u);
      g.rotation.x=mix(PI/2,.564,u);
      g.scale.setScalar(1.593+2.277*u+.751*sin(u*PI));
      g.children[0].material.opacity=sin(u*PI)**.566*(move?.757:.221);
    });
  };
}

function palaceDoor(q,textures){
  const w=q.w,arch=group(w.statics,0,0,-8.21);
  const gate=passage(q,'depth',0,0,-8.746,0,1.576);
  const doors=[];
  const stone=textures.tile('#28607a');
  for(const side of [-1,1]){
    const frame=group(arch,side*2.566,0,0);
    box(frame,stone,0,2.233,0,1.195,4.568,1.165,.085);
    box(frame,'gold',0,4.463,0,1.358,.163,1.323);
    box(frame,indigo,0,.492,0,1.487,.957,1.362,.093);
    for(const x of [-.437,.437])cyl(frame,'gold',x,2.517,.569,.054,3.816,.069);
    star(frame,fire,0,2.879,.61,.457,.303,4,.1);
    glow(frame,0,2.879,.737,1.839,'#ffa567',.612);
    const leaf=group(w.scene,side,0,-8.263);
    doors.push(leaf);
    box(leaf,indigo,0,2.195,0,2.016,4.407,.39,.042);
    for(const x of [-.921,.921])box(leaf,'gold',x,2.195,.191,.044,4.241,.045);
    for(const x of [-.766,.766])box(leaf,'antique',x,2.195,.191,.035,3.932,.062);
    for(const y of [.114,.251,4.087,4.232])box(leaf,'gold',0,y,.19,1.838,.039,.041);
    for(const i of [-1,0,1]){
      const portion=group(leaf,0,2.212+1.156*i,.22);
      ring(portion,'gold',0,0,0,.499,.035);
      star(portion,i?lagoon:fire,0,0,0,.357,.38,8);
    }
    batch(leaf);
    w.solid(side*2.566,-8.21,1.362,1.359);
  }
  for(const [m,r,d] of [[stone,2.53,.497],['gold',2.036,.069],['gold',2.664,.059],[fire,2.998,.039]]){
    ring(arch,m,0,4.427,0,r,d,0,0,PI,66);
  }
  box(arch,stone,0,4.568,0,4.435,.445,.946);
  inscription(arch,'末 班 车',0,4.563,.569,2.027,.457);
  w.solid(0,-8.26,4.133,.496);
  const lock=w.blocks.at(-1);
  return u=>{
    gate.visible=u>.178;lock.disabled=u>.83;
    doors.forEach((door,i)=>door.position.x=(i?1:-1)*(1+u*1.989));
  };
}

export function royalHall(q,textures){
  const w=q.w;
  passage(q,'court',0,0,9.556,PI);
  q.spawn=(cam,s)=>{
    if(sea(s).rang){
      cam.position.set(2.161,1.62,-2.347);cam.lookAt(0,1.822,-8.21);
    }else{
      cam.position.set(0,1.796,7.517);cam.lookAt(0,3.561,-1.521);
    }
  };
  const chime=belfry(w,textures),door=palaceDoor(q,textures),memory=stationMemory(q);
  const ready=palaceWindow(q,memory);
  const end=15.56;
  function pose(t,move){
    chime(t,move);door(range(t,11.84,14.582));memory.set(t,!move);
  }
  let tap=-20;
  const dust=group(w.scene);
  for(let i=0;i<56;i++){
    const a=i*2.397,r=.717+sin(i*.617)*.461;
    ball(dust,i%3?fire:aqua,r*cos(a),.8*cos(i*2.292),r*sin(a),.015+.009*cos(a));
  }
  dust.visible=false;
  q.resets.push(s=>{tap=-20;dust.visible=false;pose(sea(s).rang?end:0,false);});
  q.frames.push(g=>{
    const age=g.time-tap;
    if(age<0||tap<0)return;
    const v=range(age,0,2.265);
    dust.visible=v<1;
    dust.scale.setScalar(1-v*.987);
    dust.position.set(0,3.072-2.966*v,-.134);
    chime(age+.607,g.opts.motion?.36:0);
    memory.ripple(range(age,.921,1.646)*(1-range(age,2.6,3.611)));
    if(age>3.971){chime(0,false);tap=-20;}
  });
  q.bind('greatBell',[0,2.453,-.116],[2.602,3.756,2.601,3.46],
    s=>click(sea(s).rang?'再听一次回声':sea(s).warned?'敲响黄金钟':'轻敲黄金钟'),g=>{
      if(g.change('warn')){
        tap=g.time;g.audio.play('echo',0);
        gameLine(g,'魔法书','灰都掉下来了……等等，穹顶上那个拿着票的人，怎么看着这么眼熟？',6.156);
        return;
      }
      const a=sea(g.state);
      if(!ready(g)&&!a.rang){
        g.audio.play('echo',0);
        return gameLine(g,'黄金钟',a.called?'车票沙沙作响。他还在向门边走。':a.linked?'远处传来一声猫叫。那人依然站在原地。':'钟声消失在一截干涸的铜管里，几粒沙子从螺口滑落。');
      }
      if(a.rang||g.change('greatBell')){
        tap=-20;dust.visible=false;g.events.start('resonance');
      }
    });
  const look=V(0,8.825,-5.24),overlook=V(0,6.043,1.079);
  w.resonance={
    start(g){
      q.conch.visible=false;pose(0,g.opts.motion);
      g.audio.play('punch');
      g.ui.speak('魔法书','等等，别——',0,3);
    },
    next(t){return [2.133,5.253,9.949,12.153,end+.01].find(sec=>sec>t+.13)??end+.01;},
    frame(g,event){
      const c=g.cam,t=event.t,move=g.opts.motion;
      pose(t,move);
      const cues=[
        [.61,()=>g.audio.play('greatBell')],
        [1.974,()=>g.ui.speak(null)],
        [2.469,()=>g.audio.play('quake')],
        [4.034,()=>g.audio.play('rupture')],
        [7.834,()=>g.audio.play('plunge')],
        [9.965,()=>g.ui.speak('魔法书','原来是你啊。',1,3)],
        [11.861,()=>{g.audio.play('door');g.ui.speak('魔法书','我还以为是年久失修呢。',2,3);}],
        [14.949,()=>g.ui.speak(null)]
      ];
      while(event.cue<cues.length&&t>=cues[event.cue][0])cues[event.cue++][1]();
      if(!move){
        if(t<1.679){c.position.set(0,2.253,4.43);c.lookAt(0,2.625,0);}
        else if(t<12.491){c.position.copy(overlook);c.lookAt(look);}
        else{c.position.set(0,2.197,-2.909);c.lookAt(0,2.411,-8.21);}
      }else{
        const u=range(t,.768,3.613),down=range(t,11.697,14.962);
        // Sweep past the side of the bell, facing the dome as we crest it.
        const side=event.origin.x<0?-1:1;
        const approach=range(t,0,.923);
        const sideShot=V(1.578*side,2.548,4.088);
        const path=sideShot.lerp(overlook,u);
        path.x+=side*sin(u*PI)*1.731;
        path.z+=sin(u*PI)*.899;
        path.lerp(V(0,1.966,-3.209),down);
        path.x+=sin(down*PI)*1.983*side;
        path.y+=sin(down*PI)*1.285;
        if(approach<1){
          const a=Math.atan2(event.origin.x,event.origin.z);
          const b=Math.atan2(path.x,path.z);
          const theta=mix(a,b,approach);
          const r=mix(Math.hypot(event.origin.x,event.origin.z),Math.hypot(path.x,path.z),approach);
          path.set(sin(theta)*r,mix(event.origin.y,path.y,approach),cos(theta)*r);
        }
        c.position.copy(path);
        const spot=V(0,2.646,-.106).lerp(look,range(t,.658,3.157)).lerp(V(0,2.137,-8.21),down);
        c.lookAt(spot);c.quaternion.slerp(event.quat,1-approach);
      }
      return t>end;
    },
    finish(g){
      pose(end,false);
      g.pilot.pos.set(0,1.966,-3.209);g.cam.position.copy(g.pilot.pos);g.cam.lookAt(0,2.137,-8.21);
      g.pilot.velocity.set(0,0,0);g.audio.play('echo',3);
    }
  };
}

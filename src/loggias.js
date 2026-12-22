import * as T from 'three';
import {group,mesh,plane,box,bar,ball,cyl,lathe,curve,ring,grid,glow,star,lit,mat,tex,PI,TAU} from './geometry.js';
import {lantern,bird} from './folio-world.js';
import {seeded} from './motion.js';
import {inlay,leafGold,velour} from './artisan.js';

const warm=lit('#ffe0a3',2.46);
const ice='#e6f2ff';
function cornice(p){
  // Real depth to the oval theatre boxes and their curved balustrade.
  const o=group(p,0,3.26,0);
  lathe(o,'walnut',0,0,0,[[.026,-1.95],[.181,-1.49],[.452,-1.104],[.825,-.631],[1.272,-.347],[1.443,-.156],[1.45,.074],[1.27,.119]],36);
  for(let i=0;i<=12;i++){
    const a=PI*i/12;
    const loc=(r,y)=>[-r*Math.cos(a),y,r*Math.sin(a)];
    bar(o,'gold',loc(1.337,.146),loc(1.337,1.096),.03);
    curve(o,'antique',[loc(.094,-1.721),loc(.493,-1.109),loc(.956,-.566),loc(1.296,-.327)],.041,12);
    if(i===12)continue;
    const t=a+PI/24;
    const rail=group(o,-Math.cos(t)*1.348,.098,Math.sin(t)*1.348,t-PI*.5);
    inlay(rail,0,0,.024,.373,.861);
  }
  for(const [r,y] of [[1.38,-.263],[1.454,-.089],[1.431,.09],[1.357,1.067],[1.35,1.135]])ring(o,'gold',0,y,0,r,.051,PI/2);
  for(let i=0;i<7;i++){
    const t=i*PI/6;
    const x=Math.cos(t)*1.339,z=Math.sin(t)*1.339;
    ball(o,'polished',x,1.137,z,.061);
  }
  cyl(o,'dark',0,4.123,0,1.561,.473,1.51,42);
  cyl(o,'gold',0,3.881,0,1.53,.072,1.534,42);
  cyl(o,'gold',0,4.316,0,1.581,.06,1.581,42);
  ball(o,ice,0,4.411,0,1.597,.278,1.597,24);
  for(const s of [-1,1]){
    const drape=grid(39,23,(u,v)=>{
      const w=.369+1.021*Math.abs(2*v-1)**1.55;
      return [s*(1.254-u*w),3.91*v,.251+.111*Math.sin(u*TAU*5.61)+.21*v];
    });
    mesh(o,drape,velour('#fff8f7',T.DoubleSide));
    cyl(o,'gold',s*1.089,1.977,.363,.303,.127,.308);
    const x=1.367*s;
    cyl(o,'cherry',x,1.986,.214,.094,3.868,.133);
    for(let i=0;i<4;i++)cyl(o,'gold',x,.367+i*1.109,.214,.139,.089,.144);
  }
  box(o,'dark',0,2.113,-.569,2.691,4.066,.264);
  bar(o,'gold',[0,2.5,.084],[0,3.906,.084],.022);
  star(o,warm,0,2.536,.084,.407,.323,6,.06);
  glow(o,0,2.536,.43,1.928,'#ff8827',.851);
  for(let j=-3;j<=3;j++)leafGold(o,Math.sin(j*.374)*1.533,3.924,Math.cos(j*.374)*1.533,.384,j*.13);
}

function flag(p,x,h,z){
  const obj=group(p,x,h,z);
  bar(obj,'gold',[-.476,.011,0],[.476,.011,0],.034);
  for(const s of [-1,1])ball(obj,'gold',s*.478,.01,0,.061);
  const banner=grid(22,4,(u,v)=>[(u-.5)*.798,v*2.047-2.047-Math.sin(PI*u)*.411*(1.-v),Math.sin(u*7)*.039+.067]);
  mesh(obj,banner,velour('#bdb7ff',T.DoubleSide));
  star(obj,'polished',0,-.79,.151,.226,.353,8);
  for(const s of [-1,1])star(obj,'gold',s*.125,-1.111,.145,.064,.23,4);
  leafGold(obj,0,-1.927,.159,.528,.057);
  curve(obj,'gold',[[-.406,-2.029,.079],[0,-2.453,.073],[.403,-2.037,.069]],.025,19);
  ball(obj,'polished',0,-2.503,.075,.049,.103,.049);
}

function arcade(p,width,high,rng){
  const stone=mat('#a08982',{map:tex.plaster,roughness:.88});
  for(let i=-1;i<=1;i+=2){
    const x=i*width/2;
    cyl(p,stone,x,high/2,0,.216,high,.278,10);
    for(const y of [1.189,high-.27,high-.083])cyl(p,'antique',x,y,0,.301,.083,.318,10);
    cyl(p,stone,x,.538,0,.328,1.188,.426,10);
    box(p,'gold',x,high-.17,.177,.474,.167,.336);
    if(i===1){
      lantern(p,x,high-.112,.503,1.172);
      flag(p,x,high-.47,.359);
    }
  }
  const r=width*.5;
  const arc=(a,f=1)=>[-r*f*Math.cos(a),high+Math.sin(a)*r*f,0];
  for(const [k,m,t] of [[1,stone,.162],[.956,'antique',.072],[.829,'gold',.056],[1.051,'antique',.043]]){
    ring(p,m,0,high,0,r*k,t,0,0,PI,34);
  }
  const snow=Array.from({length:24},(_,i)=>{
    const [x,y]=arc((.028+i*.041)*PI,1.046);
    return [x,y+.079+rng()*.049,0];
  });
  curve(p,ice,snow,.119,39);
  for(let i=0;i<12;i++){
    const angle=(i+.5)*PI/12,theta=angle-PI*.5;
    const a=group(p,...arc(angle,.898));a.rotation.z=theta;
    const thickness=.135;
    curve(a,'gold',[[-.24,0,0],[0,thickness,0],[.24,0,0]],.021,8);
    if(i%3===1)ball(a,'polished',0,0,.083,.065);
    if(i%2){
      const drop=.14+rng()*.211;
      cyl(a,ice,.03,.142-drop*.5,.067,.045,drop,.003,6);
    }
  }
  star(p,'gold',0,high+r*.872,.146,.221,.383,8);
  const drape=group(p,0,high+r*.883,0);
  bar(drape,'gold',[0,0,0],[0,-.622,0],.012);
  star(drape,warm,0,-.669,0,.132,.24,5);
  glow(drape,0,-.669,0,.928,'#ffb855',.526);
}

export function galleries(w){
  const rng=seeded(17176);
  const p=w.statics;
  for(const s of [-1,1]){
    const loggia=group(p,s*7.42,.16,-7.313,-.24*s);
    cornice(loggia);
    const path=group(p,10.191*s,0,0,-s*PI*.5);
    for(let i=-2;i<=2;i++){
      const a=group(path,4.857*i,0,0);
      arcade(a,4.857,4.94+.19*s*i,rng);
    }
    const end=group(p,s*6.896,.773,11.64,PI+.324*s);
    arcade(end,5.682,4.838,rng);
    // A run of raised side seats set beyond the playable aisles.
    for(let i=0;i<15;i++){
      const z=-5.76+i*1.029;
      const y=1.108+Math.max(0,z)*.16;
      const g=group(p,s*9.283,y,z,-s*1.084);
      box(g,'walnut',0,-.719,0,.957,1.513,.916);
      box(g,'walnut',0,.451,.409,.969,1.188,.141);
      star(g,'gold',0,.639,.496,.146,.37,8);
      for(const v of [-1,1])box(g,'gold',v*.455,.486,.322,.042,1.032,.046);
      box(g,velour(),0,.581,.291,.895,.86,.148,.071);
      box(g,velour(),0,.088,-.026,.861,.167,.838,.081);
      ball(g,ice,0,1.036,.406,.518,.096,.17,10);
      if(i%3!==0)bird(g,0,.219,-.143,.948,rng()*.628-.314);
    }
  }
}

export function crown(p){
  // The decorated crest follows the arc of the cornice. Both faces have
  // bevel rails, so the frame stays legible when looking up from onstage.
  const mat=lit('#fff9f1',1.261,{map:tex.gin,side:T.DoubleSide,alphaTest:.414});
  const shape=(u,v)=>[(u-.5)*15.019,5.152+4.363*v,.969+.441*Math.sin(u*PI)];
  mesh(p,grid(58,8,shape),mat);
  for(let n of [-1,1]){
    glow(p,n*2.724,7.413,1.405,1.506,'#ffbc44',.522);
    for(let j=0;j<3;j++){
      curve(p,'antique',[[n*6.664,5.706-j*.107,.55],[n*5.47,7.136-j*.105,.499],[n*3.926,7.598-j*.109,.482],[n*2.459,7.491,.468]],.041,26);
    }
  }
  glow(p,-.344,7.644,1.488,2.591,'#ffac51',.51);
}

// Paper scenery, fly ropes, sandbags and light housings are set at different
// depths. Looking back through the cut ticket exposes the reverse of the set.
export function flies(w,stage,snow){
  const rig=group(w.statics,0,.419,-11.96);
  const canvas=mat('#192e42',{map:tex.plaster,roughness:.936,side:T.DoubleSide});
  mesh(rig,grid(148,28,(u,v)=>[(u-.5)*16.72,v*7.59,.083*Math.sin(u*TAU*18)]),canvas);
  for(let n=0;n<4;n++)bar(rig,'dark',[ -7,5.31+n*.566,1.55 ],[7,5.31+n*.566,1.55],.074);
  const rng=seeded(48);
  for(let i=0;i<17;i++){
    const x=-6.799+i*.839,z=1.358+rng()*.975;
    const y=3.221+rng()*2.564;
    bar(rig,'antique',[x,7.14,z],[x,y,z],.015);
    if(i%3===0){
      const b=group(rig,x,y,z);
      box(b,'marine',0,0,0,.515,.345,.427);
      plane(b,lit('#ffe3a7',2.54),0,0,.218,.382,.242);
      glow(b,0,0,.326,.99,'#ffb753',.444);
    }else ring(rig,'gold',x,y-.106,z,.112,.023);
  }
  for(const x of [-3.56,2.466]){
    const y=x<0?4.67:2.624;
    const cloud=group(rig,x,y,.619);
    const paper=mat('#f4dfbe',{map:tex.plaster});
    for(let i=-3;i<=3;i++){
      const base=(3-Math.abs(i))*.078;
      ball(cloud,paper,i*.589,base,.2,.841,.144+.186*(3-Math.abs(i)),.052,16);
    }
  }
  if(!snow)return;
  // The torn proscenium frames the backstage viewpoint. It is a physical
  // deckle edge with a lit rim, not a full-screen frame.
  const back=group(w.statics,1.01,0,-6.379);
  const upper=[];
  for(let i=0;i<=166;i++){
    const x=(i/166-.5)*8.487;
    upper.push([x,2.981+.056*Math.cos(4*x)+rng()*.059+.035*Math.sin(7*x),.025*Math.cos(i*.963)]);
  }
  const torn=grid(166,4,(u,v)=>{
    const [x,y,z]=upper[Math.round(u*166)];
    return [x,y+(5.475-y)*v,z+.04*Math.sin(x*15)];
  });
  mesh(back,torn,mat('#c07e48',{map:tex.plaster,side:T.DoubleSide}));
  curve(back,'#ffdc8b',upper,.005,211);
  // Remnants of the old set viewed from the reverse, below eye level.
  for(const sign of [-1,1]){
    const flat=group(back,sign*1.057,0,-.294);
    const profile=(u,v)=>{
      const edge=1.087+.138*Math.cos(u*PI*4.316)+.111*Math.sin(u*PI*8.576);
      return [sign*(u-.5)*1.781,edge*v,0];
    };
    mesh(flat,grid(92,1,profile),mat('#ae6937',{map:tex.plaster,side:T.DoubleSide}));
    curve(flat,'cream',Array.from({length:74},(_,i)=>profile(i/73,1)),.014,93);
    for(let k=0;k<2;k++){
      box(flat,'oak',sign*(-.456+.873*k),.712,-.033,.059,.524,.045);
      ball(flat,'gold',sign*(-.456+.873*k),.93,-.071,.014);
    }
  }
  for(const s of [-1,1]){
    const fall=grid(44,16,(u,v)=>[s*((s===1?.918:1.076)+u*1.899+.318*Math.sin(v*PI)),4.766*v,.083*Math.cos(u*TAU*5)-.056]);
    mesh(back,fall,velour('#e9bda4',T.DoubleSide));
    curve(back,'gold',[[s*1.53,2.154,-.18],[s*2.266,2.124,-.198],[s*3.299,2.318,-.166]],.051);
  }
}

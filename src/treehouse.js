import * as T from 'three';
import {PI,TAU,group,mesh,mat,lit,tex,box,bar,ball,cyl,lathe,curve,ring,glow,star,point,plane,batch,zone,grid,shade,noCast} from './geometry.js';
import {damp,range,seeded} from './motion.js';
import {trunk,stone} from './woodland.js';
import {createBook,particles} from './magic.js';
import {vine,bookStack,volumes,armillary,pot,candle,mug,vase} from './props.js';
const {sin,cos}=Math;
const amber=lit('#ffbd58',2.18);
const honey=lit('#ffe9ab',2.5);
const slate='#21514a';
const copper='#af6236';

function arch(p,x,z,b,r,material,width) {
  for(const k of [-1,1])cyl(p,material,x+k*r,b/2,z,width,b,width,12);
  ring(p,material,x,b,z,r,width,0,0,PI,40);
}
function archFace(p,m,r,y,z,depth=.082){
  const profile=new T.Shape();
  profile.moveTo(-r,0);profile.lineTo(-r,y);
  profile.absarc(0,y,r,PI,0,true);profile.lineTo(r,0);profile.closePath();
  const geo=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false,curveSegments:28});
  return mesh(p,geo,m,0,0,z);
}
function pane(p,x,y,z,r,inside=false){
  const a=group(p,x,y,z);
  ring(a,'walnut',0,0,0,r,.097);
  ring(a,'antique',0,0,.055,r*.91,.027);
  if(inside){
    const g=new T.CircleGeometry(r*.91,56);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.322+.12,uv.getY(i)*.92+.054);
    mesh(a,g,lit('#ffffee',1.72,{map:tex.woodland}));
  }else{
    mesh(a,new T.CircleGeometry(r*.98,40),amber,0,0,.011);
    glow(a,0,0,.12,3.41*r,'#ffc357',.52);
  }
  for(const k of [-1,0,1]){
    const dx=r*k*.43;
    const h=1.85*Math.sqrt(r*r-dx*dx);
    box(a,'walnut',dx,0,.05,.039,h,.041);
  }
  box(a,'walnut',0,.106*r,.05,1.91*r,.059,.05);
  ring(a,'gold',0,0,.099,.27*r,.019);
  star(a,'polished',0,0,.115,.229*r,.48,4,.024);
}
function lantern(p,x,y,z,s=1){
  const l=group(p,x,y,z);l.scale.setScalar(s);
  cyl(l,'darkMetal',0,.37,0,.013,.52,.013,6);
  ring(l,'antique',0,.232,0,.082,.012);
  cyl(l,'antique',0,.166,0,.051,.129,.172,6);
  cyl(l,'walnut',0,-.163,0,.164,.067,.093,6);
  ball(l,'gold',0,-.242,0,.043,.066,.043,9);
  cyl(l,honey,0,0,0,.127,.288,.115,6);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;bar(l,'darkMetal',[sin(a)*.126,-.16,cos(a)*.126],[sin(a)*.139,.13,cos(a)*.139],.012,.012,5);
  }
  glow(l,0,0,.18,1.99,'#ffb552',.67);
}
function roof(p,r,y,h,col=slate){
  const part=group(p,0,y,0);
  for(let i=0;i<8;i++){
    const radius=k=>r*(.065+.936*Math.pow(1-k/8,1.63));
    const bottom=radius(i),top=radius(i+1);
    cyl(part,i%2?col:'#295c52',0,h*(i+.5)/8,0,top,h/8+.022,bottom,36);
    ring(part,i===0?'antique':'#674632',0,h*i/8,0,bottom,.044,PI/2);
    if(i<5){
      const n=30-i*4;
      for(let j=0;j<n;j++){
        const a=TAU*(j+.5*(i%2))/n;
        bar(part,i===0?'#c68a48':'#396960',[sin(a)*bottom,h*i/8+.02,cos(a)*bottom],
          [sin(a)*top,h*(i+1)/8,cos(a)*top],.02,.022,5);
      }
    }
  }
  lathe(part,'antique',0,h-.09,0,[[0,0],[.16,0],[.088,.15],[.08,.28],[0,.67]],14);
  ball(part,'polished',0,h+.26,0,.119);
}
function cabin(p,x,y,z,r,s){
  const a=group(p,x,y,z);a.scale.setScalar(s);
  cyl(a,'walnut',0,.11,0,r+.13,.26,r+.114,28);
  cyl(a,'oak',0,1.062,0,r,1.93,r,28);
  for(let i=0;i<28;i++){
    const b=group(a,0,0,0,i*TAU/28);
    box(b,i%3===0?'cherry':'walnut',0,1,r,.055,1.97,.093);
  }
  for(const h of [.25,1.814,1.99])ring(a,'cherry',0,h,0,r+.03,.074,PI/2);
  for(const side of [-1,0,1]){
    const b=group(a,0,0,0,side*1.07);
    pane(b,0,1.09,r+.07,Math.min(.54,r*.39));
    box(b,'walnut',0,.497,r+.113,1.15,.117,.31,.027);
    vine(b,.46,.538,r+.271,.952,-1);
  }
  roof(a,r+.45,1.926,1.486);
}
export function entrance(w){
  const p=w.statics,scene=w.scene;
  const z=-16.79;
  const a=group(p,0,0,z);
  const b=w.bark;
  trunk(p,b,0,-.49,-21.42,2.55,20.8,17,true,.41);
  for(let j=0;j<6;j++){
    const t=j*2.399+.91;
    const mid=[sin(t)*3.72,7+j*.83,-21+cos(t)*3.41];
    const end=[sin(t)*6.28,9.45+j*.82,-21+cos(t)*5.44];
    bar(p,b,[0,4+j*.81,-21],mid,1.24,.712);bar(p,b,mid,end,.756,.275);
    bar(p,b,mid,[mid[0]+1.37,mid[1]+3,mid[2]-.19],.56,.17);
  }
  for(const k of [-1,1]){
    trunk(a,b,k*2.63,-.34,-1.03,.94,10.13,5+k,true,k*1.74);
    for(let j=0;j<4;j++){
      const pts=[[k*(2.58+.14*j),3.16,-1],[k*(2.47+j*.354),1.33,.079],[k*(2.28+j*.727),.431,1.31],[k*(2.046+j*1.15),-.046,2.73+j*.51]];
      for(let i=0;i<3;i++)bar(a,b,pts[i],pts[i+1],.55-.12*i,.45-.159*i,10);
    }
    w.solid(2.14*k,z+.37,2.29,1.15);
    for(let j=0;j<3;j++)w.circle(k*(2.6+j*.862),z+1.31+j*.37,.69);
  }
  // The trunk carries two lived-in bays and a curved timber balcony.
  cabin(p,-2.53,3.31,-18.59,1.72,1.12);
  cabin(p,2.69,4.37,-18.67,1.48,.987);
  cabin(p,.536,5.95,-18.46,1.37,.893);
  for(const [h,d,wd] of [[3.18,.199,4.31],[3.35,.091,4.51],[3.43,.083,4.52]]){
    cyl(a,h===3.18?'walnut':'cherry',0,h,-3.07,wd,d,wd,60);
  }
  for(let i=-10;i<=10;i++){
    const g=group(a,0,0,-3.07,i*.135);
    cyl(g,'walnut',0,3.81,4.34,.051,.866,.065,8);
    ball(g,'antique',0,4.25,4.34,.086,.096,.086,8);
    if(i%2===0)vine(g,0,3.45,4.41,.62+.61*(1+sin(i*9)),i%4?1:-1);
    if(i%3===0)bar(g,'cherry',[0,2.02,2.92],[0,3.19,4.164],.141,.148);
  }
  for(const y of [3.65,4.2])ring(a,'walnut',0,y,-3.07,4.34,.05,PI/2);
  pane(a,0,4.92,.044,.582);
  for(const k of [-1,1])lantern(a,1.51*k,2.49,.728,1.29);
  const front=group(a,0,0,-.586);
  for(let i=-12;i<=12;i++)box(front,i%2?'walnut':'cherry',i*.181,1.614,0,.18,3.29,.089,.012);
  for(const side of [-1,1]){
    pane(a,side*1.68,1.52,-.409,.36);
    cyl(a,'walnut',side*2.21,1.63,-.271,.187,3.26,.244,12);
    stone(p,side*1.73,.122,z+.37,.58,.415,.517,side*21);
  }
  archFace(a,'dark',1.173,1.884,-.402);
  archFace(a,lit('#fff3b0',1.774),.959,1.873,-.284);
  arch(a,0,-.011,1.848,1.017,'walnut',.149);
  arch(a,0,.091,1.848,1.027,'gold',.032);
  arch(a,0,.095,1.848,.941,'antique',.04);
  const pivot=group(scene,-.926,0,z);
  const door=group(pivot,.926,0,0);
  archFace(door,'marine',.923,1.846,-.045);
  for(let i=-6;i<=6;i++){
    const x=i*.139,h=1.82+Math.sqrt(.846-x*x);
    box(door,i%2?'teal':'#26545a',x,h*.5,.042,.133,h,.053,.008);
  }
  arch(door,0,.078,1.84,.869,'antique',.035);
  for(let i=0;i<3;i++)ring(door,i===1?'antique':'gold',0,1.578,.111,[.34,.462,.576][i],.025);
  for(let j=0;j<5;j++){
    const v=group(door,0,1.578,.122);v.rotation.z=j*TAU/5;
    star(v,'polished',0,.474,0,.12,.42,4,.046);
    box(v,'gold',0,.252,0,.034,.344,.033);
  }
  cyl(door,'gold',0,1.578,.144,.194,.036,.194,40).rotation.x=PI/2;
  ball(door,'dark',0,1.633,.186,.06,.06,.015);
  box(door,'dark',0,1.539,.182,.042,.13,.031);
  for(const y of [.25,2.09])box(door,'antique',-.661,y,.09,.452,.081,.064);
  ball(door,'polished',.671,1.042,.151,.106);
  noCast(pivot);
  const leak=glow(scene,0,1.334,z+.071,5.57,'#ffe1a8',0);
  const halo=point(scene,'#ffac55',4.96,5.66,.135,2.24,-15.425);
  const gate=w.treeGate={open:0};
  w.gate={x:0,half:.879};
  w.item('oak',0,1.362,z+.097,2,2.748,.34,2.92);
  w.updates.push((t,dt,s)=>{
    gate.open=damp(gate.open,s.unlocked?1:0,2.85,dt);
    pivot.rotation.y=gate.open*1.483;
    leak.material.opacity=gate.open*.88;
    halo.intensity=4.86+.14*sin(t*2)+gate.open*4;
  });
}
export function makeTreeRoom(){
  const w=zone('house',[3.027,3.027]),sc=w.scene,p=w.statics;
  sc.background=new T.Color('#543429');sc.environment=tex.skyLight;sc.environmentIntensity=.34;
  sc.add(new T.HemisphereLight(0xffedd6,0xffba81,1.44));
  point(sc,'#ffd28d',4.6,6.88,0,3.041,.16);
  point(sc,'#ffe8aa',4.7,5.2,-1.373,1.438,-1.42);
  const sun=new T.DirectionalLight(0xffe7a4,1.15);sun.position.set(2.3,5,3.47);sc.add(sun);
  for(let i=-11;i<=11;i++)box(p,i%2?'cherry':'walnut',i*.301,-.089,0,.297,.17,6.61);
  mesh(p,new T.CircleGeometry(2.27,80),mat('#fff2dd',{map:tex.rug}),0,.012,0).rotation.x=-PI/2;
  for(let j=0;j<4;j++){
    const wall=group(p,0,0,0,j*PI/2);
    for(let i=-16;i<=16;i++)box(wall,i%3?'walnut':'cherry',i*.2,2,-3.17,.199,4,.138,.011);
    for(const y of [.165,3.22,3.849])box(wall,'dark',0,y,-3.011,6.23,.22,.205);
    for(const x of [-2.82,2.82])cyl(wall,'cherry',x,2,-2.91,.189,4,.204);
    if(j!==2){
      pane(wall,0,2.07,-3,1.068,true);
      box(wall,'oak',0,.984,-2.826,2.791,.161,.597,.022);
      vine(wall,-1.32,3.341,-2.716,1.74,1);vine(wall,1.365,3.46,-2.736,1.296,-1);
      pot(wall,-.972,1.078,-2.751,.78,'leaf','teal');candle(wall,.848,1.06,-2.64,1.1);
      w.solid(j===0?0:j===1?-2.832:2.832,j===0?-2.846:0,j===0?2.91:.63,j===0?.63:2.91);
    }else{
      archFace(wall,'marine',.86,1.684,-2.992);
      arch(wall,0,-2.909,1.684,.895,'antique',.107);
      ring(wall,'gold',0,1.528,-2.84,.38,.023);
      star(wall,'gold',0,1.528,-2.816,.329,.31,8,.05);
      w.item('outside',0,1.28,2.926,1.8,2.611,.18,2.42);
    }
    for(const k of [-1,1]){
      const g=group(wall,k*2.066,0,-2.72);
      box(g,'dark',0,1.135,-.174,1,2.251,.212);
      for(let l=0;l<5;l++)box(g,'cherry',0,.17+l*.531,0,1.07,.067,.39);
      for(const x of [-.504,.504])box(g,'walnut',x,1.126,0,.089,2.26,.432);
      for(let i=0;i<4;i++)volumes(g,0,.209+i*.531,.05,.84,1.11);
      lantern(g,0,2.75,.27,.87);
    }
  }
  box(p,'dark',0,4.021,0,6.44,.135,6.46);
  for(let i=-2;i<=2;i++)box(p,'walnut',i*1.284,3.631,0,.193,.31,6.36);
  const desk=group(p,0,0,-1.376);
  box(desk,'oak',0,.827,0,2.84,.131,1.186,.046);
  for(const x of [-1.18,1.18])for(const z of [-.443,.443])cyl(desk,'walnut',x,.426,z,.09,.852,.128);
  box(desk,'teal',0,.899,0,1.753,.019,.89,.008);
  bookStack(desk,-1.024,.902,.123,.812,3);armillary(desk,.965,.886,0,.8);mug(desk,.615,.933,.334,.87);
  shade(p,0,0,-1.37,4.28,2.5);
  w.solid(0,-1.376,2.84,1.186);
  w.book=createBook(sc);w.book.root.position.set(0,1.484,-1.259);
  w.book.root.rotation.set(-.354,0,.014);w.book.root.scale.setScalar(1.13);
  w.item('journal',0,1.484,-1.259,1.317,1.044,1.114,2.72);
  const dust=particles(sc,512,[6,3.7,6],778);
  dust.mesh.position.y=1.91;w.updates.push(t=>dust.tick(t,.98));
  batch(p);return w;
}

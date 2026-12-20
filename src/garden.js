import * as T from 'three';
import { PI,TAU,V,mat,group,mesh,box,ball,cyl,lathe,ring,bar,curve,star,shade,glow,batch,noCast,zone } from './geometry.js';
import { seeded } from './motion.js';
import { lighting } from './architecture.js';
import { particles } from './magic.js';
import { pot, vine } from './props.js';
import { fountain } from './wishing-spring.js';
import { altar,orchard,flowers,hangingGarden,starsAbove,petals,bellCrown } from './cloud-garden.js';
import { score } from './story.js';

const SIZE=5.65;
const shell='#f6e5bb',stone='#fff4d6',turq='#267c83',slate='#194561';
const R=seeded(191221);
function arcade(w) {
  const p=w.statics;
  const tiles=['#f0daba','#efdebd','#ebdebf','#f9eacf','#fcf0d9'];
  box(p,slate,0,-.108,0,SIZE*2+.6,.201,SIZE*2+.6);
  const n=13, len=SIZE*2/n;
  for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){
    const rim=Math.max(Math.abs(x),Math.abs(z))===6;
    box(p,rim?turq:tiles[Math.floor(R()*5)],x*len,-.032,z*len,len-.008,.069,len-.008,.008);
    if(x<6&&z<6)box(p,slate,(x+.5)*len,.004,(z+.5)*len,.163,.009,.163).rotation.y=PI/4;
  }
  for(const r of [4.89,4.95])ring(p,'gold',0,.009,0,r,.017,PI/2,0,TAU,96);
  for(let j=0;j<4;j++){
    const g=group(p,0,0,0,j*PI/2);
    const step=SIZE*2/3;
    for(let i=0;i<3;i++){
      const x=-SIZE+i*step;
      const center=x+step*.5;
      const col=group(g,x,0,-SIZE);
      lathe(col,stone,0,0,0,[[0,.01],[.35,.01],[.35,.192],[.311,.25],[.31,.41],[.238,.553],[.268,.616],[.242,.68],[.18,.775],[.151,3.204],[.202,3.254],[.213,3.40],[.312,3.51],[.332,3.596],[.332,3.672],[0,3.684]],14);
      box(col,shell,0,.198,0,.716,.37,.716,.046);
      for(const [y,r]of [[.456,.299],[.69,.225],[.756,.209],[3.277,.213],[3.417,.25],[3.632,.348]]){
        cyl(col,y>3?'gold':turq,0,y,0,r,.058,undefined,16);
      }
      const opening=j===2&&i===1;
      if(!opening){
        box(g,shell,center,.179,-SIZE,step,.34,.297,.017);
        box(g,turq,center,.349,-SIZE,step,.048,.326,.012);
        box(g,stone,center,.813,-SIZE,step,.096,.244,.021);
        box(g,'gold',center,.746,-SIZE,step,.026,.15);
        for(let m=1;m<10;m++) {
          lathe(g,stone,x+m*step/10,.353,-SIZE,[[.069,0],[.068,.061],[.041,.116],[.069,.207],[.053,.237],[.038,.339],[.079,.411]],8);
        }
      }
      const aPts=(r,h,depth)=>Array.from({length:33},(_,k)=>{
        const a=PI*k/32;
        return [center+Math.cos(a)*r,3.61+Math.sin(a)*h,depth-SIZE];
      });
      curve(g,stone,aPts(step*.5,1.43,0),.15,36);
      curve(g,turq,aPts(step*.5-.112,1.304,.067),.052,36);
      curve(g,'gold',aPts(step*.5-.174,1.238,.072),.023,36);
      for(const k of [-1,1]) {
        const a=group(g,center+k*1.207,4.868,-SIZE+.04);
        a.rotation.z=k*.44;
        box(a,shell,0,0,0,.202,.542,.417,.044);
      }
      hangingGarden(g,x,step,SIZE,opening);
      const tx=Math.sin(j*PI/2),tz=Math.cos(j*PI/2);
      w.circle(tz*x-tx*SIZE,-x*tx-tz*SIZE,.365);
    }
    box(g,turq,0,5.116,-SIZE,11.58,.186,.346,.033);
    box(g,'gold',0,5.232,-SIZE,11.72,.037,.291);
    const beams=[-SIZE,-SIZE/3,SIZE/3];
    for(const x of beams){
      curve(g,turq,[[x,5.13,-SIZE],[x*.811,5.883,-SIZE*.811],[x*.372,6.62,-SIZE*.372],[0,6.905,0]],.064,18);
    }
  }
  ring(p,'gold',0,6.449,0,2.82,.064,PI/2);
  ring(p,turq,0,6.813,0,1.063,.124,PI/2);
  bar(p,'gold',[0,6.91,0],[0,5.274,0],.024);
  ring(p,'gold',0,4.757,0,.57,.048,0,0);
  star(p,'gold',0,4.749,0,.481,.24,8,.048);
  starsAbove(p);
  for(const k of [-1,1])for(const j of [-1,1])orchard(w,k*4.53,j*4.597);
  for(let i=0;i<4;i++){
    const g=group(p,0,0,0,i*PI/2);
    for(const s of [-1,1]){
      const y=group(g,2.481*s,0,-5.041);
      pot(y,0,0,0,1.62,'none',slate);
      flowers(y,0,.514,0,.484);
      const pos=y.getWorldPosition(V());w.circle(pos.x,pos.z,.371);
    }
  }
}
function addBell(w,index,x,z,clr) {
  const g=group(w.statics,x,0,z,-.21+index*.27);
  shade(g,0,.009,0,1.774,1.36,.531);
  cyl(g,turq,0,.117,0,.526,.224,.588,8);
  cyl(g,shell,0,.261,0,.548,.109,.532,8);
  for(const k of [-1,1]){
    const x=.415*k;
    lathe(g,stone,x,.304,0,[[.137,0],[.129,.221],[.083,.282],[.069,1.403],[.105,1.443],[.113,1.6]],12);
    cyl(g,'gold',x,.582,0,.091,.044);
    cyl(g,'gold',x,1.811,0,.119,.058);
  }
  ring(g,turq,0,1.843,0,.427,.098,0,0,PI);
  ring(g,'gold',0,1.858,.026,.353,.031,0,0,PI);
  star(g,'gold',0,2.367,0,.18,.332,4,.042);
  for(const k of [-1,1]){
    ring(g,'gold',k*.415,.69,0,.087,.016,PI/2);
    flowers(g,k*.379,.371,0,.216);
  }
  bellCrown(g);
  ring(g,'polished',0,1.84,0,.534,.017,0,0,PI);
  ring(g,'gold',0,.308,0,.527,.021,PI/2);
  star(g,'gold',0,.16,.562,.132,.32,8,.02);
  const hanging=group(w.scene,x,2.213,z,-.21+index*.27);
  bar(hanging,'gold',[0,0,0],[0,-.326,0],.011);
  lathe(hanging,'gold',0,-.469,0,[[0,0],[.191,0],[.192,.031],[.149,.062],[.122,.172],[.083,.209],[0,.219]]);
  for(let i=-2;i<=2;i++){
    const len=.282-Math.abs(i)*.027;
    cyl(hanging,'polished',i*.07,-.47-len/2,0,.014,len,.016,8);
  }
  const m=new T.MeshStandardMaterial({color:clr,emissive:clr,emissiveIntensity:.126,roughness:.23,metalness:.227});
  const gem=mesh(hanging,new T.OctahedronGeometry(.167),m,0,-.949,0);gem.scale.y=1.437;
  gem.add(new T.LineSegments(new T.EdgesGeometry(gem.geometry),new T.LineBasicMaterial({color:'#ffffda',transparent:true,opacity:.88})));
  ring(hanging,'polished',0,-.446,0,.193,.009,PI/2);
  ring(hanging,'polished',0,-.329,0,.13,.009,PI/2);
  for(let i=0;i<8;i++){
    const a=group(hanging,0,0,0,i*TAU/8);
    star(a,'polished',0,-.381,.153,.039,.37,4,.006);
  }
  cyl(hanging,'gold',0,-.718,0,.026,.108,.012);
  ball(hanging,'polished',0,-.739,0,.035,.053,.035,10);
  ball(hanging,'polished',0,-1.17,0,.032,.066,.032,10);
  glow(hanging,.079,-.902,.117,.279,'#fffde9',.86,'twinkle');
  star(hanging,'gold',0,-1.246,0,.073,.272,4,.026);
  const light=glow(hanging,0,-.928,.164,.96,clr,.585);
  const sparks=particles(hanging,37,[.807,1.1,.732],871*index,true);sparks.mesh.position.y=-.881;
  noCast(hanging);
  const b={rungAt:-10};w.bells.push(b);
  w.updates.push((t,dt,s)=>{
    const done=!!(s.bells&(1<<index)),a=t-b.rungAt;
    const k=a<0?0:Math.exp(-1.33*a);
    hanging.rotation.z=.036*Math.sin(t*1.922+index)+.421*k*Math.sin(a*9.69);
    gem.rotation.y=t*.915;
    m.emissiveIntensity=done?.966:.221;
    light.material.opacity=(done?.823:.284)+Math.sin(3*t)*.145+.215*k;
    sparks.tick(t,done?1:.408);
  });
  w.circle(x,z,.568);
  w.item('bell'+index,x,1.328,z,1.014,2.45,.892,2.466);
}
function gateway(w) {
  const p=group(w.statics,0,0,SIZE-.046,PI);
  for(const k of [-1,1]){
    box(p,stone,.99*k,1.377,0,.262,2.738,.397,.017);
    for(const y of [.15,2.591])box(p,turq,.99*k,y,0,.327,.185,.43,.016);
    pot(p,1.434*k,.016,.129,.978,'flowers',turq);
    vine(p,.99*k,2.614,.227,.937,k);
  }
  ring(p,stone,0,2.645,0,.99,.171,0,0,PI);
  ring(p,'gold',0,2.645,.169,.945,.026,0,0,PI);
  box(p,slate,0,1.219,0,1.823,2.46,.14,.018);
  const disk=cyl(p,slate,0,2.474,0,.94,.152,.94,48);disk.rotation.x=PI/2;
  for(const r of [.42,.545])ring(p,'gold',0,1.58,.112,r,.025);
  star(p,'polished',0,1.58,.137,.41,.29,8,.042);
  for(const k of [-1,1]) {
    box(p,'gold',.746*k,1.496,.128,.026,2.708,.031);
    star(p,'gold',0,1.58+.718*k,.123,.114,.291,4,.019);
  }
  w.item('return',0,1.381,SIZE-.073,2.233,2.767,.443,2.625);
  w.solid(0,SIZE-.054,2.312,.424);
}
export function makeGarden() {
  const w=zone('garden',[SIZE-.07,SIZE-.07]);w.bells=[];
  lighting(w,true);arcade(w);fountain(w);gateway(w);
  const places=[[-3.123,1.651],[3.478,1.16],[1.648,-3.728]];
  places.forEach(([x,z],i)=>addBell(w,i,x,z,score.find(v=>v.bell===i).color));
  altar(w);petals(w);
  const dust=particles(w.scene,398,[10.89,4.69,10.89],105);
  dust.mesh.position.y=2.43;w.updates.push(t=>dust.tick(t,.897));
  batch(w.statics);
  return w;
}

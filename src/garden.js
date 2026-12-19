import * as T from 'three';
import { PI,TAU,V,mat,tex,lit,group,mesh,box,plane,ball,cyl,lathe,ring,bar,curve,star,grid,shade,glow,batch,noCast,zone } from './geometry.js';
import { clamp, mix, range, seeded, damp } from './motion.js';
import { lighting } from './architecture.js';
import { createBook, particles } from './magic.js';
import { pot, leaf, vine, bouquet } from './props.js';

const SIZE=5.65;
const shell='#f6e5bb',stone='#fff4d6',turq='#328789',slate='#205362',moss='#4a883f';
const R=seeded(191221);
const clockwork=()=>mat('#ebfeff',{roughness:.16,metalness:.085});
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
  for(const r of [1.634,1.791,2.228,2.296,4.89,4.95])ring(p,r<2.24?turq:'gold',0,.004,0,r,.016,PI/2,0,TAU,96);
  for(let i=0;i<32;i++){
    const a=i*TAU/32;
    star(p,i%2?'antique':slate,Math.sin(a)*2.004,.011,Math.cos(a)*2.004,i%2?.088:.157,.34,4,.009).rotation.set(-PI/2,a,0,'YXZ');
  }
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
      if(!opening) {
        for(let k=0;k<4;k++){
          const x0=x+.2+.42*k;
          const h=3.602+1.399*Math.sqrt(1-((x0-center)/1.89)**2);
          vine(g,x0,h,-SIZE+.144,.48+R()*.772,k%2?1:-1);
          const c=['#9a76d1','#b299d9','#8f7bd7','#d597db'][k];
          const s0=.42+R()*.589;
          for(let l=0;l<9;l++){
            const b=(1-l/12)*.116;
            ball(g,c,x0+Math.sin(l*2.4)*.07,h-.07-l*s0/9,-SIZE+.177+Math.cos(l*2.4)*.067,b,b*1.3,b,7);
          }
        }
      }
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
  for(const k of [-1,1])for(const j of [-1,1]){
    const x=k*4.53,z=j*4.597;
    const bed=group(p,x,0,z);
    cyl(bed,turq,0,.21,0,.948,.42,1.067,12);
    cyl(bed,stone,0,.451,0,1.018,.112,1.011,12);
    cyl(bed,'#835b36',0,.515,0,.923,.04,.913,20);
    w.circle(x,z,1.015);
    bar(bed,'walnut',[0,.424,0],[.189,2.129,.125],.189,.096);
    for(let i=0;i<10;i++){
      const a=i*2.4;const e=[Math.cos(a)*(.41+R()*.47),1.639+R()*1.288,Math.sin(a)*.87];
      bar(bed,'walnut',[.08,1.27,.092],e,.051,.021);
      const c=['#418248','#69a449','#9bbc54','#67a659','#4b9660'][i%5];
      for(let h=0;h<4;h++){
        const pt=e.map(n=>n+R()*.54-.27);
        const s=.229+R()*.23;
        ball(bed,c,...pt,s,s*.944,s,9);
        if(h<2)ball(bed,'#ff982b',pt[0],pt[1]-s*.71,pt[2]+s*.54,.092,.107,.092,10);
      }
    }
    for(let i=0;i<18;i++){
      const a=i*2.4;
      leaf(bed,[0,.519,0],[Math.sin(a)*1.1,.528+R()*.485,Math.cos(a)*1.1],.361,i%2?'#86b443':moss,.67,.33);
    }
    for(const i of [-1,1])bouquet(bed,i*.664,.53,.08,.828,6,['#ff9c38','#fffdda','#ee7f87']);
  }
  for(let i=0;i<4;i++){
    const g=group(p,0,0,0,i*PI/2);
    for(const s of [-1,1]){
      const y=group(g,2.481*s,0,-5.041);
      pot(y,0,0,0,1.62,'fern',slate);
      bouquet(y,0,.399,0,1.61,8,['#ffe186','#fff7e5','#ff9fb5']);
      const pos=y.getWorldPosition(V());w.circle(pos.x,pos.z,.371);
    }
  }
}
function fountain(w){
  const g=w.statics;
  shade(g,0,.008,0,3.986,3.986,.56);
  const base=[[0,.009],[1.56,.009],[1.581,.058],[1.551,.171],[1.39,.193],[1.345,.344],[1.406,.405],[1.408,.487],[1.29,.487],[1.288,.136],[0,.136]];
  lathe(g,stone,0,0,0,base,56);
  for(const [y,r] of [[.18,1.485],[.319,1.361],[.435,1.417]])ring(g,y===.319?'gold':turq,0,y,0,r,.022,PI/2,0,TAU,64);
  const waterMat=mat('#3db7bd',{roughness:.216,emissive:'#176f77',emissiveIntensity:.378});
  cyl(g,waterMat,0,.362,0,1.294,.056,1.294,64);
  lathe(g,shell,0,.377,0,[[.482,0],[.438,.084],[.196,.166],[.157,.294],[.19,.412],[.274,.453],[.521,.55],[.658,.631],[.681,.699],[.622,.716],[.517,.61],[0,.591]],40);
  cyl(g,waterMat,0,1.041,0,.62,.083,.618,40);
  ring(g,'gold',0,1.042,0,.675,.024,PI/2);
  lathe(g,turq,0,1.064,0,[[.242,0],[.203,.061],[.154,.121],[.184,.158],[.088,.229],[.082,.281],[0,.298]]);
  const sun=group(w.scene,0,1.903,0);
  const gem=mesh(sun,new T.OctahedronGeometry(.244),mat('#8ffff0',{emissive:'#28f0e4',emissiveIntensity:.435,roughness:.13,metalness:.355}));
  gem.scale.y=1.653;
  ring(sun,'gold',0,0,0,.447,.024);
  ring(sun,'gold',0,0,0,.475,.011,.56);
  ring(sun,'polished',0,0,0,.37,.014,-.529);
  const rays=glow(sun,0,0,0,1.93,'#9bfff5',.38);
  noCast(sun);
  const flow=group(w.scene);
  for(let i=0;i<10;i++){
    const q=group(flow,0,0,0,TAU*i/10);
    const m=mat('#c4faff',{transparent:true,opacity:.71,roughness:.12,depthWrite:false});
    curve(q,m,[[0,1.273,.061],[0,1.565,.331],[0,1.424,.772],[0,.947,.997],[0,.371,1.132]],.016,20);
    for(let j=0;j<5;j++)ball(q,clockwork(),(R()-.5)*.154,.405+R()*.07,1.132+(R()-.5)*.146,.023,.04,.023,6);
  }
  noCast(batch(flow));
  const dust=particles(w.scene,91,[1.82,1.627,1.83],22,true);
  dust.mesh.position.y=1.364;
  const rings=[];
  for(const r of [.551,.898,1.157]){
    const o=ring(w.scene,lit('#dcfffe',1,{transparent:true,opacity:.36,depthWrite:false}),0,.396,0,r,.008,PI/2);
    rings.push(o);
  }
  w.updates.push((t,dt,state)=>{
    const awake=state.bells===7;
    sun.rotation.y=t*.655;
    sun.position.y=1.929+Math.sin(t*2.36)*.088;
    rays.material.opacity=awake?.83:.25;
    flow.visible=awake;
    flow.rotation.y=t*.336;
    flow.scale.y=1+Math.sin(t*4.71)*.014;
    dust.tick(t,awake?.911:.182);
    rings.forEach((o,i)=>{
      const k=.5+.5*Math.sin(t*1.356+i*2);
      o.scale.setScalar(.922+.147*k);o.material.opacity=(awake?.61:.26)*k;
    });
  });
  w.circle(0,0,1.557);
  w.item('fountain',0,1.194,0,1.461,2.26,1.461,2.701);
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
  const hanging=group(w.scene,x,2.213,z);
  bar(hanging,'gold',[0,0,0],[0,-.326,0],.011);
  lathe(hanging,'gold',0,-.469,0,[[0,0],[.191,0],[.192,.031],[.149,.062],[.122,.172],[.083,.209],[0,.219]]);
  for(let i=-2;i<=2;i++){
    const len=.282-Math.abs(i)*.027;
    cyl(hanging,'polished',i*.07,-.47-len/2,0,.014,len,.016,8);
  }
  const m=new T.MeshStandardMaterial({color:clr,emissive:clr,emissiveIntensity:.126,roughness:.23,metalness:.227});
  const gem=mesh(hanging,new T.OctahedronGeometry(.167),m,0,-.949,0);gem.scale.y=1.437;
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
  addBell(w,0,-3.123,1.651,'#e4a0ff');
  addBell(w,1,3.478,1.16,'#65ffcc');
  addBell(w,2,1.648,-3.728,'#ff9e57');
  w.book=createBook(w.scene);w.book.root.position.set(-1.263,1.467,-3.916);w.book.root.rotation.set(-.39,.152,.034);
  w.item('journal',-1.263,1.386,-3.916,.964,.94,.769,2.322);
  w.circle(-1.263,-3.916,.532);
  lathe(w.statics,stone,-1.263,0,-3.916,[[0,0],[.475,0],[.464,.162],[.211,.235],[.162,.718],[.375,.814],[.47,.831],[.464,.941],[0,.941]],12);
  cyl(w.statics,turq,-1.263,.936,-3.916,.46,.054,.46,12);
  const dust=particles(w.scene,398,[10.89,4.69,10.89],105);
  dust.mesh.position.y=2.43;w.updates.push(t=>dust.tick(t,.897));
  batch(w.statics);
  return w;
}

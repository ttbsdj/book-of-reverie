import * as T from 'three';
import {V,TAU,PI,tex,lit,mat,group,mesh,box,plane,bar,cyl,lathe,ball,ring,star,point,glow,batch,noCast,zone,curve,shade} from './geometry.js';
import {woodland,sites,terrain,stone,trunk,bloomSite} from './woodland.js';
import {makeBloom} from './moon-flower.js';
import {entrance} from './treehouse.js';
import {particles} from './magic.js';
import {colors} from './story.js';
import {keeper,crystalSeal} from './keeper.js';
import {range,seeded,mix} from './motion.js';
export {makeTreeRoom} from './treehouse.js';

const {sin,cos}=Math;
function crystal(p,k,s=1){
  const m=new T.MeshStandardMaterial({color:colors[k],emissive:colors[k],emissiveIntensity:.54,metalness:.16,roughness:.18,flatShading:true});
  const gem=group(p);gem.scale.setScalar(s);
  const body=lathe(gem,m,0,0,0,[[0,-.39],[.169,-.126],[.169,.168],[.024,.366],[0,.39]],6);
  body.geometry=body.geometry.toNonIndexed();body.geometry.computeVertexNormals();
  const edges=new T.LineSegments(new T.EdgesGeometry(body.geometry,14),
    new T.LineBasicMaterial({color:'#fffde5',transparent:true,opacity:.83}));
  gem.add(edges);
  const shine=glow(gem,0,.031,0,1.74,colors[k],.658);
  const tip=glow(gem,.081,.237,.106,.463,'#ffffef',1,'twinkle');
  return noCast(gem);
}

function fragment(w,k,x,z){
  const p=w.statics,y=terrain(x,z);
  const base=group(p,x,y,z);
  if(k===0){
    // An ancient moss-covered stump.
    trunk(base,w.bark,0,-.048,0,.533,.682,12,true,.019);
    cyl(base,'oak',.016,.623,.116,.217,.032,.242,20);
    for(const r of [.052,.109,.168])ring(base,'walnut',.016,.64,.116,r,.004,PI/2);
  }else if(k===1){
    for(let j=0;j<7;j++){
      const a=j*TAU/7;
      stone(base,cos(a)*.64,0,sin(a)*.64,.275,.33,.26,j+2);
    }
    stone(base,0,-.066,0,.67,.61,.58,1);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      const b=group(base,cos(a)*.84,.02,sin(a)*.81,a);
      const d=.5+sin(i*1.26)*.22;b.scale.setScalar(d);
      lathe(b,'#ead4ad',0,0,0,[[.091,0],[.051,.213],[.077,.315]],9);
      lathe(b,['#59b4d9','#9f85de','#65cca5'][i%3],0,0,0,[[0,.306],[.268,.277],[.214,.367],[.126,.478],[0,.497]],14);
      for(let j=0;j<5;j++)ball(b,'#fff4e2',.138*sin(j*1.257),.446,.138*cos(j*1.257),.026,.018,.027,6);
    }
  }else if(k===2){
    // Broken stone arch.
    const ruin=group(base,0,0,0,PI*.411);
    const rock=mat('#b2b1a6',{map:tex.bark});
    for(const side of [-1,1])for(let l=0;l<4;l++){
      const b=box(ruin,rock,side*1.066,.23+.512*l,-.494,.535,.51,.59,.039);
      b.rotation.y=.065*sin(l+side);
    }
    for(let j=0;j<11;j++){
      const a=(j+.5)*PI/11;
      const b=box(ruin,rock,cos(a)*1.068,2.017+sin(a)*1.11,-.497,.311,.46,.61,.031);
      b.rotation.z=a+PI/2;
    }
    for(let j=-1;j<=1;j++)stone(base,j*.309,-.061,0,.429,.648,.46,j);
  }else if(k===3){
    const log=group(base,0,.313,0,.378);
    bar(log,w.bark,[-1.623,0,0],[1.837,0,0],.382,.327,18);
    for(const side of [-1,1]){
      const x=side<0?-1.634:1.841;
      cyl(log,'oak',x,0,0,.311,.025,.311,20).rotation.z=PI*.5;
      for(const r of [.086,.16,.232])ring(log,'walnut',x+.017*side,0,0,r,.007,0,PI/2);
    }
    bar(log,w.bark,[.693,0,0],[.891,.635,.275],.168,.061);
  }else{
    stone(base,0,-.09,0,.842,.736,.691,7);
    for(let i=0;i<9;i++){
      const a=i*TAU/9;
      const b=group(base,sin(a)*.51,.21,cos(a)*.51,a);
      ball(b,'#bbc2e8',0,.108,.022,.103,.193,.053,8).rotation.x=.8;
    }
  }
  w.circle(x,z,.49);
  const anchor=group(w.scene,x,y+1.209,z);
  const gem=crystal(anchor,k);
  const pulse=glow(anchor,0,0,0,2.42,colors[k],.48);
  const dust=particles(anchor,46,[1.11,1.82,1.11],233+k*266,true);
  w.item('gem'+k,x,y+1.211,z,.924,1.124,.924,2.86);
  const seal=crystalSeal(anchor,k);
  const effect={picked:-30,seal};w.pieces.push(effect);
  w.updates.push((t,dt,s)=>{
    const age=t-effect.picked,done=!!(s.shards&(1<<k));
    anchor.visible=!done||age<.68;
    if(!anchor.visible)return;
    const reveal=seal.tick(t,dt,s);
    const take=done?range(age,0,.49):0;
    gem.position.y=.102*sin(t*1.57+k)+.481*take;
    gem.rotation.y=t*1.003+k;gem.rotation.z=.108*sin(t+k*4);
    gem.scale.setScalar((1-take)*(.702+.298*reveal));
    pulse.material.opacity=done?.94*(1-range(age,.087,.62)):.34+.14*sin(3*t+k);
    pulse.scale.setScalar(done?1.6+take*2.36:2.24);
    dust.tick(t,done?1-take:1);
  });
}
function starTable(w){
  const x=-2.42,z=-12.25,y=terrain(x,z);
  const table=group(w.statics,x,y,z),p=group(w.scene,x,y,z);
  const marble=mat('#c4be9f',{map:tex.bark});
  lathe(table,marble,0,0,0,[[0,-.11],[.639,-.11],[.645,.11],[.52,.214],[.483,.241],[.291,.586],[.343,.799],[.59,.913],[.684,.981],[.679,1.029],[0,1.029]],24);
  for(const [r,h] of [[.544,.188],[.343,.526],[.657,.974],[.602,1.031],[.318,1.042]])
    ring(table,'antique',0,h,0,r,.029,PI/2);
  cyl(table,'marine',0,1.02,0,.6,.033,.57,40);
  star(table,'gold',0,1.042,0,.498,.459,5,.012).rotation.x=-PI/2;
  const parts=[];
  for(let j=0;j<5;j++){
    const a=TAU*j/5,b=group(table,0,0,0,a);
    ring(b,'polished',0,1.065,.429,.095,.014,PI/2);
    cyl(b,'ink',0,1.056,.429,.089,.017,.088,8);
    const gem=crystal(p,j,.266);parts.push(gem);
  }
  const key=group(p,0,1.67,0);
  const gold=mat('#ffc457',{metalness:.43,roughness:.196,emissive:'#ff9f29',emissiveIntensity:.41});
  ring(key,gold,0,.234,0,.151,.04);
  ring(key,'polished',0,.234,0,.086,.022);
  star(key,lit('#ffedb1',2.4),0,.233,.01,.098,.35,5,.018);
  cyl(key,gold,0,-.196,0,.043,.562,.042,12);
  for(const r of [-.071,-.39,-.487])cyl(key,gold,0,r,0,.062,.049,.066,10);
  box(key,gold,.086,-.363,0,.183,.049,.066);
  box(key,gold,.126,-.456,0,.108,.079,.07);
  box(key,gold,.071,-.407,0,.05,.104,.051);
  const light=glow(p,0,1.65,0,2.44,'#ffd865',.69);
  const dust=particles(p,77,[1.09,1.71,1.08],391,true);dust.mesh.position.y=1.521;
  noCast(p);
  w.item('forge',x,y+1.121,z,1.597,1.816,1.484,3.032);
  w.circle(x,z,.691);
  w.craft=t=>{w.crafted=t;w.busyUntil=t+1.749;};
  w.updates.push((t,dt,s)=>{
    const age=t-w.crafted,f=s.key?range(age,.24,1.758):0;
    const a=t*.615;
    key.rotation.y=a;key.rotation.z=.218*cos(1.41*t);
    key.visible=s.key&&!s.unlocked;
    key.scale.setScalar(range(f,.53,1));
    key.position.y=1.645+.062*sin(t*1.414);
    for(let j=0;j<5;j++){
      const gem=parts[j],phase=j*TAU/5;
      gem.visible=!!(s.shards&(1<<j));
      const b=phase+f*TAU*1.49,d=.427+.311*sin(f*PI);
      const end=V(sin(phase)*.212,.234+cos(phase)*.212,0).applyQuaternion(key.quaternion).add(key.position);
      const onKey=s.unlocked?0:range(f,.399,1);
      gem.position.set(sin(b)*d,1.19+.037*sin(t*2+j)+f*.613,cos(b)*d);
      if(s.unlocked)gem.position.set(sin(phase)*.43,1.146,cos(phase)*.43);
      else gem.position.lerp(end,onKey);
      gem.scale.setScalar(mix(.282,.17,onKey));
      gem.rotation.y=t+j;
    }
    dust.tick(t,s.key&&!s.unlocked?1:.39);
    light.material.opacity=s.unlocked?.03:s.key?.37+sin(f*PI)*.91:.18;
  });
}
function returnGate(w){
  const p=group(w.statics,0,0,16.69,PI);
  const m=mat('#adbdac',{map:tex.bark});
  for(const k of [-1,1]){
    cyl(p,m,k*.979,1.14,0,.149,2.368,.244,9);
    ring(p,'gold',k*.979,2.19,0,.191,.031,PI/2);
  }
  ring(p,m,0,2.236,0,.973,.157,0,0,PI);
  ring(p,'gold',0,2.236,.137,.994,.024,0,0,PI);
  box(p,'marine',0,1.066,0,1.89,2.24,.161);
  cyl(p,'marine',0,2.165,0,.946,.161,.946,48).rotation.x=PI/2;
  ring(p,'gold',0,1.571,.114,.479,.031);
  star(p,'polished',0,1.571,.151,.435,.334,8,.042);
  w.item('garden',0,1.429,16.567,2.031,2.924,.425,2.82);
  w.solid(0,16.627,2.39,.38);
}
export function makeForest(){
  const w=zone('forest',[14.67,16.8]);
  w.pieces=[];w.pick=(k,t)=>{w.pieces[k].picked=t;};
  woodland(w);entrance(w);returnGate(w);keeper(w);
  sites.forEach(([x,z],k)=>fragment(w,k,x,z));starTable(w);
  const [x,z]=bloomSite,y=terrain(x,z)-.015;
  const blossom=makeBloom(w.scene);
  blossom.position.set(x,y,z);
  blossom.scale.setScalar(1.35);
  blossom.rotation.y=1.09;
  blossom.name='moon-lily';
  w.item('bloom',x,y+.491,z,.55,.61,.55,1.77);
  const updateBloom=s=>{blossom.visible=s.bloom==='wild';};
  w.updates.push((t,dt,s)=>{
    updateBloom(s);
    if(blossom.visible)blossom.rotation.z=.024*sin(t*1.59)+.015*sin(t*2.11);
  });
  w.restore=s=>{
    updateBloom(s);
    for(const e of w.pieces){e.picked=-30;e.seal.sync(s);}
    w.treeGate.open=Number(s.unlocked);w.crafted=-30;w.busyUntil=-1;
  };
  batch(w.statics);return w;
}

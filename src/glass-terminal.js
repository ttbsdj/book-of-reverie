import * as T from 'three';
import {group,mat,tex,box,plane,mesh,grid,cyl,bar,curve,star,ring,lit,ball,point,glow,PI,TAU} from './geometry.js';
import {dial,lantern} from './folio-world.js';
import {inscription} from './scenery.js';
import {inlay} from './artisan.js';

// A two-level glass shed. The railcar and its lamps sit inside the glass
// envelope so their occlusion changes with each step along the quay.
function carriage(p){
  const cab=group(p,1.75,0,-3.41);
  const claret=mat('#8d2925',{map:tex.timber,roughness:.28});
  box(cab,'marine',0,.42,0,13.94,.51,1.6,.136);
  box(cab,claret,0,1.79,0,14,2.451,1.82,.144);
  box(cab,'darkMetal',0,3.164,0,14.198,.482,2.008,.228);
  for(const h of [.79,1.26,2.8,3.009])box(cab,'polished',0,h,.918,13.98,.082,.048);
  for(let k=-5;k<=5;k++){
    const x=k*1.21;
    box(cab,'gold',x,2.04,.93,1.014,1.277,.09,.033);
    plane(cab,lit(k%3===0?'#ffd36c':'#ffe6a3',1.48),x,2.04,.983,.904,1.161);
    for(const d of [-1,1])box(cab,'cherry',x+d*.366,2.04,.995,.097,1.186,.046);
    box(cab,'dark',x,2.315,1,.911,.058,.063);
    for(const d of [-1,1])box(cab,'walnut',x+d*.194,1.536,1,.329,.206,.065,.032);
    if(k%2===0)star(cab,'polished',x,1.009,.937,.125,.41,8);
  }
  for(const x of [-6.8,6.8])lantern(cab,x,1.93,1.08,.68);
}

export function terminal(w){
  const p=group(w.statics,2.994,0,-9.783);
  const iron=mat('#368388',{roughness:.38,metalness:.25,emissive:'#08212b'});
  const cover=mat('#72b5bd',{side:T.DoubleSide,transparent:true,opacity:.38,roughness:.21,metalness:.17});
  const r=4.594,h=4.266;
  const m=lit('#ffb65b',1.5);
  for(let i=-3;i<=3;i++){
    glow(p,i*1.03,3.88,-.081,3.351,'#ff9e38',.53);
    for(let k=0;k<6;k++){
      const x=i*1.07+Math.sin(k*48+i)*.427,y=h+.45+k*.56+Math.cos(i*16+k)*.31;
      if(y>h+Math.sqrt(r*r-x*x))continue;
      ball(p,lit('#ffd98b',3.39),x,y,-2.059,.055,.078,.055,6);
    }
  }

  box(p,'marine',0,-.746,-2.64,18.86,1.486,6.945);
  carriage(p);
  for(let i=-9;i<=9;i++){
    const wall=group(p,i*.933,0,-5.417);
    box(wall,'marine',0,.896,0,.972,1.793,.153);
    plane(wall,m,0,2.872,.081,.941,2.33);
    for(const y of [1.81,2.549,3.208,3.96])box(wall,iron,0,y,.119,1,.047,.097);
    box(wall,iron,.46,2.103,.104,.071,4.19,.145);
  }
  // Curved barrel vault with three concentric ribs and a fanlight.
  for(let i=0;i<=8;i++){
    const z=.261-i*.769;
    ring(p,iron,0,h,z,r,.128,0,0,PI,60);
    if(i%2===0)ring(p,'gold',0,h,z+.073,r-.149,.033,0,0,PI,60);
    if(i>0&&i%2===0)for(const s of [-1,1])bar(p,iron,[s*r,0,z],[s*r,h,z],.149);
    if(i%2===1){
      bar(p,'darkMetal',[0,h+r,z],[0,h+1.58,z],.028);lantern(p,0,h+1.438,z,1.53);
    }
  }
  const vault=grid(84,2,(u,v)=>[r*Math.cos(u*PI),h+r*Math.sin(u*PI),.265-6.324*v]);
  mesh(p,vault,cover).castShadow=false;
  for(const i of [-1,1]){
    const front=group(p,i*(r+1.951),0,.039);
    for(const z of [.4,-2,-4,-6]){
      ring(front,iron,0,h,z,1.95,.104,0,0,PI);
      bar(front,iron,[i*1.935,0,z],[i*1.935,h,z],.11);
    }
    mesh(front,grid(30,2,(u,v)=>[1.95*Math.cos(u*PI),h+1.95*Math.sin(u*PI),.4-v*6.75]),cover);
    for(let j=0;j<=12;j++){
      const t=j*PI/12,x=1.95*Math.cos(t),y=h+1.95*Math.sin(t);
      bar(front,iron,[x,y,.42],[x,y,-6.12],.038);
      bar(front,iron,[0,h,.42],[x,y,.42],.031);
    }
    box(front,iron,0,h,.42,4.1,.191,.21);
  }
  for(let i=0;i<=32;i++){
    const t=PI*i/32,x=Math.cos(t),y=Math.sin(t);
    bar(p,iron,[r*x,h+r*y,.279],[r*x,h+r*y,-5.912],.047);
    bar(p,iron,[1.35*x,h+1.35*y,.329],[r*x,h+r*y,.329],i%4?.035:.089);
    if(i%4===0&&i>0&&i<32){
      const a=group(p,r*x,h+r*y,.318);
      a.rotation.z=t-PI/2;
      bar(a,'gold',[0,.053,0],[0,.437,0],.028);
      ball(a,'gold',0,.485,0,.072,.106,.072);
    }
  }
  for(const layer of [1.418,2.821,2.932,4.42])ring(p,iron,0,h,.39,layer,.071,0,0,PI);
  box(p,iron,0,h,.389,9.624,.285,.374);
  for(const x of [-8.5,-r,-2.48,0,2.48,r,8.5]){
    const col=group(p,x,0,.499);
    cyl(col,iron,0,h/2,0,.114,h,.166,12);
    cyl(col,'marine',0,.407,0,.217,.811,.312,12);
    for(const y of [.116,.781,.891,3.763,h-.126])cyl(col,'gold',0,y,0,.202,.069,.215);
    for(const s of [-1,1]){
      if(Math.abs(x)>8&&Math.sign(x)===s)continue;
      curve(col,iron,[[0,2.34,0],[s*.134,3.058,0],[s*.57,3.802,0],[s*1.28,4.208,0]],.076);
      ring(col,'gold',s*.416,3.899,0,.193,.028);
      curve(col,'gold',[[0,2.86,0],[s*.158,3.551,0],[s*.703,4.065,0],[s*1.05,4.261,0]],.025);
    }
    if(Math.abs(x)>3)lantern(col,0,2.77,.263,1.14);
  }
  dial(p,0,h+1.139,.73,1.127,6,43);
  ring(p,'marine',0,h+1.139,.46,1.339,.091);
  for(let i=0;i<12;i++){
    const v=TAU*i/12;
    ball(p,'gold',1.307*Math.sin(v),h+1.139+1.307*Math.cos(v),.549,.078);
  }
  for(const s of [-1,1]){
    const x=-2.994+4.72*s;
    const st=group(p,x,0,3.771);
    cyl(st,'teal',0,1.554,0,.082,3.146,.114);
    cyl(st,'marine',0,.26,0,.176,.527,.194);
    for(const y of [.479,2.75,3.067])cyl(st,'gold',0,y,0,.143,.081);
    for(const k of [-1,1])curve(st,iron,[[0,2.15,0],[k*.205,2.647,0],[k*.465,2.898,0],[k*.953,3.027,0]],.055);
    lantern(st,0,2.552,.389,1.037);
    w.circle(4.72*s,-6.01,.155);
  }
  const canopy=group(p,-2.994,0,3.888);
  box(canopy,cover,0,3.216,-1.67,11.83,.052,3.55).rotation.x=.073;
  for(let i=-8;i<=8;i++)box(canopy,iron,i*.726,3.224,-1.687,.054,.087,3.574).rotation.x=.073;
  for(let i=-7;i<7;i++)inlay(canopy,(i+.5)*.764,2.829,.047,.84,.343);
  box(canopy,iron,0,3.119,.095,11.926,.124,.154);
  box(canopy,'gold',0,3.038,.113,11.93,.026,.154);
  inscription(canopy,'晴　雨　港　车　站',0,2.849,.168,2.799,.441);
  point(w.scene,'#ffae4e',7.75,6.1,-.71,2.475,-6.947);
}

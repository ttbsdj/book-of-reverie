import * as T from 'three';
import {group,box,bar,curve,ring,cyl,lathe,ball,mat,lit,mesh,plane,star,glow,PI,TAU,batch} from './geometry.js';
import {painted,inscription} from './scenery.js';
import {lightShaft,leafGold,velour} from './artisan.js';
import {cutoutPaths} from './folio-progress.js';

const lamplight=lit('#ffe8b8',2.3);

let paperMaps;
function paperMap(copy){
  return painted(480,786,(c,W,H)=>{
    c.translate(W*.5,H-14);c.scale(6.12,6.12);
    const paper=new Path2D(cutoutPaths.girl);
    const paint=(data,color,stroke=false,weight=.67)=>{
      const p=typeof data==='string'?new Path2D(data):data;
      if(color){c.fillStyle=color;c.fill(p);}
      if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke(p);}
    };
    const dot=(x,y,w,h,color)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill();
    };
    const dark='#532f2d',skin='#ffe1b3',outline='#a6672b';
    c.lineJoin='round';c.lineCap='round';
    paint(paper,copy?'#ffedbe':'#ffc432','#ffeac0',2.74);
    paint(paper,null,copy?'#cc995d':dark,.92);
    if(copy){
      for(let i=-3;i<=3;i++){
        c.strokeStyle='#cfb386';c.lineWidth=.26;
        c.beginPath();c.moveTo(-14,-50+i*6);c.lineTo(13,-50+i*6);c.stroke();
      }
      return;
    }
    c.save();c.clip(paper);
    paint('M-21 -30H25V0H-20Z','#2b4561');
    paint('M-21 -18H20V2H-22Z','#19536b');
    paint('M-24 -18H20V-14H-22ZM-20 -3H20V0H-20Z','#da5f35');
    paint('M-17-82L-24-79L-35-51L-22-42L-15-55L-31-24Q0-19 30-24L17-56L24-40L35-48L21-81L8-87Z','#ffbe20',outline);
    paint('M-17 -74L-18-53L-28-26L-16-24L-10-67Z','#ffdb66');
    paint('M-17-84L0-71L18-84L5-95Z','#9f3625',dark);
    paint('M-12-83Q-8-74 13-81L17-87L-11-90Z','#e04a27',dark);
    paint('M-13-86Q-23-84 -28-99Q-22-103 -18-110Q-12-128 12-121Q26-115 20-100L24-92Q18-85 6-84Z','#f59d23',outline);
    dot(-1,-100,17.6,15.4,dark);
    dot(-1,-98,14.5,12.7,skin);
    paint('M-17-99Q-16-113-7-113Q5-118 15-107L17-94L11-101L5-103L2-107L-1-103L-11-102L-13-97L-16-90Z',dark);
    paint('M-22-103Q-20-115-8-118Q2-123 13-115Q20-110 20-104Q11-111 3-112Q-12-114-22-103Z','#ffce40');
    paint('M-17-108Q-9-119 7-116',null,'#fff1ad',1.43);
    for(const s of [-1,1]){
      dot(-1+s*6.96,-97,1.12,1.803,'#342635');
      dot(-1+s*6.96,-97.81,.4,.64,'#ffffff');
      dot(-1+s*10,-93,2.61,1.37,'#fba085');
      dot(s*27.76,-47.541,4.166,5.521,'#aa392d');
      c.save();c.scale(s,1);paint('M9-49L20-51L24-39L12-36Z','#f2a328',outline);c.restore();
    }
    paint('M-3-91Q-1-90 1-91',null,dark,.68);
    paint('M0 -70V-26',null,outline,.74);
    for(let i=0;i<5;i++)dot(2,-67+7*i,1.241,1.241,'#78411a');
    paint('M-29-28Q0-24 29-28',null,'#fff6b6',1.8);
    c.restore();
  });
}
export function paperGirl(parent,x,y,z,copy=false){
  paperMaps??=[paperMap(false),paperMap(true)];
  const root=group(parent,x,y,z);
  for(const dir of [-1,1]){
    const art=paperMaps[dir===1&&!copy?0:1];
    const m=dir>0?lit('#ffffff',copy?1.16:1.17,{map:art,alphaTest:.41}):mat('#f8dcad',{map:art,alphaTest:.4});
    const flat=plane(root,m,0,.759,dir*.009,.971,1.591,0,dir>0?0:PI);
    flat.castShadow=true;
  }
  bar(root,'oak',[0,.125,-.056],[0,1.144,-.056],.024);
  for(const y of [.155,.931])ball(root,'antique',0,y,-.087,.029);
  return root;
}

export function paperDoor(root,x,y,z,size=1,word=false){
  const p=group(root,x,y,z);
  const shape=new T.Shape();shape.moveTo(-.573,0);shape.lineTo(.573,0);shape.lineTo(.573,1.729);shape.lineTo(.314,1.988);shape.lineTo(-.573,1.988);shape.closePath();
  for(const [dx,dy,r] of [[-.172,1.495,.081],[-.264,1.619,.043],[-.148,1.675,.04],[-.024,1.603,.04]]){
    const hole=new T.Path();hole.absarc(dx,dy,r,0,TAU,false);shape.holes.push(hole);
  }
  mesh(p,new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:.046}),'sheet');
  curve(p,'antique',[[-.502,.072,.057],[.5,.072,.057],[.5,1.712,.057],[.29,1.909,.057],[-.501,1.909,.057],[-.501,.072,.057]],.012,70);
  ball(p,'gold',.356,.865,.134,.085);
  if(word){
    const art=painted(486,446,(c,W,H)=>{
      c.save();c.translate(W/2,H*.497);c.rotate(-.1);
      c.fillStyle='#bb3928';c.font='bold 343px KaiTi,STKaiti,SimSun,serif';c.textBaseline='middle';c.textAlign='center';c.fillText('我',0,0);
      c.lineWidth=11;c.lineCap='round';c.strokeStyle='#bb3928';c.beginPath();c.moveTo(133,108);c.bezierCurveTo(168,171,215,113,178,84);c.stroke();
      c.restore();
    });
    plane(p,lit('#fff1d0',1,{map:art,transparent:true}),-.045,1.042,.062,.84,.773);
    plane(p,lit('#fff1d0',1,{map:art,transparent:true}),.045,1.042,-.012,.84,.773,0,PI);
  }
  p.scale.setScalar(size);batch(p);return p;
}

export function seam(w){
  const a=group(w.statics,4.494,.452,-7.739);
  const wine=velour('#ffe7e7',T.DoubleSide);
  for(const s of [-1,1])box(a,wine,.828*s,1.626,0,.312,3.287,.11);
  box(a,wine,0,2.816,0,1.663,1.013,.118);
  box(a,wine,0,4.24,0,1.653,2.208,.118);
  for(let j=-4;j<=4;j++){
    const x=j*.185;
    box(a,j%2?'#621528':'#912337',x,4.174,.106,.185,3.724,.084);
    if(j%2===0)bar(a,'gold',[x,2.319,.168],[x,2.448,.168],.016);
  }
  box(a,'gold',0,2.344,.168,1.744,.04,.04);
  const pinhole=group(w.scene,4.494,.452,-7.67);
  box(pinhole,wine,0,1.176,0,1.353,2.356,.085);
  for(const [dx,dy,r] of [[-.172,1.495,.081],[-.264,1.619,.043],[-.148,1.675,.04],[-.024,1.603,.04]]){
    ball(pinhole,lamplight,dx*1.16,dy*1.16,.076,r*1.15,r*1.15,.031);
  }
  const border=[[-.664,0],[.664,0],[.664,2.006],[.364,2.306],[-.664,2.306],[-.664,0]];
  for(let i=0;i<border.length-1;i++)bar(a,'gold',[...border[i],.166],[...border[i+1],.166],.017);
  for(let i=0;i<9;i++)star(a,'polished',i%2?.742:-.74,.218+i*.252,.154,.054);
  const wedge=new T.Shape();wedge.moveTo(.342,2.309);wedge.lineTo(.677,2.309);wedge.lineTo(.677,1.989);
  mesh(a,new T.ShapeGeometry(wedge),wine,0,0,.156);
  const path=group(w.scene,4.494,.454,-7.94);
  for(let i=0;i<16;i++)star(path,lamplight,.574*Math.cos(2.4*i),.14+(i%8)*.287,-.091-i*.044,.046,.31);
  glow(path,0,1.136,0,2.483,'#88f0ee',.55);
  return {pinhole,path};
}

export function projectorLamp(w,snow){
  const p=group(w.statics,3.574,.015,-1.627,.709);
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    const from=[Math.sin(a)*.47,0,Math.cos(a)*.47],to=[Math.sin(a)*.132,1.155,Math.cos(a)*.132];
    bar(p,'cherry',from,to,.057,.048);
    ball(p,'gold',...from,.076);
    bar(p,'gold',to,[Math.sin(a)*.326,.46,Math.cos(a)*.326],.022);
  }
  cyl(p,'antique',0,1.127,0,.278,.127,.208);
  cyl(p,'teal',0,1.481,0,.346,.829,.346,36).rotation.x=PI/2;
  for(const z of [-.416,-.218,.295,.415])ring(p,'gold',0,1.48,z,.347,.023);
  cyl(p,'gold',0,1.481,-.564,.254,.31,.402).rotation.x=PI/2;
  cyl(p,lamplight,0,1.481,-.728,.345,.041).rotation.x=PI/2;
  box(p,'marine',0,1.998,.029,.729,.442,.237,.034);
  box(p,'gold',0,2.222,.024,.826,.064,.289);
  for(const x of [-.406,.406]){
    cyl(p,'antique',x,1.397,0,.135,.148,.116).rotation.z=PI/2;
    box(p,'gold',x,1.285,0,.072,.371,.127);
  }
  star(p,'polished',0,1.459,.436,.205,.51,8);
  inscription(p,snow?'提 词 灯':'剪 影 台',0,2.01,.164,.708,.341);
  curve(p,'gold',[[.311,2.176,.176],[.533,2.116,.148],[.607,1.774,.159],[.607,1.356,.13]],.017);
  ring(p,'gold',.607,1.255,.13,.106,.022);
  const shine=group(w.scene,3.574,1.515,-1.627,.709);
  const beam=lightShaft(shine,.256,1.082,7.321,.961);
  beam.position.z=-.713;beam.rotation.y=PI;
  for(const s of [-1,1]){
    const casing=group(p,s*.34,1.491,0,s*PI*.5);
    ring(casing,'gold',0,0,.117,.187,.024);
    for(let j=0;j<8;j++)bar(casing,'polished',[0,0,.116],[Math.cos(j*PI/4)*.184,Math.sin(j*PI/4)*.184,.116],.009);
    leafGold(casing,-.21,.02,.015,.238,.151);
  }
  for(const r of [.284,.353,.38])ring(p,r>.3?'antique':'gold',0,1.481,-.763,r,.019);
  ball(shine,lit('#ffedc1',2.04),0,-.039,-.773,.184,.184,.068);
  glow(shine,0,-.018,-.811,1.671,'#ffb45b',.78);
  glow(shine,0,0,-.763,1.9,'#ffc279',.64);
  w.circle(3.574,-1.627,.528);
  return shine;
}

export function horn(parent,x,y,z,yaw=0,size=1){
  const a=group(parent,x,y,z,yaw);
  const tube=group(a,0,.141,0);
  tube.rotation.x=1.235;
  lathe(tube,mat('#dc9241',{side:T.DoubleSide,roughness:.32,metalness:.43}),0,0,0,[[.035,0],[.052,.112],[.094,.268],[.136,.368],[.24,.463],[.39,.522]]);
  ring(tube,'polished',0,.521,0,.393,.026,PI/2);
  cyl(tube,'dark',0,.219,0,.076,.016,.081);
  cyl(a,'antique',0,.055,0,.079,.232);
  a.scale.setScalar(size);return a;
}

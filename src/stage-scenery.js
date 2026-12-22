import * as T from 'three';
import {group,box,bar,curve,ring,cyl,ball,mat,lit,mesh,grid,plane,star,glow,point,PI,TAU,batch,tex} from './geometry.js';
import {seeded,range} from './motion.js';
import {inscription,painted} from './scenery.js';
import {galleries,crown,flies} from './loggias.js';
import {leafGold,workshop,velour} from './artisan.js';
import {skyDome,ridges} from './folio-sky.js';
import {flurry,bird,lantern,lights,dial} from './folio-world.js';

export const seatZ=[.16,2.769,5.381],chairX=[-3.813,-2.611,-1.409,1.409,2.611,3.813];
export const deckY=z=>.452*range(-z,2.366,3.304)+.389*range(z,1.031,2.069)+.387*range(z,3.689,4.798)+1.078*range(z,6.336,9.026);
const ruby='#862339',shadow='#4e1c30',cream='#f5d89a';
const tinyLight=lit('#ffdb82',2.85);
const fixture=lit('#ffe69e',2.25);
function base(w,snow){
  const a=w.statics;
  plane(a,'#cadfee',0,-.265,0,80,80,-PI/2);
  const ground=group(a);
  // The three aisles are continuous ramps even at the outer handrails.
  for(let i=0;i<185;i++){
    const z=-11.694+i*.126;
    const y=deckY(z),slope=(deckY(z+.063)-deckY(z-.063))/.126;
    box(ground,i%3?'walnut':'dark',0,y-(z< -3.44?.039:.102),z,17.66,z< -3.44?.059:.181,.126*Math.hypot(1,slope)).rotation.x=-Math.atan(slope);
  }
  const runner=(x,width,col)=>{
    mesh(ground,grid(1,154,(u,v)=>{
      const z=10.927-v*14.66;
      return [x+width*(u-.5),deckY(z)+(width>1?.014:.019),z,u,v*4];
    }),col);
  };
  for(const x of [-5.639,0,5.639]){
    runner(x,2.113,velour('#fff3f6'));
    for(const k of [-1,1]){
      runner(x+k*1.049,.026,'gold');
    }
  }
  for(const s of [-1,1]){
    const x=8.15*s;
    for(let i=0;i<12;i++){
      const z=-10.51+i*1.83,y=deckY(z);
      box(a,'dark',x,y+.462,z,.172,1.259,.172);
      box(a,'gold',x,y+1.044,z,.246,.076,.246);
      if(i%2===1)lantern(a,x,y+1.351,z,1.051);
      else ball(a,'polished',x,y+1.214,z,.114);
      if(i)for(const h of [.31,.963])bar(a,'cherry',[x,y+h,z],[x,deckY(z-1.83)+h,z-1.83],.055);
    }
    for(let j=0;j<4;j++){
      const z=-5.66+j*4.75;
      const t=group(a,s*10.641,-.07,z,-s*PI/2);
      box(t,'marine',0,1.378,0,4.858,2.808,.316);
      for(let k=-1;k<=1;k++){
        const h=1.283,x=k*1.553;
        plane(t,lit('#df9d50',.91),x,h+.375,.204,1.153,1.596);
        for(const dx of [-.584,0,.584])box(t,'teal',x+dx,h+.375,.229,.072,1.686,.097);
        ring(t,'gold',x,h+1.133,.226,.577,.025,0,0,PI);
        box(t,'gold',x,h+1.133,.248,1.206,.058,.071);
        box(t,'gold',x,h-.429,.248,1.208,.064,.067);
      }
      box(t,'#bdccdb',0,2.917,0,4.841,.236,.739);
    }
  }
  for(let i=0;i<46;i++){
    const x=i%2===0?8.75:-8.75,z=-11+i*.497;
    ball(a,'#c4dbed',x,.24+deckY(z),z,.758,.319,.91,8);
  }
  const rng=seeded(6878);
  for(let i=0;i<(snow?238:113);i++){
    const x=(rng()-.5)*15.8,z=rng()*15.2-5.293;
    if(z<0&&Math.abs(x)<4)continue;
    plane(a,i%2?'sheet':'#f4dbb0',x,.029+deckY(z),z,.084+rng()*.072,.066+rng()*.164,-PI*.5,0,rng()*PI);
  }
  for(let i=0;i<3;i++){
    for(const s of [-1,1]){
      const x=s*4.534,z=seatZ[i],y=deckY(z);
      for(const dx of [-.081,.081])bar(a,'gold',[x+dx,y+.041,z-.714],[x+dx,y+.041,z+.681],.015);
    }
  }
}
function booth(w){
  const a=group(w.statics,0,deckY(10),10.37,PI);
  box(a,'teal',0,1.926,-.55,9.523,3.933,1.569);
  for(let x=-3;x<=3;x++){
    box(a,'gold',x*1.269,1.903,.254,1.159,2.432,.077);
    plane(a,lit(x!==0?'#ffc181':'#ffeabd',1.23),x*1.269,1.907,.304,1.04,2.313);
    for(const y of [1.38,2.08,2.77])box(a,'walnut',x*1.269,y,.365,1.171,.068,.111);
    box(a,'walnut',x*1.269,1.93,.369,.063,2.402,.074);
    box(a,'gold',x*1.269,.707,.411,1.228,.102,.261);
  }
  box(a,'dark',0,3.915,-.24,10.133,.252,2.62);
  for(let i=0;i<=7;i++){
    const z=-1.421+i*.324;
    ring(a,'gold',0,3.88,z,1.825,.079,0,0,PI);
  }
  mesh(a,grid(50,2,(u,v)=>[1.797*Math.cos(PI*u),3.876+1.792*Math.sin(PI*u),1.025-2.484*v]),mat('#503138',{side:T.DoubleSide,map:tex.timber}));
  for(const r of [1.768,1.561,1.028])ring(a,'antique',0,3.864,1.067,r,.049,0,0,PI);
  for(let k=0;k<=16;k++){
    const t=PI*k/16;
    bar(a,'gold',[0,3.87,1.05],[1.779*Math.cos(t),3.87+1.779*Math.sin(t),1.05],.033);
  }
  plane(a,lit('#fff9de',1.19,{map:tex.gin,alphaTest:.4}),0,4.69,1.213,6.184,1.84);
  star(a,fixture,0,5.594,1.122,.393,.418,8);
  glow(a,0,5.43,1.168,1.984,'#ffcf72',.542);
  box(a,'#c6dde7',0,4.068,-.24,10.22,.154,2.602);
  for(let i=-5;i<=5;i++)ball(a,fixture,i*.863,3.842,1.071,.061);
  for(const s of [-1,1]){
    box(a,'cherry',s*4.672,1.947,.556,.209,3.926,.265);
    for(const y of [.292,3.586])box(a,'gold',s*4.672,y,.549,.291,.113,.382);
    lantern(a,s*4.461,2.475,.956,1.293);
  }
  inscription(a,'末 班 放 映 室',0,3.412,.435,3.238,.487);
  dial(a,0,4.114,1.31,.526,9,20);
  for(let s of [-1,1]){
    const h=group(w.statics,s*6.51,deckY(10),10.5,PI);
    for(const k of [-1,1])box(h,'oak',k*1.644,.42,0,.156,1.128,.16);
    for(const y of [.38,.858])box(h,'walnut',0,y,0,3.418,.138,.118);
  }
  w.solid(0,10.335,9.572,1.832);
}
function velvet(p){
  const red=velour('#fff6f6',T.DoubleSide);
  for(const s of [-1,1]){
    const piece=(u,v)=>{
      const pinch=Math.sin(v*PI*.996);
      const x=6.57-u*(1.08+(1-pinch)*1.922);
      const y=.06+6.884*v+.102*Math.cos(u*TAU*6)*Math.exp(-v*11);
      return [s*x,y,.197+.146*Math.sin(u*TAU*7)+.118*Math.sin(u*TAU*5)+.071*Math.cos(v*12)];
    };
    mesh(p,grid(84,42,piece),red);
    for(let k=0;k<6;k++){
      const [x,y]=piece(.8,(k+.35)/6);
      leafGold(p,x,y,.472,.58,-s*(k<3?.346:-.594));
    }
    for(let n=0;n<2;n++){
      const pts=Array.from({length:41},(_,j)=>piece(1-n*.037,j/40));
      curve(p,n?'antique':'polished',pts,n?.019:.041,56);
    }
    curve(p,'gold',[[s*6.626,3.418,.386],[s*6.132,3.218,.571],[s*5.461,3.191,.513]],.079);
    const x=s*5.644;
    curve(p,'polished',[[x,3.218,.497],[x-s*.277,2.924,.515],[x-s*.297,2.447,.546]],.024);
    cyl(p,'gold',x-s*.303,2.361,.547,.042,.281,.122);
    ball(p,'polished',x-s*.303,2.529,.547,.067);
  }
  for(let i=-2;i<=2;i++){
    const x=i*2.394,shape=(u,v)=>[x+(u-.5)*2.47,6.248+.922*v-.652*(1-v)*Math.sin(u*PI),.46+.151*Math.sin(u*TAU*6)+.198*(1-v)];
    mesh(p,grid(72,9,shape),red);
    curve(p,'gold',Array.from({length:33},(_,j)=>shape(j/32,0)),.039,48);
    for(let j=1;j<9;j++)ball(p,'polished',...shape(j/9,0),.061,.113,.061,7);
  }
}

function proscenium(w){
  const p=group(w.statics,0,.434,-7.892);
  velvet(p);
  for(const side of [-1,1]){
    const x=6.897*side;
    box(p,'marine',x,3.624,0,.618,7.298,.521);
    for(let k=-1;k<=1;k++)cyl(p,k?'gold':'antique',x+k*.206,3.534,.301,k?.065:.131,6.893);
    for(let y of [.184,.57,6.375,6.761,6.954])box(p,'gold',x,y,.09,.916,.106,.842);
    for(let j=0;j<11;j++)ball(p,fixture,x,1.105+.479*j,.474,.068);
    for(let i=0;i<5;i++){
      const a=group(p,x-side*.225,6.571,.713);
      const pts=[[0,0,0],[-side*(.313+.429*i),-.071,0],[-side*(.34+i*.461),-.372-i*.19,0],[-side*(.616+.398*i),-.82-i*.157,0]];
      curve(a,'gold',pts,.021);
      star(a,fixture,...pts.at(-1),.113+i*.015,.48,5);
    }
    for(const z of [-4.043,1.63]){
      lantern(p,x,1.161,z,1.261);
      cyl(p,'teal',x,.386,z,.148,1.112,.213);
    }
    w.solid(side*6.45,-7.875,1.956,.877);
    const a=group(p,side*6.359,0,-1.015);
    for(const x of [-.509,.509]){
      bar(a,'oak',[x,0,-2.24],[x,4.285,.643],.074);
      bar(a,'walnut',[x,0,.526],[x,5.66,.526],.067);
      for(let j=1;j<=7;j++)bar(a,'oak',[-.511,j*.477,.546],[.511,j*.477,.546],.039);
    }
    box(a,'oak',0,.12,-1.064,1.473,.181,3.477);
  }
  box(p,'marine',0,7.146,0,14.663,.335,.991);
  for(let y of [6.954,7.292])box(p,'gold',0,y,.506,14.825,.082,.103);
  for(let i=-17;i<=17;i++)ball(p,fixture,.398*i,7.124,.566,.051);
  crown(p);

}

function platform(w){
  const p=group(w.statics,0,.426,-7.169);
  cyl(p,'walnut',0,-.291,0,1,.549,1,80).scale.set(7.368,1,3.967);
  for(let i=0;i<30;i++){
    const x=(i-14.5)*.454,depth=7.418*Math.sqrt(1-(x/7.323)**2);
    box(p,i%3?'oak':'wood',x,-.071,0,.448,.161,depth);
  }
  for(let i=0;i<2;i++){
    const pts=Array.from({length:84},(_,j)=>[Math.sin(j*TAU/84)*(6.934-i*.124),.042,Math.cos(j*TAU/84)*(3.704-i*.122)]);
    curve(p,'gold',pts,.022,102,true);
  }
  for(let i=-8;i<=8;i++){
    const t=i*.169;
    const x=6.89*Math.sin(t),z=3.72*Math.cos(t);
    cyl(p,'darkMetal',x,.115,z,.121,.15,.162);
    ring(p,'gold',x,.194,z,.109,.017,PI/2);
    const shell=group(p,x,.178,z,t);
    for(let k=-3;k<=3;k++){
      const a=k*.391;
      ball(shell,lit('#ffc170',1.49),.119*Math.sin(a),.121*Math.cos(a),0,.059,.135,.085,8).rotation.z=-a;
      bar(shell,'antique',[0,0,.092],[.229*Math.sin(a),.224*Math.cos(a),.092],.011,.009,6);
    }
    bar(shell,'gold',[-.206,0,.09],[.206,0,.09],.034);
    for(let k=-3;k<=3;k++)bar(shell,'antique',[0,0,-.093],[.229*Math.sin(k*.391),.224*Math.cos(k*.391),-.093],.011,.009,6);
    glow(shell,0,.098,0,.995,'#ffa649',.62);
    if(i%2===0)glow(p,x,.346,z,1.114,'#ffae43',.39);
  }
}

export function makeTheatreShell(w,snow){
  const {sun,amb}=lights(w,'#b3dffc','#8c7895','#9bceff',[-14,19,-6],1.277);
  sun.intensity=1.61;w.scene.environmentIntensity=.31;
  w.scene.fog=new T.FogExp2('#456694',.0155);
  skyDome(w,true);ridges(w);base(w,snow);galleries(w);booth(w);proscenium(w);platform(w);flies(w,null,snow);
  point(w.scene,'#ffcb80',25,10.6,-1.1,4.78,-3.73);
  for(const s of [-1,1])point(w.scene,'#ffab54',22,9.61,6.96*s,4.047,-4.411);
  point(w.scene,'#ffb95f',13.35,7.8,3.75,2.857,-2.207);
  point(w.scene,'#ffbc87',12.4,7.921,-1.88,3.012,6.891);
  flurry(w,{count:snow?2404:1403,width:27,top:14,speed:snow?.828:.43,size:snow?.18:.141,color:'#ffffff'});
  if(snow)point(w.scene,'#ffb067',8.54,4.83,.236,2.145,-7.896);
  const rng=seeded(912);
  const papers=[];
  const map=painted(128,128,c=>{
    c.fillStyle='#fff7dc';c.fillRect(0,0,128,128);c.fillStyle='#775347';c.font='bold 62px SimSun,serif';
    c.fillText('她',21,88);
  });
  for(let i=0;i<(snow?68:25);i++){
    const a=plane(w.scene,mat('#fff2d0',{side:T.DoubleSide,map}),rng()*15-7.5,rng()*11,rng()*18-9,.075+rng()*.083,.109);
    a.castShadow=false;papers.push(a);
  }
  w.updates.push((t,dt)=>{
    papers.forEach((p,i)=>{
      p.rotation.set(t*(i%5*.54+.33),t*.726,i+t*.41);
      p.position.y-=dt*(.36+(i%11)*.058);p.position.x+=dt*Math.sin(t+i)*.42;
      if(p.position.y<0)p.position.y=11;
    });
  });
}

export function audience(w,snow){
  const rows=[],spots=[];
  for(const [i,z] of seatZ.entries()){
    const root=group(w.scene,0,deckY(z)+.037,z),chairs=[];
    for(const x of chairX){
      const a=group(root,x,0,0);
      plush(a);
      bird(a,0,.684,-.163,1.158,.725*Math.sin(i*7+x*2.8));
      if((i+Math.floor(x*3))%2===0)bird(a,.113,1.41,.351,.911,Math.sign(x)*1.132);
      const glowbird=glow(a,0,.806,-.196,.955,'#ffdf99',0);
      spots.push({i,glowbird});
      workshop(a);batch(a);chairs.push(a);
    }
    rows.push(chairs);
  }
  const front=group(w.statics,0,deckY(seatZ[0])+.037,seatZ[0]);
  plush(front);
  w.solid(0,seatZ[0],1.025,.849);
  for(const z of seatZ)for(const x of [-2.625,2.625])w.solid(x,z,3.568,.957);
  return {rows,spots};
}
function plush(a){
  const parent=a;
  a=group(parent);a.scale.y=.845;
  for(const s of [-1,1]){
    const x=s*.492;
    for(const k of [-1,1])bar(a,'dark',[x,0,k*.326],[x,.674,k*.285],.038);
    box(a,'cherry',x,.727,.014,.107,.126,.858,.047);
    box(a,'gold',x,.632,.002,.058,.052,.822);
    ball(a,'polished',x,.714,-.391,.062);
    box(a,'walnut',x,.938,.334,.082,1.061,.087,.027).rotation.x=.087;
    ball(a,'gold',x,1.481,.392,.061);
  }
  box(a,'cherry',0,.416,0,1.019,.14,.793,.052);
  box(a,velour(),0,.524,-.036,.948,.214,.783,.103);
  for(let side of [-1,1])ball(a,'#d8e9fd',side*.495,.826,.163,.066,.061,.304,8);
  const rest=group(a,0,1.033,.344);rest.rotation.x=.082;
  const back=(u,v)=>[(u-.5)*.983,-.494+v*(.978+.118*Math.sin(PI*u)),.026+.091*Math.sin(PI*u)];
  const velvet=velour('#e7ced5',T.DoubleSide);
  mesh(rest,grid(20,5,(u,v)=>[...back(u,v),.216+u*.568,v*.462]),velvet);
  mesh(rest,grid(20,5,(u,v)=>{
    const [x,y,z]=back(u,v);
    return [x,y,z-.148,.216+u*.568,.143+v*.583];
  }),velvet);
  const crest=Array.from({length:18},(_,i)=>back(i/17,1));
  for(let k of [0,1]){
    const pts=crest.map(([x,y,z])=>[x,y-.031,z-.147*k]);
    curve(rest,'gold',pts,.024,18);
    for(let d of [-1,1])bar(rest,'gold',[d*.469,-.428,.055-.148*k],[d*.469,.463,.055-.148*k],.016);
  }
  const cap=crest.map(([x,y,z],i)=>[x,y+.014+.007*Math.cos(i*i),z-.067]);
  const ice=mat('#f4f8ff',{map:tex.plaster,emissive:'#192743'});
  curve(rest,ice,cap,.057,26,false,12);
  for(let k=0;k<6;k++){
    const [x,y,z]=cap[1+k*3];
    ball(rest,ice,x,y+.033,z,.092,.032,.059,13);
  }
  star(rest,'gold',0,.309,.133,.127,.29,8);
  star(rest,'polished',0,.31,.147,.089,.217,4);
  for(let i=-1;i<=1;i++)ball(rest,'antique',.225*i,.095,-.079,.026);
}

export function stageSet(w){
  const art=group(w.statics,0,.452,-10.117);
  // Shallow flats are painted on one side, propped up with braces behind.
  const tower=group(art,-2.554,.502,.199);
  for(let i=0;i<5;i++){
    const width=.983-i*.073;
    box(tower,i%2?'#b9493a':'#ffdfa7',0,.358+i*.604,0,width,.612,.102);
    box(tower,'#1d3d53',0,.322+i*.604,.071,.151,.324,.053);
  }
  box(tower,'marine',0,3.141,0,1.161,.139,.132);
  box(tower,tinyLight,0,3.509,0,.694,.646,.132);
  for(let i=-1;i<=1;i++)box(tower,'antique',i*.337,3.552,.094,.042,.771,.065);
  cyl(tower,'#bc4734',0,4.075,0,.016,.529,.782,4).scale.z=.17;
  star(tower,'gold',0,4.412,0,.179);glow(tower,0,3.544,.133,2.994,'#ffd267',.632);
  for(const s of [-1,1])bar(tower,'oak',[s*.346,.781,-.071],[s*.346,-.32,-1.098],.067);
  const waves=[];
  for(let j=0;j<4;j++){
    const p=group(w.scene,0,.438,-9.99+.426*j);
    const sea=lit(['#9babc0','#bbc8de','#c7d4dc','#fff8d9'][j],1.21,{side:T.DoubleSide,alphaTest:.347,map:tex.waves});
    mesh(p,grid(40,1,(u,v)=>[10.343*(u-.5)+(j%2?.317:-.206),v*(3.222-.427*j)-.142,.085*Math.cos(u*PI*6),j%2?u:1-u,v]),sea);
    batch(p);waves.push(p);
  }
  const ship=group(w.scene,1.918,1.968,-9.414);
  box(ship,'marine',0,.201,0,2.529,.48,.157,.055);
  box(ship,'gold',0,.365,.097,2.635,.055,.027);
  box(ship,'cream',.12,.711,0,1.436,.582,.124);
  for(let i=-1;i<=1;i++)box(ship,tinyLight,.113+i*.442,.754,.076,.298,.273,.063);
  box(ship,'#903a2b',.076,1.011,0,1.705,.119,.142);
  box(ship,'#a73427',.492,1.282,0,.374,.564,.118);
  box(ship,'dark',.492,1.578,0,.437,.095,.172);
  bar(ship,'oak',[-.859,.227,0],[-.859,2.071,0],.036);
  mesh(ship,grid(1,1,(u,v)=>[-.851+u*.922*(1-v),2.036-.511*v,0]),mat('#da5144',{side:T.DoubleSide}));
  for(const s of [-1,1])ring(ship,'polished',s*.916,.195,.11,.078,.018);
  batch(ship);
  w.updates.push(t=>{
    for(let i=0;i<waves.length;i++){waves[i].position.x=.305*Math.sin(t*.655+i*2.44);waves[i].position.y=.453+.061*Math.sin(t*.76+i);}
    ship.position.y=1.958+.159*Math.sin(t*.963);ship.rotation.z=.094*Math.sin(t*1.114);
  });
}

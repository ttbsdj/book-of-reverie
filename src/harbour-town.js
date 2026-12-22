import * as T from 'three';
import {group,box,mesh,plane,grid,ball,bar,cyl,ring,star,curve,mat,lit,glow,PI,tex,point} from './geometry.js';
import {inscription} from './scenery.js';
import {terminal} from './glass-terminal.js';
import {geraniums,quay,headland} from './quayside.js';
import {lantern} from './folio-world.js';
import {seeded} from './motion.js';

function panes(p,x,y,z,w,h,m,frame='marine',nx=3,ny=3){
  box(p,frame,x,y,z,w+.15,h+.14,.09);
  plane(p,m,x,y,z+.056,w,h);
  for(let k=0;k<=nx;k++)box(p,frame,x+w*(k/nx-.5),y,z+.075,.034,h,.063);
  for(let k=0;k<=ny;k++)box(p,frame,x,y+h*(k/ny-.5),z+.073,w,.04,.064);
  for(const s of [-1,1])box(p,'cream',x,y+s*(h/2+.085),z+.065,w+.25,.107,.22);
}

function awning(p,x,y,z,width,color){
  const a=group(p,x,y,z),n=13;
  for(let i=0;i<n;i++){
    const c=i%2?'sheet':color,u=width/n,v=-width/2+u*(i+.5);
    box(a,c,v,-.14,.52,u+.004,.06,1.12).rotation.x=.295;
    box(a,c,v,-.385,1.033,u,.212,.05);
    ball(a,c,v,-.48,1.04,u*.497,.08,.03,8);
  }
  for(const s of [-1,1])bar(a,'gold',[s*width*.465,-.93,0],[s*width*.465,-.36,1.06],.026);
  bar(a,'gold',[-width*.52,-.32,1.054],[width*.52,-.32,1.054],.021);
}
function flowerbox(p,x,y,z,n,rng){
  const a=group(p,x,y,z),width=n*.095+.19;
  box(a,'cherry',0,0,0,width,.26,.349);
  for(const side of [-1,1])box(a,'oak',0,side*.116,0,width+.048,.053,.401);
  geraniums(a,0,.171,.145,width*1.121,(rng()-.5)*.19);
}
function roof(p,w,h,d,roofCol='red'){
  const rise=w*.433;
  const side=mat(roofCol,{side:T.DoubleSide});
  mesh(p,grid(1,1,(u,v)=>[(u-.5)*w*(1-v),h+rise*v,.001]),side);
  for(const s of [-1,1]){
    const a=group(p,s*w*.25,h+rise*.5,-d/2);
    a.rotation.z=-s*Math.atan2(rise,w/2);
    const len=Math.hypot(w/2,rise)+.33;
    box(a,roofCol,0,0,0,len,.16,d+.66);
    box(a,'cream',0,-.02,(d+.72)/2,len,.185,.105);
    for(let i=0;i<12;i++)box(a,i%2?'#994334':'#aa4c37',(i/11-.5)*len,.09,0,.049,.059,d+.64);
  }
  bar(p,'#994334',[0,h+rise+.091,.4],[0,h+rise+.091,-d-.4],.12);
  box(p,'#e1b88c',w*.21,h+rise-.22,-d*.61,.57,2.05,.51);
  box(p,'#914a3a',w*.21,h+rise+.84,-d*.61,.686,.185,.633);
}
function shop(town,x,z,yaw,index,name,rng,window,litWindow){
  const p=group(town,x,0,z,yaw),h=[6.35,8.5,6.96][index%3],w=4.84;
  const plaster=['#e8bc8b','#e5d1ae','#da885e','#f5d2a1'][index%4];
  const frame=['marine','teal','cherry','teal'][index%4];
  box(p,mat(plaster,{map:tex.plaster}),0,h/2-.035,-2,w,h+.07,4);
  box(p,'#554d51',0,-.682,-2,w+.081,1.354,4.085);
  for(const side of [-1,1]){
    const flank=group(p,side*2.427,0,-1.984,side*PI/2);
    for(const y of [1.593,4.789])for(const dx of [-.92,.92])
      panes(flank,dx,y,.051,1.169,1.673,y>3?window:litWindow,frame,2,3);
    for(const y of [.13,3.337])box(flank,'cream',0,y,.067,4,.147,.159);
  }
  roof(p,w,h,4,index%2?'#b95137':'#ae5333');
  box(p,frame,0,1.64,.05,w,3.31,.22);
  for(const s of [-1,1]){
    box(p,'cream',s*2.29,h/2,.092,.156,h,.168);
    const display=lit('#fff2da',1.437,{map:tex.counter});
    if(index===0||index===1){
      const u=tex.counter.clone();
      u.repeat.x=.5;u.offset.x=s>0?.5:0;display.map=u;
    }
    panes(p,s*1.46,1.35,.184,1.366,1.81,display,frame,2,2);
    glow(p,s*1.46,1.821,.413,1.842,'#ff9238',.31);
    flowerbox(p,s*1.46,.358,.45,15,rng);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*1.47;
    for(let j=0;j<(index%3===1?2:1);j++){
      const y=4.625+j*2.25;
      panes(p,x,y,.043,.814,1.46,(i+index+j)%3===1?litWindow:window,frame,2,3);
      if((i+j)%2===0)flowerbox(p,x,y-.84,.294,9,rng);
      for(const s of [-1,1]){
        box(p,frame,x+s*.553,y,.099,.176,1.55,.103);
        for(let k=0;k<6;k++)box(p,'oak',x+s*.555,y+.51-.196*k,.155,.13,.026,.022);
      }
    }
  }
  for(const y of [.15,3.342,h])box(p,'cream',0,y,.175,w,.145,.311);
  ball(p,'marine',0,h+.68,.018,.34,.34,.104);
  ring(p,'gold',0,h+.68,.132,.325,.029);star(p,'polished',0,h+.68,.142,.229);
  box(p,'dark',0,1.272,.23,1.26,2.548,.11);
  box(p,'teal',0,1.22,.352,1.09,2.385,.105);
  panes(p,0,1.555,.372,.75,1.17,window,'marine',2,3);
  ball(p,'polished',.385,1.069,.452,.062);
  awning(p,0,2.876,.163,4.49,index%2?'#9f3f33':'#28767b');
  inscription(p,name,0,3.105,.282,3.19,.438,0,{paper:index%2?'#833126':'#154456'});
  lantern(p,1.98,2.111,.668,.87);
  bar(p,'marine',[1.98,2.52,.12],[1.98,2.52,.68],.022);
}

export function fence(p,x,z,length,yaw=0,high=.88){
  const a=group(p,x,0,z,yaw),n=Math.ceil(length/1.82);
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*length;
    cyl(a,'marine',x,high*.5,0,.054,high,.065,8);
    cyl(a,'gold',x,high*.885,0,.077,.069,.077,8);
    ball(a,'gold',x,high+.058,0,.082,.112,.082,8);
    if(i>0)curve(a,'darkMetal',[[x,high*.84,0],[x-length/n*.5,high*.49,0],[x-length/n,high*.84,0]],.018,14);
  }
  box(a,'teal',0,high,0,length,.058,.076);
}

function harbourBoats(p){
  for(const [x,z,s,yaw] of [[-19,4,1.1,1],[-25,-15,1.23,.32],[-16,15,.93,-.53],[13,-2,1,.37],[8,16,.67,1.26]]){
    const a=group(p,x,-.704,z,yaw);a.scale.setScalar(s);
    ball(a,'#5d3c30',0,0,0,.92,.499,2.176);
    cyl(a,'dark',0,2.19,0,.027,4.6,.057);
    for(const i of [-1,1]){
      const g=grid(9,9,(u,v)=>[.234*Math.sin(PI*u)*(1-v),.61+v*(i>0?3.69:2.833),i*(.111+u*(1-v)*1.521)]);
      mesh(a,g,mat(i>0?'#fff2ca':'#dd8658',{side:T.DoubleSide}));
    }
  }
}

export function buildPort(w,rain){
  const town=w.statics,rng=seeded(29);
  const litWindow=lit('#ffbd67',1.4,{map:tex.counter}),window=mat('#6c9799',{map:tex.plaster,roughness:.125,metalness:.27});
  for(const [x,z,yaw,i,name] of [[5.711,5.237,-PI/2,0,'晴 日 照 相 馆'],[5.711,10.09,-PI/2,1,'小 满 的 果 铺'],[5.711,14.942,-PI/2,2,'浮 光 旅 舍'],[-4.79,15.45,PI,3,'往 来 书 店'],[.04,15.45,PI,1,'黄 伞 修 理 铺'],[4.89,15.45,PI,0,'钟 表 行']])
    shop(town,x,z,yaw,i,name,rng,window,litWindow);
  terminal(w);headland(w,rain);quay(w);harbourBoats(town);
  for(const s of [-1,1]){
    const coast=group(town,0,-.557,s*10.957);
    box(coast,'#696873',0,0,0,12.087,.896,15.98);
    for(let i=-12;i<=12;i++)box(coast,'#c8ad89',i*.481,.463,s*-7.858,.469,.151,.263);
    for(const x of [-3.793,3.793])fence(town,x,3.04*s,4.326);
    for(const i of [-1,1]){
      const x=5.87*i;
      if(s>0&&i>0)continue;
      fence(town,x,s*(s>0?9.45:6.293),s>0?12.883:6.49,PI/2);
    }
  }
  for(const z of [3.32,8.17,-3.32]){
    for(const x of [-5.32,5.32]){
      if(z>0&&x>0)continue;
      const a=group(town,x,0,z);
      cyl(a,'marine',0,.261,0,.108,.522,.226);
      cyl(a,'teal',0,1.527,0,.064,2.264,.119);
      for(const y of [.365,.535,2.514])cyl(a,'gold',0,y,0,.122,.052);
      lantern(a,0,2.885,0,1.463);
      flowerbox(a,0,.287,.111,7,rng);
    }
  }
  // A flock skims past the lighthouse, with a gentle flap of the wingtips.
  for(let i=0;i<12;i++){
    const gull=group(w.scene),wings=[];
    for(const s of [-1,1]){
      const wing=group(gull);
      curve(wing,'#353138',[[0,0,0],[s*.181,.124,0],[s*.32,.143,.05],[s*.527,.066,.13]],.023,7);
      wings.push(wing);
    }
    w.updates.push(t=>{
      const u=t*.113+i*.31;
      gull.position.set(-7.6+9*Math.cos(u),8+1.05*Math.sin(t*.281+i)+i*.378,-13.28+8*Math.sin(u));
      gull.rotation.y=-u;wings[0].rotation.z=Math.sin(t*2.27+i)*.29;wings[1].rotation.z=-wings[0].rotation.z;
    });
  }
  w.solid(0,-9.41,12.1,1.217);w.solid(5.68,9.127,1.23,12.597);

  for(const z of [3.32,8.17,13.91,-3.32])w.circle(-5.32,z,.27);
  point(w.scene,'#ffc571',4.23,5.16,4.31,2.11,8.96);
}

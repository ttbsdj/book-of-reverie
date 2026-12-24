import * as T from 'three';
import {PI,TAU,V,tex,group,mesh,plane,lathe,cyl,lit,mat,box,ring,star,bar,ball,glow,noCast} from './geometry.js';
import {painted} from './scenery.js';
import {dictionary} from './sea-progress.js';
import {seeded} from './motion.js';

const {sin,cos}=Math;
// Ink and margin ornaments share the actual leaf transform. The only
// texture repainted during play is the line edited by the player.
function page(c,side,i,ink){
  const W=800,H=640;
  const paper=c.createLinearGradient(0,0,W,0);
  for(const [s,col] of [[0,'#b18b60'],[.074,'#fce6b5'],[.292,'#fff6da'],[.711,'#f8edcd'],[.967,'#ffefc4'],[1,'#c69866']])
    paper.addColorStop(side>0?s:1-s,col);
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const R=seeded(side*439);
  for(let k=0;k<6100;k++){
    c.fillStyle=k%3?'#a4673611':'#ffffff5a';
    c.fillRect(W*R(),H*R(),R()*3.3,1.75);
  }
  const line=(color,pts,width=2)=>{
    c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  const drawStar=(x,y,r)=>{c.fillStyle='#a56330';c.beginPath();
    for(let j=0;j<8;j++){const a=TAU*j/8,d=j%2?.227*r:r;c.lineTo(x+sin(a)*d,y+cos(a)*d);}
    c.fill();
  };
  const text=(l,x,y,h,color='#17384b')=>{
    c.font='bold '+h+'px "STKaiti","KaiTi","Songti SC","SimSun",serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(l,x,y,W-112);
  };
  for(const d of [24,32]){
    c.lineWidth=d===24?4:1.7;c.strokeStyle='#ad7438';c.strokeRect(d,d,W-d*2,H-d*2);
  }
  for(const x of [49,W-49])for(const y of [47,H-47])drawStar(x,y,15);
  for(const x of [208,578])line('#b88441',[[x-138,154],[x+148,154]]);
  drawStar(395,154,24);
  if(side<0){
    text('潮　汐　航　记',400,102,52,'#844422');
    text('小船穿过了大海，',419,271,75);text('最终抵达了',400,383,79);
  }else{
    text('·　终　章　·',400,102,45,'#844422');
    text(i>=0?dictionary[i]+'。':'　　　　　。',410,324,123,i>=0?ink[i]:'#884321');
    line('#936033',[[174,417],[555,417]],4);
  }
  for(let j=0;j<5;j++){
    const pts=[];
    for(let x=90;x<710;x+=2){
      const y=501+j*13+(11-j)*sin(x*.055+j*.317)+12*cos(x*.024+.225*j);
      pts.push([x,y]);
    }
    line(j%2?'#be8e46':'#517470',pts,2.185);
  }
  text(side<0?'一　　潮　汐　　一':'一　　彼　方　　一',400,585,23,'#7b4225');
}

export function seaLedger(w,fills){
  const g=group(w.statics,0,0,-2.266);
  let mark,current=-1;
  for(const k of [-1,1]){
    lathe(g,'marine',k*1.224,0,-.373,[[0,.006],[.368,.015],[.347,.157],[.189,.221],[.148,.907],[.271,1.104],[0,1.156]],14);
    for(const y of [.153,.231,.732])ring(g,'antique',k*1.224,y,-.373,y===.153?.332:.183,.033,PI/2);
    const leaf=group(g,1.047*k,1.779,0,-k*.134);
    leaf.rotation.order='YXZ';leaf.rotation.x=-.213;
    box(leaf,'walnut',0,0,-.127,2.198,1.849,.121,.031);
    box(leaf,'gold',0,0,-.064,2.169,1.808,.021);
    box(leaf,'sheet',0,0,.008,2.099,1.756,.137,.032);
    for(const a of [-1,1])box(leaf,'antique',1.024*k,a*.83,.081,.081,.069,.025,.01);
    const map=painted(800,640,c=>page(c,k,-1,fills));
    plane(leaf,lit('white',.996,{map}),0,0,.081,2.059,1.675);
    if(k>0)mark=map;
  }
  const joint=group(g,0,1.779,-.127);joint.rotation.x=-.213;
  cyl(joint,'gold',0,0,0,.058,1.844);
  for(const j of [-1,1])ball(joint,'polished',0,j*.922,0,.068,.096,.068);
  return ink=>{
    if(ink===current)return;
    current=ink;page(mark.image.getContext('2d'),1,ink,fills);mark.needsUpdate=true;
  };
}

export function passageBook(w){
  const portal=group(w.scene,0,1.739,-6.371);
  const picture=tex.riverSky;
  for(const k of [-1,1]){
    const page=group(portal,k*1.447,0,0,-k*.237);
    box(page,'#6d3335',0,0,-.146,3.097,3.26,.227,.086);
    box(page,'antique',0,0,-.044,3.027,3.226,.081,.036);
    box(page,'sheet',0,0,0,2.943,3.164,.126,.032);
    const half=picture.clone();
    half.repeat.set(.335,.965);half.offset.set(k<0?.107:.442,.02);
    half.needsUpdate=true;plane(page,lit('#fffdf0',1.035,{map:half}),0,0,.068,2.914,3.117);
    for(const sign of [-1,1])star(page,'polished',1.321*k,1.432*sign,.09,.102,.391,4);
  }
  // A dimensional model sits in front of the landscape like a pop-up book.
  const miniature=group(portal,0,-.991,.599);
  const hull=lathe(miniature,'walnut',0,0,0,[[0,0],[.32,.034],[.46,.15],[.49,.27],[.45,.3],[.43,.27],[.34,.2],[0,.18]],15);
  hull.scale.set(1.63,1,.76);
  const border=ring(miniature,'polished',0,.274,0,.468,.026,PI/2);border.scale.set(1.68,.77,1);
  bar(miniature,'oak',[-.56,.29,.27],[.69,.29,.19],.025);
  box(miniature,'red',.613,.243,.264,.324,.045,.112);
  for(const k of [-1,1]){
    plane(portal,lit('#ffecd0',1.15,{map:tex.riverWillow,alphaTest:.41,side:T.DoubleSide}),
      k*2.179,-.066,.68,-k*1.695,2.6,0,-k*.226);
  }
  const light=glow(portal,2.277,.368,.363,1.526,'#ffae40',.313);
  const letters=group(portal);
  for(let j=0;j<20;j++){
    const a=TAU*j/20;
    const o=star(letters,lit(j%3?'#fff5ab':'#9cfff5',1.657),3.266*cos(a),1.803*sin(a),0,.086+.046*cos(a*4),.25,4);
    o.rotation.z=a;
  }
  const tether=group(portal);
  cyl(tether,'gold',0,.006,-.247,.137,3.262);
  for(const k of [-1,1])ball(tether,'gold',0,k*1.612,-.247,.15,.094,.15);
  noCast(portal);
  w.updates.push(t=>{if(portal.visible){
    miniature.position.y=-.993+.057*sin(t*1.815);miniature.rotation.z=.071*cos(t*1.69);
    light.material.opacity=.321+sin(t*2.333)*.133;
    letters.children.forEach((s,i)=>{s.position.z=.451+.274*cos(i+t*.723);s.scale.setScalar(.72+.249*sin(t*2.849+i));});
  }});
  return portal;
}
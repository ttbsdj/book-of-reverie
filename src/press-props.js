import {printerTrim} from './printworks.js';
import {velour,workshop} from './artisan.js';
import * as T from 'three';
import {group,box,bar,curve,ring,cyl,ball,lit,plane,star,glow,point,PI,shade,batch} from './geometry.js';
import {inscription} from './scenery.js';
import {lantern,dial,brassWheel,bird} from './folio-world.js';
import {horn} from './stage-props.js';
import {createBook} from './magic.js';
import {damp} from './motion.js';

export function printingPress(w){
  const a=group(w.statics,-1.05,0,1.584);
  printerTrim(a);
  shade(a,0,.021,0,5.373,4.326);
  box(a,'marine',0,.549,0,3.671,1.069,1.548,.034);
  box(a,'gold',0,1.035,0,3.838,.077,1.781,.027);
  for(let i=-1;i<=1;i++){
    const x=i*1.179;
    box(a,'teal',x,.582,.782,1.018,.687,.118,.064);
    box(a,'gold',x,.707,.874,.52,.083,.087,.025);
    for(const dx of [-.336,.336])ball(a,'antique',x+dx,.36,.854,.044);
  }
  const rollers=[],gears=[],cones=[];
  for(let s of [-1,1]){
    const x=1.496*s;
    box(a,'teal',x,1.896,-.254,.435,1.706,.686);
    box(a,'gold',x,2.742,-.246,.528,.127,.724,.033);
    box(a,'marine',x,2.913,-.258,.428,.308,.62,.039);
    const cone=group(w.scene,-1.05+x,3.233,1.314);
    horn(cone,0,0,0,s*.628,1.327);
    glow(cone,s*.413,.439,.554,1.29,'#ffce74',.562);batch(cone);
    cones.push(cone);
    const gear=brassWheel(w.scene,-1.05+x,1.964,1.835,.453);
    workshop(gear);batch(gear);gears.push(gear);
    curve(a,'gold',[[x,2.597,-.1],[s*1.953,2.17,.32],[s*1.83,1.323,.993],[s*1.218,1.092,1.011]],.025);
    for(let n=0;n<7;n++)box(a,n%2?'maple':'oak',1.576*s,1.125,.871+n*.055,.287,.163,.047);
  }
  for(let y of [1.46,2.612]){
    const p=group(w.scene,-1.05,y,1.466);
    cyl(p,'darkMetal',0,0,0,.225,2.604,.225,36).rotation.z=PI/2;
    for(const dx of [-1.21,-1.025,1.025,1.21])cyl(p,'gold',dx,0,0,.241,.058,.241).rotation.z=PI/2;
    for(let k=0;k<8;k++)box(p,'antique',0,.216*Math.cos(k*PI/4),.216*Math.sin(k*PI/4),.027,2.366,.018).rotation.z=PI/2;
    batch(p);rollers.push(p);
  }
  box(a,'sheet',0,1.937,.088,1.872,1.472,.061);
  const words=['「笑场，跳过这一段」','「笑场，重放这一段」','两 路 信 号 已 断 开'].map(text=>{
    const card=group(w.scene,-1.05,2.036,1.711);
    inscription(card,text,0,0,0,1.827,.514,0,{paper:'#ffe5ad',ink:'#83301f',trim:'#bc7645'});
    return card;
  });
  const board=group(a,0,1.201,1.008);board.rotation.x=-PI*.354;
  box(board,'oak',0,0,0,2.612,.993,.179,.028);
  inscription(board,'报 幕 簿　·　剪 辑 台',0,0,.096,2.511,.937,0,{paper:'#173943'});
  for(const s of [-1,1])lantern(a,s*1.666,1.365,.675,.822);
  w.solid(-1.05,1.855,3.869,2.514);
  return (a,t)=>{
    rollers.forEach((p,i)=>p.rotation.x=(i?1:-1)*t*.642);
    gears.forEach((p,i)=>p.rotation.z=(i?1:-1)*t*.296);
    cones.forEach((p,i)=>p.rotation.x=a.picked&(1<<i)?.863:.038*Math.sin(t*7.89));
    words.forEach((p,i)=>p.visible=(a.picked===3?2:a.negative?0:1)===i);
  };
}

export function telephone(w){
  const a=group(w.statics,3.394,0,1.475,-.294);
  box(a,'teal',0,.503,0,1.7,.998,1.032,.045);
  box(a,'walnut',0,1.053,0,1.938,.151,1.21,.023);
  box(a,'gold',0,.923,0,1.865,.045,1.166);
  inscription(a,'原 声 监 听',0,.706,.531,1.425,.346);
  cyl(a,'darkMetal',0,1.194,0,.427,.122,.454);
  cyl(a,'gold',0,1.261,0,.375,.078,.427);
  cyl(a,'teal',0,1.501,0,.146,.516,.183);
  for(const y of [1.391,1.64])cyl(a,'gold',0,y,0,.187,.063);
  for(const dx of [-.273,.273])bar(a,'gold',[0,1.628,0],[dx,1.846,0],.034);
  curve(a,'dark',[[.42,1.876,0],[.643,1.435,.227],[.771,.932,.731],[.862,.585,.896],[.759,.386,.859],[.607,.652,.679],[.375,1.241,0]],.018);
  const phone=group(w.scene,3.394,1.926,1.475,-.294);
  curve(phone,'marine',[[-.591,-.081,0],[-.399,.102,0],[0,.139,0],[.399,.102,0],[.592,-.081,0]],.093);
  const rims=[];
  for(const s of [-1,1]){
    const a=group(phone,s*.551,-.053,0);
    a.rotation.z=s*.528;
    cyl(a,'dark',0,-.015,0,.102,.241,.191);
    ring(a,'polished',0,-.126,0,.18,.023,PI/2);
    const plug=group(a);
    cyl(plug,'gold',0,-.162,0,.199,.054,.21);
    cyl(plug,lit('#6df0ce',1.64),0,-.193,0,.154,.037,.154);
    glow(plug,0,-.209,0,.733,'#75ffe3',.432);
    rims.push(plug);
  }
  w.solid(3.394,1.475,2.051,1.597);
  return (a,t)=>{
    phone.position.y=1.926+(!a.heard&&a.picked===3?.042*Math.sin(t*10):0);
    rims.forEach((p,i)=>p.visible=!!(a.quotes&(1<<i)));
  };
}

function pencil(parent,x,y,z){
  const a=group(parent,x,y,z);
  cyl(a,'#b62e26',0,0,0,.035,.673,.035,6);
  cyl(a,'gold',0,.311,0,.038,.055,.038);
  cyl(a,'maple',0,-.381,0,.035,.09,.003);
  cyl(a,'dark',0,-.419,0,.012,.02,.003);
  return a;
}
export function counter(w){
  const p=group(w.statics,0,0,-1.981);
  for(const x of [-1.145,1.145])for(const z of [-.455,.455])cyl(p,'walnut',x,.521,z,.071,1.084,.129);
  box(p,'oak',0,1.037,0,2.697,.143,1.29,.041);
  box(p,'teal',0,1.117,0,2.611,.025,1.193);
  box(p,'marine',0,.786,.457,2.332,.465,.106);
  inscription(p,'署 名 处　·　一 人 一 票',0,.825,.523,2.182,.348);
  const proof=group(w.scene,-.19,1.174,-1.954);
  box(proof,'sheet',0,0,0,1.537,.079,.88,.024);
  const ship=bird(proof,-.036,.142,-.06,.616,-.18,'#2682a6');
  const names=['林 小 满','小　页'].map((text,i)=>inscription(proof,text,-.336+i*.696,.046,.213,.625,.228,0,{paper:'#fff1d4',ink:'#6b3120',rx:-PI/2}));
  const pen=pencil(w.scene,.956,1.433,-1.868);
  pen.rotation.z=-.366;
  cyl(p,'marine',.891,1.266,.112,.097,.269,.116);
  w.solid(0,-1.981,2.723,1.341);
  const booth=group(w.statics,-4.948,0,-1.928);
  box(booth,'teal',0,.54,0,2.776,1.136,2.082,.052);
  box(booth,'gold',0,1.12,0,2.863,.103,2.18);
  for(const x of [-1.281,1.281])for(const z of [-.903,.903]){
    cyl(booth,'walnut',x,2.181,z,.091,2.137,.077);
    cyl(booth,'gold',x,3.126,z,.139,.171,.132);
  }
  box(booth,'marine',0,3.358,0,3.076,.396,2.559,.055);
  for(let i=-5;i<=5;i++)ball(booth,lit('#ffdf92',1.81),i*.273,3.344,1.313,.052);
  dial(booth,0,3.714,.229,.515,7,36);
  inscription(booth,'返　程　售　票',0,2.897,.949,2.324,.43);
  const board=group(w.scene,-4.948,1.726,-.776);
  box(board,'walnut',0,0,0,1.482,.786,.098,.027);
  inscription(board,'值　班　牌',0,0,.059,1.408,.724);
  inscription(board,'画片　林小满　报幕　小页',0,0,-.059,1.407,.726,PI);
  const clip=pencil(board,.426,.149,.181);clip.rotation.z=-.381;
  box(board,'gold',.427,.114,.206,.256,.072,.119);
  w.solid(-4.948,-1.928,2.917,2.288);
  w.book=createBook(w.scene);w.book.root.scale.setScalar(1.22);
  const b=w.book.root;
  return (a,t,dt,init)=>{
    b.position.set(-4.948,2.248,-1.928);b.rotation.set(-.167,.154,.028);
    proof.visible=a.heard;pen.visible=a.heard&&!a.pen;names[0].visible=a.signed;names[1].visible=a.authors;
    board.rotation.y=init?(a.authors?PI:0):damp(board.rotation.y,a.authors?PI:0,5.443,dt);
    clip.visible=a.pen;
    ship.rotation.y=t*.268;
  };
}

export function trainCar(w){
  const p=group(w.statics,0,0,-8.047);
  for(const s of [-1,1]){
    const x=s*1.455;
    box(p,'teal',s*2.947,1.881,1.591,.237,3.841,3.764);
    box(p,'cherry',x,.613,0,2.911,1.236,.341);
    box(p,'cherry',x,3.304,0,2.912,1.106,.341);
    for(const dx of [-1.319,1.319])box(p,'walnut',x+dx,1.973,0,.314,1.632,.337);
    for(const y of [1.16,2.806])box(p,'gold',x,y,.143,2.668,.071,.189);
    for(const dx of [-1.175,1.175])box(p,'gold',x+dx,2,.164,.061,1.702,.141);
    const seat=group(p,x,0,.836);
    box(seat,'cherry',0,.364,0,1.659,.652,.865,.058);
    box(seat,velour(),0,.705,.038,1.712,.163,.925,.058);
    box(seat,velour(),0,1.049,-.414,1.696,.814,.18,.065);
    for(const d of [-1,1]){
      box(seat,'walnut',d*.8,.86,0,.097,.582,.817,.016);
      box(seat,'gold',d*.8,1.155,0,.114,.043,.861);
    }
    for(let k=-2;k<=2;k++)ball(seat,'gold',k*.267,1.083,-.304,.029);
    w.solid(x,-7.229,1.801,1.174);
    w.solid(s*2.947,-6.524,.315,3.823);
    box(p,'marine',s*2.081,1.863,3.237,1.954,3.841,.249);
    w.solid(s*2.081,-4.809,1.954,.25);
    for(const dx of [-.866,.866])box(p,'gold',s*2.081+dx,1.898,3.384,.047,3.686,.053);
    lantern(p,s*2.081,2.089,3.624,1.173);
    star(p,'gold',s*2.081,1.125,3.386,.34,.29,8);
  }
  box(p,'teal',0,3.745,1.518,6.403,.256,3.891);
  box(p,'gold',0,3.841,3.493,6.488,.127,.118);
  box(p,'marine',0,3.279,3.224,2.518,.887,.184);
  inscription(p,'未 署 名 的 站 台',0,3.381,3.393,3.109,.604);
  inscription(p,'靠　窗　席',-1.455,1.089,1.324,1.162,.294);
  inscription(p,'靠　　　席',1.455,1.089,1.324,1.162,.294);
  const closed=group(w.scene,1.455,2.008,-8.068);
  box(closed,'cherry',0,0,0,2.298,1.688,.126);
  const pasted=inscription(w.scene,'窗',1.455,1.092,-6.715,.32,.231,0,{border:false});
  const shine=point(w.scene,'#ffcc7e',0,6.31,1.482,1.92,-7.666);
  const mark=group(w.scene,-1.455,1.055,-6.713);
  box(mark,'#74edbd',0,0,0,.217,.482,.02);
  star(mark,'polished',0,.082,.034,.071);
  const doors=[-1,1].map(s=>{
    const d=group(w.scene,s*.592,0,-4.796);
    box(d,'teal',0,1.492,0,1.193,2.997,.154);
    box(d,'gold',0,1.967,.092,.812,1.239,.066);
    box(d,'marine',0,1.969,.15,.738,1.154,.031);
    star(d,'gold',0,1.967,.179,.255,.43,6);
    return d;
  });
  w.solid(0,-4.796,2.416,.271);const barrier=w.blocks.at(-1);
  const horizon=group(w.statics,0,0,-12.1);
  plane(horizon,lit('#3d9996',1.14),0,-.271,-17.627,47,47,-PI/2);
  for(let i=0;i<46;i++){
    const z=-4.2-i*.351;
    box(horizon,lit('#ffefab',1.16),Math.cos(i*7)*4,.061,z,.246+i*.014,.028,.083);
  }
  for(let i=0;i<6;i++)cyl(horizon,i%2?'#fff2ca':'#b53933',-3.908,.466+i*.717,-6.416,.647-i*.051,.733,.706-i*.051);
  cyl(horizon,lit('#ffeab7',2.17),-3.908,4.836,-6.416,.481,.951);
  cyl(horizon,'red',-3.908,5.541,-6.416,.017,.676,.687);
  glow(horizon,-3.908,4.812,-5.965,2.156,'#ffcb78',.431);
  const pass=group(w.scene,0,2.733,-4.592);
  inscription(pass,'已 验 票　·　二 位',0,0,0,2.438,.371);
  return (a,t,dt,init)=>{
    const x=init?(a.authors?1.879:.592):damp(doors[1].position.x,a.authors?1.879:.592,5.264,dt);
    doors[0].position.x=-x;doors[1].position.x=x;
    barrier.disabled=x>1.643;closed.visible=!a.window;pasted.visible=a.window;
    pass.visible=a.authors;mark.visible=a.authors&&!a.bookmark;
    mark.rotation.z=.128*Math.sin(t*1.571);mark.position.y=1.379+.061*Math.sin(t);
    shine.intensity=a.window?7.191:0;
  };
}

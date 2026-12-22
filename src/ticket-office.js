import {PI,TAU,V,group,box,bar,ball,cyl,ring,lathe,star,curve,glow,plane,lit,mat,shade,batch,noCast} from './geometry.js';
import {vase,bookStack} from './props.js';
import {inscription,gameLine,note} from './scenery.js';
import {click,hand} from './quest.js';
import {platform} from './platform-progress.js';
import {damp,range} from './motion.js';
import {traveler} from './travelers.js';
import {stampTicket} from './worktable.js';

const teal='#175661',navy='#102b3f',warm=lit('#ffde93',1.43);
const stage=s=>platform(s).stage;
const {sin}=Math;
function suitCap(root){
  const hat=group(root);
  cyl(hat,'marine',0,.077,0,.224,.154,.197,24);
  cyl(hat,'gold',0,.041,0,.202,.032);
  cyl(hat,'teal',0,.178,0,.262,.071,.219,24);
  ring(hat,'gold',0,.211,0,.249,.012,PI/2);
  ball(hat,'ink',0,.018,.173,.211,.022,.155);
  star(hat,'gold',0,.113,.218,.067,.573,7,.016);
  return noCast(batch(hat));
}

export function ticketOffice(q,{stamp,lamp}){
  const w=q.w,x=-20.8,z=-3.66,g=group(w.statics,x,0,z);
  shade(g,0,.005,0,4.803,4.586,.8);
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      const post=group(g,1.431*k,0,j*1.307);
      cyl(post,teal,0,1.342,0,.099,2.704,.132,12);
      for(const h of [.22,.319,.966,2.286,2.536])cyl(post,'gold',0,h,0,.142,.057,.149,12);
    }
    box(g,navy,0,2.381,k*1.308,2.899,.671,.167);
    for(const y of [2.116,2.628])box(g,'gold',0,y,k*1.308,2.972,.053,.20);
    box(g,teal,1.428*k,2.381,0,.173,.667,2.573);
    for(const j of [-1,1]){
      const side=group(g,1.427*k,0,.947*j,PI/2);
      box(side,navy,0,1.029,0,.771,2.049,.167);
      for(let l=0;l<3;l++)box(side,warm,0,1.142+l*.357,0,.518,.309,.17);
    }
    star(g,'gold',1.015*k,.549,1.431,.186,.338,8);
    if(k>0)for(let i=0;i<4;i++)box(g,warm,k*(.592+i*.216),1.565,1.262,.199,1.042,.074);
    box(g,navy,.479*k,1.58,1.265,.038,1.038,.102);
    if(k>0)for(let j=0;j<3;j++)box(g,'antique',k*(.488+.217*j),1.569,1.328,.032,1.088,.041);
  }
  box(g,'walnut',0,.52,1.276,2.822,1.028,.243);
  for(let i=-8;i<=8;i++)box(g,teal,i*.162,.517,1.403,.153,.891,.026);
  for(const h of [.141,.892,.996])box(g,'gold',0,h,1.428,2.826,.043,.065);
  box(g,'oak',0,1.041,1.281,3.012,.136,1.024,.021);
  box(g,'antique',0,1.026,1.798,3.011,.049,.023);
  box(g,'marine',0,2.39,1.457,2.121,.631,.129,.035);
  inscription(g,'潮 汐 车 站',0,2.396,1.529,2.053,.606);
  inscription(g,'请 盖 章　·　撕 票　·　递 票',0,2.396,1.203,2.432,.454,PI);
  for(let j=-3;j<=3;j++)bar(g,'antique',[j*.112,1.751,1.289],[j*.112,2.127,1.289],.014);
  box(g,'gold',0,1.767,1.293,.946,.041,.043);
  bookStack(g,-.948,1.111,1.479,1.106,4);
  lamp(g,1.079,1.11,1.432,.944);
  box(g,'marine',0,1.136,1.579,.739,.042,.339,.016);
  // The glass has no slot. The two faces of the duty sign are the
  // only thing shared by the passenger and the clerk.
  const pane=mat('#9bd9e6',{transparent:true,opacity:.144,roughness:.19,depthWrite:false});
  box(g,pane,0,1.582,1.278,2.634,.947,.027);
  for(const dx of [.238,.302,-.379])bar(g,lit('#aeebfc',1,{transparent:true,opacity:.58}),[dx,1.319,1.256],[dx-.154,1.662,1.256],.008);
  const away=group(w.scene,x,1.52,z+1.616);
  const sx=x-.869;
  box(away,teal,0,0,0,1.041,.504,.046,.017);
  inscription(away,['售票员临时离岗','请耐心等待'],0,0,.026,1.015,.463);
  inscription(away,'营 业 中',0,.108,-.026,.95,.224,PI,{paper:'#784033'});
  bar(away,'gold',[0,.226,0],[0,.685,0],.018);
  for(const side of [-1,1])bar(away,'gold',[side*.368,.237,0],[0,.451,0],.008);
  const tassel=group(away,.379,-.215,0);
  bar(tassel,'gold',[0,0,0],[0,-.116,0],.012);
  ball(tassel,'gold',0,-.126,0,.029);
  cyl(tassel,'#c24739',0,-.196,0,.018,.108,.045);
  const clip=group(away,.08,-.058,-.072,PI);
  bar(clip,'gold',[-.167,.025,.021],[.167,.025,.021],.027);
  box(clip,'polished',0,.024,.035,.223,.077,.022,.009);
  ring(clip,'gold',0,.094,.025,.061,.01);
  star(clip,'marine',0,.024,.053,.035,.57,5,.008);
  const pinned=group(clip,0,-.095,.003);
  const gleam=glow(clip,0,.009,.045,.35,'#ffe88b',.53,'twinkle');
  box(g,navy,0,1.084,-1.312,2.923,2.186,.159);
  for(let j=-3;j<=3;j++){
    for(let i=0;i<3;i++){
      const shelf=group(g,.39*j,.338+.492*i,-1.161);
      box(shelf,'oak',0,0,0,.383,.483,.192);
      box(shelf,'walnut',0,0,.085,.302,.401,.054);
      box(shelf,'polished',0,.031,.121,.11,.036,.031);
    }
  }
  inscription(g,'今 夜 值 班　　空 缺',0,1.876,-1.128,2.218,.37);
  box(g,navy,-1.426,1.081,0,.127,2.11,1.23);
  box(g,teal,-1.14,.523,0,.504,1.027,1.103,.042);
  box(g,'oak',-1.14,1.034,0,.638,.074,1.242,.012);
  w.solid(x,z+1.291,3.019,1.043);
  w.solid(x,z-1.282,2.986,.438);
  w.solid(x-1.395,z,.193,2.679);
  w.solid(x-1.14,z,.636,1.252);
  for(const k of [-1,1])w.solid(x+1.424,z+k*.99,.183,.853);
  w.solid(x+1.427,z,.168,1.16);
  const doorBlock=w.blocks.at(-1);
  const door=group(w.scene,x+1.423,0,z-.594,PI/2);
  box(door,'teal',-.589,1.042,0,1.18,2.084,.177,.039);
  box(door,'walnut',-.592,1.062,.076,.991,1.886,.072);
  for(const y of [.541,1.512])box(door,navy,-.594,y,.13,.812,.818,.053);
  ball(door,'gold',-1.013,.939,.187,.079);
  inscription(door,'员工通道',-.594,1.559,.173,.841,.288);
  inscription(g,'售 票 处　→',1.562,2.374,0,1.69,.402,PI/2);
  const cap=suitCap(w.scene);
  cap.position.set(x-1.145,1.073,z+.013);cap.rotation.y=1.379;
  const seal=group(w.scene,x+.743,1.115,z+1.047);
  cyl(seal,'gold',0,.042,0,.127,.068);
  lathe(seal,'cherry',0,.069,0,[[.084,0],[.061,.069],[.041,.123],[.101,.172],[.096,.226],[0,.266]],19);
  box(g,'ink',.937,1.12,1.028,.303,.027,.3,.015);
  box(g,'#ad4138',.937,1.14,1.028,.261,.017,.263);
  const blank=group(w.scene,x,1.122,z+.999,PI);
  const card=stamp('blankPass','潮 汐 号','N°  0002',['#fbe9b8','#155767'],true);
  box(blank,'sheet',0,0,0,.572,.014,.241,.004);
  plane(blank,card,0,.009,0,.566,.239,-PI/2);
  box(pinned,'sheet',0,0,0,.468,.202,.011);
  plane(pinned,card,0,0,.009,.464,.198);
  ring(pinned,'#b33826',-.111,0,.017,.067,.009);
  const tear=group(blank,.33,.0,0);
  box(tear,'sheet',0,0,0,.114,.016,.237);
  for(let j=-4;j<=4;j++)box(tear,navy,-.05,.012,j*.025,.005,.004,.014);
  const ink=group(blank,-.093,.013,.014);
  ring(ink,'#ae3928',0,0,0,.088,.008,PI/2);
  star(ink,'#b23922',0,0,0,.07,.463,7,.004).rotation.x=-PI/2;

  const past=traveler(w.scene,true);
  past.root.rotation.y=PI;
  const observer=g=>g.pilot.pos.x>x-1.353&&g.pilot.pos.x<x+1.342&&g.pilot.pos.z<z+.787&&g.pilot.pos.z>z-1.263;
  const inside=(s,p)=>observer({pilot:p}),outsider=(s,p)=>p.pos.z>z+1.74;
  let waitSince=0,waited=false,reveal=-10,impact=-50,rip=-50,given=-50;
  let flip=-50;
  const view=g=>gameLine(g,'售票处','售票员临时离岗，请耐心等待。');
  q.on('ticket',s=>click(stage(s)===6?'取走车票':s.ticket?'查看车票':'查看售票窗口'),g=>{
    if(g.change('callClerk')){
      g.audio.play('punch');waitSince=flip=g.time;view(g);return;
    }
    if(stage(g.state)===6||g.state.ticket){
      g.audio.play(g.change('ticket')?'punch':'page');
      const quiet=platform(g.state).quietTicket;
      document.querySelector('#ticket .rail-detail').textContent=quiet?'静步纪念票　·　靠窗席':'往返客票　·　靠窗席';
      document.querySelector('#ticket .pass-stub').classList.toggle('quiet',!!quiet);
      g.openModal('ticket');return;
    }
    if(stage(g.state)<3)view(g);
    else gameLine(g,'我','等一下，我刚刚明明还站在窗子里面……');
  },outsider);
  q.bind('sideDoor',[x+1.433,1.224,z],[.445,2.13,1.252,2.57],click('推开员工通道'),g=>{
    if(g.change('openOffice')){
      g.audio.play('door');gameLine(g,'魔法书','你要替他上班？我们连薪水都没谈好。');
    }else gameLine(g,'门上的铜牌','临时值班员请先到售票窗报到。');
  },s=>stage(s)<2);
  q.bind('cap',[x-1.134,1.216,z],[.659,.49,.661,2.174],hand('戴上值班帽'),g=>{
    if(g.change('wearHat')){
      reveal=g.time;g.audio.play('petal');gameLine(g,'窗前的旅客','您好。麻烦给我一张去海边的票……奇怪，我刚刚在这里等了好久。',6.2);
    }
  },(s,p)=>stage(s)===2&&inside(s,p));
  q.bind('stamp',[x+.765,1.291,z+1.071],[.494,.489,.443,2.42],click('在乘车券上盖章'),g=>{
    stampTicket(g,()=>{impact=g.time;gameLine(g,'窗外的旅客','「我选了同行。」她拍了拍怀里的书。票的右侧，还连着要留给车站的那一联。',7);});
  },(s,p)=>stage(s)===3&&inside(s,p));
  q.bind('perforation',[x-.296,1.164,z+.99],[.653,.295,.533,2.593],hand('撕下票根'),g=>{
    if(g.change('tearPass')){rip=g.time;g.audio.play('page');note(g,'票根上的笔迹和我的一样。');}
  },(s,p)=>stage(s)===4&&inside(s,p));
  q.bind('serve',[x+.052,1.532,z+1.27],[.854,.818,.222,3.49],hand('给旅客递票'),g=>{
    g.audio.play('lock');
    gameLine(g,'窗上的雾气','手指撞到了玻璃。窗外的我也试着摸了摸，里面和外面各多了一道指印。');
  },(s,p)=>stage(s)===5&&inside(s,p));
  q.bind('ticketClip',[sx+.079,1.531,z+1.141],[.532,.278,.183,2.74],hand('小铜夹'),g=>{
    if(g.change('clipPass')){g.audio.play('punch');note(g,'夹子轻轻合上了。');}
  },(s,p)=>stage(s)===5&&!platform(s).clipped&&inside(s,p));
  q.bind('dutySign',[sx,1.746,z+1.233],[.997,.502,.154,2.99],click('翻转木牌'),g=>{
    flip=g.time;
    if(g.change('servePass')){
      given=g.time;g.audio.play('crossing');
      gameLine(g,'窗前的旅客','谢谢。刚才我翻动木牌时，好像也听到了这声轻响。',5.113);
    }else{
      g.audio.play('punch');
      gameLine(g,'窗前的旅客','木牌一动，窗外的手就伸向了垂下的流苏。');
    }
  },(s,p)=>stage(s)>=3&&stage(s)<=5&&inside(s,p));
  q.resets.push(s=>{flip=-50;doorBlock.disabled=stage(s)>=2;waitSince=null;waited=false;reveal=impact=rip=given=-40;});
  q.frames.push(({state:s,pilot,time:t,ui,audio},dt)=>{
    const i=stage(s);
    if(i===1&&!waited&&pilot.pos.distanceTo(away.position)<2.99){
      waitSince??=t;
      if(t-waitSince>5.3){waited=true;ui.describe('魔法书','你要是真打算一直等，我可以先给你读一遍《铁路员工入职手册》。',t,5.62);}
    }
    doorBlock.disabled=i>=2;
    door.rotation.y=damp(door.rotation.y,i>=2?0:PI/2,6,dt);
    const angle=range(t-flip,0,.573)*(i>=6?1:1-range(t-flip,1.08,1.618));
    away.position.set(i<3?x:sx,i<3?1.476:1.605,z+(i<3?1.63:1.267));
    away.rotation.y=PI*angle;
    tassel.rotation.z=.467*sin(angle*PI)+.064*sin(3*t);
    pinned.visible=!!platform(s).clipped||t-given<.635;
    gleam.visible=i===5&&!pinned.visible;gleam.material.opacity=.32+.299*sin(4*t);
    if(t-given>=.635&&t-given-dt<.635)audio.play('punch');
    cap.visible=i<3;
    seal.position.x=x+.743-.734*range(t-impact,0,.28)*(1-range(t-impact,.41,.793));
    seal.position.y=1.115+.162*Math.abs(sin((t-impact)*PI/.392))*(1-range(t-impact,.68,.78));
    blank.visible=i<6&&!platform(s).clipped;ink.visible=i>=4&&t-impact>.224;
    blank.position.z=z+.999+.691*range(t-given,0,.632)*(i>=6);
    blank.position.y=1.122+.12*range(t-given,0,.633)*(i>=6);
    tear.visible=i<5||t-rip<.677;tear.position.x=.33+.416*range(t-rip,0,.66)*(i>=5);
    tear.rotation.z=range(t-rip,0,.656)*(i>=5);
    past.root.visible=i>=3&&(i<6||t-given<1.692);
    if(past.root.visible){
      const f=range(t-reveal,.263,1.923)*(i>=6?1-range(t-given,.77,1.69):1);
      past.root.position.set(x,.015,z+2.328+1.678*(1-f));past.root.scale.setScalar(f);
      past.pose(t,{wave:i===3?.866:0,reach:angle,step:(1-f)*sin(t*9.2),ticket:i>=6&&t-given>.626});
      past.arms[0].rotation.z=.851*angle;
    }
  });
}

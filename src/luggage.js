import {PI,TAU,V,group,lit,mat,box,cyl,ring,bar,ball,star,glow,curve,batch} from './geometry.js';
import {createBook} from './magic.js';
import {inscription,note,track,gameLine} from './scenery.js';
import {hand,click} from './quest.js';
import {platform} from './platform-progress.js';
import {damp,range} from './motion.js';

const {sin,cos}=Math;
const stage=s=>platform(s).stage;
export function luggage(q){
  const w=q.w,p=w.statics,x=-15,z=1.727;
  const light=lit('#79eedb',1.672);
  const swing=group(w.scene,x,.174,z-.868,PI/2);
  box(swing,'marine',-.847,.438,0,1.691,.814,.125,.044);
  for(const h of [.081,.813])box(swing,'gold',-.849,h,0,1.609,.039,.137);
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    const face=group(swing,-.857,.453,side*.074,i?0:PI);
    inscription(face,'请 出 示 车 票',0,0,.004,1.312,.406);
  }
  const boxX=x-.4,boxZ=z+.964;
  box(p,'marine',boxX,.646,boxZ,.436,1.312,.434,.025);
  for(const h of [.118,1.249])box(p,'antique',boxX,h,boxZ,.48,.089,.49,.029);
  const reader=group(p,boxX,1.357,boxZ,-PI/2);
  box(reader,'walnut',0,0,0,.512,.252,.501,.048);
  box(reader,light,0,.006,.258,.356,.097,.027,.012);
  box(reader,'ink',0,.004,.276,.323,.047,.031,.007);
  const eye=ball(w.scene,lit('#ffbe70',1.9),boxX,1.55,boxZ,.144,.094,.144);
  w.solid(boxX,boxZ,.433,.494);
  w.solid(x,z,.274,1.932);const barrier=w.blocks.at(-1);
  const locker=group(p,-16.796,0,5.523,PI);
  box(locker,'marine',0,1.136,0,2.914,2.27,1.012,.041);
  inscription(locker,'行 李 寄 存',0,2.011,.521,2.632,.387);
  const lid=group(w.scene,-16.38,.322,5.016,-PI);
  for(let i=-1;i<=1;i++){
    box(locker,'gold',i*.931,.953,.527,.892,1.632,.08,.015);
    box(locker,'#081724',i*.931,.953,.572,.873,1.608,.016);
    const parent=i===0?lid:group(locker,i*.931-.417,.322,.589);
    box(parent,'teal',.416,.632,0,.846,1.559,.106,.022);
    for(let j=0;j<5;j++)box(parent,'marine',.417,.189+j*.061,.056,.532,.032,.024);
    ball(parent,'polished',.734,.67,.076,.061);
    inscription(parent,i===0?'免费':'已占用',.417,1.066,.058,.612,.332,0,{paper:i?'#513436':'#185349'});
  }
  w.solid(-16.796,5.523,2.982,1.249);
  // A low roller conveyor crosses beneath the dividing wall.
  const belt=group(p,-14.16,.559,3.669);
  box(belt,'marine',0,-.302,0,2.471,.615,.927,.043);
  for(let i=0;i<17;i++)cyl(belt,i%3?'antique':'gold',1.076-i*.136,.026,0,.063,.855,.063,9).rotation.x=PI/2;
  for(const k of [-1,1])box(belt,'gold',0,.026,k*.442,2.311,.089,.062);
  box(belt,'teal',-.725,.56,0,.304,1.1,1.26,.037);
  box(belt,'ink',-.566,.481,0,.038,.861,1.044);
  inscription(belt,'行李领取',-.54,1.006,0,1.038,.263,PI/2);
  w.solid(-14.124,3.669,2.268,.981);
  const book=createBook(w.scene);
  let jam=-50,grab=-50,bump=-50,count=-50,delivered=false,protest=false,protestEnd=false;
  const target=q.bind('runaway',[-16.56,1.477,.326],[1.266,1.06,.533,3.423],hand('抓住魔法书'),g=>{
    if(g.change('catchBook')){
      grab=g.time;g.audio.play('take');gameLine(g,'魔法书','等等！我是你的引路人！');
    }
  },s=>stage(s)===8);
  q.bind('gate',[-15.168,.962,z+.147],[.745,1.467,2.349,2.951],s=>click(stage(s)<11?'出示乘车券':'查看检票口'),g=>{
    const i=stage(g.state);
    if(g.change('countPair')){
      g.audio.play('lock');count=g.time;
      gameLine(g,'检票机','检测到两名乘客。有效车票一张。禁止通行。',3.72);
    }else if(g.change('validatePass')){
      g.audio.play('punch');bump=g.time;
      gameLine(g,'检票机','一名乘客，一张有效车票。检票通过。请在右手边领取您的行李。',5.63);
    }else if(i<7)gameLine(g,'检票机','请先到售票窗口取票。');
    else if(i<10)gameLine(g,'检票机','陪同物品如需免费托运，可前往检票口旁的行李柜。');
    else gameLine(g,'检票机','一人一票。旅途愉快。');
  },s=>stage(s)<11);
  q.bind('locker',[-16.796,1.009,4.911],[1.019,1.877,.436,2.82],s=>stage(s)===9?hand('寄存手里的魔法书'):click('查看免费寄存柜'),g=>{
    if(g.change('storeBook')){
      jam=g.time;g.audio.play('place');gameLine(g,'魔法书','我是一本有尊严的魔法……小满，你到那边，一定会来取我的吧？',5.54);
    }else gameLine(g,'行李寄存柜',stage(g.state)===10?'里面传来书页扑腾的声音。':'可免费寄存一件随身物品。请在闸机另一侧领取。');
  });
  q.bind('conveyor',[-13.414,1.087,3.696],[1.42,1.61,1.238,2.651],hand('取回被托运的书'),g=>{
    if(g.change('returnBook')){
      g.audio.play('punch');gameLine(g,'小页','我在里头都快压成一张纸了。听听，翻起页来……咦？怎么一点声音也没有？',6);
    }
  },(s,p)=>stage(s)===11&&p.pos.x> -14.925);
  const update=(s,dt,t)=>{
    const i=stage(s);
    barrier.disabled=i>=11;
    swing.rotation.y=damp(swing.rotation.y,i>=11?PI:PI/2,5.071,dt);
    eye.material.color.set(i>=11?'#63ffbd':i>=8?'#ff6444':'#ffc053').multiplyScalar(1.71);
    lid.rotation.y=damp(lid.rotation.y,i===9||i===10&&t-jam<1.67?-PI-1.394:-PI,10.2,dt);
  };
  q.resets.push(s=>{
    jam=grab=count=bump=-50;delivered=protest=protestEnd=false;update(s,10,0);
  });
  q.frames.push((g,dt)=>{
    const {time:t,state:s,cam,ui}=g,i=stage(s),root=book.root;
    update(s,dt,t);
    root.visible=i<10||i===11||i===10&&t-jam<1.739;
    if(i===8&&!protest&&count>0&&t-count>3.59){
      protest=true;gameLine(g,'魔法书','怎么可能有两个人？哪个家伙想跟着我们逃票？',5.4);
    }
    if(i===10&&!protestEnd&&jam>0&&t-jam>1.751){
      protestEnd=true;g.audio.play('door');note(g,'咔哒。柜门合上了。');
    }
    if(!root.visible)return;
    let scale=.992,open=1;
    if(i<8){
      root.position.set(-17.197,1.275+.138*sin(t*1.232),.312);
    }else if(i===8){
      root.position.set(-16.502+.253*sin(t),1.38+.151*sin(t*2.02),.267+.25*cos(t*.923));
      track(target,...root.position.toArray());
    }else if(i===9||i===10){
      const f=i===9?0:range(t-jam,0,.918);
      const hand=V(.323,-.202,-.531).applyQuaternion(cam.quaternion).add(cam.position);
      root.position.copy(hand).lerp(V(-16.796,1.04,4.843),f);
      scale=.36+.49*f;open=i===9?.737:1-range(t-jam,.54,1.472);
    }else if(i===11){
      const f=range(t-bump,.542,2.484);
      root.position.set(-14.844+f*1.409,.988+.118*sin(f*PI*4),3.688);
      open=.321+f*.467;
      if(!delivered&&bump>0&&f>.836){delivered=true;note(g,'传送带吐出一本皱巴巴的书。',3.12);}
    }
    root.scale.setScalar(scale);root.lookAt(cam.position);
    if(i===11)root.rotateZ((1-range(t-bump,.542,2.484))*PI*2);
    book.tick(t,{open,bob:g.opts.motion?1:0,magic:.71});
  });
}

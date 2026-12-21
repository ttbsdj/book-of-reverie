import * as T from 'three';
import {PI,TAU,V,group,mesh,box,bar,ball,cyl,ring,lathe,star,curve,glow,lit,mat,batch,noCast,shade} from './geometry.js';
import {inscription,gameLine,track,note} from './scenery.js';
import {nightShift} from './night-shift.js';
import {blackCat} from './travelers.js';
import {createBook} from './magic.js';
import {hand,click} from './quest.js';
import {platform,sounds,owners,receivers,bottleOrder,isStill,onDuty} from './platform-progress.js';

const {sin,cos,abs}=Math;
const colors=['#56d6ff','#eace82','#e26861','#81a1ee','#e7a3fd','#feb769','#86fdcf'];
const remarks=['一阵潮水，远了又近了。','两串木地板上的脚步，一快一慢。','汽笛拉出一短一长的长鸣。','细小的雨点落在布上。','叮咚。有人来敲门。','喵呜。尾音轻轻翘起来。','有人一口气翻过了三页。'];
const missing=['海浪拍在玻璃下，窗边却听不见海。','我试着跺了跺脚。连鞋跟都静悄悄的。','铜管上刻着一艘正在离港的轮船。','伞上还有几颗水珠。','把手上挂着一枚哑掉的小铃铛。','小黑猫嘴巴一张一合，胡须急得直抖。','书页扑得那么用力，一点声音都没有。'];
const wrong=(i,n)=>i===4&&n===5?'咚咚。门说「喵」。隔壁的黑猫瞪了我一眼。':
  i===1&&n===0?'往前走一步，鞋底就涨一次潮。':
  i===6&&n===5?'魔法书努力清了清嗓子。喵。':
  i===5&&n===2?'黑猫变成了一艘很小、很生气的轮船。':
  owners[i]+'发出了'+sounds[n]+'声。哪里不太对劲。按 E 可以取回。';

function bottle(parent,i){
  const glass=mat('#9bd8fc',{roughness:.24,metalness:.11,transparent:true,opacity:.266,depthWrite:false,side:T.DoubleSide});
  const obj=group(parent);
  lathe(obj,glass,0,0,0,[[0,0],[.162,.018],[.197,.069],[.195,.366],[.137,.465],[.083,.49],[.082,.563],[.103,.569],[.103,.594],[.067,.603]]);
  cyl(obj,'oak',0,.615,0,.083,.11,.069,14);
  for(const y of [.062,.37,.563])ring(obj,'gold',0,y,0,y>.5?.099:.196,.012,PI/2);
  const spark=glow(obj,0,.271,0,.805,colors[i],.538);
  const bars=[],ink=lit(colors[i],1.755);
  for(let j=-3;j<=3;j++)bars.push(cyl(obj,ink,j*.041,.202,.034,.011,.201,.011,6));
  curve(obj,lit('#d6ffff',1.313),[[-.118,.135,.155],[-.121,.325,.154],[-.09,.406,.127]],.007,9);
  noCast(obj);
  return {obj,flash(t,active){
    spark.material.opacity=active?.941:.356+.14*sin(2*t+i);
    for(let j=0;j<bars.length;j++)bars[j].scale.y=.187+(.41+(active?.674:.192))*abs(sin(3*t+j*(.64+i*.26)+i));
  }};
}
export function lostSounds(q){
  const w=q.w,p=w.statics,x=-9.751,z=-5.724;
  const table=group(p,x,0,z),litWindow=lit('#c7eeff',1.56);
  box(table,'teal',0,.521,0,6.558,1.036,1.076,.052);
  for(let i=-3;i<=3;i++){
    box(table,'marine',i*.889,.581,.539,.804,.826,.049,.015);
    box(table,'gold',i*.889,.655,.574,.303,.063,.028,.014);
    inscription(table,'0'+(i+4),i*.889,.411,.586,.343,.188,0,{border:false});
  }
  box(table,'oak',0,1.076,0,6.778,.151,1.165,.039);
  box(table,'antique',0,1.053,.587,6.735,.041,.036);
  for(const side of [-1,1]){
    box(table,'walnut',side*3.099,1.898,-.312,.129,1.948,.141);
    cyl(table,'gold',side*3.099,2.73,-.312,.119,.162);
  }
  inscription(table,['失 物 招 领　·　遗 失 的 声 音','左键试听　　E 取走或交换　　按 E 还给失主'],0,2.466,-.217,5.766,.863);
  w.solid(x,z,6.73,1.169);
  q.bind('lost',[x,2.448,z-.222],[5.77,.855,.129,4.2],click('查看失物登记册'),g=>gameLine(g,'夜班失物招领','所有失物，物归原主。最后一个失主随身携带，走到哪里，它就跟到哪里。',6.8),s=>platform(s).stage>=11);
  const bottles=[],flights=[];
  let last=-9,lastIndex=-1;
  function audition(g,n){
    g.audio.bottle(n);last=g.time;lastIndex=n;
  }
  for(const [j,i] of bottleOrder.entries()){
    const px=x+(j-3)*.89,b=bottle(w.scene,i);
    b.obj.position.set(px,1.158,z+.119);
    cyl(p,'antique',px,1.162,z+.119,.246,.041,.246,24);
    bottles.push([b,i]);
    if(i===2)inscription(table,'夜 窗 代 管',px-x,.837,.581,.739,.193,0,{paper:'#642c40'});
    q.bind('bottle'+i,[px,1.486,z+.113],[.554,.823,.603,2.94],s=>{
      const a=platform(s);
      if(i===2&&!a.freed)return click('夜班寄存单');
      if(a.hand===i)return hand('把声音放回瓶中');
      if(a.sounds.includes(i))return click('查看空瓶');
      return click('试听　·　E 取走');
    },(g,key)=>{
      const a=platform(g.state),index=a.sounds.indexOf(i);
      if(i===2&&!a.freed)return gameLine(g,'失物招领　·　07','失物由站长保管。等到候车室里只缺一声汽笛，夜班窗口就会接班。');
      if(index!==-1)return gameLine(g,'空玻璃瓶','这瓶声音现在放在'+owners[index]+'那里。');
      if(key==='click'){
        audition(g,i);gameLine(g,'第 '+(j+1)+' 号瓶　·　'+sounds[i],remarks[i],3.18);
      }else if(g.change({type:'bottle',i})){
        g.audio.play('take');
        if(a.hand===i)note(g,'已放回'+sounds[i]);
        else note(g,'取出「'+sounds[i]+'」'+(a.hand<0?'':'，原来的声音回到了瓶中'));
      }
    },s=>platform(s).stage===12&&!onDuty(platform(s)));
    q.both('bottle'+i);
  }
  const window=group(p,-10.17,0,6.887,PI);
  inscription(window,'观 潮 窗',0,2.436,0,1.611,.353);
  for(let j=0;j<3;j++)curve(window,litWindow,Array.from({length:18},(_,k)=>[(k-8.5)*.083,1.36+j*.166+.044*sin(k*.79),.012]),.013,21);
  const pole=group(p,-12.48,0,-2.76,.85);
  for(const y of [.13,.878])cyl(pole,'antique',0,y,0,.326,.123,.374);
  cyl(pole,'teal',0,.584,0,.16,.885,.242);
  const horn=group(pole,0,1.271,0);horn.rotation.z=-1.19;
  lathe(horn,'gold',0,-.5,0,[[.21,0],[.186,.082],[.114,.089],[.104,.573],[.176,.727],[.349,.893],[.349,.926],[.287,.915],[.058,.694]],29);
  cyl(horn,'ink',0,.187,0,.104,.032);
  bar(pole,'walnut',[0,.682,0],[0,1.337,0],.055);
  ring(pole,'gold',0,1.117,.113,.191,.033);
  w.circle(-12.48,-2.76,.374);
  const umb=group(p,-6.162,0,-2.138);
  bar(umb,'walnut',[0,.277,0],[0,1.918,0],.029);
  curve(umb,'oak',[[0,.303,0],[0,.19,0],[.093,.134,0],[.216,.178,0],[.232,.292,0]],.041);
  for(let j=0;j<10;j++){
    const a=j*TAU/10;
    const panel=mesh(umb,new T.CylinderGeometry(.059,.871,.373,6,1,true,a,TAU/10),mat(j%2?'#d96550':'#ffe8ba',{side:T.DoubleSide}),0,1.63,0);
    bar(umb,'gold',[0,1.842,0],[.877*sin(a),1.453,.877*cos(a)],.012);
    ball(umb,litWindow,.873*sin(a),1.412,.873*cos(a),.019,.051,.019,7);
  }
  cyl(umb,'marine',0,.054,0,.274,.107,.312,12);
  w.circle(-6.162,-2.138,.455);
  const door=group(p,-5.127,0,3.528,-PI/2);
  box(door,'walnut',0,1.353,0,1.784,2.691,.351,.024);
  box(door,'cherry',0,1.342,.209,1.457,2.477,.08,.019);
  box(door,'marine',0,1.837,.274,1.21,1.12,.053,.012);
  inscription(door,'值 班 室',0,2.052,.345,1.024,.297);
  lathe(door,'gold',0,1.401,.369,[[.198,0],[.162,.046],[.114,.246],[0,.312]]);
  ball(door,'gold',0,1.391,.37,.058);
  ball(door,'polished',-.544,1.094,.316,.118);
  w.solid(-5.127,3.528,.546,1.81);
  const cat=blackCat(w.scene);
  cat.root.position.set(-8.056,.49,4.907);cat.root.rotation.y=PI-.21;
  const book=createBook(w.scene);
  book.root.position.set(-12.584,1.447,2.481);
  const shoe=group(w.scene);
  for(const side of [-1,1]){
    ball(shoe,'walnut',.124*side,.066,-.019,.104,.074,.205,16);
    cyl(shoe,'cherry',side*.124,.137,.067,.087,.178,.097,12);
    for(let j=0;j<3;j++)box(shoe,'gold',side*.124,.131,-.1+.047*j,.114,.009,.012);
  }
  noCast(shoe);batch(shoe);
  const locations=[[-10.17,1.566,6.774],[0,.125,0],[-12.48,1.116,-2.76],[-6.162,1.306,-2.138],[-5.389,1.263,3.528],[-8.056,.883,4.882],[-12.584,1.447,2.481]];
  const sizes=[[2.625,2.419,.349,2.94],[.687,.448,.731,2.01],[1.13,1.82,1.033,2.61],[1.34,1.73,1.26,2.71],[.558,2.544,1.718,2.77],[.959,1.057,.856,2.73],[1.171,1.039,.954,2.878]];
  let feet;
  for(const [i,id] of receivers.entries()){
    const obj=q.bind(id,locations[i],sizes[i],s=>{
      const a=platform(s);
      if(a.stage===12&&a.hand>=0)return hand('把「'+sounds[a.hand]+'」交给'+owners[i]);
      if(a.stage===12&&a.sounds[i]>=0)return click('听一听　·　E 取回');
      return click('查看'+owners[i]);
    },(g,key)=>{
      const a=platform(g.state),now=a.sounds[i],n=a.hand;
      if(i===6)book.turn(g.time);
      if(key==='E'&&g.change({type:'giveSound',i})){
        if(n<0){g.audio.play('take');note(g,'已取回「'+sounds[now]+'」');return;}
        audition(g,n);
        if(platform(g.state).stage===13){
          g.audio.play('end');
          gameLine(g,'候车室广播','声音全部归位。持潮汐号乘车券的旅客，请从二号站台上车。',6.23);
        }else if(n!==i)gameLine(g,owners[i],wrong(i,n),4.329);
        else note(g,'声音归位　·　'+owners[i]+'　✧');
      }else if(now!==-1){
        audition(g,now);gameLine(g,owners[i]+'　·　'+sounds[now],i===now?remarks[now]:wrong(i,now),3.57);
      }else gameLine(g,owners[i],missing[i]);
    },(s,pilot)=>!onDuty(platform(s))&&platform(s).stage>=12&&pilot.pos.x> -14.94&&(i!==1||pilot.pos.x< -4.58&&platform(s).stage===12));
    if(i===1)feet=obj;
    q.both(id);
    const flag=glow(w.scene,...locations[i],.669,'#ffbf54',.34,'twinkle');
    flights.push(flag);
  }
  const carry=group(w.scene);
  const mote=ball(carry,lit('#ffffff',1.78),0,0,0,.019);
  ring(carry,'gold',0,0,0,.027,.002);
  const haze=glow(carry,0,0,0,.146,'#ffe482',.763);
  q.beforeAim=g=>{
    const d=g.pilot.yaw,pos=g.pilot.pos;
    shoe.position.set(pos.x-sin(d)*.358,.032,pos.z-cos(d)*.358);
    shoe.rotation.y=d;
    track(feet,shoe.position.x,.15,shoe.position.z);
  };
  q.resets.push(()=>{last=-99;});
  q.frames.push((g,dt)=>{
    const {state:s,time:t,cam,audio,pilot}=g,a=platform(s);
    const night=onDuty(a);
    const lost=isStill(a)?a.sounds:null;
    if(audio.lost!==lost){audio.lost=lost;audio.set();}
    if(!night){cat.tick(t);cat.root.position.set(-8.056,.49,4.907);cat.root.rotation.y=PI-.21+(lastIndex===5&&t-last<1.53?.96:0);}
    book.root.visible=a.stage>=12&&!night;
    if(book.root.visible){
      book.root.lookAt(cam.position);book.tick(t,{bob:+g.opts.motion,magic:.59});
    }
    shoe.visible=a.stage===12&&pilot.pos.x> -15&&pilot.pos.x< -4.65;
    bottles.forEach(([b,i])=>{
      b.obj.visible=(i!==2||!!a.freed)&&!a.sounds.includes(i)&&i!==a.hand;
      b.flash(t,lastIndex===i&&t-last<1.327);
    });
    flights.forEach((l,i)=>{
      const v=a.sounds[i];l.visible=!night&&a.stage===12&&v>=0;
      if(i===1)l.position.copy(shoe.position).y=.278;
      l.material.color.set(v===i?'#83ffd8':'#ffa14c');l.material.opacity=.655+.219*sin(4*t+i);
    });
    carry.visible=a.hand>=0;
    if(carry.visible){
      carry.position.set(Math.min(.126,cam.aspect*.096),-.092+.004*sin(t*2.34),-.222).applyQuaternion(cam.quaternion).add(cam.position);
      carry.quaternion.copy(cam.quaternion);
      mote.material.color.set(colors[a.hand]).multiplyScalar(1.773);
      haze.material.color.set(colors[a.hand]);
    }
  });
  nightShift(q,cat,bottle(w.scene,2));
}

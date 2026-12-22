import {photoStudio} from './photo-studio.js';
import * as T from 'three';
import {zone,box,mesh,mat,grid,group,bar,ball,PI,V,point,batch} from './geometry.js';
import {clamp,mix,damp,range} from './motion.js';
import {hand,click} from './quest.js';
import {track,gameLine,note,inscription} from './scenery.js';
import {chapter,lights} from './folio-world.js';
import {skyDome,dampStone,rainDrops} from './folio-sky.js';
import {umbrellaPins,umbrella,bellPost,movingCart,hitch,bridges,waitingBench} from './harbour-objects.js';
import {workshop} from './artisan.js';
import {buildPort} from './harbour-town.js';
import {inRain} from './folio-progress.js';
import {umbrellaMap} from './umbrella-map.js';

function hints(a,id){
  if(a.map)return ['foldedBird','长椅上多了一只纸鸟。它的翅膀上印着剧院的座位号。'];
  if(inRain(a))return [id,'两片桥都留在雨夜了。收回小伞，过桥，去那双雨靴旁边坐一会。','在对岸的长椅上撑开伞。试着把两枚铜扣分得尽可能远。'];
  if(a.umbrella==='hook')return ['yellow','先去引船钟下看看，谁的小伞被落在了海边？','用 E 拿起黄伞，向左键可拉的钟绳望去。'];
  if(a.rain){
    if(a.lock&&a.umbrella==='lock')return ['weather','书里的雨会洗掉一页画。伞下面的东西，却可以原封不动地留下。','现在拉钟回到晴天，检查果车后面的铜扣。'];
    if(!a.lock||!a.left&&a.umbrella==='left'||!a.right&&a.umbrella==='right')
      return [a.umbrella==='hand'?'weather':'yellow','罩住什么，什么就留在原来的姿态。也许你留下了一只升起的桥轮。','先收回伞，再拉钟回晴天，什么也别遮。再拉一次钟，看看雨里的空锁。'];
    return [a.umbrella==='hand'?'hitch':'yellow','车已经收摊了。那个铜扣，还在不在？','雨夜的锁扣是张开的。给它打伞，再拉钟。'];
  }
  if(!a.lock)return [a.umbrella==='lock'?'yellow':'weather','车轮想动，可车尾的锁扣不松。会不会有个时刻，车根本不在这里？','收回伞，拉左边的引船钟。看看雨夜果车停过的地方。'];
  if(!a.cart)return ['fruit','小伞只能罩住一个桥轮。街上还有别的东西能挡雨吗？','沿着铁轨把水果车推到右轮上方。'];
  if(!a.left||!a.right)return ['yellow','先让两只桥轮都恢复到晴天的姿态。','收回黄伞，不遮桥轮，重新换到雨夜，再回到晴天。'];
  if(a.umbrella!=='left')return [a.umbrella==='hand'?'left':'yellow','右边的齿轮在车篷底下。左边那只怎么办？','取回黄伞，挂在左桥轮上，再拉钟。'];
  return ['weather','左轮有伞，右轮有车篷。现在可以拉钟了。'];
}

function pinwheels(w,rain){
  const p=group(w.statics,-4.048,0,6.951);
  for(const s of [-1,1]){
    const x=s*.324;
    bar(p,'oak',[x,0,0],[x,1.43,0],.02);
    const pin=group(w.scene,-4.048+x,1.294,7);
    for(let n=0;n<4;n++){
      const q=mesh(pin,grid(3,3,(u,v)=>[.165*u*v,.23*v,.068*Math.sin(u*PI)*v]),mat(['#ec4938','#efcd55','#509b97','#fff3c9'][n],{side:T.DoubleSide}).clone());
      q.rotation.z=n*PI/2;
      if(s>0){const c=q.material.color.clone();w.updates.push(()=>q.material.color.copy(c).lerp(white,rain.value));}
    }
    ball(pin,'gold',0,0,.03,.044);
    const white=new T.Color('#e7eee4');
    w.updates.push((t,dt)=>pin.rotation.z-=dt*(s>0?(1-rain.value)*2.8:2.7));
  }
  box(p,'teal',-.326,1.661,0,.578,.063,.612).rotation.x=.157;
  box(p,'oak',0,.228,0,1.112,.454,.448);
  inscription(p,'海 风 纪 念',0,.245,.228,.953,.236);
  w.solid(-4.048,6.951,1.16,.482);
}

export function makeHarbour(){
  const w=zone('harbour',[5.758,14.774]);
  const q=chapter(w,{yellow:'小黄伞',weather:'引船钟',left:'左桥轮',right:'右桥轮',fruit:'水果车',hitch:'铜扣',bench:'长椅',foldedBird:'纸鸟'},
    ['林小满　·　车票背面的水彩画','从灯塔到车站，明明只隔一条街。爸，你那天怎么走了那么久？'],hints);
  const {sun,amb}=lights(w,'#fff7e4','#b89083','#ffda99',[-13,14,-12],1.6);
  const rain=skyDome(w);w.scene.fog=new T.FogExp2('#ffdeb5',.03);
  dampStone(w,rain);buildPort(w,rain);rainDrops(w,rain);pinwheels(w,rain);
  const bell=bellPost(w),a=umbrella(w.scene),cart=movingCart(w),hook=hitch(w),bridge=bridges(w),station=waitingBench(w);
  const golden=new T.Color('#ffe3a7'),blue=new T.Color('#8cbbff'),fogDay=new T.Color('#ffe0be'),fogNight=new T.Color('#2d4f71');
  const warm=point(w.scene,'#ffc55d',2.29,4.53,-1.96,2.216,9.61);
  point(w.scene,'#ff932d',6.288,6.02,-3.64,1.89,3.68);
  point(w.scene,'#ffae50',5.541,6.03,3.76,1.924,3.61);
  const sign=group(w.statics,-3.287, .305,3.951,.233);
  box(sign,'marine',0,.673,0,.093,1.341,.11);
  box(sign,'walnut',0,1.282,0,1.239,.64,.104);
  inscription(sign,['晴 日 通 行','风 暴 升 桥'],0,1.28,.059,1.186,.593);
  w.solid(-3.287,3.951,1.197,.231);
  photoStudio(w,q);
  workshop(w.statics);batch(w.statics);
  const pose={};
  let ringing=0;
  const wear=g=>{
    if(g.state.leaf.map)return;
    if(g.change('yellow')){
      g.audio.play('take');note(g,'拿起了小黄伞');
    }
  };
  const held=q.bind('yellow',umbrellaPins.hook,[.923,1.117,.721,2.642],hand('取下小黄伞'),wear,s=>s.leaf.umbrella!=='hand'&&!s.leaf.map);
  function interact(g,key,name){
    const a=g.state.leaf;
    if(a.umbrella===key)return wear(g);
    if(a.umbrella!=='hand'){
      gameLine(g,name,key==='lock'?(a.lock?'锁扣是开着的。':'一根铜链扣住了车尾。')+'锁舌上也刻着一枚小太阳。':'轴心上有一枚日雨章。挂伞的钩子却是空的。');
      return;
    }
    if(g.change(key)){
      g.audio.play('place');gameLine(g,name,'日雨章被伞遮住了。铜面上的水珠不再往下流。',3.78);
    }
  }
  for(const [key,name] of [['left','左桥轮'],['right','右桥轮'],['lock','车尾铜扣']]){
    const [x,,z]=umbrellaPins[key],id=key==='lock'?'hitch':key;
    q.bind(id,[x,.786,z+(key==='lock'?.095:.284)],[key==='lock'?.733:1.012,1.242,.689,2.403],s=>{
      const a=s.leaf;
      return a.umbrella===key?hand('收回小伞'):a.umbrella==='hand'?hand('把伞挂在'+name+'上'):click(name+'　·　'+(key==='lock'?(a.lock?'开':'合'):(a[key]?'落':'升')));
    },g=>interact(g,key,name),s=>!s.leaf.map);q.both(id);
  }
  q.bind('weather',[-1.983,1.87,9.43],[.872,1.184,.632,2.748],click('拉响引船钟'),g=>{
    if(ringing>.51)return;
    if(!g.change('ringWeather'))return;
    const a=g.state.leaf;
    ringing=1.1;g.audio.rain=a.rain;g.audio.set();g.audio.play('greatBell');
    if(inRain(a))gameLine(g,'魔法书','糟了。画上原本没有这座桥。你借来的？');
    else if(!a.rain&&a.lock)gameLine(g,'魔法书','我平常只给要带走的东西打伞。你倒好，给一块空地方打。');
    else if(a.rain&&a.left!==a.right)gameLine(g,'林小满','有一半桥没动。另一半淋到了雨。');
    else note(g,a.rain?'撤离雨夜':'晴日集市');
  },s=>!s.leaf.map);q.both('weather');
  const fruit=q.bind('fruit',[3.268,1.164,8.218],[1.789,2.278,1.951,2.597],s=>hand(s.leaf.cart?'把车拉回原位':'沿轨道推车'),g=>{
    if(!g.change('rollCart')){
      g.audio.play('lock');gameLine(g,'车尾传来一声轻响','链子绷紧了。雨点落在蓝白条的篷布上，底下的苹果倒是干的。');return;
    }
    g.audio.play('rail');gameLine(g,'林小满',g.state.leaf.cart?'雨沿着车篷滴在石头上。右边的齿轮也躲进了棚下。':'车又停回了铜桩旁。',3.7);
  },s=>!s.leaf.rain&&!s.leaf.map);
  q.both('fruit');
  q.bind('windtoy',[-4.048,1.22,6.977],[1.3,.96,.66],click('端详两只风车'),g=>gameLine(g,'两只纸风车',g.state.leaf.rain?'雨把右边那只洗成了白纸。左边的有个小屋顶，还在转。':'左边的风车头上，有人用一截木片搭了个屋顶。'));
  q.bind('tideSign',[-3.287,1.509,3.951],[1.241,.821,.354],click('查看通行告示'),g=>gameLine(g,'港务处　·　背面的小字','每逢引船钟响，沾水的图案就被洗掉。有人给日雨章画了一把小黄伞。'));
  q.bind('bench',[-.217,.859,-7.668],[2.852,1.872,1.069,2.762],s=>s.leaf.rain?hand('在她身旁坐下'):click('翻看开学照'),g=>{
    if(!g.state.leaf.rain){gameLine(g,'照片背后　·　九月一日','晴天。几个孩子背着书包跑过桥。背面是我的字。「那天晚上，我等在同一个地方。」',7);return;}
    if(g.state.leaf.umbrella!=='hand'){gameLine(g,'长椅','一双小雨靴悬在半空。「我的黄伞呢？」');return;}
    g.audio.play('page');umbrellaMap(g);
  },s=>!s.leaf.map);
  q.both('bench');
  q.bind('foldedBird',[-.217,.912,-7.41],[2.74,1.6,1.017,2.692],click('跟随节目单上的纸鸟'),g=>g.transfer('birdFlight'),s=>s.leaf.map);q.both('foldedBird');
  q.spawn=(cam,s)=>{
    cam.position.set(.025,1.69,s.leaf.map?-4.44:13.223);
    cam.lookAt(-.211,s.leaf.map?1.043:1.426,-6.44);
  };
  const carry=V();
  function update(s,g,dt,instant){
    const x=s.leaf;
    const shift=(key,to,k=6)=>pose[key]=instant?+to:damp(pose[key],+to,k,dt);
    const r=rain.value=shift('wet',x.rain,4.6);
    const l=shift('left',!x.left),right=shift('right',!x.right),v=shift('cart',x.cart,4.7);
    bridge(l,right);
    hook.rotation.z=shift('lock',x.lock)*1.561;
    cart.g.visible=r<.965;cart.g.position.y=-2.91*range(r,.19,.954);
    cart.set(v);cart.hit.disabled=x.rain||!cart.g.visible;
    track(fruit,3.268,1.164,cart.g.position.z);
    station.boots.visible=r>.493&&!x.map;station.photo.visible=r<=.493;station.letter.visible=x.map;
    ringing=Math.max(0,ringing-dt);
    bell.rotation.z=Math.sin(ringing*12)*ringing*.397;
    if(x.umbrella==='hand'){
      a.visible=!x.map&&!!g;
      if(a.visible){
        carry.set(.426,-.247,-.506).applyQuaternion(g.cam.quaternion).add(g.cam.position);
        a.position.copy(carry);a.scale.setScalar(.203);a.quaternion.copy(g.cam.quaternion);a.rotateZ(-.413);a.rotateX(-.137);
      }
    }else{
      const [x0,y0,z0]=umbrellaPins[x.umbrella];
      a.visible=true;a.position.set(x0,y0,z0);a.rotation.set(x.umbrella==='hook'?-.32:0,.111,x.umbrella==='hook'?.712:0);a.scale.setScalar(x.umbrella==='hook'?.924:1);
      track(held,x0,y0-.334,z0);
    }
    sun.color.copy(golden).lerp(blue,r);sun.intensity=mix(3.85,1.21,r);
    amb.intensity=mix(1.76,1.027,r);amb.color.setRGB(1,.92,.836).lerp(blue,r);
    w.scene.environmentIntensity=mix(.384,.145,r);w.scene.fog.color.copy(fogDay).lerp(fogNight,r);
    w.scene.fog.density=mix(.011,.022,r);warm.intensity=mix(3.68,6.47,r);
    if(g){
      const flag=[v>.5,r>.5,l>.49,right>.49,x.map,x.umbrella].join();
      if(pose.shadow!==flag){g.display.shadows();pose.shadow=flag;}
    }
  }
  q.resets.push(s=>{ringing=0;update(s,null,0,true);});
  q.beforeAim=(g,dt)=>update(g.state,g,dt,!g.opts.motion);
  q.guide=(id,g)=>{
    const a=g.state.leaf;
    if(a.umbrella==='lock'&&a.cart)return 'yellow';
    if(a.cart&&a.umbrella==='hand')return 'left';
    if(id==='hitch'&&a.umbrella!=='hand'&&a.umbrella!=='lock')return 'yellow';
    return id;
  };
  w.constrain=p=>{
    if(Math.abs(p.z)<3.177&&Math.abs(p.x)<1.545)p.x=clamp(p.x,-1.208,1.208);
    if(!cart.hit.disabled&&Math.abs(p.x-cart.hit.x)<cart.hit.w+.17&&Math.abs(p.z-cart.hit.z)<cart.hit.d+.17)
      p.x=cart.hit.x+(p.x>=cart.hit.x?1:-1)*(cart.hit.w+.238);
    p.z=Math.max(-8.644,p.z);
  };
  return w;
}

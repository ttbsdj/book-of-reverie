import * as T from 'three';
import {PI,TAU,V,group,lit,mat,ball,box,ring,star,glow,cyl,bar,lathe,curve,noCast,batch} from './geometry.js';
import {sites,terrain} from './woodland.js';
import {clamp,range,damp} from './motion.js';
import {clues,district} from './clues.js';
import {Quest,click,hand,sealed} from './quest.js';
import {note,gameLine,inscription} from './scenery.js';
import {grove,connected} from './grove-progress.js';
import {waterMill} from './water-mill.js';
import {shadowBridge} from './shadow-bridge.js';
import {moonPoolQuest} from './moon-pool.js';
import {mushroomSong} from './mushroom-song.js';

const {sin,cos,hypot,atan2,abs}=Math;
function wanderingLight(q){
  const w=q.w,p=w.statics,[x,z]=sites[3];
  const cross=document.getElementById('cross'),ember=group(w.scene);
  const [u,v]=[x-1.134,z+.448],y=terrain(x,z)+.67;
  for(const s of [-1,1])w.circle(x+s*1.048,z-s*.395,.41);
  const lantern=group(w.scene,u,y,v),home=lantern.position.clone();
  cyl(p,'walnut',u,y+.029,v,.246,.054,.273);
  ring(p,'gold',u,y+.06,v,.193,.012,PI/2);
  cyl(lantern,'walnut',0,.099,0,.191,.102,.222);
  ring(lantern,'gold',0,.155,0,.196,.021,PI/2);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    bar(lantern,'antique',[.154*cos(a),.172,.154*sin(a)],[.149*cos(a),.633,.148*sin(a)],.017);
  }
  cyl(lantern,'marine',0,.676,0,.091,.133,.252,8);
  ring(lantern,'gold',0,.79,0,.074,.017);
  for(const i of [-1,1])star(lantern,'gold',0,.348,.171*i,.057,.34,4,.013);
  batch(lantern);noCast(lantern);
  const dark=ball(lantern,lit('#243445'),0,.387,0,.154,.205,.154);
  const shine=glow(lantern,0,.387,0,1.423,'#ffd447',0);
  const heart=V(u,y+.387,v);
  const small=[];
  for(let i=0;i<8;i++){
    const a=-.91+i*.257;
    const lamp=ball(w.scene,lit('#dac57a'),x+a,y+.048,z+.269-.389*a,.05,.074,.05,8);
    ring(p,'antique',x+a,y+.04,z+.269-.389*a,.073,.018,0,.379);
    small.push(lamp);
  }
  glow(ember,0,0,0,.033,'#ffdb45',1);
  ball(ember,lit('#fff270',2),0,0,0,.0014,.0021,.0014);
  for(const i of [-1,1])ball(ember,lit('#fffcb4',1.41),i*.0019,.0006,0,.0015,.0008,.0003,8).rotation.z=i*.499;
  const tail=Array.from({length:8},(_,i)=>glow(w.scene,0,0,0,.013-.001*i,'#ffce3c',.83-i*.075));
  let wait=0;
  q.on('gem3',s=>grove(s).spark?click('看看萤阵'):undefined,g=>gameLine(g,'萤灯　8 / 9','倒木上还空着一盏灯。那点金光飞到哪里去了？'));
  q.bind('lantern',[u,y+.41,v],[.654,.946,.666,3.24],s=>grove(s).spark?['注视','空灯']:sealed(s,3)?click('萤灯'):hand(grove(s).lamp==='log'?'萤灯提环':'灯座'),(g,key)=>{
    if(!sealed(g.state,3)&&key==='E'){
      const taking=grove(g.state).lamp==='log';
      if(g.change(taking?'borrow':'replaceLamp')){
        g.audio.play(taking?'take':'place');note(g,taking?'微光落进了手心，脚边多了一道影子。':'萤灯回到了倒木上。');return;
      }
    }
    gameLine(g,'萤灯',grove(g.state).spark?'一对翅膀正在灯罩边上扑闪。':sealed(g.state,3)?'玻璃灯罩上刻着一只小小的萤火虫。':'灯顶部的铜环还留着挂钩的磨痕。');
  },s=>grove(s).lamp!=='hook');
  q.both('lantern');
  q.resets.push(()=>{wait=0;});
  q.exits.push(()=>cross.classList.remove('golden'));
  q.frames.push((g,dt)=>{
    const s=g.state,c=g.cam,t=g.time,litUp=!sealed(s,3),active=grove(s).spark;
    const place=grove(s).lamp;
    if(place==='hand'){
      const half=.304*Math.tan(c.fov*PI/360);
      lantern.position.set(-half*c.aspect*.707,-half*.994,-.304).applyQuaternion(c.quaternion).add(c.position);
      lantern.quaternion.copy(c.quaternion);
      lantern.rotateZ(g.opts.motion?.061*sin(t*2.38):0);
      lantern.scale.setScalar(half*.854*Math.min(c.aspect,1));
    }else{
      lantern.position.copy(place==='hook'?q.hook:home);
      lantern.rotation.set(0,place==='hook'?PI/2:0,0);lantern.scale.setScalar(1);
    }
    cross.classList.toggle('golden',active);
    for(const n of small)n.material.color.set(active||litUp?'#ffe169':'#745635').multiplyScalar(active||litUp?2.21:1);
    ember.visible=active;
    for(const d of tail)d.visible=active;
    if(active){
      const near=g.pilot.aimed?.id==='lantern';
      wait=near?Math.min(2,wait+dt):0;
      cross.style.setProperty('--hold',wait*180+'deg');
      const power=range(wait,0,2);
      ember.position.set(.004*cos(t*3.222),.005*sin(t*2.72),-.177).applyQuaternion(c.quaternion).add(c.position);
      ember.position.lerp(heart,power);
      ember.scale.setScalar(1+power*14);
      let prev=ember;
      for(const d of tail){
        if(d.position.distanceTo(prev.position)>.16)d.position.copy(prev.position);
        else d.position.lerp(prev.position,1-Math.exp(-dt*23));
        prev=d;
      }
      if(wait>=2&&g.change('relight')){
        g.audio.play('end');note(g,'萤灯　9 / 9　·　最后一只回家了');wait=0;
      }
    }
    dark.material.color.set(litUp?'#ffd366':'#253145').lerp(new T.Color('#fff9ba'),wait/2);
    shine.material.opacity=litUp?.725:wait*.43;
  });
}

function woodlandSecrets(q){
  const w=q.w,butterflies=[];
  for(let i=0;i<4;i++){
    const b=group(w.scene),wings=[];
    for(const side of [-1,1]){
      const wing=group(b),tint=lit(i%2?'#a7ffff':'#ffe68f',1.48);
      ball(wing,tint,.054*side,.003,0,.062,.01,.041,7).rotation.y=side*.35;
      ball(wing,tint,.038*side,-.004,.039,.046,.007,.027,7);
      wings.push(wing);
    }
    glow(b,0,0,0,.324,'#87ffc7',.57);
    butterflies.push({b,wings});
  }
  const clock=group(w.statics,-11.36,1.846,1.13,PI/2);
  // The arch holds a spyglass. A small moving coastal diorama is built
  // behind its brass lip, far from the trail and with no objective marker.
  ring(clock,'gold',0,0,.037,.642,.052);
  ring(clock,'walnut',0,0,-.028,.668,.085);
  cyl(clock,lit('#f4ca9e'),0,0,-.14,.674,.035,.674,56).rotation.x=PI/2;
  ball(clock,lit('#fff7c2',1.68),.322,.218,-.103,.119,.119,.012);
  for(let i=0;i<6;i++){
    const a=.19+i*.061;
    box(clock,lit(i%2?'#477b8f':'#6aa3af'),0,-a,-.089,Math.sqrt(.415-a*a)*2,.066,.016);
    box(clock,'gold',.32,-a,-.076,.129*(i+1)/6,.012,.008);
  }
  box(clock,'walnut',-.074,-.134,.026,.916,.052,.244);
  for(let i=-3;i<=3;i++){
    box(clock,'walnut',-.089+i*.123,-.218,0,.02,.19,.02);
    box(clock,'antique',-.098+i*.104,-.037,-.019,.014,.197,.01);
  }
  box(clock,'marine',-.083,.076,0,.741,.033,.157);
  box(clock,'marine',-.184,.128,-.061,.16,.482,.121);
  cyl(clock,'gold',-.184,.426,-.06,0,.161,.149,4);
  cyl(clock,lit('#fff2ac',1.81),-.184,.268,.007,.063,.018).rotation.x=PI/2;
  bar(clock,'ink',[-.184,.27,.022],[-.184,.312,.022],.006);
  bar(clock,'ink',[-.184,.27,.022],[-.148,.253,.022],.006);
  const skiff=group(w.scene,-11.371,1.527,1.129,PI/2);
  ball(skiff,'walnut',0,0,0,.072,.019,.026);
  bar(skiff,'oak',[0,0,0],[0,.106,0],.006);
  const sail=star(skiff,lit('#fff6c4'),.015,.064,0,.043,.52,3,.002);
  q.bind('farCoast',[-11.335,1.85,1.13],[.24,1.295,1.312,2.42],click('眺望远岸'),g=>gameLine(g,'石门里的海','在很远很远的地方，有一座钟楼。奇怪，海面上怎么会有两条铁轨？'));
  let angle=null,sweep=0,stare=0;
  q.resets.push(()=>{angle=null;sweep=stare=w.earTilt=0;});
  q.frames.push((g,dt)=>{
    const p=g.pilot.pos,t=g.time;
    skiff.position.z=1.14+.33*sin(t*.27);skiff.position.y=1.527+.015*sin(2*t);
    stare=g.pilot.aimed?.id==='keeper'?stare+dt:0;
    w.earTilt=damp(w.earTilt,range(stare,2.96,4.96)*.65,4,dt);
    const dx=p.x-.92,dz=p.z-11.67;
    if(hypot(dx,dz)<3.33){
      const a=atan2(dx,dz);
      if(angle!==null)sweep+=atan2(sin(a-angle),cos(a-angle));
      angle=a;
      if(abs(sweep)>2.72*TAU){gameLine(g,'栗羽','停、停一下……我只有一颗脑袋，已经看见三个你了。');sweep=0;}
    }else{angle=null;sweep=0;}
    butterflies.forEach(({b,wings},i)=>{
      b.visible=g.state.bloom==='held';
      if(!b.visible)return;
      const a=i*1.4+t*.937;
      const end=V(p.x+1.1*cos(a),g.cam.position.y-.27+.411*sin(a*2.135),p.z+sin(a)*1.12);
      if(b.position.distanceTo(end)>6)b.position.copy(end);else b.position.lerp(end,1-Math.exp(-dt*3.07));
      b.rotation.y=a;wings[0].rotation.z=sin(18*t+i);wings[1].rotation.z=-wings[0].rotation.z;
    });
  });
}

const topics=['水车','湖畔','峡谷','倒木','月湖'];
function whisper(g){
  const s=g.state,v=grove(s);
  if(!s.feather)return ['keeper','林口的树枝上有位戴眼镜的朋友。','栗羽认识每一处封印。','回到林口，对着栗羽按鼠标左键。','keeper'];
  if(s.shards===31){
    if(s.unlocked)return ['tree','听，树屋里传来了翻书声。','树心锁已经解开了。','穿过树屋门，翻开桌上的书。','oak'];
    if(s.key)return ['key','朝林间小道上望一望。','树心锁只关心红伞白点的蘑菇。','小路上有八朵红蘑菇。','oak'];
    return ['forge','树屋旁有一圈空着的星星。','五个凹槽大小一样。','在树屋前的星台按 E。','forge'];
  }
  const pos=g.pilot.pos;
  const choices=sites.map(([x,z],i)=>({i,d:hypot(pos.x-x,pos.z-z)})).filter(o=>!(s.shards&(1<<o.i)));
  const bridge=choices.find(o=>o.i===2);
  if(bridge)bridge.d=Math.min(bridge.d,hypot(pos.x+4.54,pos.z-2.61));
  const {i}=choices.sort((a,b)=>a.d-b.d)[0];
  if(!sealed(s,i))return ['pick'+i,'附近的光已经不受星环束缚了。','水晶的封印已散。','对准发光的水晶按 E。','gem'+i];
  if(i===0)return v.plank?
    ['mend','木板背面有一道水痕。','上面的凹槽刚好卡得住漏水处。','对准水车上方断开的木槽按 E。','trough']:
    ['wheel','水槽漏了好大一个口子。','有一种木板，偏偏不让人碰。','按 E 取下水车的维修牌，放到漏水的木槽上。','plank'];
  if(i===1)return !v.verse
    ?['choir','有些家伙一被人盯着就会脸红。','看水里的它们，就能背对着真正的它们。','站在湖边的星石上，面向倒影，听完第一句。','reflection']
    :['eyes','我一打哈欠，那朵小绿伞就抬头了。','它怕的是所有观众的目光。湖对面还有一双眼睛。','背向蘑菇，沿湖向右挪到我和绿伞之间。也可以拨动湖畔的大叶片。','leafFan'];
  if(i===2){
    if(connected(s))return ['walk','风里多了一条金线。','两种光拼出的影子能托住脚步。','从两棵树之间走过金桥。','gem2'];
    if(v.lamp==='log')return ['source','看看小松鼠的脚下。溪水两岸都有光。','太阳只能把树影推向同一边。还需要一束能带走的光。',sealed(s,3)?'先到倒木点亮萤阵，把最后一只萤火虫送回提灯。':'回到倒木，按 E 借走亮着的萤灯。',sealed(s,3)&&!v.spark?'gem3':'lantern'];
    if(v.lamp==='hand')return ['lamp','试试带着灯在枯树旁走动。','影子总是背着光。树后有一个弯弯的铜钩。','把提灯挂到近岸树后的钩子上。','lampHook'];
    return ['sky','看远岸的影尖，差一点点。','日晷左边定方向，右边决定影长。','把方位拨到树影指向河心，把日高拨到影尖落在金星上。','bearing'];
  }
  if(i===3)return v.spark
    ?['spark','是不是有一束光总跟着你走？','它就在你的准星上。把它送回最后一盏灯。','关掉灯阵界面，准星对着倒木旁的空提灯停两秒。','lantern']
    :['board','倒木上九颗萤灯有些蹊跷。','每次只改变自己和上下左右四盏灯。','重置后，依次点左上、右上、正中、中右、下中。','gem3'];
  if(sealed(s,0))return ['upstream','水面上的波纹从哪儿来？','这条小溪一直流到林口，那里有座水车。','回到林口修水车，取下告示牌补好木槽。',v.plank?'trough':'plank'];
  if(!v.quiet)return ['current','水里的月亮好像在跟着什么颤抖。','听听水声，和林口的水轮是一个节拍。','先修好水车，再转动旁边的月泉水闸。','sluice'];
  if(v.shade!==2)return ['shadow','风吹过叶子时，水里哪一块还亮着？','让天上的月亮暗下来，水里剩下的才是能捞出来的。','旋转月岩旁观星镜的遮光板，直到挡住弯月。','eclipse'];
  return ['stone','这一块光没有跟着消失。','踩进水里会弄碎月影。','站到月岩的脚印上，对准湖中的光按 E。','moon'];
}

export function forestQuests(w){
  const q=new Quest(w);
  waterMill(q);shadowBridge(q);moonPoolQuest(q);mushroomSong(q);wanderingLight(q);woodlandSecrets(q);
  Object.assign(q.names,{plank:s=>sealed(s,0)?'维修告示':'小告示',trough:'木槽',sluice:'月泉闸轮',
    moon:'水中月',bearing:'方位盘',height:'日高盘',reflection:'水中倒影'});
  clues(q,'栗羽',whisper);
  q.guide=(id,g)=>{
    const s=g.state;
    if(!/^gem[0-4]$/.test(id)||!sealed(s,+id[3]))return id;
    const k=+id[3];
    if(k===2&&connected(s))return id;
    const origin=['gem0','gem1','bearing','gem3','lunarStone'][k];
    return district(g,origin,k===2?4.6:5.13);
  };
  q.label=(id,s)=>({bearing:'峡谷',plank:'告示',trough:'水槽',lantern:'萤灯',lampHook:'铜钩',moon:'月影',lunarStone:'月湖',leafFan:'阔叶',eclipse:'观星镜',sluice:'水车',reflection:'湖畔'})[id]||
    (/^gem[0-4]$/.test(id)&&sealed(s,+id[3])?topics[+id[3]]:undefined);
  return q;
}

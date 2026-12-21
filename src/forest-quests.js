import * as T from 'three';
import {PI,TAU,V,group,lit,mat,ball,box,ring,star,glow,cyl,bar,lathe,curve,noCast,batch} from './geometry.js';
import {sites,terrain} from './woodland.js';
import {clamp,range,damp} from './motion.js';
import {Quest,click,sealed} from './quest.js';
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
  cyl(p,'walnut',u,y+.079,v,.207,.158,.251);
  ring(p,'gold',u,y+.165,v,.196,.021,PI/2);
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    bar(p,'antique',[u+.154*cos(a),y+.172,v+.154*sin(a)],[u+.149*cos(a),y+.633,v+.148*sin(a)],.017);
  }
  cyl(p,'marine',u,y+.676,v,.091,.133,.252,8);
  ring(p,'gold',u,y+.79,v,.074,.017);
  const dark=ball(w.scene,lit('#243445'),u,y+.387,v,.154,.205,.154);
  const shine=glow(w.scene,u,y+.387,v,1.423,'#ffd447',0);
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
  q.on('gem3',s=>grove(s).spark?click('看看萤阵'):undefined,g=>gameLine(g,'萤灯　8 / 9','倒木上还空着一盏灯。准星怎么也变成金色了？'));
  q.bind('lantern',[u,y+.41,v],[.654,.946,.666,3.24],s=>grove(s).spark?['注视','留住萤火']:click('查看萤灯'),g=>{
    gameLine(g,'萤灯',grove(g.state).spark?'它在朝这盏灯飞。保持不动一会儿。':sealed(g.state,3)?'提灯旁嵌着一枚琥珀色的水晶。':'它睡着了。灯罩里还有翅膀扇动的微光。');
  });
  q.resets.push(()=>{wait=0;});
  q.exits.push(()=>cross.classList.remove('golden'));
  q.frames.push((g,dt)=>{
    const s=g.state,c=g.cam,t=g.time,litUp=!sealed(s,3),active=grove(s).spark;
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
      ember.position.lerp(dark.position,power);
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

const hints=[
  ['有些规矩是写在木头上的。水车缺的是什么？','按 E 取下维修牌，再对准漏水的木槽上方按 E。'],
  ['有些家伙呀，一想到自己正在被别人看着，就什么也做不好了。','站到湖边的星石上，背对菌伞，看着湖中倒影，等它们唱完。'],
  ['松鼠走过一截树影，脚底却没沾水。','转动岸边两只日晷盘。方位指向石门，影子够到对岸时就能过桥。'],
  ['倒木上的灯，亮起来以后就会飞。','先解开萤阵。如果有光跟着你，把准星对着倒木上的空灯，停留两秒。'],
  ['天上只有一轮月亮。谁在摇晃水里的那一轮呢？','让水车转起来，再关掉它旁边的月泉水闸。站在月岩上，对准水中月按 E。']
];
export function forestQuests(w){
  const q=new Quest(w);
  waterMill(q);shadowBridge(q);moonPoolQuest(q);mushroomSong(q);wanderingLight(q);woodlandSecrets(q);
  let prior='',hintAt=-99;
  q.resets.push(()=>{prior='';hintAt=-99;});
  q.hint=g=>{
    const s=g.state;
    g.pilot.senseUntil=g.time+10;g.audio.play('hello');
    if(!s.feather||s.shards===31)return note(g,s.key?'去听听树心锁的提问':!s.feather?'入口的栗羽在等我':'到树屋前的星台上拼合钥匙');
    const nearest=sites.map(([x,z],i)=>({i,d:hypot(g.cam.position.x-x,g.cam.position.z-z)}))
      .filter(o=>!(s.shards&(1<<o.i))).sort((a,b)=>a.d-b.d)[0];
    const {i,d}=nearest;
    if(!sealed(s,i))return note(g,'水晶已解封，对准它按 E');
    const again=prior===i&&g.time-hintAt<18;
    if(d<=6.9||again)gameLine(g,'栗羽 · 引路羽',hints[i][+again],6);
    else note(g,g.opts.guides?'星光指向最近的目标　·　再按 H 听提示':'再按 H 听听栗羽怎么说');
    prior=i;hintAt=g.time;
  };
  q.guide=(id,g)=>{
    const s=g.state;
    if(id==='gem2'&&!connected(s))return 'bearing';
    if(id==='gem3'&&grove(s).spark)return 'lantern';
    if(id==='gem0'&&grove(s).plank)return 'trough';
    if(id==='gem4'&&grove(s).quiet&&sealed(s,4))return 'moon';
    return id;
  };
  q.label=id=>({bearing:'日晷',trough:'水槽',lantern:'萤灯',moon:'月影'})[id];
  return q;
}

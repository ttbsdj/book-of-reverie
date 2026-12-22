import * as T from 'three';
import { V, PI } from './geometry.js';
import { walkVector, move, clamp, mix, damp, range, smooth } from './motion.js';
import { AREAS, bookClue, crystals, countShards, score } from './story.js';
import { titles } from './seals.js';
import { onDesk, onPlate } from './room.js';
import { bookRest, spawnPose } from './opening.js';
import { makeBloom } from './moon-flower.js';
import { plates,depths } from './dossiers.js';

const click='左键';
const observations={
  bed:['查看床铺','我的床','被窝还暖着。刚才的星光，原来是从被子上飘起来的。'],
  shelf:['翻看藏书','旧书架','《云间植物志》《会唱歌的水晶》……我什么时候买了这些书？'],
  chart:['查看星图','星图','北方的那颗星，和房门正中的星纹一模一样。'],
  wardrobe:['查看衣柜','衣柜','铜扣上有一道六瓣花形的凹痕。凑近一看，里面还夹着一片褪了色的花瓣。'],
  mug:['查看茶杯','热茶','红茶里有淡淡的苹果香。好像有人刚刚来过。']
};

export function targetAction(id,s,w){
  if(id==='bloom')return null;
  const local=w.quest?.action?.(id,s);
  if(local!==undefined)return local;
  if(id==='wardrobe'&&w.wardrobe.ready)return [click,'走进衣柜'];
  if(id==='home')return [click,'回到晨光卧室'];
  if(id==='ticket')return [click,s.ticket?'查看车票':'取走车票'];
  if(id==='rail')return [click,s.ticket&&!s.rift?'等候列车':'查看轨道'];
  if(id==='rift')return [click,'跃入裂口'];
  if(id==='vault')return [click,s.vault?'穿过潮门':'查看密码锁'];
  if(id==='stele')return [click,'阅读沉星碑'];
  if(id==='backtime')return [click,'返回时空隧道'];
  if(id.startsWith('memory'))return [click,((s.memories&(1<<Number(id[6])))?'回看碎片 ':'触碰碎片 ')+plates[Number(id[6])]];
  if(id==='keeper')return [click,'与栗羽交谈'];
  if(id.startsWith('gem')){
    const k=Number(id[3]);
    if(!s.feather)return [click,'查看封印'];
    if(!(s.unsealed&(1<<k)))return [click,titles[k]+' · 解封'];
    return ['E','拾取'+crystals[k]+'水晶'];
  }
  if(id==='forge')return s.shards===31&&!s.key?['E','拼合水晶钥匙']:[click,'查看星台'];
  if(id==='oak')return [click,s.unlocked?'进入树屋':s.key?'使用水晶钥匙':'查看树屋门锁'];
  if(id==='outside')return [click,'回到萤光秘林'];
  if(id==='garden')return [click,'返回云上花庭'];
  if(id==='journal'&&s.area==='house')return [click,s.ticket?'与魔法书交谈':'阅读最后一页'];
  if(id==='journal'&&s.area==='garden'&&s.ended)return [click,'前往萤光秘林'];
  if(id==='apple')return ['E','拾取苹果'];
  if(id==='plate')return s.apple==='held'?['E','放下苹果']:[click,s.apple==='plated'?'查看苹果':'查看瓷盘'];
  if(id==='door')return [click,s.door?'穿过光幕':AREAS.room.complete(s)?'打开房门':'查看封印'];
  if(id==='journal')return [click,'与魔法书交谈'];
  if(id==='lamp')return [click,w.lampOn?'关灯':'开灯'];
  const verse=score.find(v=>v.item===id);
  if(verse)return [click,verse.verb];
  if(id==='return')return [click,'回到晨光卧室'];
  if(id==='fountain')return [click,'查看喷泉'];
  if(id.startsWith('bell'))return [click,(s.bells===7?'再听一次 · ':'轻敲 · ')+score.find(v=>v.bell===Number(id[4])).name+'风铃'];
  if(observations[id])return [click,observations[id][0]];
  return null;
}
export function useTarget(g,button) {
  const { w, state:s, time, ui, audio, pilot }=g;
  if(w.flight)return;
  pilot.aim(g);
  const item=pilot.aimed;
  if(w.quest?.use?.(g,item?.id,button))return;
  if(!item) {
    if(pilot.far?.id==='bloom')return;
    if(pilot.far)ui.feedback('再靠近一些',time,1.46);
    else if(button==='E')ui.feedback(s.area==='forest'&&s.shards!==31?'按 H 感应水晶，靠近机关再按 H 听栗羽的提示':s.apple==='held'?'对准圆桌上的白瓷盘':'对准可拾取的物品',time,1.76);
    return;
  }
  const id=item.id;
  const describe=(title,msg)=>ui.describe(title,msg,time);
  if(id==='bloom'){
    if(button==='E'&&g.change('pluck')){
      pilot.pickFlower(g,item.pos);
      audio.play('petal');ui.inspectUntil=ui.noticeUntil=0;
    }
    return;
  }
  if(id==='wardrobe'){
    if(w.wardrobe.ready){g.transfer('passage');return;}
    if(s.bloom==='placed'){describe('衣柜','花瓣贴合得分毫不差。木头深处传来一阵很轻的潮声。');return;}
    if(button==='E'&&g.change('offer')){
      w.wardrobe.offer(time,pilot.releaseFlower());
      ui.inspectUntil=ui.noticeUntil=0;
      audio.play(s.complete?'unfold':'petal');
      if(s.complete)g.watchPassage();
      return;
    }
  }
  if(id.startsWith('memory')){
    if(button==='click')g.archive.open(Number(id[6]));
    else ui.feedback('用鼠标左键触碰碎片',time);
    return;
  }
  if(id==='keeper'){
    if(button==='E')ui.feedback('对准栗羽，按鼠标左键交谈',time);
    else g.rites.talk();
    return;
  }
  if(id.startsWith('gem')){
    const k=Number(id[3]);
    if(!s.feather){
      audio.play('lock');pilot.senseUntil=time+8;
      describe('一枚羽毛的刻痕','入口的守林鸮也许知道，怎样才能解开这层封印。');return;
    }
    if(!(s.unsealed&(1<<k))){
      if(button==='E'){audio.play('lock');ui.feedback('水晶仍有封印，按鼠标左键解谜',time);return;}
      g.rites.open(k);return;
    }
    if(button!=='E'){describe(crystals[k]+'水晶','手心感到一阵暖意。按 E 收起这枚碎片。');return;}
    if(g.change(id)){
      w.pick(k,time);audio.play('crystal',k);ui.inspectUntil=0;
      ui.feedback(g.state.shards!==31?'已拾取'+crystals[k]+'水晶　'+countShards(g.state)+' / 5':'水晶已集齐，去树屋前的星台拼合钥匙',time,3);
    }
    return;
  }
  if(id==='forge'){
    if(s.key){describe('星台','钥匙已拼合。五色星光指向古树上的门。');return;}
    if(s.shards!==31){describe('五芒星台','还缺 '+(5-countShards(s))+' 颗水晶。按 H 可感应最近的水晶。');return;}
    if(button!=='E'){ui.feedback('对准星台按 E，拼合五颗水晶',time);return;}
    if(g.change('forge')){
      w.craft(time);audio.play('forge');ui.inspectUntil=0;
      ui.feedback('五色星光汇聚成了水晶钥匙',time,3.1);
    }
    return;
  }
  if(button==='E'){
    if(id==='apple'&&s.apple==='desk'){
      if(g.change('take')){
        w.flight={start:time,from:onDesk.clone(),toHand:true};
        audio.play('take');ui.feedback('已拾取苹果',time,1.77);ui.inspectUntil=0;
        ui.tipUntil=Math.min(ui.tipUntil,time+2.5);
      }
    }else if(id==='plate'&&s.apple==='held'){
      if(g.change('place')){
        w.flight={start:time,from:w.apple.position.clone(),toHand:false};
        ui.describe('左页写着「小满吃过早饭了」','等等，我只是把苹果放下了。红字底下还有一行铅笔印。「我在等人。」',time,7.62);
      }
    }else if(id==='plate'&&s.apple==='desk')ui.feedback('先去窗边拿苹果',time);
    else ui.feedback('用鼠标左键'+targetAction(id,s,w)[1],time,1.78);
    return;
  }
  switch(id){
    case 'rail':
      if(!s.ticket)describe('寂静的铁轨','轨道向海面延伸。售票亭的灯还亮着。');
      else if(g.change('rail'))g.events.start('quake');
      else describe('寂静的铁轨','没有车来。声音是从站台下面传出来的。');
      break;
    case 'rift':g.transfer('descend');break;
    case 'vault':
      if(s.vault)g.transfer('cross');
      else g.archive.lock();
      break;
    case 'backtime':g.transfer('backtime');break;
    case 'stele':
      audio.play('hello');
      ui.describe('沉星碑','潮水淹没王庭的那一夜，最后一班列车驶进了海底。若你还记得星辰的名字，请替我们点亮长明灯。',time,7.6);
      break;
    case 'home':g.transfer('home');break;
    case 'ticket':
      audio.play(g.change('ticket')?'punch':'page');g.openModal('ticket');break;
    case 'oak':
      if(!s.key){
        audio.play('lock');
        describe('树心锁',s.shards===31?'五颗水晶都在了。到门前的星台把它们拼成钥匙。':'钥匙碎成了五颗水晶。它们还散落在这片森林里。');
      }else if(!s.unlocked){
        if(time<w.busyUntil){ui.feedback('等星光凝成钥匙',time,1.1);return;}
        g.rites.askGate();
      }else if(w.treeGate.open>.74)g.transfer('inside');
      break;
    case 'garden':case 'outside':g.transfer(id);break;
    case 'apple':describe('红苹果','一颗刚洗过的苹果。对准它，按 E 拾取。');audio.play('ui');break;
    case 'plate':
      if(s.apple==='held')ui.feedback('按 E 把苹果放进盘子',time);
      else if(s.apple==='plated')describe('早餐','苹果还是完整的。每天早上，我们一人吃一半。');
      else describe('白瓷盘','盘子中央的星纹，正好能托住一颗苹果。');
      audio.play('ui');break;
    case 'door':
      if (!AREAS.room.complete(s)) {
        audio.play('lock');describe('星之封印',bookClue(s));
      }else if(!s.door){
        if(g.change('open')){
          ui.feedback('门开了，向前走进光里',time);ui.inspectUntil=0;audio.play('door');
        }
      }else if(w.door.open>.72)g.transfer('enter');
      break;
    case 'journal':
      audio.play('page');w.book.turn(time);
      if(s.area==='house' && s.ticket){
        describe('魔法书','好吧，我承认。那句话是我编的。你拿到车票了？让我看看，是靠窗的座位吗？');
      }else if(s.area==='house'){
        g.change('read');audio.play('end');g.openModal('ending');
      }else if(s.area==='garden' && s.bells===7){
        if(s.ended)g.transfer('woods');
        else{g.change('finish');audio.play('end');g.openModal('chapter');}
      }else describe('魔法书',bookClue(s));break;
    case 'lamp':
      w.lampOn=!w.lampOn;w.toggleLamp(w.lampOn);
      w.lampLight.intensity=w.lampOn?1.7:0;
      audio.play('ui');break;
    case 'note':case 'globe':case 'chair':{
      const i=score.findIndex(v=>v.item===id),verse=score[i];
      if(id==='globe')w.globeSpeed=5.78;
      audio.play(id==='globe'?'hello':'page');
      ui.describe(verse.label,verse.text,time,5.5,{color:verse.color,stars:i+1});
      break;
    }
    case 'return':g.transfer('return');break;
    case 'fountain':
      describe('许愿泉',s.bells===7?'爸爸是守灯人。我小时候最盼着灯塔熄灭。再过一会儿，门上就会响两下。':'一片花瓣落在水面，没惊起半点涟漪。');audio.play('ui');break;
    default:
      if(id.startsWith('bell')){
        const k=Number(id[4]);audio.play('chime',k);
        w.bells[k].rungAt=time;
        if(s.bells===7)return;
        g.change(id);
        ui.inspectUntil=0;
        if(g.state.bells===7)g.awakenSpring();
        else if(!s.heard)describe('我','风铃上这道星纹……我好像在卧室里见过。');
        else if(!g.state.bells)audio.play('lock');
      }else if(observations[id]){
        const [,title,line]=observations[id];describe(title,line);audio.play(id==='shelf'?'page':'ui');
      }
  }
}

// Keep the original forest walking and running speeds, with the same boost indoors.
const forestWalk=3.32, sprintRatio=5.35/forestWalk;

export class Pilot {
  constructor(cam){
    this.cam=cam;this.keys=new Set();this.pos=V();
    this.velocity=V();this.clear();this.phase=0;
    this.ray=new T.Ray();this.hit=V();
    this.cam.rotation.order='YXZ';
  }
  clear(){
    this.keys.clear();this.velocity.set(0,0,0);this.stride=0;this.amplitude=0;
    this.aimed=this.far=null;
  }
  spawn(w,viaDoor=false,arrival=null,state=null) {
    this.clear();
    this.senseUntil=0;
    if(w.quest?.spawn)w.quest.spawn(this.cam,state,arrival);
    else if(w.name==='forest'){
      if(arrival==='outside'){
        this.cam.position.set(0,1.62,-15.63);this.cam.lookAt(.25,1.3,-7.2);
      }else{
        this.cam.position.set(.19,1.62,14.54);this.cam.lookAt(-1.46,1.96,-6.55);
      }
    }else if(w.name==='tunnel'){
      const depth=state?.depth??0;
      this.lastDepth=depth;
      this.cam.position.set(0,-depth,0);
      this.cam.lookAt(0,depth>=66?-71.55:!state?.blessed?-8:-depth-2.65,-4.35);
    }else if(w.name==='ocean'){
      this.cam.position.set(0,1.62,5);this.cam.lookAt(0,2.1,-5);
    }else if(w.name==='station'){
      this.cam.position.set(0,1.62,4);this.cam.lookAt(0,1.75,-6);
    }else if(w.name==='house'){
      this.cam.position.set(0,1.62,2.55);this.cam.lookAt(0,1.36,-1.48);
    }else if(w.name==='room' && arrival==='home'){
      this.cam.position.set(3.005,1.618,1.448);this.cam.lookAt(-.94,1.54,-2.63);
    }else if(w.name==='room' && !viaDoor) spawnPose(this.cam);
    else if(w.name==='room'){
      this.cam.position.set(2.24,1.618,-2.308);
      this.cam.lookAt(-.67,1.12,.42);
    }else{
      this.cam.position.set(0,1.61,4.041);
      this.cam.lookAt(0,1.339,-1.995);
    }
    this.cam.fov=66;this.cam.updateProjectionMatrix();
    this.pos.copy(this.cam.position);
    this.yaw=this.cam.rotation.y;this.pitch=this.cam.rotation.x;
  }
  look(dx,dy,sens) {
    this.yaw-=dx*.00217*sens*.01;
    this.pitch=clamp(this.pitch-dy*.00217*sens*.01,-1.503,1.472);
  }
  tick(g,dt) {
    const {w,state:s,opts,audio,cam}=g, held=k=>Number(this.keys.has(k));
    this.yaw+=(held('ArrowLeft')-held('ArrowRight'))*1.65*dt;
    this.pitch=clamp(this.pitch+(held('ArrowUp')-held('ArrowDown'))*1.18*dt,-1.503,1.472);
    const [vx,vz]=walkVector(this.yaw,held('KeyD')-held('KeyA'),held('KeyW')-held('KeyS'));
    const wood=w.name==='forest';
    const walk=w.quest?.speed??(wood?forestWalk:w.name==='garden'?2.68:2.37);
    const boost=held('ShiftLeft')||held('ShiftRight')||held('Shift')?sprintRatio:1;
    const speed=walk*boost;
    this.velocity.x=damp(this.velocity.x,vx*speed,16.6,dt);
    this.velocity.z=damp(this.velocity.z,vz*speed,16.6,dt);
    const ox=this.pos.x,oz=this.pos.z;
    const through=move(this.pos,this.velocity.x*dt,this.velocity.z*dt,w,wood?(s.unlocked&&w.treeGate.open>.74):!!(s.door&&w.door?.open>.74));
    if(through){g.transfer(wood?'inside':'enter');return;}
    if(w.name==='station'&&s.rift&&Math.hypot(this.pos.x-w.rift.x,this.pos.z-w.rift.z)<w.rift.radius*.843){
      g.transfer('descend');return;
    }
    if(w.name==='tunnel'){
      const p=this.pos,r=Math.hypot(p.x,p.z);
      if(r>3.3){p.x*=3.3/r;p.z*=3.3/r;}
      const up=held('Space');
      const near=depths.some((d,i)=>!(s.memories&(1<<i))&&Math.abs(p.y+d)<2.48);
      const aiming=this.aimed?.id.startsWith('memory');
      const drift=aiming ? .49 : near?1.23:2.34;
      this.velocity.y=damp(this.velocity.y,(up?3.77:-drift)*boost,7.3,dt);
      p.y=clamp(p.y+this.velocity.y*dt,-72,0);
      if(p.y===-72||p.y===0)this.velocity.y=0;
      if(s.blessed){
        s.depth=-p.y;
        if(Math.abs(this.lastDepth-s.depth)>=10||(s.depth===72&&this.lastDepth!==72)){
          this.lastDepth=s.depth;g.save();
        }
      }
      g.ui.depth?.(-p.y,up);
      if(s.vault&&p.y<=-69.6&&p.z< -2.94&&Math.abs(p.x)<1.34&&vz<-.25){
        g.transfer('cross');return;
      }
    }
    w.quest?.motion?.(g,dt,held,boost);
    if(w.wardrobe?.ready && this.pos.z>2.34 && Math.abs(this.pos.x-3.052)<.52 && vz>.45){
      g.transfer('passage');return;
    }
    const traveled=Math.hypot(this.pos.x-ox,this.pos.z-oz);
    this.stride+=traveled;this.phase+=traveled*4.53;
    if(this.stride>.735){if(!w.quest?.silentSteps&&(w.name!=='tunnel'||this.pos.y===-72))audio.play('step');this.stride%=.735;}
    this.amplitude=damp(this.amplitude,opts.motion?Math.min(1,traveled/Math.max(dt,.001)/speed):0,8,dt);
    cam.position.copy(this.pos);cam.position.y+=Math.sin(this.phase*2)*.019*this.amplitude;
    if(wood){cam.position.y+=w.terrain(this.pos.x,this.pos.z);w.watch(cam);}
    if(w.name==='garden')audio.water(Math.hypot(this.pos.x,this.pos.z),s.bells===7);
    cam.rotation.set(this.pitch,this.yaw,.0032*Math.sin(this.phase)*this.amplitude,'YXZ');
    if(w.name==='room'){
      bookRest(w);
      this.apple(g);
    }
    if(s.bloom==='held')this.carryFlower(g);
    w.book?.tick(g.time,{magic:.56,bob:opts.motion?1:0});
    w.quest?.beforeAim?.(g,dt);
    this.aim(g);
    w.quest?.tick?.(g,dt);
    this.guide(g);
    g.ui.tick(g.time,g.keyboardLook);
  }
  pickFlower(g,center){
    this.picking={at:g.time,from:center.clone().add(V(0,-.46,0))};
    this.carryFlower(g);
  }
  releaseFlower(){
    const from=this.flower.position.clone();
    this.flower.removeFromParent();
    this.picking=null;
    return from;
  }
  carryFlower(g){
    const {cam,time,opts}=g;
    const flower=this.flower??=makeBloom(g.w.scene);
    if(flower.parent!==g.w.scene)g.w.scene.add(flower);
    const depth=.218,half=depth*Math.tan(cam.fov*PI/360);
    const sway=opts.motion?Math.sin(time*1.95)*.017+Math.sin(this.phase)*this.amplitude*.024:0;
    flower.position.set(half*Math.min(1.05,cam.aspect*.58),-half*(1.08+sway),-depth);
    flower.position.applyQuaternion(cam.quaternion).add(cam.position);
    flower.quaternion.copy(cam.quaternion);flower.rotateX(.32);flower.rotateZ(.31+sway);
    const scale=half*1.72*Math.min(1,cam.aspect*1.26);
    if(this.picking){
      const k=opts.motion?range(time-this.picking.at,0,.52):1;
      flower.position.lerp(this.picking.from,1-k);
      flower.scale.setScalar(mix(1.35,scale,k));
      if(k===1)this.picking=null;
    }else flower.scale.setScalar(scale);
  }
  apple(g){
    const {w,state:s,cam,time}=g;
    const apple=w.apple, f=w.flight;
    const depth=.186, half=depth*Math.tan(cam.fov*PI/360);
    const hand=V(half*Math.min(1.246,cam.aspect*.688),-half*(.631+.022*Math.sin(this.phase)*this.amplitude),-depth);
    hand.applyQuaternion(cam.quaternion).add(cam.position);
    const handScale=depth*.759*Math.min(1,cam.aspect*1.27);
    let held=s.apple==='held'?1:0;
    if(f){
      const k=clamp((time-f.start)/.492,0,1),t=smooth(k);
      held=f.toHand?t:1-t;
      apple.position.copy(f.from).lerp(f.toHand?hand:onPlate,t);
      apple.position.y+=.117*Math.sin(k*PI);
      if(k===1){if(!f.toHand)g.audio.play('place');w.flight=null;}
    }else apple.position.copy(s.apple==='desk'?onDesk:s.apple==='held'?hand:onPlate);
    apple.scale.setScalar(mix(1,handScale,held));
    apple.quaternion.identity().slerp(cam.quaternion,held);
    apple.rotateY(held*(-.47+.126*Math.sin(time*1.325)));
    apple.rotateZ(-held*.25);
  }
  aim(g) {
    const {cam,w,state:s}=g;
    cam.updateMatrixWorld(true);
    this.ray.origin.copy(cam.position);
    cam.getWorldDirection(this.ray.direction);
    let best=Infinity;this.aimed=null;this.far=null;
    for(const obj of w.items) {
      if(w.quest?.allowed?.(obj.id,s,this)===false)continue;
      if(obj.id==='rift'&&!s.rift)continue;
      if(obj.id==='vault'&&this.pos.y> -68)continue;
      if(obj.id.startsWith('memory')&&Math.abs(this.pos.y-obj.pos.y)>3.85)continue;
      if(obj.id==='bloom'&&s.bloom!=='wild')continue;
      if(obj.id==='apple'&&s.apple!=='desk')continue;
      if(obj.id.startsWith('gem')&&(s.shards&(1<<Number(obj.id[3]))))continue;
      if(!this.ray.intersectBox(obj.box,this.hit))continue;
      const d=this.hit.distanceTo(cam.position);
      if(d>=best)continue;
      // An unseen flower must not be detectable by a change in the reticle
      // or collectible by aiming through the boulder or a tree.
      if(obj.id==='bloom'&&d<=obj.reach&&w.blocks.some(b=>{
        if(!b.r)return false;
        const x=obj.pos.x-cam.position.x,z=obj.pos.z-cam.position.z;
        const dx=b.x-cam.position.x,dz=b.z-cam.position.z;
        const along=clamp((dx*x+dz*z)/Math.max(.001,x*x+z*z),0,1);
        return Math.hypot(dx-along*x,dz-along*z)<b.r*.94;
      }))continue;
      best=d;
      this.aimed=d<=obj.reach?obj:null;this.far=this.aimed?null:obj;
    }
    g.ui.prompt(this.aimed&&!w.flight?targetAction(this.aimed.id,s,w):null);
  }
  guide(g) {
    const {cam,w,state:s,ui}=g;
    if(!g.opts.guides||w.flight){ui.mark(cam,null);return;}
    let id=AREAS[s.area].goal(s)[0];
    if(!id){ui.mark(cam,null);return;}
    if(id==='memories'){
      const missing=w.items.filter(o=>o.id.startsWith('memory')&&!(s.memories&(1<<Number(o.id[6]))));
      missing.sort((a,b)=>Math.abs(a.pos.y-cam.position.y)-Math.abs(b.pos.y-cam.position.y));
      id=missing[0]?.id;
    }
    if(id==='shards'){
      const missing=w.items.filter(o=>o.id.startsWith('gem')&&!(s.shards&(1<<Number(o.id[3]))));
      missing.sort((a,b)=>a.pos.distanceToSquared(cam.position)-b.pos.distanceToSquared(cam.position));
      const closest=missing[0];
      if(!closest){
        ui.mark(cam,null);return;
      }
      id=closest.id;
    }
    // Leave the three instruments equally discoverable.
    if(id==='bells')id=null;
    id=w.quest?.reveal?.(g)|| (w.quest?.guide?.(id,g)??id);
    if(!id||this.aimed?.id===id) {ui.mark(cam,null);return;}
    const o=w.items.find(obj=>obj.id===id);
    if(!o){ui.mark(cam,null);return;}
    const pos=o.pos.clone();pos.y+=({apple:.218,plate:.208,door:.625,journal:.382}[id]??.48);
    if(id.startsWith('gem'))pos.y+=.271;
    if(id==='keeper')pos.y+=.4;
    if(id==='rail')pos.z=clamp(cam.position.z,-5.6,5.6);
    if(id==='rift')pos.y=.12;
    if(id.startsWith('memory'))pos.y+=.88;
    const special=w.quest?.label?.(id,s)??{rail:'轨道',rift:'裂口',vault:'潮门',stele:'沉星碑'}[id];
    if(special||id.startsWith('memory')){
      ui.mark(cam,pos,special||'碎片 '+plates[Number(id[6])]);return;
    }
    ui.mark(cam,pos,({apple:'苹果',plate:'瓷盘',door:'房门',journal:'魔法书',forge:'星台',oak:'树屋',keeper:'栗羽',ticket:'售票亭'})[id]||(id.startsWith('gem')?crystals[Number(id[3])]+'水晶':'风铃'));
  }
}

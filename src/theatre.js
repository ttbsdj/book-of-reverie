import {workshop} from './artisan.js';
import * as T from 'three';
import {zone,group,box,ring,glow,bar,batch,PI} from './geometry.js';
import {hand,click} from './quest.js';
import {inscription,gameLine} from './scenery.js';
import {chapter,bird,lines} from './folio-world.js';
import {deckY,makeTheatreShell,audience,stageSet} from './stage-scenery.js';
import {projectorLamp,paperGirl,paperDoor,seam} from './stage-props.js';
import {projector} from './projector.js';
import {makeSnowPuzzle,snowHints} from './snow.js';
import {clamp} from './motion.js';

const girlX=-.413,girlZ=-5.601;
function stageHints(a,id){
  if(!a.wish)return ['paperGirl','全剧院只有一个人站着。走近她，听听台词以外的话。'];
  if(!a.paper)return ['frontSeat','纸鸟身上印满了字。有一张节目单没有被折过。','取下第一排中央空座上的白纸。'];
  if(!a.copy)return ['spot','舞台只认轮廓。她走了，能不能让影子替她留在原地？','走到台下的黄铜追光灯。对准金色虚线，调整影子的位置和大小，再拉裁绳。'];
  if(a.girl==='stage')return ['paperGirl','替身已经站好了。现在去把黄雨衣的小满接下台。'];
  if(a.girl==='hand')return ['frontSeat','给真正的女孩找一个能看到整场戏的位置。','去第一排中间的空座，按 E 安放她。'];
  if(!a.seam)return ['sideSeam','她已经下台了。台词是从哪儿钻出来的？','看看舞台右边的帷幕。缝线里有一簇光点。'];
  if(!a.cut)return ['spot','锁眼反倒没有，倒有一串猫爪印。什么东西留下过这种孔？','回剪影台，把黑猫给你的「单程 04」投到布上。转正缺角，再调大小。'];
  return ['sideSeam','手里的纸门，两面都是纸。真正少了一块纸的是哪里？','去右侧幕布。朝着剪掉的空白走进去。'];
}
function stagePuzzle(w,q,decor){
  const {pinhole,path,child,copy,shine,tag}=decor;
  const program=group(w.scene,0,.734,.069);
  box(program,'sheet',0,0,0,.73,.022,.468,.009);
  inscription(program,'节　目　单',0,.016,0,.709,.469,0,{rx:-PI/2,paper:'#fff1ce',ink:'#8e492d',trim:'#ae7944'});
  glow(program,0,.119,0,.944,'#ffd478',.5);
  const cut=paperDoor(w.scene,0,0,0,.145);
  cut.traverse(n=>n.castShadow=false);
  let work,bow=0,was,placed=0;
  q.resets.push(s=>{
    work={actorX:21,actorDist:81,doorX:74,doorDist:29,mask:0,turn:0};
    was='';bow=0;placed=0;
    update(s,null,0);
  });
  q.bind('paperGirl',[girlX,1.314,girlZ],[1.176,1.913,.685,2.864],s=>s.leaf.copy&&s.leaf.girl==='stage'?hand('接她下台'):click(s.leaf.girl==='stage'?'听听纸片小满':'看看替身'),g=>{
    const a=g.state.leaf;
    if(!a.wish){
      g.change('meetGirl');g.audio.play('page');
      lines(g,'小满的专场',[['纸片小满','你看见那些水母了吗？我画了两个礼拜。好看吗？'],['林小满','好看。你没看过？'],['纸片小满','我得在后面摇呀。隔着纸看，水母全是灰的。'],['她踮起脚往台下看','我也想在底下坐一回。可这儿少了个影子，戏就演不下去了。']]);
    }else if(a.girl!=='stage')gameLine(g,'一块没有嘴的纸板',a.girl==='seat'?'「各位旅客，潮汐号就要开车了。」声音从右边的幕布缝里漏出来。':'它稳稳站在这里，替她占住了这个形状。');
    else if(g.change('liftGirl')){
      g.audio.play('take');gameLine(g,'纸片小满','第一排空的那把……给我的吗？');
    }else gameLine(g,'纸片小满',a.paper?'「那边有盏灯，会把影子裁出来。能借我一个吗？」':'「我想坐下来。别把那张白纸也折成鸟呀。」');
  });q.both('paperGirl');
  q.bind('frontSeat',[0,.952,.092],[1.092,1.534,1.032,2.643],s=>{
    const a=s.leaf;
    return !a.paper?hand('取下空白节目单'):a.girl==='hand'?hand('把她安放在第一排'):click(a.girl==='seat'?'和小满说话':'看看空椅');
  },g=>{
    const a=g.state.leaf;
    if(!a.paper){
      g.change('program');g.audio.play('take');gameLine(g,'空白节目单','背面只有一行字。「本场替身，由台下追光灯裁制。」');
    }else if(g.change('audience')){
      placed=g.time;g.audio.play('place');
      lines(g,'她第一次坐在台下',[['纸片小满','粉的！哎，最后一只的腿怎么是橘红色的？'],['林小满','粉铅笔用完了。你还拿橘红的给它补了两根。'],['舞台上 · 没有嘴的替身','「各位旅客，潮汐号就要开车了。」'],['纸片小满','咦？是我的声音。'],['林小满','你那天还录音了？'],['纸片小满','嗯。开学了想放给同学听的。哎，我后来是不是没按停？'],['幕布那头','咔嗒。两盘小带轮还在转。']]);
    }else gameLine(g,a.girl==='seat'?'第一排的小满':'一把空椅子',a.girl==='seat'?'「那天演完，录音机还录了多久呀？」':'椅背上刻着一行小字。「给第一次来看戏的我。」');
  });q.both('frontSeat');
  q.bind('spot',[3.574,1.392,-1.627],[1.659,1.961,1.49,2.593],click('靠近剪影台'),g=>{
    const a=g.state.leaf;
    if(!a.wish||!a.paper){
      gameLine(g,'剪影台',!a.wish?'旁边有张字条。「先问演员，愿不愿意留下这个影子。」':'空纸槽里只有一角没印过的节目单。');return;
    }
    if(a.cut){gameLine(g,'剪影台','手里的纸门没有通往任何地方。纸屑正往大幕的缺口飞。');return;}
    if(a.copy&&!a.seam){gameLine(g,'剪影台',a.girl==='seat'?'右边幕布上的缝线，一直在漏光。':'替身还在台上等着换班。');return;}
    g.audio.play('page');projector(g,work);
  });q.both('spot');
  q.bind('sideSeam',[4.494,1.542,-7.601],[1.521,2.613,.551,2.243],s=>s.leaf.cut?hand('从裁掉的空白处穿过'):click('查看漏光的针脚'),g=>{
    const a=g.state.leaf;
    if(a.cut){g.transfer('throughCut');return;}
    if(a.girl!=='seat'){gameLine(g,'侧幕','帷幕缝得密密的。好像还没到换景的时候。');return;}
    g.change('hem');g.audio.play('page');gameLine(g,'纸片小满','「那几个小洞，我好像见过。你的票……是谁给你的呀？」',6.4);
  });q.both('sideSeam');
  const sample=group(w.statics,2.358,.032,-1.735);
  box(sample,'teal',0,.488,0,.694,.964,.635,.057);
  box(sample,'maple',0,.987,0,.785,.076,.723);
  bird(sample,0,1.079,.046,.938,-.61);
  inscription(sample,'剪 影 样 本',0,.726,.325,.648,.235);
  w.solid(2.358,-1.735,.741,.683);
  q.bind('sample',[2.358,1.071,-1.735],[.81,.846,.733],click('翻看裁纸样本'),g=>gameLine(g,'黄铜台上的小图','纸鸟飞过灯口，绳子一拉，白纸里掉出另一只一模一样的鸟。'));
  function update(s,g,dt){
    const a=s.leaf,t=g?.time||0;
    pinhole.visible=!a.cut;path.visible=a.cut;cut.visible=a.cut&&!!g;
    child.visible=a.girl!=='hand'||!!g;program.visible=!a.paper;
    copy.visible=a.copy;tag.visible=a.girl==='seat';shine.visible=true;
    if(was!==[a.copy,a.girl,a.cut].join()&&g){
      was=[a.copy,a.girl,a.cut].join();g.display.shadows();
    }
    child.rotation.set(0,0,0);
    if(a.girl==='stage'){
      child.position.set(girlX,.493,girlZ+(a.copy?.194:0));child.scale.setScalar(1.163);
      child.rotation.x=g?.opts.motion&&!a.wish?.171*Math.pow(.5+.5*Math.sin(t*1.54),7):0;
    }else if(a.girl==='seat'){
      child.position.set(0,.435,-.162);child.scale.setScalar(.834);
      child.rotation.y=PI+(placed&&t-placed<5?.69:0);
    }else if(g){
      child.scale.setScalar(.187);
      child.position.set(.334,-.358,-.552).applyQuaternion(g.cam.quaternion).add(g.cam.position);
      child.quaternion.copy(g.cam.quaternion);child.rotateZ(.116);
    }
    if(a.cut&&g){
      cut.position.set(.337,-.39,-.558).applyQuaternion(g.cam.quaternion).add(g.cam.position);
      cut.quaternion.copy(g.cam.quaternion);cut.rotateZ(-.181);
    }
    if(g&&a.cut&&Math.abs(g.pilot.pos.x-4.494)<.532&&g.pilot.pos.z< -7.912)g.transfer('throughCut');
  }
  q.beforeAim=(g,dt)=>update(g.state,g,dt);
}

export function makeTheatre(snow=false){
  const w=zone(snow?'snow':'theatre',[8.047,10.488]);
  w.scene.background=new T.Color('#1f3e55');
  const q=chapter(w,{frontSeat:'第一排',spot:'剪影台',sideSeam:'侧幕',paperGirl:'黄雨衣',receiver:'台口听筒',row0:'前排',row1:'中排',row2:'后排',lens:'提词灯',written:'纸门',printerGate:'站台门'},
    snow?['小满　·　散场以后','散场时我撕了好多小纸片，往空座上撒，像下雪一样。你听，纸鸟把磁带里的声音也学会了。']:['纸鸟报幕　·　加映一场','加映《开往海底的火车》！座位随便挑。台上那个穿黄雨衣的小姑娘有话想跟你说。'],snow?snowHints:stageHints);
  makeTheatreShell(w,snow);
  const {rows,spots}=audience(w,snow);stageSet(w);
  const {pinhole,path}=seam(w),shine=projectorLamp(w,snow);
  const child=paperGirl(w.scene,girlX,.493,girlZ);
  const copy=paperGirl(w.scene,girlX,.475,girlZ-.103,true);
  copy.scale.setScalar(1.164);
  const foot=group(w.statics,girlX,.482,girlZ);
  for(const r of [.657,.713])ring(foot,'gold',0,0,0,r,.018,PI/2);
  for(const k of [-1,1]){
    bar(foot,'oak',[k*.19,0,-.473],[k*.19,.831,-.207],.025);
    box(foot,'gold',k*.19,.016,-.391,.119,.047,.293);
  }
  w.solid(girlX,girlZ-.145,1.274,.618);
  const tag=group(w.scene,-.4,snow?4.869:4.529,snow?-6.866:-4.33);
  tag.scale.setScalar(.756);
  inscription(tag,'开 往 海 底 的 火 车',0,0,0,4.877,.556,0,{paper:'#4b2440',ink:'#ffdb9d'});
  inscription(tag,'开 往 海 底 的 火 车',0,0,-.014,4.877,.556,PI,{paper:'#4b2440',ink:'#ffdb9d'});
  const decor={rows,spots,child,copy,tag,pinhole,path,shine};
  if(snow)makeSnowPuzzle(w,q,decor);
  else stagePuzzle(w,q,decor);
  workshop(w.statics);batch(w.statics);
  w.solid(0,-10.667,14.941,1.541);
  w.constrain=p=>{
    if(!snow&&p.z< -7.488){
      if(!pinhole.visible&&Math.abs(p.x-4.494)<.548)p.x=clamp(p.x,4.038,4.941);
      else p.z=-7.488;
    }
    if(snow)p.z=Math.max(p.z,-8.061);
    p.z=Math.min(p.z,9.677);
  };
  q.motion=g=>{const p=g.pilot.pos;p.y=deckY(p.z)+1.624;};
  q.spawn=(cam,s)=>{
    if(snow){
      cam.position.set(.894,2.076,-7.795);cam.lookAt(-.274,2.62,4.594);
    }else{
      cam.position.set(.263,deckY(7.478)+1.624,7.478);cam.lookAt(1.837,3.272,-5.837);
    }
  };
  return w;
}

import {playTape} from './reel-sound.js';
import {editVoices} from './editing-desk.js';
import {group,box,plane,bar,ring,curve,cyl,ball,glow,lit,PI} from './geometry.js';
import {lantern,bird,lines,sheet} from './folio-world.js';
import {hand,click} from './quest.js';
import {inscription,gameLine,note} from './scenery.js';
import {damp} from './motion.js';
import {deckY,seatZ} from './stage-scenery.js';
import {paperDoor,horn} from './stage-props.js';
import {speaker,versions} from './folio-progress.js';

const rowNames=['前排','中排','后排'];
const rowX=[-5.396,5.468,-5.396];
function echo(rows){
  return Boolean((rows&1)&&!(rows&2)||(rows&2)&&!(rows&4));
}
export function snowHints(a,id){
  if(a.lit)return ['printerGate','雪地另一头传来了倒带的声音。沿过道走到放映室，找一扇亮起来的门。'];
  if(a.screen)return ['written','红蜡笔的痕迹落在刚才挡光的纸门上。靠近看看。'];
  if(a.quiet)return ['lens','观众席已经安静了。听，放映机还在转。','到台下金色提词灯旁，把刚才剪下的纸门插进片槽。'];
  const index=speaker(a.rows);
  if(index>=0&&!(a.records&(1<<index))||a.rows===7&&a.records===7)
    return ['receiver','现在台口正好能录到新的东西。每根铜杆旁的喇叭也接着台口。','点击台口听筒或任意一根铜管，留下这次录音。'];
  if(a.records===7){
    const next=[0,1,2].find(i=>!(a.rows&(1<<i)));
    return ['row'+next,'三段声音齐了，小满还想听听所有观众离席以后，舞台什么样。','让三排纸鸟都把声音送往雪地，再录一次。相向的两排还会互相传话。'];
  }
  const missing=[2,1,0].find(i=>!(a.records&(1<<i)));
  const desired=[2,4,0][missing];
  const turn=[0,1,2].find(i=>((1<<i)&(desired^a.rows))&&i<=missing+1);
  return ['row'+turn,'纸鸟只会照着身后的声音念。要让一排放自己的录音，先让它背后安静下来。','下一份记录在'+rowNames[missing]+'。从这排到舞台之间，每排都得朝着台口。',rowNames[turn]+'的转杆需要换方向。转完试着在旁边的铜管录音。'];
}
function paperLog(g){
  const a=g.state.leaf;
  sheet(g,'散场以后　 /　台口录音簿','<h2>那天散场以后</h2><section class="bird-log">'+[2,1,0].map(i=>{
    const [origin,words]=versions[i],heard=a.records&(1<<i);
    return '<div><b>'+(heard?origin:rowNames[i]+'　·　尚未听清')+'</b><span>'+(heard?words:'◇　◇　◇')+'</span></div>';
  }).join('')+'</section><p>'+(a.quiet?'现在只剩放映机还在转。':a.records===7?'纸页边上还有一条没用过的音轨。标题是「全体散场以后」。':'把一排纸鸟转向雪地，它就不再替身后的声音向前传话。')+'</p>');
}

function stand(w,x,z,name){
  const a=group(w.statics,x,deckY(z)+.04,z);
  cyl(a,'darkMetal',0,.095,0,.281,.136,.351);
  cyl(a,'teal',0,.57,0,.078,.974,.156);
  for(const y of [.211,.88])cyl(a,'gold',0,y,0,.153,.06,.153);
  box(a,'walnut',0,1.032,0,.668,.341,.424,.053);
  for(const side of [-1,1])inscription(a,name,0,1.042,side*.219,.606,.287,side<0?PI:0);
  w.circle(x,z,.314);return a;
}

function stationRecord(w,q){
  const root=stand(w,-1.893,-3.936,'台 口 录 音');
  horn(root,0,1.261,0,0,1.053);
  box(root,'gold',0,1.256,0,.7,.092,.453);
  const book=group(w.statics,-2.864,.489,-3.997,-.171);
  box(book,'marine',0,.537,0,.744,1.026,.571,.03);
  box(book,'maple',0,1.074,0,.826,.091,.668);
  box(book,'sheet',0,1.189,0,.571,.062,.451);
  inscription(book,'录 音 簿',0,1.224,0,.562,.442,0,{rx:-PI/2,paper:'#e3ca97',ink:'#1e343e'});
  inscription(book,'录 音 簿',0,.844,.289,.686,.279);
  w.solid(-2.864,-3.997,.811,.639);
  q.bind('archiveLog',[-2.864,1.515,-3.997],[.812,.859,.764,2.391],click('翻看录音簿'),paperLog);
  q.both('archiveLog');
  const levers=[],directions=[];
  for(const [i,z] of seatZ.entries()){
    const x=rowX[i],s=Math.sign(x);
    const a=stand(w,x,z,rowNames[i]+' 转 杆');
    const y=deckY(z);
    const lever=group(w.scene,x,y+1.256,z);
    bar(lever,'gold',[0,0,0],[0,.484,0],.033);
    ball(lever,'#c23630',0,.507,0,.122,.136,.122);
    ring(lever,'polished',0,.509,0,.119,.017,PI/2);
    levers.push(lever);
    const dir=group(w.scene,x,y+1.944,z);
    for(const k of [-1,1])bar(dir,lit('#ffdb89',1.6),[k*.163,0,.12],[0,0,-.297],.029);
    bar(dir,'gold',[0,0,-.249],[0,0,.432],.02);
    directions.push(dir);
    const p=stand(w,x+s*1.031,z,'台 口 铜 管');
    horn(p,0,1.194,0,-s*.349,.852);
    curve(a,'antique',[[0,.848,0],[s*.423,.412,0],[s*.685,.4,0],[s*1.031,.871,0]],.049);
    for(let k=-1;k<=1;k+=2)inscription(a,k>0?'雪 地 ↓':'↑ 舞 台',0,.617,k*.165,.529,.239,k<0?PI:0);
  }
  return {levers,directions};
}

export function makeSnowPuzzle(w,q,{rows,spots,child,copy,tag,pinhole,path,shine}){
  pinhole.visible=false;path.visible=false;
  child.position.set(0,.445,-.123);child.rotation.y=PI;child.scale.setScalar(.863);
  copy.visible=true;
  const {levers,directions}=stationRecord(w,q);
  const paper=paperDoor(w.scene,3.174,1.426,-1.198,.742,true);
  const inHand=paperDoor(w.scene,0,0,0,.149);
  inHand.traverse(n=>n.castShadow=false);
  const gate=group(w.statics,.014,deckY(9.3),9.303,PI);
  for(const k of [-1,1]){
    box(gate,'cherry',k*.983,1.43,0,.206,2.926,.34);
    box(gate,'gold',k*.907,1.343,.195,.055,2.702,.061);
    lantern(gate,k*1.228,2.381,.452,1.203);
  }
  box(gate,'cherry',0,2.805,.039,2.45,.302,.509);
  inscription(gate,'剪 辑 室',0,2.826,.307,1.937,.43);
  const closed=group(w.scene,0,deckY(9.3),9.28,PI);
  box(closed,'teal',0,1.318,0,1.885,2.632,.164);
  for(const s of [-1,1]){
    box(closed,'gold',s*.584,1.899,.117,.564,.881,.062);
    box(closed,'marine',s*.584,1.9,.156,.514,.82,.048);
    ball(closed,'gold',s*.114,1.309,.13,.091);
  }
  const wayOut=group(w.scene,.014,deckY(9.3),9.288,PI);
  plane(wayOut,lit('#ffe4ae',2.35),0,1.317,0,1.818,2.643);
  glow(wayOut,0,1.426,.334,3.171,'#ffcc6a',.759);
  let pulse=-10,origin=-1,last=-1;
  const target=()=>click('录下台口的声音');
  function listen(g){
    const a=g.state.leaf;
    if(a.quiet){paperLog(g);return;}
    const i=speaker(a.rows),changed=g.change('listenRow');
    if(i>=0){
      pulse=g.time;origin=i;
      playTape(g.audio,[i]);
      const [who,line]=versions[i];
      const complete=g.state.leaf.records===7;
      gameLine(g,who+(changed?'　·　已录下':'　·　重听'),line+(complete?'　小满说，「让它们都安静一下。我好像还听见了别的。」':'　'+(i===0?'这一次只有前排在响。':'前面的纸鸟一字不差地重复着。')),8);
    }else if(changed){
      g.audio.hush=true;g.audio.set();g.audio.play('page');
      playTape(g.audio,[3]);
      lines(g,'第四段录音　 /　散场以后',[['台口听筒','……呜——砰。哒，哒，哒。'],['纸片小满','是我们这儿的椅子。人一起来，它就「砰」地弹回去。'],['林小满','那脚步声呢？'],['纸片小满','瞧，提词灯还在转。把裁下来的纸门插进去，背面能印东西。']]);
    }else if(echo(a.rows))gameLine(g,'回声还在座椅间打转','台口听不到它们，可相向的两排纸鸟还在互相学话。');
    else gameLine(g,'还缺一段录音','让三排纸鸟分别放一遍自己的声音，再让雪地安静下来。');
  }
  q.bind('receiver',[-1.893,1.796,-3.928],[.887,1.405,1.135,2.764],s=>s.leaf.quiet?click('核对三段录音'):target(),listen);q.both('receiver');
  for(const [i,z] of seatZ.entries()){
    const x=rowX[i],s=Math.sign(x),y=deckY(z);
    q.bind('row'+i,[x,y+1.248,z],[.873,1.593,1.061,2.564],s=>hand('转动'+rowNames[i]+'　·　当前朝'+(s.leaf.rows&(1<<i)?'雪地':'舞台')),g=>{
      if(g.change({type:'pivot',i})){
        g.audio.play('rail');pulse=-10;
        note(g,rowNames[i]+'纸鸟转向了'+(g.state.leaf.rows&(1<<i)?'雪地':'舞台')+'　·　旁边的铜管通向台口',3.085);
      }
    },s=>!s.leaf.quiet);q.both('row'+i);
    q.bind('ear'+i,[x+s*1.031,y+1.358,z],[.889,1.365,1.109,2.531],s=>s.leaf.quiet?click('核对录音簿'):click('从这里录下台口的声音'),listen);
    q.both('ear'+i);
  }
  q.bind('listenGirl',[0,.975,-.118],[1.139,1.533,.987,2.624],click('和小满一起听雪'),g=>{
    const a=g.state.leaf;
    gameLine(g,'纸片小满',a.lit?'「那道红叉，好像是我画的。」':a.quiet?'「你把台下那盏灯挡一下试试。」':a.records===7?'「能不能让大家都朝着雪地，再录一次？」':'「纸鸟听见身后有人说话，就只会学着念。台口能录音，旁边的铜管也可以。」',7);
  });q.both('listenGirl');
  q.bind('lens',[3.574,1.319,-1.632],[1.39,2.358,1.372,2.628],s=>s.leaf.quiet?hand('把纸门插进片槽'):click('查看提词灯'),g=>{
    if(!g.change('blockLight')){gameLine(g,'提词灯','剧场里还在传话。片槽上刻着一只折纸鸟。');return;}
    g.audio.play('place');g.display.shadows();gameLine(g,'纸门的背面','光把四段录音的波纹印在了纸门上。最后有一道红蜡笔画的叉。');
  },s=>!s.leaf.screen);q.both('lens');
  q.bind('written',[3.174,2.086,-1.198],[1.315,1.726,1.155,2.816],hand('取下纸门，看背面'),g=>{
    g.audio.play('page');
    if(!g.state.leaf.lit){editVoices(g);return;}
    lines(g,'红蜡笔　 /　最后几秒',[['纸片小满','车才刚开，他就起来了？'],['林小满','听这几步。他在往我这边走。'],['小页','下面就是那道叉。我没敢再往下翻。'],['林小满','把带子给我，好吗？我会接。']]);
  },s=>s.leaf.screen);q.both('written');
  q.bind('printerGate',[0,deckY(9.3)+1.437,9.193],[2.13,2.966,.743,2.909],s=>s.leaf.lit?hand('前往未署名的站台'):click('听门后的动静'),g=>{
    if(g.state.leaf.lit)g.transfer('printHall');
    else gameLine(g,'放映室后门','有一辆车停在那里。门缝里传来带轮转动的声音。');
  });q.both('printerGate');
  function run(s,g,dt){
    const a=s.leaf;
    const t=g?.time||0;
    const changed=last!==a.rows;
    last=a.rows;
    let moving=false;
    for(let i=0;i<3;i++){
      const away=!!(a.rows&(1<<i)),angle=away?PI:0;
      const now=!g?.opts.motion?angle:damp(rows[i][0].rotation.y,angle,6.7,dt);
      for(const chair of rows[i])chair.rotation.y=now;
      if(Math.abs(now-angle)>.01)moving=true;
      directions[i].rotation.y=now;
      levers[i].rotation.x=.648*(now/PI*2-1);
    }
    const elapsed=t-pulse;
    for(const {i,glowbird} of spots){
      const age=elapsed-(origin-i)*.416;
      glowbird.material.opacity=i<=origin&&age>0&&age<1.13?Math.sin(age/1.13*PI)*.91:0;
    }
    if(g&&pulse>0&&origin>0)for(let k=1;k<=origin;k++){
      const at=k*.416;if(elapsed>=at&&elapsed-dt<at)g.audio.play('chime',origin-k);
    }
    if(g&&changed)g.display.shadows();
    if(g&&!moving&&run.turning)g.display.shadows();
    run.turning=moving;
    paper.visible=a.screen;closed.visible=!a.lit;wayOut.visible=a.lit;
    shine.visible=tag.visible=!a.screen;inHand.visible=!a.screen&&!!g;
    if(g&&inHand.visible){
      inHand.position.set(.392,-.413,-.556).applyQuaternion(g.cam.quaternion).add(g.cam.position);
      inHand.quaternion.copy(g.cam.quaternion);inHand.rotateZ(-.194);
    }
  }
  q.resets.push(s=>{pulse=-10;origin=-1;last=-1;run(s,null,0);});
  q.beforeAim=(g,dt)=>run(g.state,g,dt);
}

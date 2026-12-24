import * as T from 'three';
import {tex,V} from './geometry.js';
import {range,mix} from './motion.js';
import {chapter,sheet} from './folio-world.js';
import {click,hand} from './quest.js';
import {gameLine} from './scenery.js';
import {journal} from './handbook.js';
import {auditorium,seatX,seatZ} from './picture-house.js';
import {playTape,stopTape} from './reel-sound.js';
import {lastCut,trainTime} from './last-cut.js';

const dialogue=[
  [1.2,4.6,'爸爸','咱俩都在底下，谁放啊？'],
  [4.8,7.8,'我','按过了。它自己放。'],
  [9.9,13.1,'身旁的爸爸','各位旅客，下一站，底海。'],
  [13.65,16.66,'我','爸，这回你坐的是正面。'],
  [17.1,18.92,'爸爸','我知道。']
];

function houseLights(g){
  const kept=g.state.leaf.interview!==false;
  sheet(g,'星汐电影院　 /　上午八点三十二分',`
    <img class="reunion-drawing" alt="最后一场电影，我和爸爸坐在银幕前。">
    <h2>留两个座</h2>
    <p>${kept?'银幕上的爸爸问':'我留了四秒黑场。才过了两秒，左边的人就问我'}，「${trainTime}」</p>
    <p>${kept?'「这句你也留啦？」<br>「嗯。」<br>「那你倒是告诉我呀。」':'「爸，你昨天都问我三遍了。」<br>「你三遍都叫我看镜头。」'}</p>
    <p>「晚上六点二十。爸，中午咱俩吃什么？」</p>
    <footer><button id="readEnd">全片回顾　J</button><button id="againFilm">再放一遍</button><button id="recut">重剪片尾</button>
      <button id="stayMorning">留在影院</button><button id="toMain" class="golden">回到标题</button></footer>`,find=>{
    find('img').src=tex.curtain.image.src;
    find('#readEnd').onclick=()=>{g.openModal(null);journal(g);};
    find('#againFilm').onclick=()=>{g.openModal(null);screening(g);};
    find('#recut').onclick=()=>{g.openModal(null);lastCut(g,()=>screening(g));};
    find('#stayMorning').onclick=()=>g.closeActivity();
    find('#toMain').onclick=()=>g.menu();
    return {key(e){if(e.code==='KeyJ'&&!e.repeat){e.preventDefault();find('#readEnd').click();}}};
  },'story-still end-of-show');
}

function screening(g){
  const {cam,w,audio}=g;
  const kept=g.state.leaf.interview!==false;
  const captions=[...dialogue,[kept?21.23:22.66,25.14,kept?'银幕上的爸爸　·　昨天':'身旁的爸爸',trainTime]];
  const before={pos:cam.position.clone(),quat:cam.quaternion.clone(),fov:cam.fov,hush:audio.hush};
  const eye=V(seatX,1.213,seatZ-.064);
  const target=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,V(-.04,3.118,-7.35),V(0,1,0)));
  const beside=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,V(-.42,1.118,seatZ-.125),V(0,1,0)));
  const via=V(seatX+.17,1.648,seatZ-.36);
  const notes=[62,69,74,76,78,76,74,69,64,69,73,74,76,73,69,66,67,74,78,81,83,81,78,74,67,71,76,79,78,74,69,66,62];
  let elapsed=0,last=-1,index=-1,spoken=-1,overlay;
  const finish=()=>{
    g.change('curtain');
    g.openModal(null);
    houseLights(g);
  };
  g.showActivity({
    show(){
      overlay=document.createElement('section');overlay.className='projected-film';overlay.tabIndex=-1;
      overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','最后一场放映');
      overlay.innerHTML='<button id="leaveSeat">起身　Esc</button><div aria-live="polite"><small></small><p></p></div><button id="filmSkip">跳到片尾　空格</button>';
      document.body.append(overlay);overlay.focus({preventScroll:true});
      overlay.querySelector('#leaveSeat').onclick=()=>g.closeActivity();
      overlay.querySelector('#filmSkip').onclick=finish;
      audio.hush=true;audio.set();
      audio.play('place');
    },
    key(e){
      if(!e.repeat&&e.code==='Space'){e.preventDefault();finish();}
    },
    tick(dt,draw){
      elapsed+=dt;
      const t=elapsed;
      if(t>=25.38){finish();return;}
      const light=range(t,.11,1.35),pan=g.opts.motion?range(t,0,1.87):1;
      cam.position.copy(before.pos).lerp(via,pan).lerp(eye,pan);
      cam.quaternion.slerpQuaternions(before.quat,target,pan);
      // Fit the whole gate on both ultrawide and portrait displays.
      const fit=2*Math.atan(.804/cam.aspect)*180/Math.PI;
      cam.fov=mix(before.fov,Math.max(43,fit),pan);
      cam.updateProjectionMatrix();
      if(last<.28&&t>=.28)playTape(audio,[1]);
      if(last<5.56&&t>=5.56)playTape(audio,[0]);
      const beat=Math.floor((t-1.86)/.558);
      if(beat!==index&&beat>=0&&beat<notes.length){
        index=beat;
        if(audio.music){
          audio.bell(notes[index],0,index%4?.055:.068);
          if(index%4===0)audio.tone(440*2**((notes[index]-81)/12),0,2.57,.063,'triangle',.152);
        }
      }
      const active=captions.findIndex(a=>t>=a[0]&&t<a[1]);
      if(active!==spoken){
        spoken=active;
        overlay.querySelector('div').hidden=active<0;
        overlay.querySelector('small').textContent=captions[active]?.[2]||'';
        overlay.querySelector('p').textContent=captions[active]?.[3]||'';
      }
      overlay.classList.toggle('rolling',t>2.8);
      // The audience sees the actual exported four-second tail. In the
      // silent cut he turns to ask from the next seat, in the present.
      const tail=t>=20.67;
      const look=range(t,12.57,14.44)*(1-range(t,18.35,20.28));
      const turn=tail&&!kept?1.36*range(t,21.82,22.65):look;
      if(tail&&!kept&&g.opts.motion)cam.quaternion.slerp(beside,range(t,22.27,23.74));
      overlay.style.setProperty('--fade',range(t,24.67,25.33));
      w.project(g.time+t,tail?(kept?-4:-3):t,light,turn);
      last=t;
      if(draw)g.draw();
    },
    destroy(){
      stopTape(audio);audio.hush=before.hush;audio.set();
      cam.position.copy(before.pos);cam.quaternion.copy(before.quat);cam.fov=before.fov;cam.updateProjectionMatrix();
      w.project(g.time,-1);overlay.remove();
    }
  });
}

export function makeCinema(){
  const w=auditorium();
  const q=chapter(w,{ourSeat:'四排七座',startFilm:'放映台',father:'爸爸',homeDoor:'回家'},
    ['星汐电影院　·　加映一场','爸已经在第四排坐好了。他把旁边那张票往我这边推了推。'],
    (a,id)=>a.projecting?
      [id,'爸在中间那片座位，穿了件奶油色的条纹毛衣。','沿右边的过道走到第四排。对准他右手边放着票的空椅，按 E 坐下。']:
      [id,'后排放着接到楼上放映机的遥控器。','看向入口旁桌上的橙色按钮。按 E 开始放映。']);
  q.spawn=cam=>{cam.position.set(1.524,1.625,7.35);cam.lookAt(.168,1.23,5.75);};
  q.speed=2.368;
  q.bind('startFilm',[-.19,1.221,6.373],[2.38,.692,.885,2.55],s=>s.leaf.projecting?click('查看放映台'):hand('按下放映键'),g=>{
    if(!g.change('project')){gameLine(g,'放映台','片子已经排好了。要坐到第四排才看得全。');return;}
    w.project(g.time,-1);
    g.audio.play('punch');g.audio.bell(81,.22,.09);g.audio.bell(76,.6,.071);
    g.display.shadows();
    gameLine(g,'爸爸朝我挥了挥手','「这儿！中间这两个座最好。我早就试过了。」',6);
  });q.both('startFilm');
  q.bind('father',[-.42,.96,seatZ],[.717,1.141,.81,2.15],click('和爸爸说话'),g=>{
    const a=g.state.leaf;
    gameLine(g,'爸爸',a.finished?'「要走了吗？我把灯打开。」':a.projecting?'「六座是我的。七座，票你拿好。」':'「后面那张桌子，摁一下，快回来。片头给你留着呢。」',5.55);
  });
  q.bind('ourSeat',[seatX,.743,seatZ],[.84,1.116,.846,2.3],s=>s.leaf.projecting?hand(s.leaf.finished?'再看一场':'放下椅子，坐到爸爸身边'):click('查看座位上的票'),g=>{
    if(!g.state.leaf.projecting){gameLine(g,'四排七座','票背面写着「先按放映，再下来坐」。');return;}
    screening(g);
  });q.both('ourSeat');
  for(const x of [-5.463,5.463]){
    q.bind(x<0?'homeDoor':'exitHall',[x,1.295,7.82],[2.02,2.55,.57,2.12],click('回到家里的书桌旁'),g=>g.transfer('backDesk'));
  }
  q.resets.push(s=>w.project(0,s.leaf.projecting?-1:-2));
  return w;
}

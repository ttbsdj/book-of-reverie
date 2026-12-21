import {PI,group,box,ring,ball,star,lit,glow} from './geometry.js';
import {inscription,note,gameLine} from './scenery.js';
import {platform} from './platform-progress.js';
import {click,hand} from './quest.js';
import {damp} from './motion.js';

export function stationSticker(g,joke){
  let root,peel,clue,start,removed=false,attempt=0;
  function pull(){
    if(removed||!g.change('peel'))return;
    removed=true;peel.remove();g.audio.play('page');
    clue.textContent='魔法书　「我的字有这么难看吗？」';
    root.querySelector('#openReal').tabIndex=0;root.querySelector('#openReal').focus({preventScroll:true});
  }
  function press(){
    if(!removed){
      g.audio.play('lock');clue.textContent=attempt++?'魔法书　「唔……别碰我刚粘好的右下角！」':'魔法书　「很好，我们回家吧。」';
    }else if(g.change('openPlatform')){
      g.closeActivity();g.audio.play('door');
      note(g,'二号站台的门开了');
    }
  }
  return {
    show(){
      root=document.createElement('section');
      root.className='scene-action';root.tabIndex=-1;root.setAttribute('role','dialog');root.setAttribute('aria-label','二号站台的门牌');
      root.innerHTML='<button class="actionExit">返回候车室</button><div class="sticker-wrap"><h2>二 号 站 台</h2>'+
        '<p>末班列车　·　潮汐号</p><div class="sticker-plate">'+
        '<button id="openReal" tabindex="-1">按 <kbd>E</kbd> 开门</button>'+
        '<div id="peel" role="button" tabindex="0" aria-label="按 E 放弃，拖动纸角或按方向键揭开">按 <kbd>E</kbd> 放弃</div></div>'+
        '<p aria-live="polite" id="stickerClue">魔法书　「你看，车站都这么说了。」</p></div>';
      document.body.append(root);root.focus({preventScroll:true});
      root.querySelector('.actionExit').onclick=()=>g.closeActivity();
      root.querySelector('#openReal').onclick=press;
      peel=root.querySelector('#peel');clue=root.querySelector('#stickerClue');
      peel.onpointerdown=e=>{
        if(e.button!==0)return;
        start=[e.clientX,e.clientY];peel.classList.add('held');
        peel.setPointerCapture(e.pointerId);
      };
      peel.onpointermove=e=>{
        if(!start)return;
        const x=e.clientX-start[0],y=e.clientY-start[1];
        peel.style.transform='translate('+x+'px,'+y+'px) rotate('+(x*.102-4)+'deg)';
        if(Math.hypot(x,y)>Math.min(92,peel.clientWidth*.26))pull();
      };
      const release=()=>{
        start=null;peel.style.transform='';peel.classList.remove('held');
      };
      peel.onpointercancel=release;
      peel.onpointerup=()=>{if(!removed)press();release();};
      if(joke)press();
    },
    key(e){
      if(e.repeat)return;
      if(e.code==='KeyE'){e.preventDefault();press();}
      else if(e.code==='Enter'&&document.activeElement===peel){e.preventDefault();press();}
      else if(e.code.startsWith('Arrow')){e.preventDefault();pull();}
    },
    destroy(){root?.remove();}
  };
}

// A second layer, once the bolts have caught. The gate itself stays
// open. Both faces of the label can still be reached from either side.
function looseWord(g){
  let root,tag,begin;
  const take=()=>{
    if(!g.change('liftVerb'))return;
    g.closeActivity();g.audio.play('page');
    gameLine(g,'魔法书','我只教过你揭上面那层吧？下面那张写的可是一件能做的事。');
  };
  return {
    show(){
      root=document.createElement('section');root.className='scene-action';root.tabIndex=-1;
      root.innerHTML='<button class="actionExit">离开门边</button><div class="sticker-wrap"><h2>二 号 站 台</h2>'+
        '<p>铜闩牢牢抵住了门扇。</p><div class="sticker-plate"><span>按 <kbd>E</kbd>　　　</span>'+
        '<button id="secondPeel" aria-label="开门，拖动纸条或按方向键">开门</button></div><p id="wordHint" aria-live="polite">木牌的边缘，又翘起了一小块。</p></div>';
      document.body.append(root);root.focus({preventScroll:true});
      root.querySelector('.actionExit').onclick=()=>g.closeActivity();
      tag=root.querySelector('#secondPeel');
      tag.onpointerdown=e=>{
        if(e.button!==0)return;
        tag.setPointerCapture(e.pointerId);begin=[e.clientX,e.clientY];
      };
      tag.onpointermove=e=>{
        if(!begin)return;
        const dx=e.clientX-begin[0],dy=e.clientY-begin[1];
        tag.style.transform='translate('+dx+'px,'+dy+'px) rotate('+(-dx*.17)+'deg)';
        if(Math.hypot(dx,dy)>Math.min(65,tag.clientWidth*.47))take();
      };
      tag.onpointerup=tag.onpointercancel=()=>{
        begin=null;tag.style.transform='';
        root.querySelector('#wordHint').textContent='门已经开着。纸角下面，是另一层胶。';
      };
    },
    key(e){
      if(e.code.startsWith('Arrow')){e.preventDefault();take();}
      if(e.code==='KeyE')root.querySelector('#wordHint').textContent='铜闩不会松动。纸角露出了一点白边。';
    },
    destroy(){root?.remove();}
  };
}
export function stationDoor(q){
  const w=q.w,x=-4.559;
  const panels=[];
  for(const side of [-1,1]){
    const b=group(w.scene,x,0,side*.573,-PI/2);
    box(b,'walnut',0,1.358,0,1.137,2.716,.151,.013);
    box(b,'teal',0,1.364,0,1.018,2.501,.164,.017);
    for(const height of [.235,1.085,2.434])box(b,'gold',0,height,0,1.011,.045,.179);
    box(b,'marine',0,1.81,0,.963,1.268,.183);
    ring(b,'gold',0,.676,.106,.266,.031);
    star(b,'antique',0,.677,.105,.241,.28,6);
    ball(b,'polished',-.422*side,1.046,.13,.063);
    panels.push(b);
  }
  const sign=group(w.scene,x-.109,1.653,0,-PI/2);
  inscription(sign,'按 E 开门',0,0,.05,1.726,.52);
  const sticker=inscription(sign,'按 E 放弃',0,0,.061,1.531,.401,0,{ink:'#582927',paper:'#ffe7ab',border:false});
  const shine=glow(sign,0,0,.146,1.637,'#ffe6b3',.155);
  w.solid(x,0,.177,2.313);
  const bar=w.blocks.at(-1);
  q.bind('exitSign',[x-.144,1.341,0],[.473,2.762,2.237,2.633],s=>platform(s).stage===13?hand('放弃'):platform(s).stage===14?hand('开门'):click('查看站台门'),(g,key)=>{
    const i=platform(g.state).stage;
    if(i===13)g.showActivity(stationSticker(g,key==='E'));
    else if(i===14){
      if(key==='E'&&g.change('openPlatform')){g.audio.play('door');note(g,'二号站台的门开了');}
      else note(g,'按 E 开门');
    }else gameLine(g,'二号站台','门闩接在广播线上。等候开门的提示音，却什么都听不到。');
  },s=>platform(s).stage<15);
  q.both('exitSign');
  const loose=group(w.scene,x,1.651,1.869,-PI/2),words=[];
  box(loose,'walnut',0,0,0,1.368,.464,.223,.021);
  for(const k of [-1,1]){
    const face=group(loose,0,0,k*.117,k===1?0:PI);
    inscription(face,'按 E　　　 ',0,0,0,1.323,.411);
    const strip=inscription(face,'开门',.226,.01,.015,.649,.32,0,{paper:'#fff0b9',ink:'#663e28'});
    words.push(strip);
  }
  q.bind('verbSign',[x,1.65,1.869],[.52,.636,1.472,3.11],click('站台门的木牌'),g=>{
    if(platform(g.state).verb)gameLine(g,'门闩','门已经固定了，木牌上只剩了一个按键。');
    else g.showActivity(looseWord(g));
  },s=>platform(s).stage>=15&&platform(s).stage<18);
  q.both('verbSign');
  const sync=(s,dt,t=0)=>{
    const i=platform(s).stage;
    loose.visible=i>=15&&i<18;
    words.forEach(o=>{o.visible=!platform(s).verb;o.rotation.z=-.044+.04*sinus(t);});
    bar.disabled=i>=15;sign.visible=i===13||i===14;sticker.visible=i===13;
    sticker.rotation.z=.063+.026*sinus(t);
    for(const [n,b] of panels.entries())b.position.z=damp(b.position.z,(n?1:-1)*(bar.disabled?1.866:.573),6.8,dt);
    loose.position.z=panels[1].position.z;
  };
  const sinus=t=>Math.sin(t*9.557)*Math.max(0,Math.cos(t*1.74))**7;
  q.resets.push(s=>sync(s,10));
  q.frames.push((g,dt)=>sync(g.state,dt,g.time));
}

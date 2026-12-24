import {riverWorld} from './river-world.js';
import {newTrip,advance,answer,depart,startReview,returnToDock,crossing,context,memories,ease,END,clamp} from './river-course.js';
import {gameLine} from './scenery.js';

const icons={
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
  left:'<path d="M14.5 5 7.5 12l7 7"/>',
  right:'<path d="m9.5 5 7 7-7 7"/>',
  guide:'<circle cx="12" cy="12" r="9"/><path d="M12 16v.2m-2.5-7.1a2.64 2.64 0 1 1 4.4 2L12 12.5v.65"/>',
  sound:'<path d="M4 9h4l5-4v14l-5-4H4zm12.5-1a6 6 0 0 1 0 8m2.7-10.7a9.5 9.5 0 0 1 0 13.4"/>',
  mute:'<path d="M4 9h4l5-4v14l-5-4H4zm12-.8 6 7.6m0-7.6-6 7.6"/>',
  back:'<path d="M7 6 3 10l4 4M3 10h10a5 5 0 1 1 0 10H9"/>',
  wave:'<path d="M2 9q2.5-3 5 0t5 0 5 0 5 0M2 15q2.5-3 5 0t5 0 5 0 5 0"/>'
};
function icon(name){
  return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
}
const button=(id,caption,kind='')=>'<button type="button" data-cmd="'+id+'" class="rv-btn '+kind+'">'+caption+'</button>';
const tool=(id,symbol,tip)=>'<button type="button" class="rv-tool" data-cmd="'+id+'" title="'+tip+'" aria-label="'+tip+'">'+icon(symbol)+'</button>';
const how='<div class="rv-controls"><span><kbd>A</kbd><kbd>D</kbd> 左右掌舵</span><span><kbd>右键</kbd> 拖动环顾</span></div>';
const hp='小船会顺着水流前进。绕开礁石、浮木和漩涡。';
const digits=['一','二','三'];

// One controller for the book in the regular game and the standalone ride.
// Neither the answers nor the changing scenery are saved before docking.
export function voyage(g,solo=false,onExit=null){
  const standalone=solo&&!onExit;
  const returnText=onExit?'返回选关':'回图书馆';
  const q=newTrip(),state={paused:false,prompt:'',slow:false,peekX:0,peekY:0,lookX:0,lookY:0};
  const keys=new Set(),holds=new Map();
  const root=document.createElement('section');
  root.className='rv-root';root.setAttribute('role','dialog');root.setAttribute('aria-label','渡河');
  root.tabIndex=-1;
  const frames=[null,null,null];
  let world,overlay,caption,screen='',progress,zone,detail,tint,bar,steerRow,ran=false,peek=null,finish='',dead=false;
  function silenceInput(){
    keys.clear();holds.clear();peek=null;
    state.slow=false;state.peekX=0;state.peekY=0;root.classList.remove('rv-looking');
    if(steerRow)for(const el of steerRow.children)el.classList.remove('press');
  }
  function muted(){
    const el=root.querySelector('[data-cmd=mute]');
    if(!el)return;
    el.innerHTML=icon(g.opts.muted?'mute':'sound');
    el.title=g.opts.muted?'打开声音':'静音';
    el.setAttribute('aria-label',el.title);
  }
  function draw(){
    if(dead||!world)return;
    world.draw(q,g.opts.motion,state.lookX,state.lookY);
    // Capture the actual moving view just once per quiet reach. It stays
    // local in memory and becomes the three frames of the restored paper reel.
    if(q.phase==='sail'){
      const i=memories.findIndex((m,j)=>!frames[j]&&q.s>=m.at-(j===1?32:22.6)&&q.s<m.at-10);
      if(i!==-1){
        const c=document.createElement('canvas'),w=g.display.renderer.domElement;
        const aspect=w.width/w.height;
        c.width=512;c.height=Math.min(640,Math.round(512/aspect));
        c.getContext('2d',{alpha:false}).drawImage(w,0,0,c.width,c.height);
        frames[i]=c;
      }
    }
  }
  function begin(){
    g.audio?.start();
    depart(q);screen='';g.last=0;sync();
  }
  function pause(p=true){
    if(q.phase==='ready'||q.phase==='ending')return;
    silenceInput();state.paused=p;state.prompt='';g.last=0;
    if(!p)g.audio?.start();
    sync();
  }
  function escape(){
    if(state.prompt){state.prompt='';sync();return true;}
    if(q.phase==='ready')return true;
    if(q.phase==='ending'){if(!standalone)leave();return true;}
    if(q.phase==='review'&&!state.paused){backReview();return true;}
    pause(!state.paused);return true;
  }
  function restart(){
    silenceInput();world.dispose();world=null;
    Object.assign(q,newTrip());frames.fill(null);state.prompt='';state.paused=false;
    state.lookX=state.lookY=0;ran=false;finish='';
    world=riverWorld(g.display,q.marks);
    if(!standalone)begin();else sync();
    draw();g.last=0;
  }
  function leave(){
    if(standalone||dead)return;
    if(onExit){onExit();return;}
    g.closeActivity();
    if(ran)gameLine(g,'远帆站','船靠岸了。我把那条接了又接的河卷起来。卷到最后，竟有我手腕那么粗。',6.82);
  }
  function quiz(id){
    if(q.phase!=='quiz'||state.paused||q.age<.16)return;
    const ok=answer(q,id);
    if(ok&&q.phase==='ending'){
      ran=solo||!!g.change(crossing(q));
      if(!ran)finish='这次航行没有写入进度。请回到图书馆重新打开第二本书。';
    }
    sync();
  }
  function backReview(){
    if(q.phase!=='review')return;
    returnToDock(q);sync();draw();
  }
  function command(id){
    if(dead)return;
    switch(id){
      case 'go':begin();break;
      case 'pause':pause();break;
      case 'resume':pause(false);break;
      case 'mute':g.action('audio');muted();break;
      case 'full':g.toggleFullscreen();break;
      case 'restart':case 'exit':state.prompt=id;sync();break;
      case 'stay':state.prompt='';sync();break;
      case 'restartYes':case 'again':restart();break;
      case 'exitYes':case 'leave':leave();break;
      case 'review':startReview(q);sync();draw();break;
      case 'return':backReview();break;
      default:
        if(/^pick[012]$/.test(id))quiz(Number(id.slice(-1)));
        if(/^reel[012]$/.test(id)&&q.phase==='ending'){startReview(q,Number(id.slice(-1)));sync();draw();}
        break;
    }
  }
  function pauseHTML(){
    if(state.prompt)return '<section class="rv-card"><div class="rv-kicker">小页</div><h2>'+
      (state.prompt==='exit'?(onExit?'先返回选关吗？':'先回图书馆吗？'):'重新从上游出发？')+
      '</h2><p>'+(state.prompt==='exit'?(onExit?'重游进度不会写入主线存档。':'填好的书还在。下次上船时，会从上游重新出发。'):'这一趟的进度会清空，沿岸的景物也可能发生变化。')+'</p><div class="rv-row">'+
      button('stay','留在这里','bright')+button(state.prompt+'Yes',state.prompt==='exit'?returnText:'重新出发')+'</div></section>';
    return '<section class="rv-card"><div class="rv-kicker">渡 河　 /　'+context(q.s)+'</div><h2>在水上歇一会儿</h2><p>'+hp+'</p>'+how+
      '<p class="rv-aside">也可以按 ← → 或按住画面两侧掌舵。按住空格可减速。<br>按 Esc 暂停或继续，F11 切换全屏。</p><div class="rv-row">'+
      button('resume',q.arrived?'继续回想':'继续航行','bright')+button('restart','重新出发')+
      (standalone?'':button('exit',returnText))+'</div></section>';
  }
  function storyHTML(){
    const i=q.phase==='review'?q.review:q.question,m=memories[i];
    if(q.phase==='ready')return '<section class="rv-arrival">'+
      '<div class="rv-kicker">梦隙之书　·　珊瑚图书馆</div><h1>去往彼岸</h1><p>“小满，你还记得这条河吗？你拿胶带接了好几张纸呢。”</p>'+
      '<div class="rv-intro">'+button('go','启 航　'+icon('right'),'bright')+how+'</div></section>';
    if(q.phase==='quiz')return '<section class="rv-desk"><div class="rv-kicker">小页　 ·　渡口　 /　第'+digits[i]+'问</div>'+
      '<div class="rv-question">'+m.question+'</div><div class="rv-options">'+
      q.choices[i].map((id,j)=>button('pick'+id,'<span>'+(j+1)+'</span>'+m.items[id])).join('')+
      '</div>'+button('review',icon('back')+'倒回去看看','text')+'</section>';
    if(q.phase==='miss')return '<section class="rv-desk"><div class="rv-kicker">小页　·　'+m.name+'</div>'+
      '<div class="rv-question">咦，我记得好像不太一样。再放一遍吧？</div>'+
      button('review',icon('back')+'再看这一段','bright')+'</section>';
    if(q.phase==='review')return '<div class="rv-reprise"><div class="rv-kicker">回 望　 /　'+m.name+'</div>'+
      button('return','回到渡口　'+icon('right'))+'</div>';
    if(q.phase==='ending')return '<section class="rv-desk rv-end"><div class="rv-kicker">远帆　 /　'+(ran?'已点亮':'未写入')+'</div>'+
      (ran?'<div class="rv-reel"></div><p>最初的画上，两岸只隔着一道折痕。后来，我把它剪开，往中间接了一张又一张。<br>胶带边上还有一行小字，是九岁的我写给自己的。</p>'+
      '<div class="rv-question">“明天接着画。爸爸还想再坐一趟。”</div>':'<p>'+finish+'</p>')+
      (standalone?button('again','再乘一次','bright'):button('leave',onExit?'返回选关':'回到图书馆','bright'))+'</section>';
    return '';
  }
  function sync(){
    if(dead||!overlay)return;
    const key=[q.phase,q.question,state.paused,state.prompt].join(':');
    if(screen!==key){
      screen=key;silenceInput();
      overlay.innerHTML=state.paused?pauseHTML():storyHTML();
      const reel=overlay.querySelector('.rv-reel');
      if(reel&&frames.every(Boolean)){
        frames.forEach((frame,i)=>{
          const el=document.createElement('button');el.type='button';el.dataset.cmd='reel'+i;
          el.setAttribute('aria-label','重看这段航程 · '+memories[i].name);
          el.title='重看'+memories[i].name;
          el.append(frame);reel.append(el);
        });
      }
      root.dataset.mode=state.paused?'pause':q.phase;
      overlay.hidden=!overlay.innerHTML;
      const moving=q.phase==='sail'||q.phase==='hit';
      zone.hidden=!(moving&&!state.paused);
      bar.hidden=state.paused;
      root.querySelector('[data-cmd=pause]').hidden=q.phase==='ready'||q.phase==='ending';
      steerRow.hidden=state.paused||q.phase!=='sail';
      root.focus({preventScroll:true});
      muted();
    }
    const message=(v,extra='')=>{
      if(caption.innerHTML!==v)caption.innerHTML=v;
      caption.hidden=!v;caption.className='rv-caption '+extra;
    };
    if(state.paused){message('');tint.style.opacity=0;return;}
    detail.textContent=context(q.s);
    progress.style.transform='scaleX('+q.s/END+')';
    let fade=0;
    if(q.phase==='hit'){
      fade=ease(.35,1.29,q.age)*.98;
      message(q.hit.kind==='whirl'?'水流卷住船了。离漩涡中心再远一点。':q.hit.kind==='log'?'碰到浮木了。试着绕过树梢。':'碰到礁石了。提早一点转向吧。','rv-bump');
    }else if(q.phase==='sail'){
      fade=q.bumps?1-ease(0,.65,q.age):0;
      if(!q.bumps&&q.age<5.8)message('<b>小船会自动前进</b>　A / D 掌舵　·　右键拖动环顾');
      else if(!q.bumps&&q.s<30.1)message('避开礁石和浮木，留意旋转的水花。');
      else if(q.s>42&&q.s<56)message('漩涡会把船往里拉。避开深色的中心。');
      else message('');
    }else if(q.phase==='dock'){
      if(q.age>1.3)message('小页　“船到啦。还记得咱们一路看见了什么吗？”');
      else message('');
    }else message('');
    tint.style.opacity=String(fade);
  }

  function pointerStart(e){
    if(state.paused||q.phase!=='sail'||e.target.closest('button[data-cmd]'))return;
    if(e.button===2){
      e.preventDefault();root.setPointerCapture(e.pointerId);
      root.classList.add('rv-looking');peek={id:e.pointerId,x:e.clientX,y:e.clientY};return;
    }
    if(e.button!==0)return;
    const el=e.target.closest('[data-hold]'),at=e.clientX/Math.max(1,innerWidth);
    const action=el?.dataset.hold||(at<.4?'left':at>.6?'right':'');
    e.preventDefault();root.setPointerCapture(e.pointerId);
    holds.set(e.pointerId,{action,free:!el});
  }
  function drag(e){
    if(peek?.id===e.pointerId){
      state.peekX=clamp((e.clientX-peek.x)*.003,-.995,.995);
      state.peekY=clamp((peek.y-e.clientY)*.002,-.43,.316);
    }else if(holds.get(e.pointerId)?.free){
      const ratio=e.clientX/Math.max(1,innerWidth);
      holds.get(e.pointerId).action=ratio<.4?'left':ratio>.6?'right':'';
    }
  }
  function pointerEnd(e){
    holds.delete(e.pointerId);
    if(peek?.id===e.pointerId){
      state.peekX=state.peekY=0;peek=null;root.classList.remove('rv-looking');
    }
  }
  function show(){
    root.innerHTML='<div class="rv-skyline"></div><div class="rv-zone">'+icon('wave')+
      '<div><strong></strong><div class="rv-track"><i></i></div></div></div>'+
      '<nav class="rv-bar">'+tool('mute','sound','静音')+tool('full','full','切换全屏')+tool('pause','pause','暂停　Esc')+'</nav>'+
      '<div class="rv-wash"></div><div class="rv-caption" role="status"></div><div class="rv-panels" aria-live="polite"></div>'+
      '<div class="rv-holds"><button data-hold="left" aria-label="向左掌舵">'+icon('left')+'<span>A</span></button>'+
      '<button data-hold="slow" aria-label="按住减速">减速</button><button data-hold="right" aria-label="向右掌舵"><span>D</span>'+icon('right')+'</button></div>';
    const get=name=>root.querySelector('.rv-'+name);
    overlay=get('panels');bar=get('bar');zone=get('zone');detail=zone.querySelector('strong');
    tint=get('wash');caption=get('caption');progress=get('track').firstChild;steerRow=get('holds');
    root.addEventListener('click',e=>{
      const op=e.target.closest('button[data-cmd]');
      if(op)command(op.dataset.cmd);
    });
    root.addEventListener('contextmenu',e=>e.preventDefault());
    root.addEventListener('pointerdown',pointerStart);
    root.addEventListener('pointermove',drag);
    for(const t of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(t,pointerEnd);
    document.body.append(root);
    world=riverWorld(g.display,q.marks);
    if(standalone)sync();else begin();
    draw();g.last=0;
  }
  function key(e){
    const c=e.code;
    if(c==='Tab')return;
    if(e.target?.closest?.('button[data-cmd]')&&['Enter','Space'].includes(c)&&
        (state.paused||q.phase!=='sail'))return;
    if(['KeyA','KeyD','KeyS','KeyE','KeyP','KeyH','ArrowLeft','ArrowRight','ArrowDown','Enter','NumpadEnter','Space','KeyR','Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].includes(c))e.preventDefault();
    if(e.repeat)return;
    const ok=['KeyE','Enter','NumpadEnter','Space'].includes(c);
    if(c==='KeyP'||c==='KeyH'){if(!['ready','ending'].includes(q.phase))escape();return;}
    if(state.paused){
      if(ok&&!state.prompt)pause(false);
      return;
    }
    if(q.phase==='sail'){keys.add(c);return;}
    if(q.phase==='ready'&&ok){begin();return;}
    if(q.phase==='review'&&ok){backReview();return;}
    if(q.phase==='miss'&&(ok||c==='KeyR')){command('review');return;}
    if(q.phase==='quiz'){
      if(c==='KeyR'){command('review');return;}
      if(/^(Digit|Numpad)[123]$/.test(c))quiz(q.choices[q.question][Number(c.slice(-1))-1]);
      return;
    }
    if(q.phase==='ending'&&ok&&q.age>.41)command(standalone?'again':'leave');
  }
  function tick(dt,render=true){
    if(dead||state.paused)return;
    const held=which=>[...holds.values()].some(a=>a.action===which);
    const left=keys.has('KeyA')||keys.has('ArrowLeft')||held('left'),right=keys.has('KeyD')||keys.has('ArrowRight')||held('right');
    state.slow=keys.has('Space')||keys.has('KeyS')||keys.has('ArrowDown')||held('slow');
    if(render){
      for(const el of steerRow.children)el.classList.toggle('press',({left,right,slow:state.slow})[el.dataset.hold]);
    }
    const k=1-Math.exp(-dt*8.4);
    state.lookX+=(state.peekX-state.lookX)*k;
    state.lookY+=(state.peekY-state.lookY)*k;
    const phase=q.phase;
    advance(q,dt,Number(right)-Number(left),state.slow);
    if(render||q.phase!==phase)sync();
    if(render)draw();
  }
  const api={show,key,keyup:e=>keys.delete(e.code),tick,escape,draw(){sync();draw();},
    blur(){if(q.phase==='sail'||q.phase==='hit'||q.phase==='dock')pause(true);else silenceInput();},
    destroy(){
      if(dead)return;
      dead=true;silenceInput();root.remove();world?.dispose();world=null;
    }};
  if(__TEST__){api.q=q;api.state=state;}
  return api;
}
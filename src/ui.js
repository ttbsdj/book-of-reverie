import { AREAS,colors } from './story.js';
import { sea,districts,sigils } from './sea-progress.js';
import { clamp } from './motion.js';
import {depths,plates,knownDigits} from './dossiers.js';
import {thread} from './thread.js';

export const $ = id=>document.getElementById(id);
const hide=(id,b=true)=>{$(id).hidden=b;};
function put(id,str){const n=$(id);if(n.textContent!==str)n.textContent=str;}
function reveal(el){el.animate?.([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});}
const storageKey=k=>'reverie.v1.'+(__STORY_PREVIEW__?'story-preview.'+k:__TOUR_PREVIEW__?'tour.'+k:__STATION_PREVIEW__&&k==='save'?'station-preview':k);
export const storage={
  read(k){try{return localStorage.getItem(storageKey(k));}catch{return null;}},
  write(k,v){try{localStorage.setItem(storageKey(k),JSON.stringify(v));return true;}catch{return false;}}
};
export function loadPrefs(){
  const opts={volume:48,sensitivity:100,music:true,guides:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,quality:'high',muted:false};
  try{
    const s=JSON.parse(storage.read('prefs'));
    for(const [k,v] of Object.entries(opts))if(s && typeof s[k]===typeof v)opts[k]=s[k];
    opts.volume=clamp(opts.volume,0,100);opts.sensitivity=clamp(opts.sensitivity,30,210);
    if(!['high','medium','low'].includes(opts.quality))opts.quality='high';
  }catch{}
  return opts;
}
export class Interface {
  constructor(opts,action,onPref) {
    this.noticeUntil=0;this.inspectUntil=0;this.titleUntil=0;this.tipUntil=0;
    this.opts=opts;
    document.querySelectorAll('button[data-do]').forEach(btn=>btn.addEventListener('click',()=>{
      btn.blur();
      action(btn.dataset.do);
    }));
    $('chapterList').addEventListener('click',event=>{
      const button=event.target.closest('button[data-area]');
      if(button)action('replay',button.dataset.area);
    });
    hide('retainChapters',__STATION_PREVIEW__);
    for(const key of ['volume','sensitivity','quality','music','motion','guides']){
      const el=$(key);
      const check=el.type==='checkbox';
      if(check)el.checked=opts[key];else el.value=opts[key];
      el.addEventListener('input',()=>{
        opts[key]=check?el.checked:el.type==='range'?el.valueAsNumber:el.value;
        if(key==='volume')opts.muted=false;
        this.syncPrefs();onPref(key);
      });
    }
    document.addEventListener('fullscreenchange',()=>this.syncPrefs());
    if(window.reverieDesktop){
      hide('quitButton',false);
      put('captureNote','请保持游戏窗口在前台，点击下方按钮继续。');
      const update=active=>{this.nativeFullscreen=active;this.syncPrefs();};
      window.reverieDesktop.listen(update);
      window.reverieDesktop.fullscreen().then(update);
    }else {
      if(!document.fullscreenEnabled)hide('fullButton');
      document.querySelector('#controls .note').innerHTML='窗口试玩版不锁定鼠标，移出画面可以操作其他窗口。<br>用方向键可继续转身。独立版可用鼠标连续转向。<br>走近物品，把屏幕中央的准星对准它。';
    }
    hide('filmFull',$('fullButton').hidden);
    this.syncPrefs();
  }
  syncPrefs(){
    const o=this.opts;
    put('volValue',o.volume+'%');put('sensValue',o.sensitivity+'%');
    $('volume').value=o.volume;$('quality').value=o.quality;
    $('speakerIcon').setAttribute('href',o.muted||!o.volume?'#mute':'#speaker');
    const full=this.nativeFullscreen||document.fullscreenElement;
    $('fullIcon').setAttribute('href',full?'#shrink':'#full');
    $('filmFullIcon').setAttribute('href',full?'#shrink':'#full');
    $('fullButton').title=full?'切换到窗口 (F11)':'全屏显示 (F11)';
  }
  error(msg){
    hide('load',false);put('loadingMsg',msg);hide('reload',false);
    document.querySelector('.loadingBar').hidden=true;
  }
  screen(phase,save) {
    this.phase=phase;document.body.dataset.phase=phase;
    hide('prologue');
    for(const [id,p] of [['load','loading'],['title','title'],['intro','intro'],['hud','play'],['transfer','transfer'],['springScene','spring']])hide(id,p!==phase);
    hide('quick',phase!=='title');
    this.clear();
    if(phase==='title'){
      put('playCaption',save?.area==='dawn'&&save.leaf.finished?'重温尾声':save?'继续旅程':'开始游戏');
      hide('new',!save);
      put('saveLabel',save?'上次停留　'+(save.area==='ocean'?districts[sea(save).zone]:AREAS[save.area].name):'序章　晨光卧室');
    }
  }
  modal(panel,brief) {
    const leaving=!$('chapters').hidden;
    $('title').inert=!!panel;
    hide('overlay',!panel||panel==='rites'||panel==='archive'||panel==='activity'||panel==='film');
    if(panel)put('pausedAt',brief||'');
    document.body.classList.toggle('modal',!!panel);
    for(const el of document.querySelectorAll('#overlay .sheet'))el.hidden=panel!==el.id;
    hide('quick',!((!panel&&this.phase==='title')||panel==='pause'));
    if(panel==='chapters'){
      $('overlay').scrollTop=0;
      $('chapterList').scrollTop=0;
      ($('chapterList').firstElementChild||$('chapters').querySelector('.back')).focus({preventScroll:true});
    }else if(leaving&&!panel)$('selectChapter').focus({preventScroll:true});
  }
  chapters(visited,save){
    put('chapterNote',__TOUR_PREVIEW__?'全关卡试玩　·　选关不存档。后面的地点含剧情揭示。':visited.length?'从所选地点的开头重玩。重玩不存档，也不会解锁新地点。':'还没有留下足迹。开始游戏后，来过的地方会记录在这里。');
    const art={
      harbour:'M18 3V6M3 19C3 1 33 1 33 19Q26 14 23 19Q18 14 13 19Q8 14 3 19ZM18 17V29Q18 36 12 31',
      theatre:'M4 31V5H32V31H26L29 21Q20 15 18 5Q16 15 7 21L10 31ZM7 21H4M32 21H29M13 27L18 20L23 27L18 32Z',
      snow:'M18 2V34M4 10L32 26M4 26L32 10M13 6L18 11L23 6M13 30L18 25L23 30M5 16L11 14L10 8M25 28L25 22L31 20',
      press:'M6 23H3V12H33V23H30M9 15V4H27V15M8 19H28V32H8ZM13 23H23M13 27H20',
      dawn:'M3 24H33M8 24Q18 3 28 24M18 4V10M6 10L10 14M30 10L26 14M6 29H30M14 33H22',
      room:'M18 10Q12 7 8 12C3 21 12 31 15 30L18 29L21 30C25 31 33 21 28 12Q25 7 18 10ZM18 12Q18 5 13 4M19 8Q20 2 27 3Q26 8 19 8ZM12 14Q10 15 10 18',
      garden:'M18 2V7M7 20C10 18 7 7 18 7S26 18 29 20ZM8 16H28M15 21Q18 26 21 21M18 24V26L21 29L18 34L15 29L18 26M3 12L5 14M33 12L31 14',
      forest:'M18 3L26 14L23 15L30 24L18 33L6 24L13 15L10 14ZM18 3V33M13 15L18 19L23 15M6 24L18 27L30 24',
      house:'M3 18L18 5L33 18M8 15V29H28V15M14 29V23A4 4 0 0 1 22 23V29M18 12L21 15L18 18L15 15Z',
      station:'M4 9H32V14C27 14 27 22 32 22V27H4V22C9 22 9 14 4 14ZM23 10V13M23 17V19M23 23V26M12 15H19M12 20H16',
      tunnel:'M7 4H29M10 4C10 13 14 14 18 18C22 14 26 13 26 4M7 32H29M10 32C10 23 14 22 18 18C22 22 26 23 26 32M12 11H24M13 29L18 25L23 29Z',
      ocean:'M18 3V27M14 8L18 3L22 8M8 8V13A10 10 0 0 0 28 13V8M5 12L8 8L11 12M25 12L28 8L31 12M4 30Q8 26 12 30T20 30T28 30L32 31'
    };
    $('chapterList').replaceChildren(...visited.map(area=>{
      const row=$('chapterLeaf').content.firstElementChild.cloneNode(true);
      row.dataset.area=area;
      const sub=__TOUR_PREVIEW__&&area.startsWith('sea-');
      row.querySelector('path').setAttribute('d',art[sub?'ocean':area]);
      row.querySelector('.leaf-part').textContent=sub?'海底':AREAS[area].chapter.split('　')[0].replaceAll(' ','');
      row.querySelector('b').textContent=sub?districts[area.slice(4)]:AREAS[area].name;
      row.querySelector('.leaf-last').hidden=save?.area!==area;
      return row;
    }));
  }
  clear(){
    this.noticeUntil=0;this.inspectUntil=0;this.titleUntil=0;
    for(const id of ['notice','inspect','arrive','marker','offscreen','prompt'])hide(id);
    this.prompt(null);
    $('tips').style.opacity='0';
  }
  eye(amount) {
    hide('eyes',amount>=.999);
    $('eyes').style.setProperty('--eye',Math.max(.01,amount*113).toFixed(3)+'%');
  }
  speak(who,text,i,n) {
    const el=$('dialogue');el.hidden=!who;
    if(!who)return;
    put('who',who);put('words',text);$('lineDots').replaceChildren();
    for(let j=0;j<n;j++){
      const dot=document.createElement('i');dot.classList.toggle('now',j===i);$('lineDots').append(dot);
    }
    reveal(el);
  }
  enter(s,t,hints=true,announce=false) {
    this.screen('play');this.goal(s);
    this.tipUntil=hints?t+14:0;
    if(announce){
      this.titleUntil=t+4;
      const n=$('arrive');n.querySelector('h2').textContent=s.area==='ocean'?districts[sea(s).zone]:AREAS[s.area].name;
      n.querySelector('.chapter').textContent=AREAS[s.area].chapter;
      n.hidden=false;
    }
  }
  goal(s){
    const a=AREAS[s.area];put('areaNum',a.number);put('areaName',s.area==='ocean'?districts[sea(s).zone]:a.name);
    hide('senseTip',!s.leaf&&!['station','ocean'].includes(s.area)&&(s.area!=='forest'||!s.feather||s.shards===31));
    $('senseTip').lastChild.textContent='分层提示';
    hide('timeGauge',s.area!=='tunnel');
    hide('seaKit',s.area!=='ocean');
    if(s.area==='ocean'){
      const a=sea(s);
      $('seaLights').innerHTML=sigils.map((name,i)=>'<div class="'+(a.seals&1<<i?'bright':'')+'"><span>✦</span>'+name+'</div>').join('');
    }
    if(s.area==='tunnel'){
      const marks=knownDigits(s);
      $('timeDigits').innerHTML=marks.map((d,i)=>'<span class="'+(d==='·'?'':'lit')+'"><small>'+plates[i]+'</small>'+d+'</span>').join('');
      $('depthMarks').innerHTML=depths.map((d,i)=>'<i class="'+(marks[i]==='·'?'':'lit')+'" style="top:'+d/72*100+'%">'+plates[i]+'</i>').join('');
      this.depth(s.depth,false);
    }
    put('goal',a.goal(s)[1]);put('question',thread(s)[0]);reveal($('quest'));
    const rack=$('shards');rack.hidden=s.area!=='forest'||s.complete;
    if(!rack.hidden){
      rack.replaceChildren(...colors.map((color,i)=>{
        const n=document.createElement('i');
        if(s.unsealed&(1<<i)){n.style.setProperty('--gem',color);n.className=s.shards&(1<<i)?'found':'unsealed';}
        return n;
      }));
      if(s.key||!s.feather){const n=document.createElement('span');n.textContent=!s.feather?'缺少引路羽':s.unlocked?'树屋已开启':'水晶钥匙';rack.append(n);}
    }
  }
  depth(d,up){
    put('depthRead',d.toFixed(1)+' m');
    $('depthCursor').style.top=d/72*100+'%';
    put('floatState',d>=71.99?'抵达底部':d<.01?'隧道顶端':up?'上升中':'下落中');
  }
  feedback(text,t,ttl=2.3) {
    this.noticeUntil=t+ttl;hide('notice',false);$('notice').querySelector('span').textContent=text;reveal($('notice'));
  }
  describe(title,body,t,seconds=4.2,imprint=null) {
    this.inspectUntil=t+seconds;
    const name=$('inspectName');name.textContent=title;
    if(imprint){
      const ink=document.createElement('span');
      ink.className='imprint';ink.style.color=imprint.color;
      ink.textContent='✦'.repeat(imprint.stars);
      name.append(ink);
    }
    put('inspectText',body);hide('inspect',false);reveal($('inspect'));
  }
  prompt(p){
    const state=p?.join('|')||'';
    if(this.lastPrompt===state)return;
    this.lastPrompt=state;$('cross').classList.toggle('focus',!!p);
    hide('prompt',!p);
    if(p){put('actionKey',p[0]);put('actionLabel',p[1]);reveal($('prompt'));}
  }
  mark(cam,pt,label,showDistance=true){
    const marker=$('marker'), arrow=$('offscreen');
    if(!pt){marker.hidden=true;arrow.hidden=true;return;}
    const v=pt.clone().applyMatrix4(cam.matrixWorldInverse);
    const front=v.z<-.02;
    const p=pt.clone().project(cam);
    const x=innerWidth*(1+p.x)*.5, y=innerHeight*(1-p.y)*.5;
    const within=front&&x>51&&x<innerWidth-51&&y>94&&y<innerHeight-56;
    marker.hidden=!within;arrow.hidden=within;
    if(within){
      marker.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      const d=pt.distanceTo(cam.position);
      const text=showDistance&&d>2.26?d.toFixed(1)+' m':'';
      if(marker.lastElementChild.textContent!==text)marker.lastElementChild.textContent=text;
    }else{
      const behind=!front;
      const angle=behind?(v.x>=0?0:Math.PI):Math.atan2(-v.y,v.x);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const r=Math.min((innerWidth/2-54)/Math.max(.001,Math.abs(dx)),(innerHeight/2-85)/Math.max(.001,Math.abs(dy)));
      const sx=innerWidth/2+dx*r, sy=innerHeight/2+dy*r;
      arrow.style.transform='translate3d('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px,0)';
      arrow.firstElementChild.style.transform='rotate('+angle.toFixed(4)+'rad)';
      if(arrow.lastElementChild.textContent!==label)arrow.lastElementChild.textContent=label;
    }
  }
  tick(t,keyboardLook) {
    if(!this.phase || this.phase!=='play')return;
    hide('notice',t>=this.noticeUntil);hide('inspect',t>=this.inspectUntil);
    hide('arrive',t>=this.titleUntil);
    $('tips').style.opacity=t<this.tipUntil&&t>this.inspectUntil?'1':'0';
    put('lookHelp',keyboardLook?'方向键环顾':'移动鼠标环顾');
  }
}

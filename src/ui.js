import { AREAS,colors } from './story.js';
import { clamp } from './motion.js';
import {depths,plates,knownDigits} from './dossiers.js';

export const $ = id=>document.getElementById(id);
const hide=(id,b=true)=>{$(id).hidden=b;};
function put(id,str){const n=$(id);if(n.textContent!==str)n.textContent=str;}
function reveal(el){el.animate?.([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'});}
const storageKey=k=>'reverie.v1.'+(__STATION_PREVIEW__&&k==='save'?'station-preview':k);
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
    this.syncPrefs();
  }
  syncPrefs(){
    const o=this.opts;
    put('volValue',o.volume+'%');put('sensValue',o.sensitivity+'%');
    $('volume').value=o.volume;$('quality').value=o.quality;
    $('speakerIcon').setAttribute('href',o.muted||!o.volume?'#mute':'#speaker');
    const full=this.nativeFullscreen||document.fullscreenElement;
    $('fullIcon').setAttribute('href',full?'#shrink':'#full');
    $('fullButton').title=full?'切换到窗口 (F11)':'全屏显示 (F11)';
  }
  error(msg){
    hide('load',false);put('loadingMsg',msg);hide('reload',false);
    document.querySelector('.loadingBar').hidden=true;
  }
  screen(phase,save) {
    this.phase=phase;document.body.dataset.phase=phase;
    for(const [id,p] of [['load','loading'],['title','title'],['intro','intro'],['hud','play'],['transfer','transfer'],['springScene','spring']])hide(id,p!==phase);
    hide('quick',phase!=='title');
    this.clear();
    if(phase==='title'){
      put('playCaption',save?'继续旅程':'开始游戏');
      hide('new',!save);
      put('saveLabel',save?'上次停留　'+AREAS[save.area].name:'序章　晨光卧室');
    }
  }
  modal(panel,brief) {
    hide('overlay',!panel||panel==='rites'||panel==='archive');
    if(panel)put('pausedAt',brief||'');
    document.body.classList.toggle('modal',!!panel);
    for(const el of document.querySelectorAll('#overlay .sheet'))el.hidden=panel!==el.id;
    hide('quick',!((!panel&&this.phase==='title')||panel==='pause'));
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
      const n=$('arrive');n.querySelector('h2').textContent=AREAS[s.area].name;
      n.querySelector('.chapter').textContent=AREAS[s.area].chapter;
      n.hidden=false;
    }
  }
  goal(s){
    const a=AREAS[s.area];put('areaNum',a.number);put('areaName',a.name);
    hide('senseTip',s.area!=='forest'||!s.feather||s.shards===31);
    hide('timeGauge',s.area!=='tunnel');
    if(s.area==='tunnel'){
      const marks=knownDigits(s);
      $('timeDigits').innerHTML=marks.map((d,i)=>'<span class="'+(d==='·'?'':'lit')+'"><small>'+plates[i]+'</small>'+d+'</span>').join('');
      $('depthMarks').innerHTML=depths.map((d,i)=>'<i class="'+(marks[i]==='·'?'':'lit')+'" style="top:'+d/72*100+'%">'+plates[i]+'</i>').join('');
      this.depth(s.depth,false);
    }
    put('goal',a.goal(s)[1]);reveal($('quest'));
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

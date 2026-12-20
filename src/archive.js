import {cases,correct,interact,plates,knownDigits} from './dossiers.js';
import {picture} from './memory-art.js';
import {memoryGestures} from './memory-gestures.js';
import {archiveStyle} from './archive-style.js';

const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const button=(action,label,cls='')=>'<button type="button" class="'+cls+'" data-archive="'+action+'">'+label+'</button>';
const close=button('leave','<span aria-hidden="true">×</span><span class="sr-only">关闭</span>','ac-close');
const discs=(a,cls='')=>'<div class="ac-discs '+cls+'">'+a.map((d,i)=>'<div><small>'+plates[i]+'</small><b>'+d+'</b></div>').join('')+'</div>';
export class Archive{
  constructor(g){
    this.g=g;
    const style=document.createElement('style');style.textContent=archiveStyle;document.head.append(style);
    const el=this.el=document.createElement('section');
    el.id='archive';el.hidden=true;el.tabIndex=-1;
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','archiveName');
    document.body.append(el);
    this.cancelDrag=memoryGestures(this);
    el.addEventListener('click',e=>{
      const b=e.target.closest('button:not(:disabled)');if(!b)return;
      g.audio.start();
      const d=b.dataset;
      if(d.archive)this.action(d.archive);
      else if(d.pad!==undefined)this.number(d.pad);
      else if(d.object)this.touch(d.object);
    });
    el.addEventListener('contextmenu',e=>e.preventDefault());
    this.reset();
  }
  reset(){this.answers={};}
  show(html){
    this.g.openModal('archive');
    document.body.classList.add('in-archive');
    this.el.hidden=false;this.el.innerHTML=html;this.el.scrollTop=0;this.el.focus({preventScroll:true});
  }
  close(){
    this.cancelDrag();
    document.body.classList.remove('in-archive');
    this.el.hidden=true;this.el.replaceChildren();this.i=null;
  }
  leave(){
    this.g.openModal(null);
    if(!this.g.keyboardLook)this.g.capture();
  }
  open(i,replay=false){
    this.i=i;
    this.g.audio.play('page');
    if(replay)this.answers[i]=[];
    this.a=this.answers[i]??=[];
    if(!replay&&this.g.state.memories&(1<<i))return this.found();
    const f=cases[i];
    this.show('<article class="ac-story">'+close+
      '<header>潮汐号　✦　记忆 '+plates[i]+'</header><h2 id="archiveName">'+f.name+'</h2>'+
      '<div id="memoryLine"></div><div id="instrument"></div>'+
      '<div class="ac-feedback"><div id="archiveNote" role="status"></div><div class="ac-tools"></div></div></article>');
    this.draw();
  }
  note(msg,error=false){
    const el=this.el.querySelector('#archiveNote');
    el.textContent=msg;el.classList.toggle('ac-error',error);
  }
  draw(msg){
    this.cancelDrag();
    const i=this.i,n=this.a.length,f=cases[i],finished=correct(i,this.a);
    this.el.querySelector('#instrument').innerHTML=picture(i,n,finished);
    this.el.querySelector('#memoryLine').innerHTML=i!==5?f.lead:
      (n?['','魔法书　「谁把字从我嘴里抠走了？喂，别动那扇门！」','魔法书　「都到齐了？好吧，该出发了。」','魔法书　「……嗯。偶尔等一等，好像也不坏。」'][n]:
        f.lead+'　魔法书　「本次列车，绝不<button data-object="stop" aria-label="停">停</button>车！」');
    this.el.querySelector('.ac-tools').innerHTML=finished?
      '<div class="ac-seal">'+f.digit+'</div>'+button('leave','回到隧道','ac-main'):
      button('hint','提示')+button('reset','重来');
    this.note(finished?msg+' '+f.end:msg||(n?f.steps[n-1][1]:f.opening||'在画中移动鼠标，点击你想调查的物件。'));
  }
  touch(id){
    const i=this.i,history=this.a;
    const cue=interact(i,history,id);
    if(!cue)return;
    const audio=this.g.audio;
    if(i===4&&(id==='flower'||id==='bird'||id==='needle'&&cue.advance)){
      const tune=id==='bird'?[84,88,86,91]:id==='flower'?[67,72,76,67,72,76]:[72,76,79,83,81,79,76,74,72];
      tune.forEach((note,j)=>audio.bell(note,j*(id==='needle'?.29:.145),.081));
      if(id==='needle'){audio.noise(410,2.6,.18);audio.tone(76,2.07,1.22,.14,'triangle',.18,.82);}
    }else if(id==='bell')audio.bell(86,0,.13);
    else if(id==='match')audio.noise(1800,.57,.18);
    else if(id==='glass')audio.noise(660,.56,.12);
    else if(cue.advance&&id==='door')audio.play('door');
    else if(cue.advance&&id==='go')audio.play('rail');
    else audio.play(cue.advance?'take':'page');
    if(!cue.advance){this.note(cue.message);return;}
    history.push(id);
    const done=correct(i,history);
    if(done&&!(this.g.state.memories&(1<<i))){
      if(!this.g.change({type:'recall',i,answer:[...history]})){history.pop();return;}
      if(id!=='needle')audio.play('crystal',i%5);
    }
    this.draw(cue.message);
    this.el.querySelector(done?'.ac-main':'#instrument [data-object]')?.focus({preventScroll:true});
  }
  found(){
    const i=this.i,f=cases[i];
    this.show('<article class="ac-small">'+close+'<header>◆　记忆碎片 '+plates[i]+'　◆</header><h2 id="archiveName">'+f.name+'</h2>'+
      '<div class="ac-seal">'+f.digit+'</div><p>'+f.end+'</p>'+discs(knownDigits(this.g.state))+
      button('replay','重温这一幕')+'　'+button('leave','回到隧道','ac-main')+'</article>');
  }
  action(k){
    const g=this.g,i=this.i;
    if(k==='leave')return this.leave();
    if(k==='replay')return this.open(i,true);
    if(k==='hint'){
      this.note(cases[i].steps[this.a.length][2]);g.audio.play('page');return;
    }
    if(k==='reset'){this.a=this.answers[i]=[];this.draw();return;}
    if(k==='erase'){this.code=this.code.slice(0,-1);this.digits();}
    else if(k==='clear'){this.code='';this.digits();}
    else if(k==='unlock'){
      if(g.change({type:'dial',code:this.code})){
        this.leave();g.events.start('unlock');
      }else{
        this.note(this.code.length<6?'请输入六位数字。':'顺序不符，请按碎片编号重新输入。',true);
        if(this.code.length===6){this.code='';this.digits(false);}
        g.audio.play('lock');
      }
    }
  }
  lock(){
    this.g.audio.play('page');this.i=-1;this.code='';
    const ready=this.g.state.memories===63;
    this.show('<article class="ac-small ac-lock">'+close+'<header>◆　潮汐号　·　终点　◆</header>'+
      '<h2 id="archiveName">潮门密码锁</h2>'+discs(knownDigits(this.g.state))+
      (ready?'<div id="dialRead" aria-label="密码输入"></div><div class="ac-pad">'+
      '123456789'.split('').map(n=>'<button data-pad="'+n+'">'+n+'</button>').join('')+
      button('clear','清空')+'<button data-pad="0">0</button>'+button('erase','退格')+'</div>'+
      '<div id="archiveNote" role="status"></div>'+button('unlock','开启潮门','ac-main'):
      '<p>锁上的刻痕还有空缺。按住空格上升，找回剩下的记忆碎片。</p>'+button('leave','继续寻找','ac-main'))+'</article>');
    if(ready)this.digits();
  }
  digits(clear=true){
    this.el.querySelector('#dialRead').innerHTML=seq(6,i=>'<b>'+ (this.code[i]??'–')+'</b>');
    if(clear)this.note('按碎片编号输入六位数字');
  }
  number(s){
    if(this.el.querySelector('#dialRead')&&this.code.length<6){
      this.code+=s;this.digits();this.g.audio.play('rune',Number(s)%5);
    }
  }
  key(e){
    if(e.code==='Tab'){
      const all=Array.from(this.el.querySelectorAll('button:not(:disabled)'));
      const n=all.indexOf(document.activeElement);
      all[n<0?0:(n+all.length+(e.shiftKey?-1:1))%all.length]?.focus();
      e.preventDefault();return;
    }
    if(e.repeat)return;
    if(/^\d$/.test(e.key)){this.number(e.key);e.preventDefault();}
    if(e.code==='Backspace'&&this.el.querySelector('#dialRead')){this.action('erase');e.preventDefault();}
    if((e.key==='Enter'||e.code==='NumpadEnter')&&(!e.target.closest?.('button')||e.target.matches('[data-pad]'))){
      this.el.querySelector('.ac-main')?.click();e.preventDefault();
    }
  }
}

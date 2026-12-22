import {cases,correct,interact,plates,knownDigits,memories} from './dossiers.js';
import {comparePictures} from './compare-pictures.js';
import {picture,proofArt} from './memory-art.js';
import {memoryGestures} from './memory-gestures.js';
import {archiveStyle} from './archive-style.js';

// Small details first. The explicit action in the script is only used
// on the third request, including when the memory is replayed.
const observations={
  scarf:['雨水把小猫的毛都打湿了。','长椅上方有屋檐，雨没有落到每一处。'],
  basket:['猫咪要跟着女孩上车。','有什么东西既能铺得暖和，又能提得起来？'],
  cat:['篮子里还空着。','小家伙想自己走过来。'],
  glass:['窗上这层白色是远处的雾吗？','你和风景之间还隔着一层水汽。'],
  tower:['邮戳里藏着一束光。','沿着光束，朝船的反方向看。'],
  tag:['女孩递来这件东西时，有一面一直朝下。','正面没写箱子的颜色。背面呢？'],
  blue:['两只箱子可能有一样的搭扣。','除了搭扣，还得看哪里动过针线。'],
  window:['灯室里的东西在往同一边飘。','点火之前，要先挡住风。'],
  match:['现在听不到风了。','灯芯不会自己点燃。'],
  lamp:['这点火光能让船看见吗？','需要让火光在更大的地方留住。'],
  mirror:['墙上有一块亮斑，海上却很暗。','让这束光转一个方向。'],
  shell:['唱片上的图案和声音有关。','想想女孩说的第一段声音。'],
  needle:['唱片在转，还是没有声音。','唱片上有一圈圈凹槽，得有东西读出它们。'],
  curtain:['汽笛响了，可窗外的灯塔纹丝不动。','有一样东西跟着声音在抖。看看行李架。'],
  cork:['这声汽笛在车厢里格外响。','记得站台上是怎么把声音装起来的吗？'],
  print:['敲击时，哪块玻璃上有一圈波纹？','顺着敲击的位置找找，谁的手掌曾贴在上面？'],
  stop:['红灯缺了什么？再听听魔法书那句话。','有一个字，放在书里和放在车里会起相反的作用。'],
  door:['玻璃外的人还没进来。','停车只完成了一半。'],
  go:['看看车里的人有没有到齐。','哪盏灯能告诉司机可以出发了？']
};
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
  reset(){this.answers={};this.compare=null;}
  show(html){
    this.g.openModal('archive');
    document.body.classList.add('in-archive');
    this.el.hidden=false;this.el.innerHTML=html;this.el.scrollTop=0;this.el.focus({preventScroll:true});
  }
  close(){
    this.cancelDrag();this.compare=null;
    document.body.classList.remove('in-archive');
    this.el.hidden=true;this.el.replaceChildren();this.i=null;
  }
  leave(){
    this.g.openModal(null);
    if(!this.g.keyboardLook)this.g.capture();
  }
  open(i,replay=false){
    this.i=i;this.compare=null;this.replay=replay;
    this.g.audio.play('page');
    if(replay)this.answers[i]=[];
    this.a=this.answers[i]??=[];
    if(!replay&&this.g.state.memories&(1<<i))return this.found();
    const f=cases[i];
    this.show('<article class="ac-story">'+close+
      '<header>潮汐号　✦　记忆 '+plates[i]+'</header><h2 id="archiveName">'+f.name+'</h2>'+
      '<div id="memoryLine"></div><div id="instrument"></div>'+
      '<div class="ac-feedback"><div id="archiveNote" role="status"></div><div class="ac-tools"></div></div></article>');
    if(this.g.state.proof?.i===i){
      this.a=this.answers[i]=f.steps.map(([key])=>key);
      this.compare=comparePictures(this);
    }else{
      if(i===5&&this.a.length<2)this.g.audio.bottle(2);
      this.draw();
    }
  }
  note(msg,error=false){
    const el=this.el.querySelector('#archiveNote');
    el.textContent=msg;el.classList.toggle('ac-error',error);
  }
  draw(msg,compared=false){
    this.cancelDrag();this.level=0;
    const i=this.i,n=this.a.length,f=cases[i],finished=correct(i,this.a);
    const drawing=finished&&(i===1||i===2);
    this.el.querySelector('#archiveName').textContent=f.name;
    this.el.querySelector('#instrument').innerHTML=drawing?proofArt(0,i):picture(i,n,finished);
    this.el.querySelector('#memoryLine').innerHTML=i!==5?f.lead:
      (n>=4?['','魔法书　「谁把字从我嘴里抠走了？喂，别动那扇门！」','魔法书　「都到齐了？好吧，该出发了。」','魔法书　「……嗯。偶尔等一等，好像也不坏。」'][n-3]:
        f.lead+'　魔法书　「本次列车，绝不<button data-object="stop" aria-label="停">停</button>车！」');
    this.el.querySelector('.ac-tools').innerHTML=finished?
      '<div class="ac-seal">'+f.digit+'</div>'+button('leave','回到隧道','ac-main'):
      button('hint','H 提示')+button('reset','重来');
    this.note(finished?(drawing?(compared?msg:'票夹收好了一张画。'+(i===1?'女孩说他用左手拿着信。':'乘务员说他用右手拿着信。')):msg+' '+f.end):msg||(n?f.steps[n-1][1]:f.opening||'在画中移动鼠标，点击你想调查的物件。'));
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
    }else if(id==='curtain'&&cue.advance)audio.bottle(2);
    else if(id==='cork'&&cue.advance){
      audio.play('punch');
      for(const when of [.38,.644])audio.tone(236,when,.136,.156,'triangle',.01,.73);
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
      if(id!=='needle'&&!this.g.state.proof)audio.play('crystal',i%5);
    }
    if(done&&(this.g.state.proof?.i===i||this.replay&&(i===1||i===2)&&(this.g.state.memories&6)===6)){
      this.compare=comparePictures(this,this.replay);return;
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
    if(this.compare)return this.compare.action(k);
    if(k==='hint'&&i===-1){
      this.note(['碎片上的罗马数字只记住了它在隧道里的位置。回忆一下，最早亮起来的是什么？',
        '先让船靠岸，再找带进车厢的小猫。皮箱、唱片袋和那封信，是一件接一件出现的。',
        '灯室 → 长椅 → 皮箱 → 唱针 → 信封 → 车窗。按这个顺序点六张纸条。'][this.level++%3]);
      g.audio.play('page');return;
    }
    if(k==='hint'){
      const step=cases[i].steps[this.a.length];
      if(!step)return;
      const [id,,action]=step;
      this.note([...observations[id],action][this.level]);
      this.level=(this.level+1)%3;
      this.el.querySelector('[data-archive="hint"]').textContent=['H 提示','H 规律','H 做法'][this.level];
      g.audio.play('page');return;
    }
    if(k==='reset'){this.a=this.answers[i]=[];this.draw();return;}
    if(k==='erase'){this.code=this.code.slice(0,-1);this.digits();}
    else if(k==='clear'){this.code='';this.digits();}
    else if(k==='unlock'){
      if(g.change({type:'dial',code:this.code})){
        this.leave();g.events.start('unlock');
      }else{
        this.note(this.code.length<6?'还没有把整晚的六段回忆串起来。':new Set(this.code).size<6?'同一幕出现了两次。每张画只发生一次。':'塔灯必须先亮，船才能进港。对照纸条上的前因后果再试试。',true);
        if(this.code.length===6){this.code='';this.digits(false);}
        g.audio.play('lock');
      }
    }
  }
  lock(){
    this.g.audio.play('page');this.i=-1;this.code='';this.level=0;
    const ready=this.g.state.memories===63;
    this.show('<article class="ac-small ac-lock'+(ready?' ac-timeline':'')+'">'+close+'<header>◆　潮汐号　·　终点　◆</header>'+
      '<h2 id="archiveName">'+(ready?'还原末班车开动前的那一晚':'潮门密码锁')+'</h2>'+
      (ready?'<div class="ac-route"><div class="ac-strip ac-discs">'+memories.map(([name,text],i)=>
        '<button data-pad="'+cases[i].digit+'" class="ac-slip"><small>'+name+'</small><span>'+text+'</span><b>'+cases[i].digit+'</b></button>').join('')+
      '</div><section><div id="dialRead" aria-label="密码输入"></div><div class="ac-pad">'+
      '123456789'.split('').map(n=>'<button data-pad="'+n+'">'+n+'</button>').join('')+
      button('clear','清空')+'<button data-pad="0">0</button>'+button('erase','退格')+'</div>'+
      button('hint','提示　H')+'　'+button('unlock','开启潮门','ac-main')+'</section></div><div id="archiveNote" role="status"></div>':
      discs(knownDigits(this.g.state))+'<p>锁上的刻痕还有空缺。按住空格上升，找回剩下的记忆碎片。</p>'+button('leave','继续寻找','ac-main'))+'</article>');
    if(ready)this.digits();
  }
  digits(clear=true){
    this.el.querySelector('#dialRead').innerHTML=seq(6,i=>'<b>'+ (this.code[i]??'–')+'</b>');
    for(const b of this.el.querySelectorAll('.ac-slip')){
      const at=this.code.indexOf(b.dataset.pad);
      b.setAttribute('aria-pressed',String(at>=0));b.dataset.order=at<0?'':String(at+1);
    }
    if(clear)this.note('按故事发生的先后点选六张纸条，或输入对应的六位数字。退格可以撤销。');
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
    if(e.code==='KeyH'&&this.el.querySelector('[data-archive="hint"]')){e.preventDefault();return this.action('hint');}
    if(this.compare?.key(e))return;
    if(/^\d$/.test(e.key)){this.number(e.key);e.preventDefault();}
    if(e.code==='Backspace'&&this.el.querySelector('#dialRead')){this.action('erase');e.preventDefault();}
    if((e.key==='Enter'||e.code==='NumpadEnter')&&(!e.target.closest?.('button')||e.target.matches('[data-pad]'))){
      this.el.querySelector('.ac-main')?.click();e.preventDefault();
    }
  }
}

import {cases,blank,plates,knownDigits,skyline,signals,logbook,passengers,cargo,luggage,clocks} from './dossiers.js';
import {archiveStyle} from './archive-style.js';

const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const button=(action,label,cls='')=>'<button type="button" class="'+cls+'" data-archive="'+action+'">'+label+'</button>';
const close=button('leave','<span aria-hidden="true">×</span><span class="sr-only">关闭</span>','ac-close');
const num=(v)=>String(v).padStart(2,'0');
const discs=(a,cls='')=>'<div class="ac-discs '+cls+'">'+a.map((d,i)=>'<div><small>'+plates[i]+'</small><b>'+d+'</b></div>').join('')+'</div>';
const names=['甲','乙','丙','丁','戊'];
function switches(a){
  return '<div class="ac-witness"><b>证人</b><b>动手</b><b>真话</b>'+seq(5,i=>
    '<strong>'+names[i]+'</strong>'+[i,i+5].map((k,j)=>
      '<button data-cell="'+k+'" aria-label="'+names[i]+(j?'说真话':'动手')+'" aria-pressed="'+!!a[k]+'">'+(a[k]?'✓':'·')+'</button>').join(''))+'</div>';
}
function dials(a){
  return '<div class="ac-dials">'+seq(4,i=>(i===2?'<span>∶</span>':'')+
    '<button aria-label="第'+(i+1)+'位，当前为'+a[i]+'" data-cell="'+i+'"><i>⌃</i>'+a[i]+'<i>⌄</i></button>')+'</div><small>左键加一，右键减一，也可直接按数字键</small>';
}
const drawings=[
  'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  'M18 18A9 9 0 0 1 9 3a9 9 0 1 0 9 15Z',
  'M12 2l2.1 7.8L22 12l-7.9 2.2L12 22l-2.1-7.8L2 12l7.9-2.2Z',
  'M3 22L16 9M7 18Q3 7 21 3Q19 14 15 14L12 14L14 16Q11 19 7 18Z',
  'M2 7q3-4 7 0t7 0q3-4 6 0M2 12q3-4 7 0t7 0q3-4 6 0M2 17q3-4 7 0t7 0q3-4 6 0',
  'M10 21Q2 18 7 9Q8 12 10 12Q8 7 13 2Q13 8 18 12Q22 19 14 21Q17 17 12 13Q9 17 10 21Z',
  'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM17 7l-3 7-7 3 3-7Z',
  'M9 20Q7 17 3 12Q0 8 6 6Q9 1 12 4Q15 1 18 6Q24 8 21 12L15 20ZM6 6l5 12M12 4v13M18 6l-5 12',
  'M5 3h14M5 21h14M7 3c0 6 1 6 5 9-4 3-5 4-5 9M17 3c0 6-1 6-5 9 4 3 5 4 5 9M9 7h6M9 18l3-2 3 2',
  'M5 17h14l-2-4V9a5 5 0 1 0-10 0v4ZM12 2v2m-2 15q2 4 4 0'
];
const symbol=(n,code)=>'<svg class="ac-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="'+drawings[code?n:[3,6,7,8,9][n]]+'"/></svg>'+(code?signals[n]:luggage[n]);
function ordering(a,code){
  const options=code?signals:luggage,n=code?4:5;
  return '<div class="ac-slots">'+seq(n,i=>'<button data-slot="'+i+'" aria-label="第'+(i+1)+'格">'+
    (i>=a.length?'<small>'+num(i+1)+'</small>':symbol(a[i],code))+'</button>')+
    '</div><small>点击已放入的'+(code?'符号':'物品')+'可取回</small><div class="ac-pool">'+
    options.map((v,i)=>'<button data-pick="'+i+'" '+(a.includes(i)||a.length===n?'disabled':'')+'>'+symbol(i,code)+'</button>').join('')+'</div>';
}
function towers(a){
  return '<div class="ac-towers">'+seq(36,i=>{
    const r=Math.floor(i/6)-1,c=i%6-1;
    if(r<0||c<0||r===4||c===4){
      const n=r<0?skyline[0][c]:r===4?skyline[2][c]:c<0?skyline[3][r]:skyline[1][r];
      return '<span>'+(n||'')+'</span>';
    }
    const k=r*4+c,v=a[k];
    const conflict=v&&a.some((x,j)=>j!==k&&v===x&&(Math.floor(j/4)===r||j%4===c));
    return '<button data-cell="'+k+'" class="'+(conflict?'clash':'')+'" aria-label="第'+(r+1)+'行第'+(c+1)+'列">'+(v||'·')+'</button>';
  })+'</div>';
}
function manifest(a){
  const cells=(i,opts)=>'<select data-cell="'+i+'" aria-label="'+(i%4+1)+'号车'+(i<4?'乘客':'物品')+'">'+
    ['—',...opts].map((label,j)=>'<option value="'+(j-1)+'" '+(j-1===a[i]?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  return '<div class="ac-manifest"><b>车厢</b><b>乘客</b><b>携带物</b>'+seq(4,i=>
    '<strong>'+num(i+1)+'</strong>'+cells(i,passengers)+cells(i+4,cargo))+'</div>';
}
function evidence(i){
  const extra=i===1?'<div class="ac-clocks">'+clocks.map((s,i)=>'<div><small>'+(i?'快钟':'慢钟')+'</small>'+s+'</div>').join('')+'</div>':
    i===5?'<div class="ac-log">'+logbook.map(([word,hits,echoes])=>'<div>'+[...word].map(k=>'<span>'+signals[k]+'</span>').join('')+
      '<b>'+'●'.repeat(hits)+'<i>'+'●'.repeat(echoes)+'</i></b></div>').join('')+'</div>':'';
  return '<p>'+cases[i].lead+'</p>'+extra+'<ol>'+cases[i].clues.map((v,j)=>'<li><small>'+num(j+1)+'</small>'+v+'</li>').join('')+'</ol>';
}

export class Archive{
  constructor(g){
    this.g=g;
    const style=document.createElement('style');style.textContent=archiveStyle;document.head.append(style);
    const el=this.el=document.createElement('section');
    el.id='archive';el.hidden=true;el.tabIndex=-1;
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','archiveName');
    document.body.append(el);
    el.addEventListener('click',e=>{
      const b=e.target.closest('button:not(:disabled)');if(!b)return;
      g.audio.start();
      const d=b.dataset;
      if(d.archive)this.action(d.archive);
      else if(d.pad!==undefined)this.number(d.pad);
      else if(d.cell!==undefined)this.adjust(+d.cell,e.shiftKey||e.target.matches('.ac-dials i:last-child')?-1:1);
      else if(d.pick!==undefined){this.a.push(+d.pick);this.redraw();}
      else if(d.slot!==undefined){this.a.splice(+d.slot,1);this.redraw();}
    });
    el.addEventListener('contextmenu',e=>{
      e.preventDefault();
      const b=e.target.closest('button[data-cell]');if(b)this.adjust(+b.dataset.cell,-1);
    });
    el.addEventListener('change',e=>{
      if(e.target.tagName==='SELECT'){this.a[+e.target.dataset.cell]=Number(e.target.value);this.note('');g.audio.play('rune',this.i);}
    });
    this.reset();
  }
  reset(){this.answers={};this.hints={};}
  show(html){
    this.g.openModal('archive');
    document.body.classList.add('in-archive');
    this.el.hidden=false;this.el.innerHTML=html;this.el.scrollTop=0;this.el.focus({preventScroll:true});
  }
  close(){
    document.body.classList.remove('in-archive');
    this.el.hidden=true;this.el.replaceChildren();this.i=null;
  }
  leave(){
    this.g.openModal(null);
    if(!this.g.keyboardLook)this.g.capture();
  }
  open(i){
    this.i=i;this.cursor=0;
    this.g.audio.play('page');
    this.a=this.answers[i]??=blank(i);
    if(this.g.state.memories&(1<<i))return this.found();
    const f=cases[i];
    this.show('<article class="ac-page">'+close+
      '<div class="ac-paper"><header><span>潮汐号　·　列车档案</span><b>卷 '+plates[i]+'</b></header>'+
      '<h2 id="archiveName">'+f.name+'</h2>'+evidence(i)+'</div>'+
      '<div class="ac-table"><header>◆　'+f.type+'　◆</header><p>'+f.task+'</p>'+
      '<div id="instrument"></div><div id="archiveNote" role="status"></div>'+
      '<div class="ac-tools">'+button('hint','提示')+button('reset','重置')+button('check','还原记忆','ac-main')+'</div></div></article>');
    this.redraw(false);
  }
  note(msg,error=false){
    const el=this.el.querySelector('#archiveNote');
    el.textContent=msg;el.classList.toggle('ac-error',error);
  }
  redraw(click=true){
    const i=this.i,a=this.a;
    const target=this.el.querySelector('#instrument');
    if(!target)return;
    target.innerHTML=[switches,dials,a=>ordering(a,false),towers,manifest,a=>ordering(a,true)][i](a);
    if(click)this.g.audio.play('rune',i%5);
    this.note('');
  }
  adjust(k,delta){
    const a=this.a,n=this.i===0?2:this.i===1?[3,10,6,10][k]:5;
    a[k]=(a[k]+delta+n)%n;this.redraw();
    this.el.querySelector('[data-cell="'+k+'"]')?.focus({preventScroll:true});
  }
  found(){
    const i=this.i,f=cases[i];
    this.show('<article class="ac-small">'+close+'<header>◆　记忆碎片 '+plates[i]+'　◆</header><h2 id="archiveName">'+f.name+'</h2>'+
      '<div class="ac-seal">'+f.digit+'</div><p>'+f.end+'</p>'+discs(knownDigits(this.g.state))+
      button('leave','回到隧道','ac-main')+'</article>');
  }
  action(k){
    const g=this.g,i=this.i;
    if(k==='leave')return this.leave();
    if(k==='hint'){
      const n=this.hints[i]??0;
      this.hints[i]=1;this.note(cases[i].help[n]);g.audio.play('page');return;
    }
    if(k==='reset'){this.a=this.answers[i]=blank(i);this.cursor=0;this.redraw();return;}
    if(k==='check'){
      if(g.change({type:'recall',i,answer:this.a})){g.audio.play('crystal',i%5);this.found();}
      else {
        g.audio.play('lock');
        const incomplete=[()=>this.a.slice(0,5).filter(Boolean).length!==2||this.a.slice(5).filter(Boolean).length!==3,
          ()=>false,()=>this.a.length<5,()=>this.a.includes(0),()=>this.a.includes(-1),()=>this.a.length<4][i]();
        this.note(incomplete?(i===0?'需要勾选两名动手者和三份真话。':'还有空位，请先补全。'):'有些细节对不上。再核对一次记录吧。',true);
      }
    }else if(k==='erase'){this.code=this.code.slice(0,-1);this.digits();}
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
    }else if(this.i===1&&this.el.querySelector('#instrument')){
      this.a[this.cursor]=Number(s);this.cursor=(this.cursor+1)%4;this.redraw();
    }
  }
  key(e){
    if(e.code==='Tab'){
      const all=Array.from(this.el.querySelectorAll('button:not(:disabled),select'));
      const n=all.indexOf(document.activeElement);
      all[n<0?0:(n+all.length+(e.shiftKey?-1:1))%all.length]?.focus();
      e.preventDefault();return;
    }
    if(e.repeat||e.target.tagName==='SELECT')return;
    if(/^\d$/.test(e.key)){this.number(e.key);e.preventDefault();}
    if(e.code==='Backspace'&&this.el.querySelector('#dialRead')){this.action('erase');e.preventDefault();}
    if((e.key==='Enter'||e.code==='NumpadEnter')&&(!e.target.closest?.('button')||e.target.matches('[data-pad],[data-cell]'))){
      this.el.querySelector('.ac-main')?.click();e.preventDefault();
    }
  }
}

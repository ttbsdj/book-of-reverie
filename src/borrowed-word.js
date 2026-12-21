import {pen,boat,voyage} from './paper-voyage.js';
import {sea,safeStory} from './sea-progress.js';
import {range,clamp} from './motion.js';
const {sin,cos}=Math;
const rows=['小船','海水','灯塔'];
const ends=['会离港。','会灌进船舱。','会熄灭。'];
const shelf=['小船拴在码头上，船长等得睡着了。','进水的船舱越沉越低。','海岸线熄灭了。小船在雾里兜了一圈。','灯照亮了港口。翻到下一页吧。'];
const hints=['书签下面原本压着一只鸟。现在天上飞着几只？','纸上留下的金影也会改变故事。想想哪些句子需要保留一个「不」。','把「不」移到第二句，用书签压住它。把原字移到第三句，再试航。'];
const slot=i=>i<0?[133,426]:[213,173+i*82];

function spread(c,t,flight,ending,age,impression){
  const {path,dot,rect,word}=pen(c);
  const paper='#ffedc9',dark='#18415a',copper='#98482e',gold='#df9d3b';
  rect('#59372f',4,26,1072,523,20);rect('#b47c46',10,13,1060,524,19);
  for(let j=6;j>=0;j--)for(let s=0;s<2;s++){
    const x=21+s*519;
    rect(j%2?'#d3a572':paper,x,9+j*2.7,518,506,16);
    c.lineWidth=1.4;c.strokeStyle='#be914d';c.strokeRect(x+14,27+j*2.7,486,467);
  }
  const binding=c.createLinearGradient(488,0,591,0);
  for(const [i,v] of [[0,'#af774400'],[.5,'#652e1f4e'],[1,'#af774400']])binding.addColorStop(i,v);
  rect(binding,489,12,101,502);
  word('✦　借 一 个 字　✦',275,69,28,copper);
  word('灯 塔 与 末 班 船',805,69,25,copper);
  path('#c69a5e',[[82,109],[466,109]],1.5);
  for(let i=0;i<3;i++){
    const [x,y]=slot(i);
    word(rows[i],137,y,30,dark);
    c.textAlign='left';c.font='bold 29px KaiTi, SimSun, serif';c.fillText(ends[i],254,y+1);
    rect('#ddbd8a50',x-29,y-29,58,58,6);
    path('#a67447',[[x-24,y+29],[x+24,y+29]],2);
    if(i===impression){
      c.save();c.shadowColor='#f3a726';c.shadowBlur=18;
      word('不',x,y,41,'#c17a0a');c.restore();
      dot('#ffcf5d',x+23,y-22,5+1.6*sin(4*t));
    }
  }
  rect('#8e4c2e26',100,393,66,66,9);
  word('字 盘',133,478,18,copper);
  word('枕 边 书 签',397,478,18,copper);
  const sky=c.createLinearGradient(770,117,770,449);
  for(const [v,h] of [[0,'#183657'],[.39,'#407d90'],[.65,'#fbbe82'],[1,'#fbf2c8']])sky.addColorStop(v,h);
  c.save();c.beginPath();c.roundRect(571,107,454,345,9);c.clip();
  rect(sky,571,107,459,349);
  for(let i=0;i<46;i++){
    const x=573+i*79%451,y=116+i*i*37%151;
    dot('#fff1c9',x,y,1.2+.59*cos(t+i));
  }
  dot('#ffecca',659,190,44);dot('#fff7d8',661,190,39);
  for(let i=0;i<7;i++){
    const x=558+i*81+sin(t*.23+i)*15,y=261+22*sin(i*7.5);
    dot('#fff8cc7a',x,y,47,6);dot('#ffefd67d',x+7,y-7,21,11);
  }
  for(const [y,color] of [[324,'#42798b'],[347,'#295167']]){
    for(let i=0;i<9;i++){
      const x=572+i*67;
      path(color,[[x-98,378],[x-57,y],[x-31,y+9],[x,y-18*cos(i*1.73)],[x+69,378]]);
    }
  }
  path('#2f5562',[[873,402],[927,317],[997,298],[1060,361],[1072,400]]);
  path('#fff0cb',[[934,316],[943,204],[974,204],[984,316]]);
  path('#c94f38',[[937,278],[980,254],[981,276],[936,299]]);
  path('#b74736',[[940,237],[977,215],[978,238],[939,260]]);
  rect(dark,932,196,55,13);rect(dark,937,161,45,37);
  const dim=ending===2?range(age,.44,.61):0;
  rect(dim>.5?dark:'#ffcd77',944,168,31,28);
  path('#963a32',[[928,165],[959,129],[991,165]]);
  c.save();c.globalAlpha=1-dim;
  const beam=c.createLinearGradient(567,0,944,0);
  beam.addColorStop(0,'#ffda8506');beam.addColorStop(1,'#ffde92bc');
  const y=146+74*sin(t*.93);
  path(beam,[[959,178],[550,y],[550,y+162],[959,196]]);
  dot('#ffdc9c59',959,182,47);dot('#fff3c579',959,182,26);c.restore();
  for(let j=0;j<4;j++)rect('#603d38',579+j*26,349,9,90);
  rect('#965235',559,358,118,12);
  const travel=ending===0?0:ending===2?flight*(1-range(age,.69,.978)):flight;
  const sunk=ending===1?range(age,.32,.843):0;
  c.save();c.translate(693+travel*(ending===3?246:125),381+sin(t*3.1)*5+sunk*123);
  c.rotate(.046*sin(t*2.223)+sunk*.648);c.scale(.661,.661);boat(c,0,0);c.restore();
  for(let j=0;j<4;j++){
    const y=393+j*17;
    const wave=Array.from({length:91},(_,k)=>[570+k*5.2,y+4*sin(k*.33-j*1.773+t*2.46)]);
    path(['#64b7bf','#4099ae','#267796','#174067'][j],[...wave,[1030,468],[570,468]]);
    for(let k=0;k<16;k++)rect('#ffe6aa',572+(k*43+j*93)%454,y+6+3*sin(k+j+t*1.33),11,1.65);
  }
  c.restore();
  word('❦　潮 汐 童 话　·　上　❦',799,478,18,copper);
  function bird(x,y,color,wing){
    c.save();c.translate(x,y);
    const tilt=sin(4.41*t)*11*wing;
    path(color,[[-41,-9-tilt],[-19,-12-tilt],[-2,0],[17,-15-tilt],[41,-12-tilt],[18,-6-tilt],[1,9],[-18,-4-tilt]]);
    dot(color,3,3,9,5);c.restore();
  }
  const fly=range(t%10,.75,3.99);
  bird(284,427,gold,1);
  if(impression>=0)bird(slot(impression)[0]+14,slot(impression)[1]-39,'#e6b036',.51);
  if(t%10<9.45)bird(284+fly*(537+sin(t)*57),427-fly*214-sin(fly*Math.PI)*107,fly>.616?'#fff0c8':dark,1);
}

export function borrowedWord(g){
  let root,book,canvas,c,t=0,trial=-1,outcome=-1,drag=null,pressed=false,level=0,dragged=false;
  const a=()=>sea(g.state);
  const find=s=>root.querySelector(s);
  const tell=msg=>find('[role=status]').textContent=msg;
  const token=i=>a().inkNot===i;
  const has=i=>token(i)||a().pressed===i;
  const paint=()=>{
    for(const b of root.querySelectorAll('[data-line]')){
      const i=+b.dataset.line;
      b.classList.toggle('contains',token(i));b.classList.toggle('ghost',i>=0&&a().pressed===i);
      b.textContent=token(i)?'不':'';
      b.setAttribute('aria-label',(i<0?'字盘':rows[i])+(token(i)?'，不':a().pressed===i&&i>=0?'，金色的字影':'，空白'));
    }
    const b=find('[data-bookmark]');
    b.classList.toggle('placed',a().pressed>=0);
    b.setAttribute('aria-label',a().pressed>=0?'取下书签':'枕边书签');
  };
  function setWord(i){
    if(trial>=0)return;
    if(token(i)&&i<0){tell('字盘上只剩一枚铅字。');return;}
    if(g.change({type:'moveNot',to:token(i)?-1:i})){
      g.audio.play('page');paint();
      tell(a().pressed>=0&&a().pressed!==a().inkNot?'原字挪开了。金色的字影还留在纸上。':'铅字在纸上挪了个位置。');
    }
  }
  function pin(i=a().inkNot){
    if(trial>=0)return;
    if(i===a().pressed&&a().pressed>=0){
      g.change('unpress');paint();tell('书签回到了页脚，金色的痕迹也随之褪去。');return;
    }
    if(i<0||!token(i)){tell('空白的纸上没有留下任何痕迹。');return;}
    if(g.change('pressNot')){
      g.audio.play('punch');paint();tell('书签底下透出一圈金光。');
    }
  }
  function sail(){
    if(trial>=0)return;
    trial=t;outcome=has(0)?0:!has(1)?1:!has(2)?2:3;
    tell('潮水涨起来了……');g.audio.play('splash');
    find('[data-sail]').disabled=true;
  }
  function help(){tell(hints[Math.min(2,level++)]);}
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*1080/r.width,(e.clientY-r.top)*550/r.height];
  }
  function position(el,x,y){el.style.left=x/10.8+'%';el.style.top=y/5.5+'%';}
  function cleanup(){
    if(drag){drag.el.classList.remove('picked');drag=null;}
    find('.ink-clone')?.remove();
  }
  function transition(){
    if(safeStory(a().inkNot,a().pressed)&&g.change('testSail')){
      g.audio.play('unfold');root.remove();g.showActivity(voyage(g));return;
    }
    trial=-1;outcome=-1;find('[data-sail]').disabled=false;
  }
  function render(){
    const age=trial<0?0:Math.min(1,(t-trial)/3.163);
    c.save();c.scale(1.5,1.5);
    spread(c,t,range(age,0,.79),outcome,age,a().pressed);c.restore();
    const marker=find('[data-bookmark]');
    if(a().pressed>=0){
      const [x,y]=slot(a().pressed);position(marker,x+264,y);
    }else position(marker,284+114*range(t,.32,1.416),422);
  }
  return {
    show(){
      root=document.createElement('section');root.className='scene-action ink-action';root.tabIndex=-1;
      root.innerHTML='<button class="actionExit">合上童话书</button><article class="ink-sheet"><div class="ink-board"><canvas width="1620" height="825"></canvas>'+
        [0,1,2,-1].map(i=>'<button data-line="'+i+'"></button>').join('')+
        '<button data-bookmark>✦</button></div><p role="status"></p><footer><button data-bird>再看飞鸟</button><button data-hint>H　提示</button><button data-sail>试　航</button></footer></article>';
      document.body.append(root);
      root.focus({preventScroll:true});book=find('.ink-board');canvas=find('canvas');c=canvas.getContext('2d');
      for(const b of book.querySelectorAll('[data-line]'))position(b,...slot(+b.dataset.line));
      paint();render();tell('魔法书　「空位有三处，铅字只有一枚。这页还是跳过吧。」');
      root.addEventListener('click',e=>{
        const b=e.target.closest('button');if(!b||dragged&&e.detail!==0)return;
        if(b.classList.contains('actionExit'))return g.closeActivity();
        const d=b.dataset;
        if(d.line!==undefined)setWord(+d.line);
        if(d.bookmark!==undefined)pin();
        if(d.sail!==undefined)sail();
        if(d.bird!==undefined&&trial<0){t=0;tell('一只飞出了纸面，还有一只在哪里？');render();}
        if(d.hint!==undefined)help();
      });
      root.onpointerdown=()=>{dragged=false;};
      book.addEventListener('pointerdown',e=>{
        if(e.button!==0||trial>=0)return;
        const el=e.target.closest('button');
        if(!el)return;
        const marker=el.hasAttribute('data-bookmark');
        if(!marker&&!token(+el.dataset.line))return;
        const [x,y]=point(e);drag={el,marker,x,y};el.setPointerCapture(e.pointerId);
      });
      book.onpointermove=e=>{
        if(!drag)return;
        const [x,y]=point(e);
        if(!dragged&&Math.hypot(x-drag.x,y-drag.y)<7)return;
        if(!dragged){
          const clone=drag.el.cloneNode(true);clone.classList.add('ink-clone');
          drag.el.classList.add('picked');drag.clone=clone;book.append(clone);dragged=true;
        }
        position(drag.clone,clamp(x,0,1080),clamp(y,0,550));
      };
      book.onpointerup=e=>{
        if(!drag)return;
        const {marker}=drag;cleanup();if(!dragged)return;
        const [x,y]=point(e);
        const to=[-1,0,1,2].find(i=>{const [u,v]=slot(i);return Math.abs(x-u)<(i<0?61:77)&&Math.abs(y-v)<42;});
        if(marker&&to===undefined&&a().pressed>=0)pin(a().pressed);
        else if(to===undefined)tell('铅字滚了回来。');
        else if(marker)pin(to);
        else if(!token(to))setWord(to);
      };
      book.onpointercancel=cleanup;
    },
    key(e){
      if(e.repeat)return;
      if(e.code==='KeyH')help();
      else if(e.code==='KeyE')sail();
      else if(e.code==='KeyB')pin();
      else if(/^Digit[0-3]$/.test(e.code))setWord(Number(e.code.at(-1))-1);
      else return;
      e.preventDefault();
    },
    tick(dt,draw){
      t+=dt;
      if(trial>=0){
        const v=t-trial;
        if(v>=1.635&&!pressed){pressed=true;tell(shelf[outcome]);g.audio.play(outcome===3?'end':outcome===1?'splash':'lock');}
        if(v>=3.339){
          pressed=false;
          if(outcome===3)return transition();
          trial=-1;outcome=-1;find('[data-sail]').disabled=false;
        }
      }
      if(draw)render();
    },
    destroy(){root?.remove();}
  };
}

import {colors,crystals} from './story.js';
import {keeperLines,keeperDialogue} from './keeper-lines.js';
import {titles,directions,echoNames,songs,moonGoals,moonNames,stones,leafRoute,
  makeBoard,turn,hint,traceWater,solved} from './seals.js';
import {forestStyle} from './forest-style.js';

const svg=s=>'<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+s+'</svg>';
const star='<path d="M50 14Q54 47 82 50Q54 53 50 87Q46 53 18 50Q46 47 50 14Z" fill="currentColor"/>';
const leaf='<path d="M23 77C10 37 48 36 74 14C93 49 70 89 23 77Z" fill="currentColor" fill-opacity=".14"/><path d="M15 85Q43 56 68 32M33 67L33 55M52 49L53 39M42 58L57 60"/>';
const sprout='<path d="M50 81V54C26 53 16 39 13 17Q51 18 50 54C50 34 65 22 88 23Q85 54 50 54ZM29 83Q50 77 71 83"/>';
const flower=Array.from({length:6},(_,i)=>'<ellipse cx="50" cy="26" rx="10" ry="15" transform="rotate('+i*60+' 50 50)" fill="currentColor" fill-opacity=".19"/>').join('')+'<circle cx="50" cy="50" r="7" fill="currentColor"/>';
const stone='<path d="M19 54L30 36L56 25L81 46L87 71L52 81L15 72ZM19 54L49 58L81 46M49 58L52 81M35 43L56 25"/>';
const close='<button class="seal-close" data-rite="leave" aria-label="返回森林">'+svg('<path d="M14 14L86 86M86 14L14 86" stroke-width="8"/>')+'</button>';
const primary=(act,label)=>'<button class="primary" id="sealTake" data-rite="'+act+'"><span class="inside">'+label+'</span></button>';
const tool=(act,label)=>'<button data-rite="'+act+'">'+label+'</button>';
const each=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
const cell=(i,label,content,cls='',extra='')=>'<button data-cell="'+i+'" aria-label="'+label+'" class="'+cls+'" '+extra+'>'+content+'</button>';
const position=(i,w)=>'第'+(Math.floor(i/w)+1)+'行第'+(i%w+1)+'列';
const notes=['#55d9ef','#8cdb87','#ffdb70','#ca8ff6'];
const gateEmblem=svg(
  '<path d="M22 87V44A28 28 0 0 1 78 44V87ZM12 87H88M21 94H79" fill="currentColor" fill-opacity=".09"/>'+
  '<path d="M29 87V44A21 21 0 0 1 71 44V87M29 72L43 85M71 72L57 85M50 24V32"/>'+
  '<path d="M47 53A8 8 0 1 1 53 53L56 66H44Z" fill="currentColor"/>'+
  '<g stroke="#a2d8b8" fill="#a2d8b8" fill-opacity=".35">'+
  '<path d="M22 78Q4 78 5 59Q21 63 22 78M78 78Q96 78 95 59Q79 63 78 78"/>'+
  '<path d="M22 56Q5 54 8 36Q19 40 22 56M78 56Q95 54 92 36Q81 40 78 56"/></g>'+
  '<g transform="translate(39 -5) scale(.22)">'+star+'</g>'
);

function water(b) {
  const flow=traceWater(b.pipes);
  const pieces=b.pipes.map((v,i)=>{
    const arms=['50 0','100 50','50 100','0 50'].filter((_,d)=>v&(1<<d));
    const label=['上','右','下','左'].filter((_,d)=>v&(1<<d)).join('、');
    const path='M'+arms[0]+' Q50 50 '+arms[1];
    const grain='<path stroke="#e8a760" opacity=".36" d="M8 13Q27 9 46 15T91 12M7 26Q41 17 93 23M8 83Q29 76 59 82T92 82"/>'+
      '<circle cx="11" cy="11" r="3"/><circle cx="89" cy="89" r="3"/>';
    return cell(i,position(i,4)+'，通往'+label,svg(grain+
      '<path d="'+path+'" stroke="#d8ab65" stroke-width="27" stroke-linecap="butt"/>'+
      '<path d="'+path+'" stroke="#2b372f" stroke-width="23" stroke-linecap="butt"/>'+
      '<path d="'+path+'" stroke="#60756a" stroke-width="13" class="stream" stroke-linecap="butt"/>'),
      flow.wet.includes(i)?'wet':'');
  }).join('');
  return ['<div class="tray sluice">'+pieces+'</div>','泉水流经　'+flow.wet.length+' / 12'];
}
function music(b){
  const glyphs=['<path d="M50 9 Q95 64 69 81A32 32 0 0 1 22 46Z" fill="currentColor"/>',leaf,star,'<path d="M61 14A36 36 0 1 0 85 58A32 32 0 0 1 61 14Z" fill="currentColor"/>'];
  const mushrooms=echoNames.map((name,i)=>cell(i,name,svg(
    '<path d="M40 46Q43 62 32 82Q50 100 68 82Q57 62 60 46Z" fill="#d3b386" stroke="#ffdda7"/>'+
    '<path d="M41 78L45 64M56 68L59 79" stroke="#966a38"/>'+
    '<ellipse cx="50" cy="52" rx="42" ry="12" fill="#967058" stroke="#ffda8d"/>'+
    '<path d="M6 52Q14 11 50 11Q86 11 94 52Q49 62 6 52Z" fill="var(--note)" stroke="var(--note)" fill-opacity=".54"/>'+
    '<g transform="translate(29 15) scale(.42)" stroke-width="6" color="#fffbd6">'+glyphs[i]+'</g>'+
    '<circle cx="23" cy="40" r="3" fill="#fff5c5"/><circle cx="75" cy="34" r="2" fill="#fff5c5"/>'
  )+'<small>'+(1+i)+'　'+name+'</small>','','style="--note:'+notes[i]+'"')).join('');
  const score=each(songs[b.round].length,i=>'<i class="'+(i<b.heard?'hit':'')+'">'+(i<b.heard?'✓':i+1)+'</i>');
  return ['<div class="echo-box"><div class="song">'+mushrooms+'</div><div class="score">'+score+'</div></div>',
    '第 '+(1+b.round)+' 段　·　已回应 '+b.heard+' / '+songs[b.round].length+' 声'];
}
function path(b){
  const pieces=each(20,i=>{
    const label=position(i,5);
    const n=b.leaves.indexOf(i),here=i===b.leaves.at(-1);
    if(stones.includes(i))return cell(i,label+'，石块',svg(stone),'stone','disabled');
    if(i===4)return cell(i,label+'，终点',svg(flower),'end');
    const body=n<0?svg(leaf):n===0?svg(sprout):'<b class="number">'+(n+1)+'</b>';
    return cell(i,label+(n<0?'，叶片':'，第'+(n+1)+'步'),body,n<0?'':here?'step here':'step');
  });
  return ['<div class="tray leaves">'+pieces+'</div>','叶脉　'+b.leaves.length+' / '+leafRoute.length+'　·　点前一片可回退'];
}
function lights(b){
  let count=0;
  const pieces=each(9,i=>{
    const lit=!!(b.lamps&(1<<i));if(lit)count++;
    const insect='<path d="M44 50C5 62 12 5 32 27L44 50M56 50C95 62 88 5 68 27L56 50M44 52C10 47 17 83 34 67L44 52M56 52C90 47 83 83 66 67L56 52M46 30L40 19M54 30L60 19"/>'+
      '<ellipse cx="50" cy="46" rx="7" ry="17" fill="currentColor"/><ellipse cx="50" cy="66" rx="7" ry="9" fill="'+(lit?'#fff9ac':'none')+'"/>';
    return cell(i,position(i,3)+(lit?'，亮':'，灭'),svg(insect),lit?'lit':'','aria-pressed="'+lit+'"');
  });
  return ['<div class="tray lamps">'+pieces+'</div>','萤灯　'+count+' / 9　·　已拨动 '+b.moves+' 次'];
}
function phases(b){
  const slices=['','<path d="M50 20A30 30 0 0 1 50 80Z"/>','<circle cx="50" cy="50" r="30"/>','<path d="M50 20A30 30 0 0 0 50 80Z"/>'];
  const panels=b.moons.map((phase,i)=>{
    const name=['东　升','天　顶','西　落'][i];
    const disk=svg('<circle cx="50" cy="50" r="44" stroke-width="1" stroke-dasharray="1 7.63"/>'+
      '<circle cx="50" cy="50" r="37" stroke-width="1"/>'+
      '<circle cx="50" cy="50" r="30" fill="#101e35" stroke="#79828d" stroke-width="1"/>'+
      '<g class="moon-lit" fill="#fff2bf" stroke="none">'+slices[phase]+'</g>'+
      '<g transform="rotate('+(phase*90)+' 50 50) translate(44 -1) scale(.12)">'+star+'</g>');
    return cell(i,name+'，'+moonNames[phase],'<b class="moon-zone">'+name+'</b>'+disk+'<small>'+moonNames[phase]+' ↻</small>',phase===moonGoals[i]?'aligned':'');
  }).join('');
  return ['<div class="orbits">'+panels+'</div>','转动任一月轮，它右边紧邻的月轮也会转一步'];
}
const renderers=[water,music,path,lights,phases];
const messages={
  miss:'这一声和刚才不同。这段从头敲一遍就好。',
  jump:'只能从最后一片叶子向上、下、左、右走一步。',
  cross:'这片叶子已经走过了。试试撤回上一步。',
  early:'还有没走到的叶片。最后一步才能踏进花心。'
};

export class ForestRites {
  constructor(game){
    this.g=game;
    const style=document.createElement('style');style.textContent=forestStyle;
    document.head.append(style);
    const root=this.el=document.createElement('section');
    root.id='sealLayer';root.hidden=true;root.tabIndex=-1;
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.setAttribute('aria-labelledby','riteTitle');
    document.body.append(root);
    root.addEventListener('click',event=>{
      const b=event.target.closest('button');if(!b||b.disabled)return;
      this.g.audio.start();
      if(b.hasAttribute('data-cell'))this.play(Number(b.dataset.cell));
      else this.choose(b.dataset.rite);
    });
    this.clear();
  }
  clear(){this.attempts=[];this.board=null;}
  show(keeper=false){
    this.g.openModal('rites');
    this.g.ui.inspectUntil=this.g.ui.noticeUntil=0;
    document.body.classList.add('in-rites');
    this.el.className=keeper?'keeper-speech':'';
    this.el.hidden=false;this.el.focus({preventScroll:true});
    this.el.scrollTop=0;this.g.audio.play(keeper?'keeper':'page');
  }
  stopSong(){
    clearTimeout(this.timer);this.listening=false;
  }
  close(){
    this.stopSong();
    this.g.audio.stopLine();
    if(this.lines)this.g.w.talkLevel=0;
    this.lines=null;
    document.body.classList.remove('in-rites');
    this.el.hidden=true;this.el.replaceChildren();this.board=null;
  }
  leave(){
    const g=this.g;
    g.openModal(null);
    if(!g.keyboardLook)g.capture();
  }
  talk(){
    this.show(true);
    this.lines=keeperDialogue(this.g.state);
    this.dialogue(0);
  }
  dialogue(i){
    const {id,note}=this.lines[i];
    this.line=i;
    const last=i===this.lines.length-1;
    const replay='<button class="seal-close repeat" data-rite="repeat" title="再听一次" aria-label="再听一次"><svg class="ico"><use href="#speaker"/></svg></button>';
    this.el.innerHTML='<div class="keeper-lines">'+close+replay+
      '<div class="seal-caption" id="riteTitle">守林鸮 · 栗羽</div><p aria-live="polite">'+keeperLines[id]+'</p>'+
      (note?'<div class="keeper-note">'+note+'</div>':'')+
      primary(last?'accept':'next',last?(this.g.state.feather?'谢谢栗羽':'接过引路羽'):'继续交谈')+'</div>';
    this.g.audio.say(id,i===0 ? .38 : .055);
  }
  askGate(){
    const {area,key,unlocked}=this.g.state;
    if(area!=='forest'||!key||unlocked)return;
    this.show();
    this.el.style.setProperty('--gem','#aae1c3');
    this.el.innerHTML='<div class="seal-panel gate-panel">'+close+
      '<div class="gate-emblem">'+gateEmblem+'</div><div class="seal-caption">树心锁</div>'+
      '<p class="seal-rule">旅人，你可曾停下脚步，欣赏沿途的风景？</p>'+
      '<h2 id="riteTitle">森林里有几朵<span>红色蘑菇</span>？</h2>'+
      '<div class="gate-response"><input id="gateAnswer" autocomplete="off" maxlength="12" type="text" '+
      'aria-label="红色蘑菇的数量" aria-describedby="sealHint" placeholder="输入数量">'+primary('answer','回答')+'</div>'+
      '<div id="sealHint" role="status">输入答案后按回车，或点击「回答」。</div>'+
      '<div class="seal-tools">'+tool('gateHint','栗羽提示')+tool('leave','回林中看看')+'</div></div>';
    const input=this.el.querySelector('#gateAnswer');
    input.addEventListener('input',()=>input.removeAttribute('aria-invalid'));
    input.focus({preventScroll:true});
  }
  answerGate(){
    const input=this.el.querySelector('#gateAnswer'),g=this.g;
    if(!input)return;
    if(g.change({type:'unlock',answer:input.value})){
      g.audio.play('door');g.ui.feedback('答对了！树屋的门开了。',g.time,2.6);
      this.leave();return;
    }
    g.audio.play('lock');
    this.explain(input.value.trim()?'树心锁轻轻摇头。再数一遍吧，只算红色的蘑菇。':'请先告诉我，你看到了几朵？');
    input.setAttribute('aria-invalid','true');
    input.focus();input.select();
  }
  open(k){
    this.show();
    this.board=this.attempts[k]??=makeBoard(k);this.hints=0;
    this.el.style.setProperty('--gem',colors[k]);
    this.el.innerHTML='<div class="seal-panel">'+close+
      '<div class="seal-caption">'+crystals[k]+'水晶</div><h2 id="riteTitle">'+titles[k]+'</h2>'+
      '<p class="seal-rule">'+directions[k]+'</p>'+
      '<div id="sealBoard"></div><div class="seal-status" role="status"></div>'+
      '<div id="sealHint" aria-live="polite"></div><div class="seal-tools">'+
      (k===1?tool('listen','再听一次'):k===2?tool('undo','退一步'):'')+
      tool('reset','重置')+tool('hint','栗羽提示')+tool('leave','离开')+'</div></div>';
    this.draw();
    if(k===1)this.listen();
  }
  draw(focus){
    const [board,status]=renderers[this.board.index](this.board);
    this.el.querySelector('#sealBoard').innerHTML=board;
    this.el.querySelector('.seal-status').textContent=status;
    if(focus!==undefined)this.el.querySelector('[data-cell="'+focus+'"]')?.focus({preventScroll:true});
  }
  explain(text='',voice){
    this.el.querySelector('#sealHint').textContent=text;
    if(voice)this.g.audio.say(voice);
    else this.g.audio.stopLine();
  }
  listen(){
    this.g.audio.stopLine();
    this.stopSong();this.listening=true;
    const b=this.board; b.heard=0;
    this.draw();
    const caps=this.el.querySelectorAll('[data-cell]'),score=this.el.querySelectorAll('.score i');
    const listen=this.el.querySelector('[data-rite="listen"]');
    listen.disabled=true;
    caps.forEach(n=>n.disabled=true);
    const play=i=>{
      if(i===songs[b.round].length){
        caps.forEach(n=>n.disabled=false);listen.disabled=false;
        this.listening=false;this.explain('轮到你了。点击菌伞，或按数字键 1 至 4。');
        return;
      }
      const note=songs[b.round][i];
      this.g.audio.play('echo',note);
      this.explain('第 '+(i+1)+' 声　·　'+echoNames[note]);
      caps[note].classList.add('sound');score[i].classList.add('sound');
      this.timer=setTimeout(()=>{
        caps[note].classList.remove('sound');score[i].classList.remove('sound');
        this.timer=setTimeout(()=>play(i+1),190);
      },545);
    };
    this.explain(b.round?'这次有五声，请留意重复的音。':'先听听林间传来的三声回音。');
    this.timer=setTimeout(()=>play(0),590);
  }
  choose(action){
    const g=this.g;
    if(action==='leave')return this.leave();
    if(action==='answer')return this.answerGate();
    if(action==='repeat'){g.audio.say(this.lines[this.line].id);return;}
    if(action==='gateHint'){
      this.explain(keeperLines.gate,'gate');
      this.el.querySelector('#gateAnswer')?.select();return;
    }
    if(action==='next'){g.audio.play('page');this.dialogue(this.line+1);return;}
    if(action==='accept'){
      if(g.change('keeper')){
        g.audio.play('hello');g.pilot.senseUntil=g.time+8;g.ui.tipUntil=g.time+12;
        g.ui.feedback('获得引路羽　·　按 H 再次感应水晶',g.time,3.1);
      }
      this.leave();return;
    }
    const b=this.board;if(!b||solved(b))return;
    switch(action){
      case 'listen':this.listen();break;
      case 'reset':
        g.audio.stopLine();
        this.attempts[b.index]=makeBoard(b.index);this.open(b.index);break;
      case 'undo':
        if(b.leaves.length>1)this.play(b.leaves.at(-2));
        else this.explain('已经回到起点。');
        break;
      case 'hint':
        if(this.listening){this.stopSong();this.el.querySelector('[data-rite="listen"]').disabled=false;this.draw();}
        this.hints++;
        this.explain(hint(b,this.hints),this.hints===1?'hint'+b.index:null);break;
    }
  }
  play(i){
    if(this.listening||!this.board)return;
    const b=this.board,k=b.index,result=turn(b,i);
    if(result==='ignore')return;
    if(k===1)this.g.audio.play('echo',i);
    else if(!messages[result])this.g.audio.play('rune',k);
    if(result==='solved'){this.win(k);return;}
    if(result==='encore'){this.listen();return;}
    this.draw(i);
    if(messages[result])this.g.audio.play('lock');
    this.explain(messages[result]||'');
  }
  win(k){
    const g=this.g;
    g.audio.stopLine();
    if(!g.change('seal'+k)){this.leave();return;}
    g.audio.play('end');
    g.ui.feedback('封印已解开　·　对准水晶按 E 拾取',g.time,3.1);
    this.el.innerHTML='<div class="seal-panel">'+close+
      '<div class="seal-caption">'+titles[k]+'</div><div class="seal-win">'+
      svg('<circle cx="50" cy="50" r="45" stroke-width="1" stroke-dasharray="1 6"/>'+
        '<path fill="var(--gem)" fill-opacity=".38" d="M50 3L73 30L73 68L50 97L27 68L27 30Z"/>'+
        '<path d="M27 30L50 37L73 30M27 68L50 62L73 68M50 97V3"/>'+
        '<g transform="translate(51 2) scale(.47)">'+star+'</g>')+
      '<h2 id="riteTitle">'+crystals[k]+'水晶已解封</h2>'+
      '<p>林中的星环消散了。回到林间，按 E 收起水晶。</p>'+
      primary('leave','回到林间')+'</div></div>';
  }
  key(e){
    if(e.code==='Tab'){
      const buttons=[...this.el.querySelectorAll('input,button:not(:disabled)')];
      const i=buttons.indexOf(document.activeElement);
      const j=i<0?0:(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
      buttons[j]?.focus();e.preventDefault();return;
    }
    if(e.repeat)return;
    if(this.board?.index===1&&/^Digit[1-4]$/.test(e.code)){
      this.g.audio.start();this.play(Number(e.code.at(-1))-1);e.preventDefault();
    }
    if((e.code==='Enter'||e.code==='NumpadEnter')&&
      ([this.el,document.body].includes(document.activeElement)||document.activeElement.id==='gateAnswer')){
      this.el.querySelector('#sealTake')?.click();e.preventDefault();
    }
  }
}

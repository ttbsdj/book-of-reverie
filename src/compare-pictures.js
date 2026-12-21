import {proofArt} from './memory-art.js';
import {proofStep} from './dossiers.js';

// The reflected image can be turned. Ink on the window keeps its original
// position. The glass, in turn, can slide independently of the platform.
const messages=[
  '两张画都说守灯人手里有信。可是，同一封信怎么换了一只手？',
  '候车牌上的字正过来了。玻璃边上留着一排磨白的刻度。',
  '白线的缺口重合了，信封却有两道影子。车窗还能动。',
  '箱子没有动。指甲划过玻璃时，有一角纸翘了起来。'
];
const help=[
  ['画里的字有些古怪。','女孩看见的是玻璃反射的一面。','翻转女孩那一层底片。'],
  ['比较箱子上的白线和吊坠。','同一处缺口可以用来定位。','把右边的玻璃拖到左图上，两张画会自动吸合。'],
  ['怎么会剩下两封信？','弄清哪个东西会跟着玻璃走。','把重合的车窗向右拉开一点。'],
  ['有一道信的影子跟着你走。','摸一摸玻璃的内侧。','揭下跟着玻璃走的那一封。']
];
export function comparePictures(archive,replay=false){
  const {el,g,i}=archive;
  let trial={proof:{i,step:0},memories:0},level=0,step;
  const frame=el.querySelector('#instrument');
  const tools=el.querySelector('.ac-tools');
  el.querySelector('#archiveName').textContent='站台上有两个守灯人？';
  el.querySelector('#memoryLine').textContent='票夹　·　记忆 Ⅱ 与 Ⅲ　　女孩隔着车窗画，乘务员站在站台上画。';
  function advance(action){
    if(replay)trial=proofStep(trial,action);
    else if(!g.change(action))return;
    level=0;
    if(action==='liftEnvelope'){
      g.audio.play('crystal',i);archive.compare=null;
      archive.draw('信一直贴在玻璃内侧。揭开信封，缺失的半张行李牌从里面滑了出来。',true);
    }else{
      g.audio.play(action==='matchGlass'?'punch':'page');paint();
    }
  }
  function flip(){if(step<2)advance('turnGlass');}
  function shift(){
    if(!step){archive.note('两顶帽子对上了，左右手、吊坠和针脚却全在相反的一边。');return;}
    if(step<3)advance(step===1?'matchGlass':'slideGlass');
  }
  const target=(id,x,y,w,h,label,act)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.proof=id;b.setAttribute('aria-label',label);
    b.style.cssText='left:'+x/10+'%;top:'+y/4+'%;width:'+w/10+'%;height:'+h/4+'%';
    b.addEventListener('click',act);
    frame.append(b);return b;
  };
  function paint(){
    step=(replay?trial:g.state).proof.step;
    frame.innerHTML=proofArt(step);
    tools.innerHTML=(step<2?'<button data-archive="flip">翻面</button>':'')+
      '<button data-archive="hint">H 提示</button><button data-archive="reset">复位</button>';
    archive.note(messages[step]);
    const x=step<2?529:step===2?49:278;
    const glass=frame.querySelector('#negative');
    if(step<3){
      const pane=target('pane',x,52,420,292,'玻璃底片，可拖动或使用方向键',e=>{
        if(e.detail===0)shift();else archive.note(step<2?'玻璃下沿有一道滑轨。':'窗框的把手还留在原处。');
      });
      let origin=null,dragged=false;
      pane.addEventListener('click',e=>{if(dragged&&e.detail!==0)e.stopImmediatePropagation();},{capture:true});
      pane.onpointerdown=e=>{
        if(e.button!==0)return;
        dragged=false;origin=e.clientX;pane.setPointerCapture(e.pointerId);
      };
      const delta=e=>(e.clientX-origin)*1000/frame.clientWidth;
      pane.onpointermove=e=>{
        if(origin===null)return;
        const now=Math.max(7,Math.min(574,x+delta(e)));
        glass.setAttribute('transform','translate('+now+' 52)');
        if(step<2)glass.setAttribute('opacity',now<414?.58:1);
      };
      pane.onpointercancel=()=>{origin=null;paint();};
      pane.onpointerup=e=>{
        if(origin===null)return;
        const dx=delta(e);origin=null;dragged=Math.abs(dx)>10;
        glass.setAttribute('opacity','1');glass.setAttribute('transform','translate('+x+' 52)');
        if((step<2&&dx< -288)||(step===2&&dx>59))shift();
        else if(Math.abs(dx)>12)archive.note(step===2?'车窗只能往右开。':'两幅画还差一点才叠在一起。');
      };
      if(step<2)target('paper',49,52,419,292,'乘务员的画',()=>archive.note('乘务员记得月牙搭扣上方少了一针。信悬在箱盖上，箱子里却没有。'));
    }else{
      target('shadow',286,161,84,58,'纸上的信影',()=>archive.note('这是乘务员的笔迹。纸面上没有能抓住的东西。'));
      const tag=target('letter',371,159,97,65,'玻璃上的信',()=>advance('liftEnvelope'));
      let start=null;
      tag.onpointerdown=e=>{if(e.button===0){start=[e.clientX,e.clientY];tag.setPointerCapture(e.pointerId);}};
      tag.onpointermove=e=>{
        if(!start)return;
        const dx=(e.clientX-start[0])/frame.clientWidth*1000,dy=(e.clientY-start[1])/frame.clientHeight*400;
        frame.querySelector('#stickyLetter').setAttribute('transform','translate('+dx+' '+dy+')');
        if(Math.hypot(dx,dy)>35){start=null;advance('liftEnvelope');}
      };
      tag.onpointercancel=()=>{start=null;paint();};
    }
  }
  paint();
  return {
    action(k){
      if(k==='flip')flip();
      if(k==='hint'){
        archive.note(help[step][level]);level=(level+1)%3;
        archive.el.querySelector('[data-archive="hint"]').textContent=['H 提示','H 规律','H 做法'][level];
      }
      if(k==='reset')advance('resetGlass');
    },
    key(e){
      if(e.code==='KeyF')flip();
      else if(e.code==='ArrowLeft'&&step<2||e.code==='ArrowRight'&&step===2)shift();
      else return false;
      e.preventDefault();return true;
    }
  };
}

// A tap, an Enter press and a drag all pass through the same story rules.
// Coordinates refer to the illustrated surface, never to the full viewport.
const carries={
  scarf:{to:[597,167,887,386],then:'basket',miss:'围巾在你手里。铺在哪里，才方便把小猫带上车呢？'},
  shell:{to:[67,132,422,366],miss:'唱片轻轻弹回了封套。'},
  stop:{to:[65,8,272,163],miss:'魔法书　「把我的字还给我！不许往信号灯那边放！」'}
};

export function memoryGestures(archive){
  const root=archive.el;
  let current=null;
  const clear=()=>{
    current?.ghost?.remove();
    current?.button.classList.remove('carrying');
    current?.trail?.setAttribute('d','');
    current?.drape?.removeAttribute('transform');
    current=null;
  };
  const point=e=>{
    const r=current.frame.getBoundingClientRect();
    return [(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*400/r.height];
  };
  root.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    const button=e.target.closest('button[data-object]');
    const id=button?.dataset.object;
    const wipe=(id==='glass'&&!archive.a.length)||id==='print';
    if(!Object.hasOwn(carries,id)&&!wipe&&id!=='curtain')return;
    const frame=root.querySelector('#instrument');
    current={id,button,frame,pointer:e.pointerId,x:e.clientX,y:e.clientY,
      drape:id==='curtain'?frame.querySelector('#drape'):null,trail:wipe?frame.querySelector('#wipeTrace'):null};
    button.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove',e=>{
    const drag=current;
    if(!drag||e.pointerId!==drag.pointer)return;
    if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6)return;
    const [x,y]=point(e);
    if(!drag.moved){
      drag.moved=true;
      drag.button.classList.add('carrying');
      if(!drag.trail&&!drag.drape){
        drag.ghost=document.createElement('div');
        drag.ghost.className='ac-ghost ac-'+drag.id;
        drag.ghost.textContent=drag.button.getAttribute('aria-label');
        root.append(drag.ghost);
      }
    }
    if(drag.drape){
      drag.drape.setAttribute('transform','translate('+Math.max(0,Math.min(350,(e.clientX-drag.x)*1000/drag.frame.clientWidth))+' 0)');
    }else if(drag.trail){
      const d=drag.trail.getAttribute('d');
      drag.trail.setAttribute('d',(d||'M')+Math.round(x)+' '+Math.round(y)+' ');
    }else{
      drag.ghost.style.left=e.clientX+'px';
      drag.ghost.style.top=e.clientY+'px';
    }
  });
  root.addEventListener('pointerup',e=>{
    const drag=current;
    if(!drag||e.pointerId!==drag.pointer)return;
    const [x,y]=point(e);
    clear();
    if(!drag.moved)return;
    // Suppress the compatibility click only for this completed drag.
    const ignore=event=>event.stopPropagation();
    drag.button.addEventListener('click',ignore,{once:true});
    setTimeout(()=>drag.button.removeEventListener('click',ignore),0);
    if(!drag.button.isConnected)return;
    archive.g.audio.start();
    if(drag.drape){
      if(e.clientX-drag.x<drag.frame.clientWidth*.081)return archive.note('帘子松开了一条缝。');
      archive.touch('curtain');return;
    }
    if(drag.trail){archive.touch(drag.id);return;}
    const {to:[x0,y0,x1,y1],then,miss}=carries[drag.id];
    if(x<x0||x>x1||y<y0||y>y1){archive.note(miss);return;}
    archive.touch(drag.id);
    if(then)archive.touch(then);
  });
  root.addEventListener('pointercancel',clear);
  root.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===current?.pointer)clear();
  });
  return clear;
}

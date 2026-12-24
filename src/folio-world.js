import * as T from 'three';
import {box,group,ball,bar,cyl,mesh,lit,mat,PI,TAU,ring,glow,tex,star} from './geometry.js';
import {Quest} from './quest.js';
import {nextGoal} from './folio-progress.js';
import {gameLine} from './scenery.js';
import {seeded} from './motion.js';
import {district} from './clues.js';

export function chapter(w,labels,opening,hints){
  const q=w.quest=new Quest(w);
  q.speed=3.17;
  q.label=id=>labels[id]||'手记';
  // Mark people and exits at a distance. Keep the exact working parts
  // unmarked until the player deliberately asks for the last clue.
  const landmarks=new Set(['bench','foldedBird','paperGirl','receiver','printerGate','typecase','drawing','plate','startFilm','ourSeat']);
  q.guide=(id,g)=>landmarks.has(id)?district(g,id,4.8):'';
  let level=0,last='',target=null,until=-1;
  q.hint=g=>{
    const a=g.state.leaf,[id]=nextGoal(g.state);
    const key=id+JSON.stringify(a);
    if(last!==key||g.time>until+24||level>=3){level=0;last=key;}
    const [where,...lines]=hints(a,id);
    if(level>=lines.length)level=0;
    const n=Math.min(level++,lines.length-1);
    target=n===lines.length-1?where:null;until=g.time+10;
    g.audio.play('page');
    gameLine(g,'页边铅笔字　'+(n+1)+' / '+lines.length+(target?'':'　·　再按 H 多看一条'),lines[n],8);
  };
  q.reveal=g=>g.time<until&&last===nextGoal(g.state)[0]+JSON.stringify(g.state.leaf)?target:null;
  q.resets.push(()=>{last='';until=-1;});
  q.arrive=(g,viaDoor)=>{
    if(viaDoor&&opening)gameLine(g,opening[0],opening[1],8);
  };
  return q;
}

export function lights(w,sky,ground,key,pos,exposure=1,span=17){
  const scene=w.scene;
  scene.environment=tex.skyLight;
  scene.environmentIntensity=.38;
  const amb=new T.HemisphereLight(sky,ground,exposure);
  scene.add(amb);
  const sun=new T.DirectionalLight(key,2.6);
  sun.position.set(...pos);scene.add(sun);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-span,right:span,bottom:-span,top:span,near:.15,far:66});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00022;sun.shadow.normalBias=.018;
  sun.shadow.radius=2;
  return {sun,amb};
}
export function lantern(p,x,y,z,size=1,color='#ffcc78'){
  const a=group(p,x,y,z);a.scale.setScalar(size);
  cyl(a,'marine',0,-.19,0,.126,.09,.073,8);
  cyl(a,'antique',0,-.146,0,.145,.038,.145,8);
  cyl(a,lit(color,2.55),0,.026,0,.167,.31,.129,8);
  for(let i=0;i<4;i++){
    const v=i*PI/2+PI/4,dx=Math.cos(v),dz=Math.sin(v);
    bar(a,'marine',[dx*.13,-.15,dz*.13],[dx*.18,.212,dz*.18],.014);
  }
  cyl(a,'marine',0,.239,0,.06,.12,.236,8);
  cyl(a,'gold',0,.18,0,.237,.023,.237,8);
  ball(a,'gold',0,.329,0,.043,.078,.043,8);
  glow(a,0,.03,0,1.33,color,.62);
  return a;
}
export function bird(p,x,y,z,scale=1,yaw=0,col='#fff5dd'){
  // Folded paper. The pointed head faces local -Z.
  const b=group(p,x,y,z,yaw),pts=[];
  const tip=[0,.294,-.355],neck=[0,.365,-.185],front=[0,.003,-.119],tail=[0,.118,.382],mid=[0,.058,.094];
  for(const side of [-1,1]){
    const edge=[side*.092,.121,-.081],wing=[side*.287,.198,.224],bottom=[side*.086,0,.121];
    const cheek=[side*.033,.283,-.189],fold=[side*.056,.187,-.097];
    pts.push(...tip,...neck,...cheek,...tip,...cheek,...[0,.253,-.287],...cheek,...neck,...fold,...fold,...edge,...cheek,...cheek,...front,...edge,...fold,...wing,...edge,...fold,...mid,...wing);
    for(const tri of [[front,neck,edge],[mid,edge,front],[edge,bottom,front],[edge,wing,mid],[mid,tail,bottom],[mid,edge,bottom],[tail,edge,bottom]])pts.push(...tri.flat());
    ball(b,'ink',side*.028,.313,-.211,.012,.012,.012,7);
  }

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals();
  mesh(b,geo,mat(col,{side:T.DoubleSide,flatShading:true,emissive:'#231a11'}));
  b.scale.setScalar(scale);return b;
}
export function dial(p,x,y,z,r=.44,hour=7,minute=5){
  const a=group(p,x,y,z);
  cyl(a,'marine',0,0,-.05,r+.07,.12,r+.07,48).rotation.x=PI/2;
  cyl(a,lit('#ffdf9b',1.38),0,0,.02,r,.04,r,48).rotation.x=PI/2;
  ring(a,'gold',0,0,.055,r,.035);
  ring(a,'antique',0,0,.05,r*.695,.008);
  for(let i=0;i<12;i++){
    const v=i*PI/6;
    box(a,'marine',Math.sin(v)*r*.85,Math.cos(v)*r*.85,.05,r*(i%3?.036:.061),r*.145,.013).rotation.z=-v;
  }
  for(const [u,len] of [[hour*PI/6,.51],[minute*PI/30,.78]]){
    bar(a,'darkMetal',[0,0,.074],[r*len*Math.sin(u),r*len*Math.cos(u),.074],r*.055,r*.02);
  }
  ball(a,'gold',0,0,.09,r*.1);
  return a;
}
export function brassWheel(p,x,y,z,r=.465,teeth=16){
  const a=group(p,x,y,z);
  for(let i=0;i<teeth;i++){
    const t=i*TAU/teeth,c=Math.cos(t),s=Math.sin(t);
    box(a,'gold',s*r,c*r,0,r*.17,r*.25,.121).rotation.z=-t;
    if(i%2===0)bar(a,'antique',[0,0,0],[s*r*.89,c*r*.89,0],r*.079,r*.045);
  }
  ring(a,'antique',0,0,0,r*.885,r*.133);
  ring(a,'polished',0,0,.058,r*.856,r*.029);
  cyl(a,'gold',0,0,.024,r*.318,.17,r*.328).rotation.x=PI/2;
  star(a,'marine',0,0,.116,r*.256,.48,8);
  return a;
}
export function flurry(w,{count=1100,width=23,top=12,floor=-.65,drift=1,speed=.68,color='#fff7da',size=.05,alpha=.83}={}){
  const rand=seeded(count),pos=new Float32Array(count*3),g=new T.BufferGeometry();
  for(let i=0;i<count;i++)pos.set([(rand()-.5)*width,floor+rand()*(top-floor),(rand()-.5)*width],i*3);
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  const m=new T.PointsMaterial({color,size,opacity:alpha,depthWrite:false,transparent:true,map:tex.glow,blending:T.AdditiveBlending});
  const snow=new T.Points(g,m);snow.frustumCulled=false;
  w.scene.add(snow);
  w.updates.push((t,dt)=>{
    for(let i=0;i<pos.length;i+=3){
      pos[i]+=dt*drift*(.19+.36*Math.sin(i*3.72+t));
      pos[i+1]-=dt*speed*(.58+(i%17)*.065);
      pos[i+2]+=dt*drift*.25*Math.sin(i+t*.69);
      if(pos[i+1]<floor){pos[i+1]=top;pos[i]=(rand()-.5)*width;pos[i+2]=(rand()-.5)*width;}
    }
    g.attributes.position.needsUpdate=true;
  });
  return snow;
}

export function sheet(g,title,content,bind,kind=''){
  let root,controls;
  g.showActivity({
    show(){
      root=document.createElement('section');
      root.className='scene-action folio-page '+kind;root.tabIndex=-1;
      root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',title);
      root.innerHTML='<article><header><span>✦　'+title+'</span><button data-back>收起　Esc</button></header>'+content+'</article>';
      document.body.append(root);
      const find=selector=>root.querySelector(selector);
      find('[data-back]').onclick=()=>g.closeActivity();
      root.focus({preventScroll:true});
      controls=bind?.(find,root);
    },
    key(e){controls?.key?.(e);},
    tick(dt,draw){controls?.tick?.(dt,draw);},
    destroy(){controls?.dispose?.();root?.remove();}
  });
}
export function lines(g,caption,script,after,end='合上这一页',illustration){
  let i=0;
  sheet(g,caption,'<div class="leaf-lines"><h2></h2><p aria-live="polite"></p><footer><i></i><button class="golden" id="nextLine"></button></footer></div>',find=>{
    const btn=find('#nextLine');
    let art;
    if(illustration){
      art=document.createElement('img');
      art.alt='小满记忆里的画面';art.className='reunion-drawing';
      find('.leaf-lines').prepend(art);
    }
    function show(){
      const [who,content]=script[i];
      if(art){
        const src=illustration(i);
        if(art.getAttribute('src')!==src)art.src=src;
      }
      find('h2').textContent=who;find('p').textContent=content;
      find('i').textContent=script.map((_,n)=>n===i?'◆':'◇').join('　');
      btn.textContent=i===script.length-1?end:'下一句　›';
    }
    function next(){
      if(i===script.length-1){g.closeActivity();after?.();return;}
      i++;g.audio.play('page');show();
    }
    btn.onclick=next;show();
    return {key(e){if(['Enter','Space','KeyE','ArrowRight'].includes(e.code)&&!e.repeat){e.preventDefault();next();}}};
  },illustration?'folio-dialogue story-still':'folio-dialogue');
}

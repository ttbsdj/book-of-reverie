import * as T from 'three';
import {PI,TAU,V,group,mesh,box,bar,ball,cyl,ring,lathe,star,curve,glow,lit,mat,batch,noCast} from './geometry.js';
import {clamp,damp,range,mix} from './motion.js';
import {Quest,click} from './quest.js';
import {sea,route,cleared,shrines,sigils,districts,dictionary,seaGoal,unlockedWord} from './sea-progress.js';
import {inscription,note,gameLine,track} from './scenery.js';

const {sin,cos,abs,hypot}=Math;
export const fire=lit('#ffe299',1.939),aqua=lit('#7dfdf7',1.622);
export const indigo='#163855',lagoon='#186573',porcelain='#c5d8c6';
export const tints=['#aef5f7','#f4abdd','#ffd28f','#ab9eff'];
export function conch(parent){
  const root=group(parent),ivory=mat('#ffe2a7',{roughness:.39,metalness:.134});
  // A flared logarithmic shell and its ribs terminate at a pearl lip.
  const shell=group(root,-.088,.079,0);
  const path=a=>{
    const r=.038*Math.exp(a*.199);
    return V(r*sin(a),r*cos(a),.095-.014*a);
  };
  for(let i=0;i<65;i++){
    const a=i*.155,b=(i+1)*.155,v=path(a),u=path(b),r=.012+.0133*Math.exp(.225*a);
    bar(shell,ivory,v.toArray(),u.toArray(),r,r*1.054,10);
    if(i%3===0)bar(shell,i%6?'polished':'#e88670',v.toArray(),v.clone().lerp(u,.34).toArray(),r*1.082,r*1.093,10);
  }
  ball(shell,fire,0,0,.136,.037);
  const end=path(.155*65);
  const mouth=group(shell,end.x,end.y,end.z,-.17);
  mouth.rotation.z=-1.124;
  lathe(mouth,ivory,0,0,0,[[.112,-.057],[.168,.061],[.19,.173],[.216,.187],[.164,.139],[.015,.041]],23);
  ring(mouth,'gold',0,.193,0,.207,.014,PI/2);
  ball(mouth,aqua,0,.107,0,.16,.07,.16);
  batch(root);noCast(root);return root;
}

export function seaQuest(w,district){
  const q=w.quest=new Quest(w);w.district=district;
  q.speed=district==='court'?2.37:3.175;
  q.maxHeight={court:6.35,garden:11.1,library:8.06,ship:9.25,mirror:4.181,palace:5.84,depth:5.27}[district];
  q.volumes=[];q.labels=new Map();
  q.label=id=>q.labels.get(id)??({to_court:'王庭',to_depth:'深海车站',to_palace:'正殿',shell:'小水母',greatBell:'王庭大钟',nextDoor:'车厢门',upBell:'倒悬钟楼',lift:'石梯',folio:'书页',bedmark:'床铺',storybook:'童话书',logbook:'日记',chest:'船长舱',pearl:'珍珠',glass:'镜面',leverA:'把手',leverB:'另一支把手'})[id];
  q.spawn=(cam,s,via)=>{
    cam.position.set(0,1.62,district==='court'?5:6.93);
    cam.lookAt(0,district==='garden'?3.63:2.211,-3.889);
  };
  const shell=conch(w.scene);
  q.conch=shell;
  let heldSpace=false,onDry=false,prior='',foot=0,region=null;
  const seaKit=document.getElementById('seaKit'),read=document.getElementById('medium'),controls=document.getElementById('swimKey'),meter=document.getElementById('pressure');
  q.resets.push(()=>{heldSpace=onDry=false;prior='';foot=0;region=null;});
  q.motion=(g,dt,held,boost)=>{
    const a=sea(g.state),p=g.pilot.pos,v=g.pilot.velocity;
    const floor=q.deck?.(g,dt)??0;
    const ground=floor+1.62;
    // Entering a rising platform keeps riders on its surface. Swimmers
    // already above the platform remain free to move vertically.
    if(p.y<ground)p.y=ground;
    const last=region;region=null;
    for(const vol of q.volumes){
      vol.tick(g,dt);if(vol.inside(p)&&p.y>vol.level+.028&&p.y<vol.ceiling)region=vol;
    }
    const space=!!held('Space'),down=held('ControlLeft')||held('ControlRight')||held('KeyC');
    const dry=!!region;
    if(last!==region){
      v.y=Math.min(0,v.y);
      if(dt>.001){g.audio.play('wake');q.splash?.(g,dry);}
    }
    const high=q.maxHeight,sky=a.zone==='library'&&a.ink===1;
    if(!dry){
      v.y=damp(v.y,((space?1:0)-(+down))*3.04*boost,8.8,dt);
      p.y+=v.y*dt;
    }else{
      if(space&&!heldSpace&&p.y<=ground+.061)v.y=sky?5.84:4.577;
      v.y=Math.max(-7.91,v.y-(sky?2.02:10.6)*dt);
      p.y+=v.y*dt;
    }
    p.y=clamp(p.y,ground,Math.max(ground,high));
    if(p.y<=ground||p.y>=high)v.y=0;
    heldSpace=space;q.silentSteps=!dry;
    q.dry=onDry=dry;
    const floating=a.zone==='garden'&&a.carried>=0;
    const indicator=dry?'空气中':p.y>ground+.138?'游动中':'海床';
    const h=Math.max(0,p.y-1.62).toFixed(1);
    const text=indicator+'　'+h+' m'+(a.shell?'　·　'+(floating?'小水母':a.air?'海螺已放出空气':'海螺中有空气'):'');
    if(text!==prior){
      prior=text;read.textContent=text;meter.classList.toggle('dry',dry);
      controls.textContent=dry?(sky?'空格  轻盈跳跃':'空格  跳跃'):'空格  上浮　Ctrl / C  下潜';
    }
  };
  q.frames.push((g,dt)=>{
    const {cam,time:t,state:s}=g,a=sea(s);
    shell.visible=a.shell&&!(a.zone==='garden'&&a.carried>=0)&&!(a.zone==='library'&&a.word>=0)&&!(a.zone==='mirror'&&a.pearl===1);
    if(shell.visible){
      const h=.231*Math.tan(cam.fov*PI/360);
      shell.position.set(h*Math.min(1.249,cam.aspect*.71),-h*(.718+(g.opts.motion?.012*sin(2*t):0)),-.231).applyQuaternion(cam.quaternion).add(cam.position);
      shell.quaternion.copy(cam.quaternion);shell.rotateX(-.372);shell.rotateY(-.517);shell.rotateZ(-.883);
      shell.scale.setScalar(h*.536*Math.min(1,cam.aspect));
    }
  });
  let lastHint='',level=0,until=0;
  q.resets.push(()=>{lastHint='';level=0;until=0;});
  q.hint=g=>{
    const a=sea(g.state),id=seaGoal(g.state)[0],idKey=JSON.stringify(a);
    level=lastHint===idKey&&g.time<until?Math.min(2,level+1):0;
    lastHint=idKey;until=g.time+17;g.audio.play('hello');
    const clue=q.clue?.(a,level,g)??'长明灯亮了，回王庭看看。';
    gameLine(g,'海螺里的声音',clue,6.767);
  };
  q.guide=(id,g)=>{
    const a=sea(g.state);
    const target=q.target?.(id,a,g,g.time<until);
    return target??id;
  };
  return q;
}

export function passage(q,to,x,y,z,yaw=0,r=1.39){
  const w=q.w,g=group(w.statics,x,y,z,yaw);
  const id='to_'+to;
  q.labels.set(id,districts[to]);
  const icon=group(w.scene,x,y+1.67,z,yaw);
  for(const [rad,m,t] of [[r,indigo,.118],[r+.105,'gold',.026],[r-.092,'gold',.034],[r-.157,aqua,.015]])ring(g,m,0,1.67,0,rad,t);
  for(let i=0;i<24;i++){
    const a=TAU*i/24;
    box(g,i%4?'gold':fire,r*cos(a),1.67+r*sin(a),.103,.106,.129,.044).rotation.z=a+.46;
  }
  for(const j of [-1,1]){
    const n=group(g,r*.715*j,.392,0);
    cyl(n,lagoon,0,0,0,.116,.837,.219,10);
    ring(n,'antique',0,.396,0,.133,.026,PI/2);
    ball(n,fire,0,.51,0,.084);
  }
  const core=mesh(icon,new T.CircleGeometry(r-.163,56),lit('#55beba',1,{side:T.DoubleSide,transparent:true,opacity:.25,depthWrite:false}));
  const mark=star(icon,fire,0,0,.064,r*.33,.268,6);
  ring(icon,'gold',0,0,.062,r*.385,.017);
  glow(icon,0,0,.061,r*2.444,'#4bfee7',.38);
  inscription(g,districts[to],0,.742,.169,1.605,.399);
  inscription(g,districts[to],0,.742,-.169,1.605,.399,PI);
  w.updates.push((t,dt,s)=>{
    const a=sea(s);
    const on=cleared(a,to)&&shrines.includes(to);
    mark.rotation.z=.149*t;
    core.material.color.set(on?'#ffc862':'#55beba');
    core.material.opacity=(on?.53:.276)+.053*cos(t*1.44);
  });
  q.bind(id,[x,y+1.686,z],[abs(cos(yaw))*r*1.73+.327,r*1.768,abs(sin(yaw))*r*1.73+.327,3.02],
    s=>click((to==='court'?'回到':'前往')+districts[to]),g=>{
      const a=sea(g.state);
      if(!a.shell)return gameLine(g,'水纹','广场上有只戴着海螺的小水母，它好像在等我。');
      if(to==='palace'&&a.seals!==15)return gameLine(g,'四盏长明灯','石门上依次刻着水母、翻开的书、帆船和两张相对的脸。');
      if(to==='depth'&&!a.rang)return gameLine(g,'沉默的宫门','门上的纹路和钟里的裂纹一模一样。');
      g.transfer(route(a.zone,to));
    });
  return icon;
}

export function airVolume(q,id,cx,cz,rx,rz,ceiling,inside=()=>true){
  const w=q.w,volume=group(w.scene,cx,0,cz);
  const membrane=lit('#63e6ed',1.16,{side:T.DoubleSide,transparent:true,opacity:.064,depthWrite:false});
  const wall=cyl(volume,membrane,0,0,0,1,1,1,48,true);
  const lip=ring(volume,aqua,0,0,0,1,.006,PI/2);lip.scale.set(rx,rz,1);
  const map=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{t:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float t;
      void main(){float a=cos(v.y*37.-t+sin(v.x*21.+t*.52)*1.8);
      float f=pow(a*.5+.5,12.)*.38+smoothstep(.84,1.,length(v))*.36+.13;
      gl_FragColor=vec4(.113,.71,.783,f);
      #include <colorspace_fragment>
    }`
  });
  const surface=mesh(volume,new T.CircleGeometry(1,56),map);surface.scale.set(rx,rz,1);surface.rotation.x=-PI/2;
  const v={id,ceiling,level:ceiling,water:1,
    inside:p=>((p.x-cx)/rx)**2+((p.z-cz)/rz)**2<=1&&inside(p),
    tick(g,dt){
      const a=sea(g.state),dry=a.air===id||id==='stern'&&!a.flooded;
      const inc=dt/(g.opts.motion?2.21:.27);
      v.water=clamp(v.water+(dry?-inc:inc),0,1);
      v.level=mix(.097,ceiling,v.water);
      volume.visible=v.water<.998;
      surface.position.y=lip.position.y=v.level;
      wall.position.y=(v.level+ceiling)*.5;
      wall.scale.set(rx,Math.max(.001,ceiling-v.level),rz);
      map.uniforms.t.value=g.time;
    }};
  q.volumes.push(v);
  q.resets.push(s=>{const a=sea(s);v.water=+(a.air!==id&&(id!=='stern'||a.flooded));});
  return v;
}

export function conchPort(q,id,x,y,z,title,tip,yaw=0){
  const w=q.w,p=group(w.scene,x,y,z,yaw);
  const base=group(p);
  lathe(base,lagoon,0,0,0,[[0,0],[.411,0],[.407,.102],[.279,.176],[.175,.354],[.234,.729],[.389,.819],[.371,.899],[0,.917]],18);
  for(const [r,h] of [[.401,.112],[.244,.239],[.192,.514],[.353,.853]])ring(base,'gold',0,h,0,r,.028,PI/2);
  const lip=group(base,0,1.193,0);
  ring(lip,'antique',0,0,0,.328,.057);
  ring(lip,aqua,0,0,0,.299,.017);
  for(let j=0;j<7;j++)ball(lip,'polished',.356*cos(TAU*j/7),.356*sin(TAU*j/7),0,.049,.068,.049);
  inscription(base,title,0,.597,.291,1.034,.284);
  const bubble=ball(p,lit('#c2ffff',1.26,{transparent:true,opacity:.53}),0,1.194,0,.228);
  glow(p,0,1.25,.053,.988,'#a7f9ff',.571);
  const rays=ring(p,fire,0,.076,0,.434,.018,PI/2);
  q.labels.set(id,title);
  const item=q.bind(id,[x,y+1.075,z],[1.064,1.376,.872,2.904],s=>{
    const a=sea(s),out=a.air===id||id==='stern'&&!a.flooded;
    return click((out?'收回空气':'送入空气')+' · '+title);
  },g=>{
    const old=sea(g.state);
    if(g.change({type:'air',id})){
      g.audio.play('wake');const a=sea(g.state);
      const text=tip?.(a,old,g);
      if(text)gameLine(g,'潮息海螺',text,5.2);
      else note(g,(a.air===id?'海水退去':'海水回流')+'　·　'+title);
    }else gameLine(g,'潮息海螺',id==='cabin'?'舱门被铁栓卡住，水还排不出去。':'石梯已经升起来了，水母在上面等着我。');
  });
  q.frames.push(({time:t,state:s})=>{
    const a=sea(s);
    bubble.scale.setScalar((a.air===id||id==='stern'&&!a.flooded?.212:.108)+sin(t*2.537)*.019);
    rays.rotation.z=t;
  });
  batch(base);return {item,p};
}

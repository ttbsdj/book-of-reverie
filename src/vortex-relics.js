import * as T from 'three';
import {PI,TAU,group,mesh,bar,ball,box,ring,star,cyl,glow,batch,lit,mat} from './geometry.js';
import {surface} from './materials.js';
import {seeded} from './motion.js';

const {sin,cos}=Math;
const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const gold='#efbc74',night='#142958',trim=lit('#ffe0a6',1.56);

function dial(){
  const map=surface('violetClock',1024,1024,c=>{
    const rng=seeded(763);
    c.translate(512,512);
    const bg=c.createRadialGradient(-115,-168,22,0,0,521);
    bg.addColorStop(0,'#325c7c');bg.addColorStop(.68,'#122843');
    bg.addColorStop(.72,'#0b182b');bg.addColorStop(.76,'#20416a');
    bg.addColorStop(.97,'#15283f');bg.addColorStop(1,'#ae8648');
    c.fillStyle=bg;c.fillRect(-512,-512,1024,1024);
    const circle=(r,color,width=2,x=0,y=0)=>{
      c.strokeStyle=color;c.lineWidth=width;
      c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
    };
    c.fillStyle='#ffffffa4';
    for(let i=0;i<680;i++){
      const a=rng()*TAU,r=355*Math.sqrt(rng()),k=.32+2.2*rng()**3;
      c.beginPath();c.arc(sin(a)*r,cos(a)*r,k,0,TAU);c.fill();
    }
    for(let i=0;i<12;i++){
      circle(165,'#9abad952',1.8,0,169);c.rotate(PI/6);
    }
    for(const r of [58,66,95,273,286,345,350,373,466,493])circle(r,'#d9ba74',r===373?4:2);
    for(let i=0;i<120;i++){
      c.fillStyle=i%10===0?'#ffe2a4':'#e8ad63';
      c.fillRect(-1.75,-488,3.5,i%5===0?19:10);
      if(i%5===0)c.fillRect(-1.35,-345,2.7,54);
      if(i%10===0){
        c.fillStyle='#ffe7b0';c.font='bold 74px Georgia, serif';
        c.textAlign='center';c.textBaseline='middle';
        c.fillText(numerals[i/10],0,-415);
        c.beginPath();c.moveTo(0,-273);c.lineTo(14,-170);c.lineTo(0,-52);c.lineTo(-14,-170);
        c.closePath();c.fillStyle='#efcd8049';c.fill();c.stroke();
      }
      c.rotate(PI/60);
    }
  },false);
  return lit('#ffffff',1.04,{map});
}

// A reusable movement with individually rotating pallet wheels and clock hands.
function gear(teeth){
  const g=group();
  const m=mat(gold,{roughness:.41,metalness:.36});
  ring(g,m,0,0,0,.93,.076,0,0,TAU,64);
  ring(g,'polished',0,0,.057,.888,.015);
  ring(g,m,0,0,0,.173,.054);
  for(let i=0;i<teeth;i++){
    const a=i*TAU/teeth;
    box(g,m,sin(a),cos(a),0,3.35/teeth,.177,.103).rotation.z=-a;
    if(i%(teeth/6)===0){
      box(g,m,.55*sin(a),.55*cos(a),0,.079,.727,.063).rotation.z=-a;
      ball(g,trim,.919*sin(a),.919*cos(a),.076,.03,.03,.016,7);
    }
  }
  batch(g);
  return g;
}

function timepiece(face){
  const g=group(),r=1;
  mesh(g,new T.CircleGeometry(r,80),face);
  cyl(g,'darkMetal',0,0,-.117,1,.22,1,56).rotation.x=PI/2;
  ring(g,'antique',0,0,-.036,1.036,.071,0,0,TAU,72);
  ring(g,'polished',0,0,.015,1.066,.022);
  ring(g,trim,0,0,.026,.992,.008);
  for(let i=0;i<12;i++){
    const t=i*PI/6;
    star(g,'polished',sin(t)*1.083,cos(t)*1.083,.045,i%3?.047:.096,.32,4,.016).rotation.z=-t;
  }
  star(g,trim,0,0,.089,.105,.56,8,.032);
  ball(g,'gold',0,0,.125,.062,.062,.039);
  batch(g);
  return g;
}

function hand(length,material){
  const g=group();
  box(g,material,0,length*.37,0,.023,length*1.08,.021);
  star(g,material,0,length*.82,0,.114,.28,4,.023).scale.set(.51,1.52,1);
  ring(g,material,0,-length*.203,.005,.036,.011,0,0,TAU,12);
  return batch(g);
}

function hoop(){
  const g=group();
  for(const [r,h,m] of [[6.97,.034,trim],[7.15,.068,'gold'],[7.48,.017,trim],[8.02,.154,night],[8.24,.052,'gold'],[9.12,.036,'polished']]){
    ring(g,m,0,0,0,r,h,PI/2,0,TAU,112);
  }
  const pale=lit('#94e6ff',1.68);
  for(let i=0;i<96;i++){
    const a=-i*TAU/96;
    const ray=group(g,0,0,0,a);
    box(ray,i%4?'gold':trim,0,0,7.47,i%4?.032:.078,.043,i%4?.36:1.01);
    if(i%8===0){
      const crown=group(ray,0,0,6.93);crown.rotation.x=PI/2;
      star(crown,'polished',0,0,-.04,.51,.375,4,.086).scale.x=.685;
      star(crown,pale,0,0,.05,.379,.28,4,.026).scale.x=.675;
      star(crown,pale,0,0,-.068,.379,.28,4,.026).scale.x=.675;
      const rod=group(ray,0,0,8.517);
      box(rod,'gold',0,0,0,.104,.112,1.3);
      for(const x of [-1,1])bar(rod,'gold',[0,0,.14],[x*.875,0,-.51],.04,.025);
      ball(rod,pale,0,0,.61,.091,.105,.091,8);
    }
  }
  return batch(g);
}

export function clockwork(w){
  const gearA=gear(36),gearB=gear(24),dialFace=timepiece(dial());
  const hour=hand(.573,'gold'),minute=hand(.852,trim),gate=hoop();
  const spinners=[];
  for(let i=0;i<8;i++){
    const drum=gate.clone(),even=!(i%2);
    drum.position.y=7.16-10*i;
    drum.rotation.x=(even?.041:-.044);
    w.scene.add(drum);
    spinners.push([drum.rotation,'y',even?.072:-.048,i]);
    if(i===7)break;
    const y=-4.2-10*i,a=i*1.435-.91;
    const wall=group(w.scene,Math.sin(a)*11.29,y,-Math.cos(a)*11.29,-a);
    wall.rotation.order='YXZ';wall.rotation.x=.106*(even?1:-1);
    wall.rotation.z=even?-.152:.104;
    const clock=group(wall,0,-.6,0);
    clock.scale.setScalar(i%3?3.615:4.336);
    const h=hour.clone(),m=minute.clone();
    h.position.z=.041;m.position.z=.065;
    clock.add(dialFace.clone(),h,m);
    spinners.push([h.rotation,'z',-.073,-1.46-i],[m.rotation,'z',-.487,1.62+i*1.24]);
    // A staggered back layer of gears peeks around each clock.
    for(const [x,dy,z,r,rate] of [[-4.06,-1.71,.02,2.08,.105],[ -4.21,1.92,.5,1.44,-.155],[4.82,.8,-1.21,2.54,.116]]){
      const wheel=(r>2?gearA:gearB).clone();
      wheel.scale.setScalar(r);wheel.position.set(x,dy,z);
      wall.add(wheel);spinners.push([wheel.rotation,'z',rate,i*.437]);
    }
    for(const side of [-1,1]){
      const a2=a+side*2.59;
      const wheel=gearA.clone();wheel.scale.setScalar(2.79+(even?1.51:0));
      wheel.position.set(sin(a2)*13.62,y+side*2.79,-cos(a2)*13.62);
      wheel.rotation.order='YXZ';wheel.rotation.set(.48*side,-a2,0);
      w.scene.add(wheel);spinners.push([wheel.rotation,'z',side*.16,i*.311]);
    }
  }
  const zenith=dialFace.clone(),short=hour.clone(),long=minute.clone();
  short.position.z=.043;long.position.z=.066;
  zenith.add(short,long);
  spinners.push([short.rotation,'z',.041,1.628],[long.rotation,'z',.47,2.39]);
  zenith.position.y=12.58;zenith.rotation.x=PI/2;zenith.scale.setScalar(6.64);
  w.scene.add(zenith);
  spinners.push([zenith.rotation,'z',-.065,.07]);
  glow(w.scene,0,10.97,0,13.2,'#aedbff',.9);
  w.updates.push(t=>{for(const [r,axis,rate,offset] of spinners)r[axis]=offset+t*rate;});
}

function emblem(color,number){
  const face=surface('vortexMemory'+number,384,512,c=>{
    const tint=c.createRadialGradient(192,181,18,192,236,257);
    tint.addColorStop(0,'#0d1831');tint.addColorStop(.46,'#0f2144');
    tint.addColorStop(1,color);
    c.fillStyle=tint;c.fillRect(0,0,384,512);
    const rng=seeded(789+number);
    for(let i=0;i<183;i++){
      c.fillStyle=i%4?'#d2e7ff96':'#ffd790a8';
      c.fillRect(rng()*384,rng()*512,2,2);
    }
    c.translate(192,248);
    const path=(r,h,width,stroke)=>{
      c.beginPath();c.moveTo(0,-h);c.lineTo(r,0);
      c.lineTo(0,h);c.lineTo(-r,0);c.closePath();c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
    };
    path(174,231,4,'#ffdc8c');path(163,220,2,color);
    c.fillStyle='#fff7ca';c.shadowColor=color;c.shadowBlur=24;
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold 110px Georgia, serif';c.fillText(numerals[number],0,4,192);
    for(const side of [-1,1]){
      c.save();c.translate(0,side*117);c.strokeStyle='#ffe3a4';c.lineWidth=2;
      c.beginPath();c.moveTo(-58,0);c.lineTo(58,0);c.stroke();path(10,19,4,'#ffdb85');
      c.restore();
    }
  },false);
  return lit('#ffffff',1.46,{map:face});
}

// The dark enamel fronts are cut into irregular, solid glass facets. All six
// seals are legible from the shaft, with their order engraved in Roman numerals.
function shard(parent,color,number){
  const rough=group(parent);
  const core=[[0,1.014],[.443,.49],[.692,-.115],[.201,-.67],[0,-1.103],[-.451,-.527],[-.617,.017],[-.494,.494]];
  const c=new T.Color(color),rim=lit(color,1.55);
  const front=new T.Shape(),gem=group(rough);
  const frontEdge=[],backEdge=[];
  for(const [i,[x,y]] of core.entries()){
    const px=x*.827,py=y*.812;
    front[i?'lineTo':'moveTo'](px,py);
    frontEdge.push([px,py,.12]);
    backEdge.push([x,y,-.037]);
  }
  front.closePath();
  const geo=new T.ShapeGeometry(front),uvs=geo.getAttribute('uv');
  for(let i=0;i<uvs.count;i++)uvs.setXY(i,.5+uvs.getX(i)/1.222,.5+uvs.getY(i)/1.726);
  mesh(gem,geo,emblem(color,number),0,0,.12);
  const facets=[],tints=[];
  for(let i=0;i<core.length;i++){
    const j=(i+1)%core.length;
    const a=frontEdge[i],b=frontEdge[j],d=backEdge[i],e=backEdge[j];
    for(const [k,tri] of [[0,[a,b,d]],[1,[e,d,b]],[2,[d,e,[.015,0,-.325]]]]){
      const light=.25+.53*(cos(i*5.1+k)*.5+.5);
      const tint=c.clone().lerp(new T.Color('#ffffff'),k===0?.54:.12).multiplyScalar(light);
      for(const node of tri){facets.push(...node);tints.push(...tint.toArray());}
    }
    bar(gem,rim,d,e,.012);
    bar(gem,'polished',a,b,.012);
    bar(gem,rim,a,d,.008);
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(facets,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  shell.computeVertexNormals();
  mesh(gem,shell,lit('#ffffff',1.32,{side:T.DoubleSide,vertexColors:true}));
  const halo=group(rough),light=lit('#ffffce',2.08);
  for(const k of [-1,1]){
    const arc=ring(halo,'polished',0,0,-.09,.923,.019,0,0,1.63,38);
    arc.rotation.z=(k===1?0:PI)-.815;
    ring(halo,rim,0,0,-.087,.979,.007,0,0,1.355,36).rotation.z=(k===1?0:PI)-.676;
    star(halo,'gold',k*.923,0,0,.149,.39,4,.049);
    star(halo,light,k*.923,0,.053,.095,.32,4,.009);
    for(let i=-1;i<=1;i+=2)ball(halo,rim,k*.634,i*.668,-.089,.041,.041,.041,7);
    for(let j=0;j<5;j++){
      const x=(j-2)*.112;
      star(halo,light,x,k*(1.205-.55*Math.abs(x)),0,j===2?.122:.035,.32,4,.013);
    }
  }
  batch(rough);
  return glow(rough,0,0,-.25,4.47,color,.65);
}

export function memories(w){
  w.memories=[];
  const colors=['#62e6ff','#ffc36b','#c6a4ff','#68ffbf','#ff8db7','#93b8ff'];
  for(const [i,deg] of [0,65,145,-133,-63,12].entries()){
    const a=deg*PI/180,x=4.35*sin(a),y=-8-i*10,z=-4.35*cos(a);
    const p=group(w.scene,x,y,z,-a);
    const shine=shard(p,colors[i],i+1);
    const seal=group(p,0,-.988,.259);
    ball(seal,night,0,0,0,.199,.199,.049);
    ring(seal,'polished',0,0,.018,.189,.021);
    const glowInk=lit('#6cffe3',2.38);
    bar(seal,glowInk,[-.101,-.003,.065],[-.022,-.082,.065],.017);
    bar(seal,glowInk,[-.032,-.082,.065],[.108,.091,.065],.017);
    batch(seal);
    const orbit=group(p);
    for(let j=0;j<11;j++){
      const b=j*2.399,r=1.2+.127*sin(j*1.55);
      const chip=mesh(orbit,new T.OctahedronGeometry(j%3===0?.083:.037),lit(colors[i],2.032),
        sin(b)*r,cos(b)*r,.245*sin(4*b));
      chip.rotation.set(j*.514,j*.799,b);chip.scale.y=1.821;
    }
    batch(orbit);
    w.memories.push(w.item('memory'+i,x,y,z,1.85,2.38,1.85,7.3));
    w.updates.push((t,dt,s)=>{
      const done=!!(s.memories&(1<<i));
      seal.visible=done;
      shine.material.opacity=done?.18:.52+.13*sin(2.52*t+i);
      p.position.y=y+.086*sin(t*1.326+i);
      p.rotation.y=-a+.108*sin(t*.852+i);
      p.rotation.z=.044*cos(1.038*t-i);
      orbit.rotation.z=t*(done?.091:.242)+i;
    });
  }
}

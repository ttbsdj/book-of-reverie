import * as T from 'three';
import {PI,TAU,tex,group,mesh,bar,ball,box,ring,star,cyl,lathe,glow,shade,batch,lit,mat,noCast,zone} from './geometry.js';
import {seeded,range} from './motion.js';
import {vortexSky,seaLight} from './vortex-sky.js';
import {clockwork,memories} from './vortex-relics.js';

const {sin,cos}=Math;
const glass=lit('#9af5ff',1.77),fire=lit('#ffe1a0',1.98);
const brass=mat('#d49755',{roughness:.372,metalness:.43});
const midnight=mat('#142645',{roughness:.48,metalness:.33});
const enamel=mat('#1d6180',{roughness:.34,metalness:.29});

function lostThings(w){
  const rng=seeded(1028);
  const key=group(),paper=group(),hourglass=group();
  ring(key,'gold',0,.313,0,.163,.029,0,0,TAU,18);
  ring(key,'polished',0,.313,0,.113,.008,0,0,TAU,18);
  star(key,fire,0,.313,0,.091,.34,4,.018);
  cyl(key,'gold',0,-.157,0,.031,.636,.031,8);
  for(const k of [.111,-.272,-.489])cyl(key,'polished',0,k,0,.051,.038,.051,8);
  box(key,'antique',.067,-.377,0,.107,.151,.057);
  for(const k of [-.324,-.434])box(key,'gold',.136,k,0,.063,.046,.057);
  const paperMat=mat('#ffe5bf',{map:tex.pages,side:T.DoubleSide});
  // Folded, torn leaves held between the shaft's moving rings.
  const leafGeo=new T.PlaneGeometry(.437,.554,6,3),verts=leafGeo.getAttribute('position');
  for(let i=0;i<verts.count;i++)verts.setZ(i,.039*sin(verts.getX(i)*13)+.036*cos(verts.getY(i)*8));
  leafGeo.computeVertexNormals();mesh(paper,leafGeo,paperMat);
  for(const s of [-1,1]){
    cyl(hourglass,'polished',0,s*.338,0,.213,.061,.213,14);
    const funnel=cyl(hourglass,'#557eaf',0,s*.159,0,.176,.298,.018,10);
    if(s<0)funnel.rotation.x=PI;
    ring(hourglass,'gold',0,s*.26,0,.155,.018,PI/2,0,TAU,14);
  }
  ring(hourglass,fire,0,0,0,.03,.028,PI/2,0,TAU,12);
  for(let i=0;i<3;i++){
    const a=i*TAU/3;
    cyl(hourglass,'gold',.193*cos(a),0,.193*sin(a),.014,.656,.014,6);
  }
  const shapes=[batch(key),batch(paper),batch(hourglass)];
  const moving=[];
  for(let j=0;j<54;j++){
    const a=rng()*TAU,r=5.53+2.72*rng(),y=.6-69*rng();
    const k=shapes[j%3].clone();
    k.position.set(r*sin(a),y,r*cos(a));
    k.scale.setScalar(.69+.99*rng());
    k.rotation.set(rng()*2.5,rng()*TAU,rng()*TAU);
    w.scene.add(k);moving.push([k,y,rng()*PI]);
  }
  const fragments=new T.InstancedMesh(new T.OctahedronGeometry(1),mat('#fff4e6',{metalness:.47,roughness:.251}),293);
  const chip=new T.Object3D(),colors=['#aaccfe','#e4bb86','#75def6','#f1e9ff','#6e84bc','#6e84bc'];
  for(let i=0;i<fragments.count;i++){
    const a=rng()*TAU,r=5.03+rng()*6,scale=rng()**2*.36+.022;
    chip.position.set(sin(a)*r,4-rng()*75,cos(a)*r);
    chip.rotation.set(rng()*TAU,rng()*TAU,rng()*TAU);
    chip.scale.set(scale,.05+scale*(1.04+rng()*1.53),.4*scale);
    chip.updateMatrix();
    fragments.setMatrixAt(i,chip.matrix);fragments.setColorAt(i,new T.Color(colors[i%colors.length]));
  }
  w.scene.add(fragments);
  w.updates.push((t,dt)=>{
    for(const [k,y,q] of moving){
      k.rotation.y+=dt*(.105+.18*q);
      k.rotation.z+=dt*(.213-.17*q);
      k.position.y=y+.21*sin(.34*t+q*5);
    }
    fragments.rotation.y=.058*t;fragments.position.y=.29*sin(t*.55);
  });
}

function landing(w){
  const g=group(w.scene,0,-73.62,0);
  cyl(g,midnight,0,-.304,0,7.37,.6,6.986,72);
  cyl(g,enamel,0,0,0,3.269,.011,3.269,64);
  for(const [r,m] of [[1.78,'gold'],[1.86,'gold'],[2.93,'polished'],[3.175,'gold'],[3.273,glass],[6.61,'gold'],[6.96,fire],[7.281,'polished']]){
    ring(g,m,0,.007,0,r,.018,PI/2,0,TAU,80);
  }
  for(let i=0;i<72;i++){
    const a=i*TAU/72,ray=group(g,0,0,0,a);
    box(ray,i%3?'gold':fire,0,.008,3.06,.032,.012,i%6?.102:.218);
    if(i%3===0){
      box(ray,brass,0,.002,4.989,.023,.011,3.268);
      star(ray,i%6?'gold':glass,0,.022,6.81,i%6?.13:.223,.256,4,.012).rotation.x=-PI/2;
    }
    if(i%6===0){
      for(const s of [-1,1])bar(ray,'gold',[0,.012,1.928],[s*.385,.012,2.857],.014);
      star(ray,'polished',0,.014,2.511,.204,.29,4,.009).rotation.x=-PI/2;
    }
  }
  for(const [r,m,y] of [[1.76,'polished',.012],[1.58,midnight,.022],[1.36,glass,.035]]){
    star(g,m,0,y,0,r,.33,8,.009).rotation.x=-PI/2;
  }
  for(let i=-3;i<=3;i++){
    const ray=group(g,0,0,0,i*.643);
    const column=group(ray,0,0,6.62);
    const h=Math.abs(i)%2?1.65:2.41;
    lathe(column,midnight,0,0,0,[[.398,0],[.35,.186],[.201,.36],[.106,h-.44],[.245,h-.21],[.221,h]],12);
    for(const [y,r] of [[.18,.36],[.354,.223],[h-.23,.246],[h,.26]])cyl(column,'gold',0,y,0,r,.061,r,14);
    const jewel=mesh(column,new T.OctahedronGeometry(.23),glass,0,h+.366,0);jewel.scale.y=1.58;
    glow(column,0,h+.366,0,1.789,'#65f1ff',.78);
    if(i!==0)continue;
    const wheel=group(column,0,h+.393,0);
    ring(wheel,'gold',0,0,0,.689,.035);
    ring(wheel,fire,0,0,0,.59,.012);
  }
  batch(g);
}

function vault(w){
  w.item('vault',0,-72,-4.7,2.98,3.22,1.08,7.3);
  const origin=group(w.scene,0,-73.62,-5.314);
  const frame=group(origin),hinges=[],jewels=[],clock={value:0};
  const archY=3.017;
  // The water beyond the doors is a real recess, occluded until they part.
  seaLight(origin,clock);
  const inner=mat('#286886',{side:T.DoubleSide,roughness:.37,metalness:.27});
  const lining=mesh(frame,new T.CylinderGeometry(1.743,1.743,.572,44,1,true,PI/2,PI),inner,0,archY,-.06);
  lining.rotation.x=PI/2;
  box(frame,glass,0,.035,-.302,3.465,.079,.045);
  for(const side of [-1,1])box(frame,inner,side*1.789,archY*.5,-.06,.103,archY,.572);
  for(const [r,d,m,z] of [[2.483,.142,midnight,0],[2.61,.053,'gold',.091],[2.189,.046,fire,.021],[1.876,.166,'gold',.109],[1.736,.044,glass,.205]]){
    ring(frame,m,0,archY,z,r,d,0,0,PI,64);
    for(const s of [-1,1])cyl(frame,m,s*r,archY*.5,z,d,archY,d,16);
  }
  for(let i=0;i<=24;i++){
    const a=PI*i/24;
    const c=cos(a),s=sin(a);
    const edge=group(frame,2.353*c,archY+2.353*s,.088);
    edge.rotation.z=a;
    box(edge,'gold',0,0,0,.539,i%3?.045:.099,.105);
    if(i%3===0){
      star(edge,'polished',.323,0,.019,.212,.32,4,.122);
      star(edge,glass,.323,0,.15,.113,.24,4,.022);
    }
  }
  for(const side of [-1,1]){
    const panel=group(origin);
    hinges.push([panel,side]);
    const top=new T.Shape();
    top.moveTo(0,0);top.lineTo(side*1.741,0);
    top.absarc(0,archY,1.741,side<0?PI:0,PI/2,side<0);top.closePath();
    mesh(panel,new T.ExtrudeGeometry(top,{depth:.215,bevelEnabled:false,curveSegments:28}),midnight,0,0,-.121);
    for(let j=0;j<3;j++){
      const faceX=(.292+j*.542)*side;
      const h=j===2?3.19:j===1?3.839:4.138;
      box(panel,enamel,faceX,h/2,.107,.474,h,.059);
      box(panel,'gold',faceX-.242*side,h/2,.157,.048,h,.052);
      const a=group(panel,faceX,h-.354,.172);
      star(a,'polished',0,0,0,.198,.225,4,.019).scale.y=1.441;
    }
    box(panel,'polished',side*.026,2.331,.177,.052,4.63,.091);
    for(const r of [1.024,1.235,1.572]){
      const arc=ring(panel,r===1.235?glass:'gold',0,1.631,.182,r,r===1.235?.012:.051,0,0,PI,56);
      arc.rotation.z=side<0?PI/2:-PI/2;
    }
    // Gilded backs become visible as the panels rotate past the viewer.
    const relief=group(panel,.85*side,1.737,-.128,PI);
    box(relief,enamel,0,0,0,1.347,3.081,.037);
    for(const sign of [-1,1]){
      box(relief,'gold',sign*.662,0,.017,.036,3.09,.039);
      box(relief,'gold',0,sign*1.53,.017,1.347,.036,.039);
      star(relief,glass,0,sign*1.116,.024,.216,.27,4,.019);
      bar(relief,'gold',[0,sign*.621,.037],[0,sign*1.516,.037],.026);
    }
    ring(relief,'polished',0,0,.028,.57,.028);
    ring(relief,glass,0,0,.028,.495,.012);
    star(relief,'gold',0,0,.04,.847,.268,8,.041).scale.x=.627;
    star(relief,glass,0,0,.085,.628,.224,8,.02).scale.x=.63;
    shade(panel,.856*side,.021,0,2.543,1.086,.5);
    batch(panel);
    const post=group(frame,side*2.109,0,.081);
    shade(post,0,.023,0,2.317,2.317,.82);
    lathe(post,midnight,0,0,0,[[0,0],[.514,0],[.486,.248],[.305,.444],[.247,3.086],[.418,3.243],[.362,3.45],[0,3.5]],16);
    for(const [h,r] of [[.187,.513],[.393,.361],[.566,.295],[3.04,.302],[3.25,.444],[3.468,.365]])cyl(post,'gold',0,h,0,r,.061,r,16);
    for(let j=0;j<8;j++){
      const a=j*TAU/8;
      cyl(post,'antique',sin(a)*.246,1.79,cos(a)*.246,.039,2.56,.039,8);
    }
    const lamp=group(post,0,1.679,.432);
    cyl(lamp,glass,0,0,0,.115,.637,.115,8);
    for(const s of [-1,1]){
      cyl(lamp,'gold',0,.369*s,0,s===1?.056:.219,.182,s===1?.219:.056,8);
      ball(lamp,fire,0,.472*s,0,.066,.079,.066,8);
    }
    glow(lamp,0,0,.12,1.748,'#52ddff',.88);
    for(let j=0;j<3;j++){
      const p=group(frame,side*(2.875+.481*j),0,-.264-.29*j);
      const h=4.487-j*.911;
      box(p,midnight,0,h/2,0,.514,h,.688);
      box(p,'gold',0,h/2,.361,.055,h,.037);
      cyl(p,brass,0,h+.299,0,.019,.631,.356,4).rotation.y=PI*.25;
      star(p,fire,0,h-.403,.38,.164,.29,4,.014).scale.y=1.921;
    }
  }
  for(const [r,m,z] of [[.508,'gold',.351],[.421,fire,.395]])ring(frame,m,0,5.429,z,r,.028);
  star(frame,'polished',0,5.429,.367,.75,.328,8,.14);
  star(frame,glass,0,5.429,.511,.611,.25,8,.043);
  glow(frame,0,5.429,.698,2.563,'#ffd895',.687);
  batch(frame);
  const clasp=group(origin,0,1.631,.434),dial=group(clasp),keyhole=group(clasp);
  const cyan=lit('#6afcff',2.1),dim=mat('#263762',{metalness:.34});
  cyl(dial,midnight,0,0,-.021,.916,.171,.916,48).rotation.x=PI/2;
  for(const r of [.47,.529,.793,.908])ring(dial,'polished',0,0,.075,r,.022);
  for(let j=0;j<36;j++){
    const a=j*PI/18;
    box(dial,'gold',sin(a)*.851,cos(a)*.851,.071,.031,.061,.057).rotation.z=-a;
    if(j%6!==0)continue;
    const x=sin(a)*.665,y=cos(a)*.665;
    ring(dial,'gold',x,y,.102,.103,.02);
    jewels.push(ball(clasp,dim,x,y,.127,.092,.092,.053,12));
    star(dial,fire,sin(a+PI/6)*.665,cos(a+PI/6)*.665,.094,.083,.23,4,.017).rotation.z=-a;
  }
  ring(keyhole,'polished',0,.115,.14,.166,.044,0,0,PI,24);
  for(const x of [-.166,.166])cyl(keyhole,'polished',x,.06,.14,.044,.126);
  box(keyhole,'gold',0,-.097,.154,.528,.359,.106,.04);
  ball(keyhole,midnight,0,-.047,.214,.073,.073,.012);
  box(keyhole,midnight,0,-.143,.215,.071,.142,.021);
  batch(keyhole);batch(dial);
  const flare=glow(origin,0,1.802,.746,6.51,'#9ff9ff',0);
  const spill=glow(origin,0,.082,.564,4.138,'#5ad9ff',0);
  spill.scale.y=1.074;
  w.unlock=p=>{
    const lift=range(p,.19,.59),open=range(p,.387,.927);
    const rot=range(p,.01,.431)*PI;
    clasp.position.y=1.631+lift*2.381;
    clasp.scale.setScalar(1-lift*.99);
    clasp.visible=lift<1;
    dial.rotation.z=rot;
    for(let j=0;j<6;j++){
      const a=j*PI/3-rot;
      jewels[j].position.set(.665*sin(a),.665*cos(a),.127);
    }
    // Preserve the hinge at the outer edge as the leaves swing towards us.
    const angle=open*.489*PI;
    for(const [panel,s] of hinges){
      panel.rotation.y=s*angle;
      panel.position.x=s*1.709*(1-cos(angle));
      panel.position.z=1.709*sin(angle);
    }
    flare.material.opacity=.76*range(p,.35,.84);
    spill.material.opacity=.85*open;
  };
  w.unlock(0);
  w.updates.push((t,dt,s)=>{
    clock.value=t;
    jewels.forEach((j,i)=>j.material=s.memories&(1<<i)?cyan:dim);
  });
}

export function makeTunnel(){
  const w=zone('tunnel',[3.53,3.53]);
  w.scene.background=new T.Color('#111c3b');
  w.scene.environment=tex.skyLight;w.scene.environmentIntensity=.42;
  w.scene.fog=new T.FogExp2('#243860',.031);
  w.scene.add(new T.HemisphereLight('#cee3ff','#8591d7',1.39));
  const key=new T.DirectionalLight('#ffdfb2',1.763);key.position.set(2,7,5);
  const rim=new T.DirectionalLight('#68d7ff',1.522);rim.position.set(-3,-1,-4);
  w.scene.add(key,rim);
  vortexSky(w);clockwork(w);lostThings(w);memories(w);landing(w);vault(w);
  noCast(w.scene);
  return w;
}

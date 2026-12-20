import * as T from 'three';
import {PI,TAU,V,group,box,bar,ball,cyl,lathe,star,curve,ring,mesh,plane,shade,glow,point,zone,tex,mat,lit,batch,noCast} from './geometry.js';
import {surface} from './materials.js';
import {seeded} from './motion.js';
import {vase,pot,bookStack,bouquet} from './props.js';
import {nightSea,islands} from './tidal-sky.js';
import {stationRift} from './station-rift.js';

const warm=lit('#ffd38f',1.63),pearl=lit('#fff4ba',2.5),ice=lit('#88f4ff',1.4);
const teal='#155b68',navy='#102f43';
const {sin,cos}=Math;

function stamp(name,text,sub,colors=['#103a49','#ffe1a1'],ticket=false){
  const map=surface(name,768,320,(c,w,h)=>{
    const [ink,foil]=colors;
    c.fillStyle=ink;c.fillRect(0,0,w,h);
    c.strokeStyle=foil;
    for(const i of [8,19]){
      c.lineWidth=i===8?4:2;c.strokeRect(i,i,w-i*2,h-i*2);
    }
    c.save();
    if(ticket){
      c.setLineDash([10,8]);c.lineWidth=3;c.beginPath();c.moveTo(627,0);c.lineTo(627,h);c.stroke();c.translate(-54,0);
    }
    c.fillStyle=foil;c.textAlign='center';c.textBaseline='middle';c.font='bold 85px "SimSun",serif';
    c.fillText(text,w/2,145);
    c.font='bold 31px Georgia,serif';c.fillText(sub,w/2,241);
    for(const k of [-1,1])c.fillText('✦',w/2+(ticket?234:275)*k,145);
    c.restore();
    if(ticket){
      c.fillStyle=foil;c.font='bold 50px Georgia';c.fillText('02',670,178);
      for(let i=0;i<16;i++)c.fillRect(658+i*5,218,i%3?2:4,35);
    }
  },false);
  return lit('#ffffff',ticket?.88:1.04,{map});
}
function lamp(g,x,y,z,s=1){
  const p=group(g,x,y,z);p.scale.setScalar(s);
  lathe(p,'gold',0,0,0,[[0,0],[.173,0],[.172,.045],[.093,.106],[.174,.168],[.164,.18],[0,.18]],8);
  cyl(p,warm,0,.372,0,.212,.4,.139,8);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    bar(p,'antique',[.143*sin(a),.172,.143*cos(a)],[.219*sin(a),.578,.219*cos(a)],.012,.015,6);
  }
  lathe(p,teal,0,.56,0,[[0,0],[.258,0],[.259,.045],[.155,.081],[.089,.172],[.046,.184],[0,.23]],8);
  cyl(p,'gold',0,.562,0,.254,.018,.248,8);
  ball(p,'polished',0,.807,0,.048,.074,.048,8);
  glow(p,0,.383,.069,1.556,'#ffbd69',.74);
}
function booth(w){
  const g=group(w.statics,-2.24,0,-2.34,.195);
  w.solid(-2.24,-2.34,2.87,2.21);
  shade(g,0,.003,0,4.58,3.4,.78);
  box(g,navy,0,1.266,0,2.49,2.53,1.538,.039);
  box(g,'walnut',0,.521,.788,2.44,.978,.056);
  for(let i=-7;i<=7;i++)box(g,'teal',.151*i,.496,.826,.143,.96,.04);
  for(const k of [-1,1]){
    const pane=group(g,1.25*k,0,0,k*PI*.5);
    box(pane,'gold',0,1.68,0,1.22,1.462,.017);
    box(pane,'antique',0,1.688,.02,1.164,1.38,.028);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(pane,warm,i*.371,1.69+j*.429,.05,.349,.405,.018);
    for(const h of [.28,.754,2.47])box(pane,'gold',0,h,0,1.5,.032,.057);
    for(const v of [-1,1]){
      const post=group(g,k*1.229,0,v*.766);
      cyl(post,'teal',0,1.44,0,.091,2.87,.113,12);
      for(const h of [.17,.26,1.03,2.4,2.49,2.581])cyl(post,'gold',0,h,0,.128,.053,.134,12);
    }
  }
  for(const h of [.14,.852,.951,2.48])box(g,'gold',0,h,.865,2.411,.034,.037);
  box(g,'oak',0,1.026,.909,2.58,.135,.67,.021);
  box(g,'gold',0,1.03,1.237,2.54,.031,.035);
  for(let j=-3;j<=3;j++)for(let i=0;i<2;i++){
    box(g,warm,j*.312,1.436+i*.638,.781,.281,.591,.023);
  }
  box(g,'marine',0,1.472,.845,1.09,.813,.07,.022);
  for(let i=-5;i<=5;i++)box(g,'antique',i*.08,1.623,.892,.016,.511,.03);
  for(const h of [1.405,1.859])box(g,'gold',0,h,.909,1.08,.042,.044);
  box(g,navy,0,2.254,.865,1.72,.724,.108,.038);
  plane(g,stamp('tideSign','潮 汐 车 站','T H E   T I D A L    L I N E'),0,2.258,.923,1.676,.695);
  for(const k of [-1,1])star(g,'polished',k*.85,.514,.85,.155,.28,8);
  // Glazed, concave canopy with brass meridians.
  const canopy=group(g,0,2.709,0);canopy.scale.z=.71;
  const roof=[[0,0],[1.906,0],[1.895,.123],[1.525,.169],[1.18,.298],[.737,.59],[.512,.884],[.346,1.26],[0,1.31]];
  lathe(canopy,teal,0,0,0,roof,32);
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    curve(canopy,'gold',roof.slice(1,-1).map(([r,y])=>[r*sin(a),y+.012,r*cos(a)]),.019,14);
  }
  for(const y of [0,.121])ring(canopy,'gold',0,y,0,1.903,.024,PI/2);
  for(let i=0;i<25;i++)ball(canopy,pearl,1.828*sin(i*.13),-.018,1.828*cos(i*.13),.033,.041,.036,6);
  cyl(g,'antique',0,4.001,0,.09,.289,.337);
  star(g,warm,0,4.326,0,.222,.29,4,.04);
  // Illuminated enamel station clock.
  const clock=group(g,0,3.201,1.192);
  cyl(clock,'antique',0,0,0,.555,.26).rotation.x=PI/2;
  cyl(clock,lit('#fff1b4'),0,0,.13,.482,.024,.482,48).rotation.x=PI/2;
  ring(clock,'gold',0,0,.123,.521,.052);
  ring(clock,'gold',0,0,.155,.36,.009);
  for(let i=0;i<60;i++){
    const face=group(clock);face.rotation.z=i*TAU/60;
    box(face,'dark',0,.416,.158,i%5?.009:.035,i%5?.041:.085,.016);
  }
  for(const [a,len] of [[.92,.253],[-1.121,.372]]){
    const hand=group(clock);hand.rotation.z=a;box(hand,'marine',0,len*.43,.18,.042,len,.018);
  }
  ball(clock,'gold',0,0,.189,.052);
  const sec=group(w.scene);
  sec.position.copy(clock.localToWorld(V(0,0,.212)));sec.rotation.order='YXZ';sec.rotation.y=.195;
  box(sec,'red',0,.159,0,.013,.439,.011);
  noCast(sec);
  bookStack(g,-.72,1.094,1.014,.961,3);
  vase(g,.836,1.094,.995,1.02,'teal');
  box(g,'antique',0,1.126,1.058,.592,.062,.332,.021);
  box(g,'teal',0,1.161,1.06,.541,.016,.279,.008);
  const p=g.localToWorld(V(0,1.37,1.148));
  const pass=group(w.scene,p.x,p.y,p.z,.195);
  pass.rotation.x=-.46;
  box(pass,'sheet',0,0,0,.437,.185,.013,.004);
  plane(pass,stamp('tidePass','乘 车 券','M O O N L I G H T',['#ffecc1','#146078'],true),0,0,.008,.432,.18);
  glow(pass,0,0,.012,.759,'#f3d795',.163);
  w.item('ticket',p.x,p.y,p.z,.96,.659,.525,2.35);
  point(w.scene,'#ffbe6c',7.88,5,p.x,2.225,p.z+.609);
  w.updates.push((t,dt,s)=>{
    sec.rotation.z=-Math.floor(t)*TAU/60;pass.visible=!s.ticket;
    pass.position.y=p.y+.024*sin(2.69*t);pass.rotation.z=.053*sin(1.609*t);
  });
}

function railway(w){
  const p=group(w.scene),track=group(p,6.01);
  for(let i=-10;i<=10;i++){
    const z=i*5.9;
    box(track,navy,0,-.503,z,2.684,.275,5.916);
    for(const k of [-1,1]){
      box(track,'darkMetal',k*.789,-.169,z,.094,.177,5.919);
      box(track,'polished',k*.789,-.093,z,.151,.032,5.919);
      cyl(track,'teal',k*.91,-.937,z,.211,1.157,.289,8);
    }
    for(let j=0;j<11;j++)box(track,'walnut',0,-.315,z+5.91*(j-5)/11,2.362,.142,.226);
    const post=group(track,1.273,0,z);
    cyl(post,'teal',0,1.94,0,.068,4.58,.137,8);
    for(let j=0;j<3;j++)cyl(post,'gold',0,3.88+j*.175,0,.14,.047,.136,8);
    bar(post,'gold',[0,4.031,0],[-1.213,4.031,0],.036);
    curve(post,'gold',[[0,3.354,0],[-.161,3.752,0],[-.46,3.957,0],[-.935,4.023,0]],.024,10);
    bar(post,'antique',[-.961,4.033,0],[-.961,3.81,0],.016);
    ball(post,warm,-.961,3.683,0,.116,.17,.117,9);
    cyl(post,teal,-.961,3.806,0,.077,.125,.197,8);
    if(Math.abs(i)<4)glow(post,-.961,3.691,0,1.631,'#ffe28f',.52);
    curve(post,navy,[[0,4.219,0],[0,3.904,2.95],[0,4.219,5.9]],.014,12);
  }
  // Both rails can be examined along the entire platform.
  const sign=group(p,4.385,0,0,-PI/2);
  box(sign,'gold',0,.428,0,1.05,.42,.075,.036);
  plane(sign,stamp('railSign','候 车 处','P L A T F O R M   0 2'),0,.428,.04,1.01,.389);
  for(const k of [-1,1]){
    cyl(sign,teal,k*.469,.326,0,.046,.688,.066,12);
    ball(sign,warm,k*.469,.70,0,.049);
  }
  w.item('rail',5.8,.2,0,3.07,1.08,14.95,3.92);
  noCast(batch(p));
}

function quay(w){
  const g=w.statics,rng=seeded(882);
  const planks=Array.from({length:7},(_,i)=>mat(new T.Color('#bd7848').multiplyScalar(.65+.071*i),{map:tex.wood,roughness:.64}));
  for(let i=-22;i<=22;i++){
    const z=i*.321;
    for(let j=0;j<3;j++){
      const x=(j-1)*3;
      // Split the centre planks under the brass flange. The opening is
      // real geometry, including the timber joist under the front edge.
      const wood=planks[Math.floor(rng()*7)];
      const dz=Math.max(0,Math.abs(z-w.rift.z)-.157);
      if(!x&&dz<w.rift.radius){
        const cut=Math.sqrt(w.rift.radius**2-dz**2);
        for(const k of [-1,1])box(g,wood,k*(1.495+cut)/2,-.114,z,1.495-cut,.222,.314,.01);
      }else box(g,wood,x,-.114,z,2.99,.222,.314,.01);
      if(!(i%2))for(const k of [-1.39,1.39])cyl(g,'antique',x+k,.001,z,.015,.007,.015,6);
    }
  }
  for(const k of [-1,1]){
    for(const x of [3.91,3.991,4.36,4.417])box(g,'polished',k*x,.004,0,.02,.013,14.32);
    for(let j=-15;j<=15;j++)box(g,j%4?'gold':warm,4.17*k,.005,j*.453,.115,.012,.115).rotation.y=.785;
    for(const z of [-5.94,-2.941,0,2.941,5.94]){
      const gap=Math.abs(z-w.rift.z)<w.rift.radius+.137?w.rift.radius:0;
      box(g,'walnut',k*(4.65+gap)/2,-.219,z,4.65-gap,.34,.274);
      cyl(g,'marine',4.377*k,-.774,z,.137,1.64,.168,10);
    }
    for(let r=-3;r<=3;r++){
      if(k===1&&r===0)continue; // the waiting sign occupies this post
      const post=group(g,4.378*k,0,r*2.317);
      cyl(post,'teal',0,.416,0,.073,.862,.099,10);
      cyl(post,'gold',0,.85,0,.119,.107,.117,12);
      ball(post,'polished',0,.971,0,.088,.117,.088,8);
      if(k<0&&r<3){
        for(const y of [.46,.826])curve(post,'gold',[[0,y,0],[0,y-.163,1.16],[0,y,2.317]],.019,13);
      }
    }
    for(let j=-4;j<=4;j++){
      const x=j*1.09;
      cyl(g,'marine',x,.391,k*7,.048,.811,.066,10);
      ball(g,'gold',x,.807,k*7,.073,.086,.073,8);
    }
    for(const y of [.29,.751])bar(g,'gold',[-4.43,y,k*7],[4.43,y,k*7],.021);
  }
  for(const z of [-5.97,2.1]){
    for(const k of [-1,1]){
      const post=group(g,3.618*k,0,z);
      w.circle(k*3.618,z,.208);
      shade(post,0,.008,0,1.848,1.848,.67);
      lathe(post,teal,0,0,0,[[0,0],[.238,0],[.23,.26],[.151,.33],[.134,.638],[.071,.761],[.063,3.88],[0,3.88]],10);
      for(const [y,r] of [[.163,.245],[.323,.179],[.64,.142],[.782,.12],[2.965,.127],[3.756,.128]])cyl(post,'gold',0,y,0,r,.063,r,12);
      ball(post,'gold',0,3.939,0,.121,.179,.121,10);
      curve(post,'gold',[[0,2.636,0],[-k*.112,2.96,0],[-k*.495,3.146,0],[-k*.85,3.19,0]],.029,12);
      bar(post,'antique',[0,3.193,0],[-k*.908,3.193,0],.045);
      lamp(post,-k*.692,2.319,0,1.043);
      point(w.scene,'#ffc17c',6.02,5.7,k*2.933,2.437,z+.26);
    }
    const wire=t=>[(t-.5)*7.236,3.805-.539*sin(PI*t),z];
    curve(g,'antique',Array.from({length:21},(_,i)=>wire(i/20)),.009);
    for(let i=1;i<22;i++){
      const [x,y]=wire(i/22);
      cyl(g,'gold',x,y-.05,z,.016,.102,.031,8);
      ball(g,i%4?warm:ice,x,y-.137,z,.04,.056,.039,7);
    }
  }
  for(const k of [-1,1]){
    const bench=group(g,2.31*k,0,5.783,PI);
    w.solid(2.31*k,5.783,2.03,.71);
    for(let i=0;i<4;i++){
      box(bench,'oak',0,.449,(i-1.5)*.143,1.973,.074,.128,.014);
      box(bench,'cherry',0,.621+i*.117,-.272,1.973,.102,.064,.016);
    }
    for(const x of [-.826,.826]){
      box(bench,navy,x,.51,-.324,.097,1.025,.109);
      box(bench,navy,x,.208,.218,.107,.423,.106);
      curve(bench,'gold',[[x,.383,-.341],[x,.708,-.148],[x,.69,.217],[x,.391,.297]],.033,16);
    }
    const planter=group(g,2.88*k,0,-6.197);
    pot(planter,0,0,0,1.674,'fern','teal');
    bouquet(planter,0,.433,0,1.82,17,['#ffaf99','#fff1ee','#89dbff','#ccb1ff']);
    w.circle(k*2.88,-6.197,.384);
  }
}

function returnDoor(w){
  const g=group(w.statics,0,0,6.484,PI);
  w.item('home',0,1.34,6.484,1.89,2.758,.455,2.58);
  w.solid(0,6.484,2.063,.52);
  box(g,'walnut',0,1.387,0,2.012,2.714,.371,.032);
  for(const k of [-1,1]){
    box(g,'cherry',.451*k,1.37,.197,.869,2.43,.087,.018);
    box(g,'walnut',.456*k,1.37,.245,.648,2.092,.039,.014);
    box(g,'teal',.456*k,1.37,.26,.582,2.022,.025,.016);
    box(g,'gold',.456*k,1.37,.277,.028,1.799,.024);
    ring(g,'gold',.456*k,1.37,.301,.207,.017);
    star(g,'gold',.456*k,1.37,.304,.148,.29,8,.018);
    ball(g,'polished',.065*k,1.26,.32,.043,.046,.053);
    for(const h of [.124,2.617])box(g,'gold',0,h,.203,1.937,.047,.086,.006);
  }
  box(g,ice,0,1.36,.247,.019,2.465,.023);
  box(g,'oak',0,2.752,0,2.206,.186,.552,.021);
  ring(g,'gold',0,2.845,.027,.667,.019,0,0,PI);
  star(g,ice,0,3.009,.085,.296,.261,8);
  glow(g,0,3.015,.113,1.579,'#a4eeff',.577);
  point(w.scene,'#8ee5ff',4,3.808,0,2.363,5.329);
}

export function makeStation(){
  const w=zone('station',[4.244,6.83]);
  w.scene.background=new T.Color('#142652');
  w.scene.environment=tex.skyLight;w.scene.environmentIntensity=.24;
  w.scene.fog=new T.FogExp2('#415b8d',.019);
  w.scene.add(new T.HemisphereLight('#bfdfff','#8896c1',1.36));
  const light=new T.DirectionalLight('#c5e2ff',1.74);
  light.position.set(4.72,8.69,-8.41);light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:32});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.bias=-.00043;light.shadow.normalBias=.012;
  light.shadow.mapSize.set(1024,1024);w.scene.add(light);
  stationRift(w);
  nightSea(w,w.rift);islands(w);railway(w);quay(w);booth(w);returnDoor(w);
  batch(w.statics);
  return w;
}

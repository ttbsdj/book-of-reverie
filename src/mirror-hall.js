import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {V,PI,TAU,group,box,bar,cyl,ring,ball,glow,star,plane,lit,mat,mesh,lathe,batch,noCast} from './geometry.js';
import {gameLine,note,inscription,marker} from './scenery.js';
import {sea,cleared} from './sea-progress.js';
import {passage,fire,aqua,lagoon,indigo,porcelain} from './sea-world.js';
import {range,damp,clamp} from './motion.js';
import {gesture} from './gestures.js';
import {traveler} from './travelers.js';
import {hand,click} from './quest.js';

const {sin,cos,hypot,abs,atan2}=Math;
const A=1.048,B=-4.659;

// The west wall is a live optical mirror. Its avatar is drawn only for the
// reflected camera. Across the aisle another self can leave the reflection
// and act on the player's recorded path.
function silverGlass(q){
  const w=q.w,mirror=new Reflector(new T.PlaneGeometry(19.21,5.98),{
    textureWidth:864,textureHeight:544,color:'#adbcd1',clipBias:.002,multisample:0
  });
  const target=mirror.getRenderTarget();
  target.texture.type=T.UnsignedByteType;
  mirror.position.set(-6.024,2.987,0);mirror.rotation.y=PI/2;
  w.scene.add(mirror);
  const now=traveler(w.scene),render=mirror.onBeforeRender;
  now.root.visible=false;
  mirror.onBeforeRender=function(renderer,scene,camera){
    const shell=q.conch.visible;
    try{
      now.root.visible=true;now.root.updateMatrixWorld(true);
      q.conch.visible=false;
      render.call(this,renderer,scene,camera);
    }finally{
      q.conch.visible=shell;now.root.visible=false;this.visible=true;
    }
  };
  q.frames.push(g=>{
    const p=g.pilot,actor=now.root;
    actor.position.set(p.pos.x,p.pos.y-1.62,p.pos.z);
    actor.rotation.y=PI+p.yaw;
    now.pose(g.time,{step:p.amplitude*sin(p.phase),reach:sea(g.state).pearl===1?.95:0});
    now.head.rotation.x=-clamp(p.pitch,-.91,.931);
    now.head.rotation.y=0;
    const width=g.opts.quality==='low'?576:g.opts.quality==='high'?1248:864;
    if(width!==target.width)target.setSize(width,Math.round(width/Math.max(1,g.cam.aspect)));
  });
  for(const y of [.092,.216,4.841,5.797,5.931]){
    box(w.statics,'gold',-5.983,y,0,.072,.061,19.24);
    box(w.statics,aqua,-5.98,y+.054,0,.032,.016,19.23);
  }
  for(let i=-3;i<3;i++){
    const panel=group(w.statics,-5.969,0,2.856*(i+.5),PI/2);
    ring(panel,'gold',0,3.501,0,1.382,.054,0,0,PI);
    star(panel,i%2?fire:aqua,0,4.716,.036,.211,.273,4);
  }
  q.exits.push(()=>target.dispose());
}
// Three worn panels, but only one handle on the far side. The brass
// control by the central mirror explicitly plays the last gesture.
function finalLever(q,twin,shadow,handMotion){
  const w=q.w;
  const stage=group(w.scene);
  const wall=group(stage);
  const slots=[-4.754,-3.389,-2.024],badges=[];
  const z=-8.443;
  for(const [i,x] of slots.entries()){
    for(const sign of [1,-1]){
      const panel=group(wall,sign*x,0,z);
      box(panel,'marine',0,1.521,0,1.365,3.083,.26,.05);
      box(panel,'antique',0,1.571,.141,1.214,2.661,.054,.097);
      box(panel,'#216169',0,1.587,.166,1.084,2.56,.063,.074);
      ring(panel,'gold',0,1.535,.219,.432,.015);
      ring(panel,'antique',0,1.535,.207,.372,.019);
      star(panel,'gold',0,2.499,.216,.144,.426,4+i,.014);
      for(const s of [-1,1])ball(panel,'gold',s*.549,.31,.176,.037);
      if(i===1&&sign===1){
        const plate=group(panel,.017,1.506,.218);
        ball(plate,'#ac9565',0,-.035,0,.139,.16,.014);
        for(let j=0;j<4;j++)ball(plate,'#ae986d',(j-1.5)*.055,.109,.002,.024,.11-abs(1.3-j)*.016,.014);
        ball(plate,'#af9968',-.143,.028,.002,.037,.091,.015).rotation.z=.533;
        for(let j=0;j<13;j++){
          const at=.207*sin(j*3.714);
          const y=sin(j*2.07)*.154;
          bar(plate,'#d8bf84',[at,y,.021],[at-.056,y-.14,.02],.004,.001);
        }
      }else if(i!==1)ring(panel,'antique',0,1.536,.221,.164,.019);
    }
    badges.push(glow(stage,x,1.536,z+.268,.961,'#ffd882',0,'twinkle'));
  }
  w.solid(-3.389,z,4.101,.231);
  const gear=group(wall,-1.046,.035,-6.526);
  lathe(gear,lagoon,0,0,0,[[.48,0],[.404,.221],[.196,.671],[.342,1.033],[.388,1.188],[0,1.188]],24);
  ring(gear,'gold',0,1.18,0,.36,.03,PI/2);
  inscription(gear,'再 演',0,.898,.345,.647,.237);
  w.circle(-1.046,-6.526,.334);
  const lever=(x,y,z)=>{
    const barRoot=group(stage,x,y,z);
    ball(barRoot,'polished',0,0,0,.115);
    bar(barRoot,'gold',[0,0,0],[0,.546,.227],.053,.036);
    cyl(barRoot,'cherry',0,.554,.227,.082,.533).rotation.z=PI/2;
    for(const sign of [-1,1])ball(barRoot,fire,sign*.263,.553,.227,.087);
    return barRoot;
  };
  const real=lever(-1.046,1.229,-6.526),other=lever(3.389,1.144,z+.277);
  const gleam=glow(stage,3.389,1.68,z+.487,1.71,'#f8dd8c',.41);
  batch(wall);noCast(stage);
  let replay=-99,playing=0,settled=false,watch=null;
  const shot=V();
  // A brief view over the handle. Moving the mouse or walking gives
  // control back immediately. Reduced motion keeps the original view.
  q.beforeAim=g=>{
    if(!watch)return;
    const p=g.pilot,c=g.cam,age=g.time-replay;
    if(Math.abs(p.yaw-watch.yaw)+Math.abs(p.pitch-watch.pitch)>.057||p.pos.distanceTo(watch.pos)>.18)watch.cancel??=age;
    const fade=watch.cancel===undefined?1:1-range(age,watch.cancel,watch.cancel+.228);
    const u=range(age,.074,.917)*(1-range(age,2.166,2.837))*fade;
    const base=c.quaternion.clone();
    c.position.y+=u*Math.max(0,2.087-c.position.y);
    c.lookAt(shot.set(-slots[playing-1],1.302,z+.755));
    c.quaternion.slerp(base,1-u);
    c.fov=66-u*31;c.updateProjectionMatrix();
    if(age>=2.837||fade===0)watch=null;
  };
  const enabled=s=>sea(s).echoPair&&!cleared(sea(s))&&(!playing||settled);
  for(const [i,x] of slots.entries()){
    const id=i===1?'lastEcho':'echoWall'+i;
    q.labels.set(id,'铜面');
    q.bind(id,[x,1.545,z+.209],[1.279,2.791,.411,2.748],hand('铜面'),g=>{
      if(g.time-replay<2.403)return;
      g.change({type:'mime',at:i+1});handMotion(g.time,'pull');
      g.audio.play('petal');note(g,'我的手拉了个空。镜面上留下了一点涟漪。',2.74);
    },enabled);
    q.both(id);
  }
  q.bind('replayGrip',[-1.046,1.336,-6.526],[.846,1.868,.854,2.883],click('「再演」的把手'),g=>{
    const a=sea(g.state);
    if(g.time-replay<2.403)return;
    if(!a.mime)return gameLine(g,'镜面题字','只记得最后一个动作。金色的把手在另一侧，自己这边只有光滑的铜面。');
    g.audio.play('punch');replay=g.time;playing=a.mime;settled=false;
    const p=g.pilot;
    shot.set(-slots[playing-1],1.302,z+.755).sub(g.cam.position).normalize();
    watch=g.opts.motion&&p.ray.direction.dot(shot)>.33?{cam:g.cam,pitch:p.pitch,yaw:p.yaw,pos:p.pos.clone()}:null;
  },enabled);
  q.labels.set('replayGrip','再演');
  q.exits.push(()=>{if(watch){watch.cam.fov=66;watch.cam.updateProjectionMatrix();watch=null;}});
  q.resets.push(()=>{replay=-99;playing=0;settled=false;watch=null;});
  q.frames.push((g,dt)=>{
    const a=sea(g.state),t=g.time;
    if(!a.echoPair)return;
    const age=t-replay,show=playing&&age<2.753;
    const reach=range(age,.867,1.379)*(1-range(age,1.996,2.664));
    const pull=range(age,1.416,1.991);
    const ok=playing===2;
    badges.forEach((b,i)=>b.material.opacity=a.mime===i+1?.43+.159*sin(t*3):.031);
    gleam.material.opacity=.226+.12*sin(t*2.3);
    real.rotation.x=damp(real.rotation.x,cleared(a)||show?.973:-.512,8,dt);
    other.rotation.x=cleared(a)?.902:-.194+(show&&ok?1.103*pull:0);
    if(!show)return;
    const b=twin.root;
    // Match the animated hand to the grip throughout the lever arc.
    const arm=2.408-pull*1.017,theta=-.194+pull*1.103;
    const gripY=1.144+.554*cos(theta)-.227*sin(theta);
    const gripZ=z+.277+.554*sin(theta)+.227*cos(theta);
    const dest=V(-slots[playing-1]-.271,gripY-1.229+.475*cos(arm)-.024*sin(arm),gripZ+.475*sin(arm)+.024*cos(arm));
    b.position.lerp(dest,range(age,0,.877));b.rotation.y=PI;
    b.rotation.z=0;twin.head.rotation.x=.059;twin.arms[0].rotation.z=0;
    shadow.position.set(b.position.x,.044,b.position.z);
    twin.pose(t,{reach:reach*arm/1.36,step:sin(t*8.03)*(1-reach)});
    if(age>.74&&age<2.046)gleam.material.opacity=.431+.215*sin(t*7.5);
    if(age>2.04&&!settled){
      settled=true;
      if(g.change('replayHand')){
        g.audio.play('forge');gameLine(g,'回声之灯','我拉下空气，他握住了真正的把手。镜中人笑了，抬起手向我挥了挥。',5.6);
      }else{
        g.audio.play('lock');gameLine(g,'镜中的我','他的手也扑了个空。要是站在另一块铜面前……');
      }
    }
  });
}

export function mirrorHall(q,textures){
  const w=q.w,p=w.statics;
  q.spawn=cam=>{cam.position.set(-3.082,1.62,6.851);cam.lookAt(.15,1.461,3.261);};
  w.constrain=p=>{p.x=clamp(p.x,-5.294,-.523);};
  silverGlass(q);
  passage(q,'court',-3.379,0,9.144,PI);
  const glass=group(p,0,0,0,PI/2);
  plane(glass,lit('#94a6ff',1,{side:T.DoubleSide,transparent:true,opacity:.132,depthWrite:false}),0,2.519,0,19.509,5.171);
  for(const y of [.041,4.877,5.117]){
    box(glass,'gold',0,y,0,19.5,.097,.202);
    box(glass,lit('#8cfff4',1.57),0,y+.081,0,19.514,.031,.209);
  }
  for(let k=-3;k<=3;k++){
    const z=k*3.155;
    for(const j of [-1,1])box(glass,'gold',z+j*.104,2.494,0,.024,4.991,.022);
    for(const h of [.548,4.627])star(glass,'polished',z,h,.033,.197,.446,4);
  }
  for(let j=0;j<3;j++){
    const x=-5.892+j*5.922;
    const outer=group(glass,x,2.719,0);
    ring(outer,indigo,0,0,0,2.712,.166,0,0,PI,42);
    ring(outer,'gold',0,0,0,2.559,.038,0,0,PI,42);
    for(const s of [-1,1])cyl(outer,lagoon,s*2.719,-1.347,0,.115,2.916,.15,14);
  }
  const marble=textures.tile('#95c7c6');
  for(const s of [-1,1]){
    const side=group(p,s*5.758,0,0,-s*PI/2);
    for(let i=-3;i<=3;i++){
      const b=group(side,i*2.856,0,0);
      lathe(b,marble,0,0,0,[[.346,0],[.367,.249],[.211,.44],[.162,5.79],[.366,6.088],[0,6.321]],15);
      for(const y of [.206,.397,1.019,5.634,6.036])ring(b,'antique',0,y,0,y>1.21?.259:.293,.037,PI/2);
      for(const j of [-1,1]){
        bar(b,'gold',[0,2.845,0],[j*.91,3.276,0],.023);
        ball(b,fire,j*.91,3.431,0,.094,.204,.094);
      }
    }
    for(let j=-2;j<=2;j++)marker(p,s*3.817,.026,1.048+j*2.846,.726,'#c3efff');
  }
  const handMotion=gesture(q);
  const twin=traveler(w.scene,true);
  const shadow=ball(w.scene,lit('#172647',1,{transparent:true,opacity:.474,depthWrite:false}),3,.046,4,.411,.027,.265);
  const socket=group(p,0,1.455,4.46,PI/2);
  ring(socket,'antique',0,0,0,.487,.074);
  ring(socket,aqua,0,0,-.05,.429,.022);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    star(socket,i%2?'gold':fire,.544*sin(a),.544*cos(a),-.084,.082,.38,5);
  }
  inscription(socket,'留给镜中的我',0,-.785,-.122,1.684,.344,PI);
  const gem=group(w.scene,-4.909,1.334,5.508);
  ball(gem,mat('#f9ecd6',{metalness:.239,roughness:.14,emissive:'#eac2fe',emissiveIntensity:.55}),0,0,0,.184);
  glow(gem,0,0,0,1.52,'#deb6ff',.815);
  for(const side of [-1,1]){
    const g=group(p,side*4.909,0,5.508);
    lathe(g,lagoon,0,0,0,[[.427,0],[.431,.109],[.264,.21],[.139,.821],[.298,1.047],[0,1.064]],14);
    for(const r of [.277,.338])ring(g,'gold',0,1.056,0,r,.018,PI/2);
    w.circle(side*4.909,5.508,.349);
  }
  let given=-50,entered=-50,mirrorAt=-50,heldAt=-50,pulled=-50,miss=false,delay=5.2,attempt=0;
  const trace=[];
  let foresight=-50,tapped=-50;
  q.labels.set('westMirror','银镜');
  q.bind('westMirror',[-6.016,2.171,.005],[.119,4.386,18.938,2.393],click('轻触银镜'),g=>{
    const a=sea(g.state);
    g.audio.play('hello');
    gameLine(g,'银镜',a.pearl<2?'这一面镜子会照着我做。对面那一个……他刚才是不是指向了什么？':
      cleared(a)?'对面传来两声轻轻的敲击，像是道别。':'银镜里只有现在。另一面，藏着几秒前的我。');
  });
  q.bind('pearl',[-4.909,1.275,5.508],[.939,1.16,.856,2.806],hand('拿起珍珠'),g=>{
    if(g.change('takePearl')){g.audio.play('take');gameLine(g,'镜海长廊','我拿起了珍珠，镜中的我却伸出了空空的手。');}
  },s=>sea(s).pearl===0);
  q.bind('glass',[0,1.444,4.46],[.374,1.634,1.586,3.18],s=>sea(s).pearl===1?hand('把珍珠递进镜子'):click('触碰镜面'),g=>{
    if(g.change('throughGlass')){
      given=g.time;g.audio.play('crossing');gameLine(g,'镜中的我','他把珍珠按进把手，朝我比了个手势。明明我什么也没做。',6.216);
    }else{
      tapped=g.time;handMotion(tapped);g.audio.play('hello');
      gameLine(g,'镜面题字','我照着你走过的路，再走一遍。你只管走向明天，把刚刚的你留给我。',6.218);
    }
  });
  q.both('glass');
  const makeLever=(side,z,i)=>{
    const frame=group(p,side*3.813,0,z);
    lathe(frame,indigo,0,0,0,[[.448,0],[.451,.167],[.316,.294],[.261,1.023],[.416,1.127],[.438,1.268],[0,1.268]],16);
    for(const h of [.168,.991,1.183])ring(frame,'gold',0,h,0,h>.9?.362:.415,.031,PI/2);
    const lever=group(w.scene,side*3.813,1.261,z);
    bar(lever,'gold',[0,0,0],[0,.549,0],.038);
    cyl(lever,'cherry',0,.579,0,.081,.436).rotation.z=PI/2;
    ball(lever,i?fire:aqua,0,.591,0,.1);
    const lit=glow(lever,0,.619,0,1.648,i?'#f7bc61':'#64ebfa',.202);
    inscription(frame,i?'此 刻':'回 声',0,.774,.323,.827,.281);
    if(side<0)w.circle(-3.813,z,.436);
    return [lever,lit];
  };
  const levers=[makeLever(-1,A,0),makeLever(-1,B,1),makeLever(1,A,0),makeLever(1,B,1)];
  for(const [n,z] of [A,B].entries()){
    q.bind(n?'leverB':'leverA',[-3.813,1.331,z],[1.131,1.434,1.068,2.572],click(n?'拉动「此刻」':'拉动「回声」'),g=>{
      const a=sea(g.state);
      if(cleared(a))return gameLine(g,'回声之灯','镜中的人笑了笑，他一直都在等我。');
      if(a.echoPair)return gameLine(g,'回声','这里的两把铜柄已经落下。长廊尽头，又响起一声轻轻的敲击。');
      if(a.pearl<2)return gameLine(g,'空空的拉杆','镜子另一边的把手缺了一颗珍珠。');
      g.audio.play('punch');
      if(n===0){
        pulled=g.time;mirrorAt=g.time+delay;heldAt=-50;miss=false;attempt++;
        note(g,'镜里的人会重复刚才的动作。',3.082);
      }else{
        heldAt=g.time;
        if(g.time>mirrorAt+3.6)gameLine(g,'此刻','一只手拉不住两支把手。或许我可以把一个动作留在过去。');
        else note(g,'我握住了「此刻」。',2.823);
      }
    });
  }
  const ticks=Array.from({length:11},(_,i)=>{
    const z=A+(B-A)*i/10;
    return ball(w.scene,lit('#6999aa'),-.732,.115,z,.068,.057,.069,7);
  });
  q.resets.push(()=>{
    given=entered=mirrorAt=heldAt=pulled=foresight=tapped=-50;trace.length=0;miss=false;attempt=0;
    twin.root.position.set(2.887,0,6.328);
  });
  q.frames.push((g,dt)=>{
    const {pilot,cam,time:t,state:s}=g,a=sea(s),p=pilot.pos;
    if(entered<0)entered=t;
    if(a.pearl===0&&t-entered>2.431&&t-foresight>8.113)foresight=t;
    const cue=t-foresight;
    const pointing=a.pearl===0&&cue>=0&&cue<3.289;
    const pastTime=t-(a.pearl>=2?delay:range(t-entered,1.831,4.326)*1.487);
    // Sample by elapsed time, not frame number. Pausing or tabbing out freezes
    // both the recording and replay on the exact same frame.
    trace.push({t,x:-p.x,y:p.y-1.62,z:p.z,yaw:-pilot.yaw+PI,pitch:pilot.pitch,step:pilot.amplitude*sin(pilot.phase)});
    while(trace.length>2&&trace[1].t<pastTime)trace.shift();
    const h=trace[0],receive=range(t-given,0,.968);
    const handing=a.pearl===2&&t-given<1.413;
    const crossing=a.pearl===2&&t-given>=1.413&&t-given<4.759;
    const active=a.pearl===2&&!a.echoPair&&t>=mirrorAt&&t<mirrorAt+3.64;
    const byB=hypot(p.x+3.813,p.z-B)<3.01;
    const holding=t-heldAt<7.26&&byB;
    if(!byB)heldAt=-50;
    let x=h.x,y=h.y,z=h.z;
    if(handing||a.pearl===1){x=.617;y=0;z=4.462;}
    else if(crossing){const u=range(t-given,1.413,3.292);x=.617+u*2.849;y=0;z=4.462-u*2.863;}
    if(active){x=3.49;y=.029;z=A+.623;}
    const b=twin.root;
    if(a.pearl===0&&t-entered<1.84)b.position.set(x,y,z);
    else b.position.lerp(V(x,y,z),1-Math.exp(-dt*8.58));
    const facing=pointing?atan2(-4.909-b.position.x,5.508-b.position.z):
      a.pearl===1||handing||cleared(a)?atan2(p.x-b.position.x,p.z-b.position.z):
      active?2.657:crossing?2.302:h.yaw;
    b.rotation.y+=atan2(sin(facing-b.rotation.y),cos(facing-b.rotation.y))*clamp(dt*9.283,0,1);
    shadow.position.set(b.position.x,.054,b.position.z);
    const reach=(t-tapped>1.2&&t-tapped<2.8)||active||handing||a.pearl===1||pointing||miss&&a.pearl===2&&!a.echoPair;
    twin.pose(t,{wave:cleared(a)?.981:crossing?.37:0,reach:reach?1.137:0,step:crossing?sin(t*8.616):h.step});
    twin.head.rotation.x=pointing?.145:handing||crossing||cleared(a)?.048:-.78*h.pitch;
    if(pointing){twin.head.rotation.z=.193*sin(cue*3.245);twin.arms[0].rotation.z=-.169;}
    else{twin.head.rotation.z=0;twin.arms[0].rotation.z=0;}
    if(a.pearl===0)gem.position.set(-4.909,1.361+.071*sin(1.73*t),5.508);
    else if(a.pearl===1){
      gem.position.set(.151,-.077,-.284).applyQuaternion(cam.quaternion).add(cam.position);
    }else{
      const travel=range(t-given,.973,2.821);
      gem.position.set(-.223+.837*receive+travel*3.19,1.422+sin(travel*PI)*.881,4.461+(A-4.461)*travel);
    }
    gem.scale.setScalar(a.pearl===1?.163:.895);
    for(const [j,[rod,lamp]] of levers.entries()){
      const down=a.echoPair||[t-pulled<.776,holding,active,false][j];
      rod.rotation.x=damp(rod.rotation.x,down?1.06:-.605,11.594,dt);
      lamp.material.opacity=down?.894:.126;
    }
    ticks.forEach((n,i)=>{
      const f=(t-pulled)/delay;
      n.material.color.set(a.echoPair||active||f>=0&&f<=1&&i/10<=f?'#ffdc86':'#5689aa').multiplyScalar(1.611);
    });
    if(active&&holding&&g.change('together')){
      g.audio.play('punch');gameLine(g,'合拍','铜柄同时落下。长廊尽头，镜中的人朝一块光滑的墙伸出了手。',5.39);
    }else if(!a.echoPair&&a.pearl===2&&attempt&&!miss&&t>=mirrorAt+3.64){
      miss=true;gameLine(g,'镜中的我','他重新指向「回声」，然后朝另一支把手挥手。');
    }
  });
  finalLever(q,twin,shadow,handMotion);
  Object.assign(q.names,{glass:'镜面上的圆环',pearl:'桌上的珍珠'});

}

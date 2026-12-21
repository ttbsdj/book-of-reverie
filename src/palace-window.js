import * as T from 'three';
import {PI,TAU,V,group,box,ball,ring,cyl,plane,star,bar,mesh,glow,lit,curve} from './geometry.js';
import {clamp,range,seeded} from './motion.js';
import {painted,inscription,note,gameLine} from './scenery.js';
import {blackCat} from './travelers.js';
import {gesture} from './gestures.js';
import {conch,lagoon,indigo,aqua,fire} from './sea-world.js';
import {sea} from './sea-progress.js';
import {click,hand} from './quest.js';

const {sin,cos}=Math;

// The brass pipe begins underneath the closed station gate. The moving
// pearls follow the exact path of the tube up to the circular window.
function tidePipe(q,memory){
  const w=q.w,p=w.statics,x=-3.84,z=-4.67;
  const base=group(p,x,0,z,.46),wheel=group(w.scene,x,1.365,z,.46);
  w.circle(x,z,.846);
  for(const [m,h,y,r] of [[indigo,.23,.129,.871],['gold',.08,.267,.815],[lagoon,.38,.487,.684],['polished',.059,.694,.726]]){
    cyl(base,m,0,y,0,r,h,r,12);
  }
  ring(base,indigo,0,1.365,0,.801,.127);
  ring(base,'gold',0,1.365,.08,.873,.043);
  ring(base,'gold',0,1.365,.087,.74,.051);
  cyl(base,lagoon,0,1.365,-.102,.799,.144,.799,32).rotation.x=PI/2;
  ring(wheel,'polished',0,0,.149,.599,.055);
  const shell=conch(wheel);shell.scale.setScalar(1.368);shell.position.set(.066,0,.226);
  for(let i=0;i<8;i++){
    const part=group(wheel);part.rotation.z=i*PI/4;
    box(part,'polished',0,.59,.149,.053,.33,.068);
    ball(part,i%2?fire:aqua,0,.727,.149,.048);
  }
  inscription(base,'深 海 车 站',0,.451,.711,1.205,.299);
  const path=[[-1.37,-.19,-7.934],[-1.617,.116,-7.585],[-3.913,.103,-6.397],[x,.371,z-.33],[x,1.45,z-.337],[x,2.79,z-.344],[-3.578,3.578,-5.56],[-2.348,4.593,-6.52],[-.436,5.211,-7.367],[0,5.592,-7.14]];
  curve(p,'gold',path,.106,84);
  const track=new T.CatmullRomCurve3(path.map(v=>V(...v)));
  const stream=group(w.scene);
  const beads=Array.from({length:25},(_,i)=>ball(stream,i%4?aqua:fire,0,0,0,i%4?.127:.151));
  const halo=glow(wheel,0,0,.42,2.634,'#78faff',.41);
  let time=-20;
  q.resets.push(()=>{time=-20;});
  q.frames.push(g=>{
    const a=sea(g.state),age=g.time-time;
    stream.visible=a.linked;
    wheel.rotation.z=a.linked?-PI*range(age,0,1.227):0;
    halo.material.opacity=(a.linked?.31:a.warned?.477:.08)*(.887+.108*sin(3*g.time));
    if(a.linked)beads.forEach((b,i)=>{
      const u=(i/beads.length+age*.231)%1;
      b.visible=u<age*.56;
      track.getPointAt(u,b.position);
    });
  });
  q.labels.set('tidePipe','潮汐管');
  q.bind('tidePipe',[x,1.328,z],[1.715,1.85,1.08,3.17],s=>click(sea(s).linked?'听听管道里的声音':'转动海螺'),g=>{
    if(!sea(g.state).warned)return gameLine(g,'干涸的管道','一圈锈迹封住了轮轴。旁边有一只小小的钟，挂满了细沙。');
    if(!g.change('tideLink'))return gameLine(g,'海螺','水流爬过我的掌心。从头顶传来咔哒、咔哒的声音，下一个车窗亮了起来。');
    g.audio.play('wake');g.audio.play('rail');
    time=g.time;memory.link(time);
    gameLine(g,'穹顶','海水逆流而上，天花板上，有一列倒着的火车。',4.9);
  });
}

// Use the same live station view for both pieces of glass. A short sweep
// in any direction clears a swath. No pointer unlock, timed hold or QTE.
function condensation(frame,texture){
  const size=512,rng=seeded(93811);
  const ice=painted(size,size,(c,w,h)=>{
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#99c1ce');shade.addColorStop(.61,'#d3f6f8');shade.addColorStop(1,'#72adc8');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    for(let i=0;i<2340;i++){
      const x=w*rng(),y=h*rng(),r=.51+3*rng()**5;
      c.fillStyle='rgba(35,111,139,.24)';c.beginPath();c.ellipse(x,y,r,r*1.641,0,0,TAU);c.fill();
      c.fillStyle='rgba(249,255,255,.78)';c.beginPath();c.arc(x+r*.14,y-.58*r,r*.553,0,TAU);c.fill();
    }
    for(const [x,y,r] of [[0,0,23],[-27,-27,9],[-9,-37,10],[12,-36,10],[30,-24,9]]){
      c.fillStyle='rgba(19,82,114,.4)';c.beginPath();c.arc(115+x,413+y,r,0,TAU);c.fill();
    }
  });
  const mist=painted(size,size,()=>{}),ctx=mist.image.getContext('2d');
  const backing=plane(frame,lit('#ffffff',1.5,{map:texture}),0,0,.127,2.072,2.072);
  const fog=plane(frame,lit('#ffffff',1,{map:mist,transparent:true,depthWrite:false,opacity:.936}),0,0,.138,2.076,2.076);
  fog.renderOrder=4;
  frame.updateWorldMatrix(true,false);
  const local=new T.Matrix4().copy(frame.matrixWorld).invert();
  const ray=new T.Ray(),hit=V(),surface=new T.Plane(V(0,0,1),-.138);
  const marks=[];
  let px=-1,py=-1;
  function reset(){
    ctx.globalCompositeOperation='source-over';
    ctx.drawImage(ice.image,0,0);ctx.globalCompositeOperation='destination-out';
    marks.length=0;px=py=-1;mist.needsUpdate=true;
  }
  function rub(g){
    if(g.pilot.aimed?.id!=='skyWindow')return false;
    ray.origin.copy(g.cam.position);g.cam.getWorldDirection(ray.direction);
    if(!ray.applyMatrix4(local).intersectPlane(surface,hit)||Math.abs(hit.x)>1.12||Math.abs(hit.y)>1.12)return false;
    const x=clamp((.5+hit.x/2.072)*size,0,size),y=clamp((.5-hit.y/2.072)*size,0,size);
    if(px>=0&&Math.hypot(x-px,y-py)<5)return false;
    ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=163;
    ctx.moveTo(px<0?x:px,py<0?y:py);ctx.lineTo(x+.5,y+.5);ctx.stroke();
    mist.needsUpdate=true;px=x;py=y;
    const clear=marks.some(([a,b])=>Math.hypot(x-a,y-b)>169);
    if(!clear&&!marks.some(([a,b])=>Math.hypot(x-a,y-b)<12))marks.push([x,y]);
    return clear;
  }
  return {reset,rub,show(a,fade){
    backing.visible=a.linked;fog.visible=!a.wiped||fade<1;
    fog.material.opacity=.936*(1-fade);
  }};
}

export function palaceWindow(q,memory){
  tidePipe(q,memory);
  const w=q.w,x=3.69,y=1.902,z=-4.67,angle=-.514;
  const wall=group(w.statics,x,y,z,angle);
  w.circle(x,z,1.087);
  box(wall,indigo,0,-.191,-.12,2.812,3.229,.376,.113);
  box(wall,lagoon,0,0,.028,2.601,2.988,.152,.099);
  for(const sign of [-1,1]){
    for(const a of [1.071,1.185]){
      box(wall,a>1.1?'polished':'gold',sign*a,0,.16,.074,2*a+.058,.097,.014);
      box(wall,a>1.1?'polished':'gold',0,sign*a,.16,2*a+.058,.074,.097,.014);
    }
    for(const h of [-.479,.479])box(wall,fire,sign*1.126,h,.241,.098,.098,.069).rotation.z=PI/4;
    star(wall,'gold',sign*.976,1.362,.163,.155,.312,4);
    for(const j of [-1,1]){
      const cord=group(wall,sign*1.164,j*1.151,.261);
      bar(cord,fire,[0,0,0],[-sign*.318,0,0],.025);
      bar(cord,fire,[0,0,0],[0,-j*.296,0],.025);
    }
  }
  inscription(wall,'潮  汐  号',0,1.364,.136,1.395,.268);
  box(wall,'walnut',0,-1.249,.32,3.059,.142,.89,.053);
  box(wall,'gold',0,-1.283,.764,3.015,.028,.047);
  box(wall,indigo,0,-1.641,0,2.754,.54,.919,.05);
  const frame=group(w.scene,x,y,z,angle);
  const fog=condensation(frame,memory.texture),cat=blackCat(frame);
  cat.root.position.set(-1.071,-1.171,.447);
  const raise=gesture(q);
  let call=-10,wiped=-10,rubbing=false,greeting=false;
  q.resets.push(()=>{call=wiped=-10;rubbing=greeting=false;fog.reset();});
  q.labels.set('skyWindow','金框车窗');
  const rub=g=>{
    if(!fog.rub(g)||!g.change('wipeGlass'))return;
    rubbing=false;wiped=g.time;
    g.audio.play('echo',2);g.ui.inspectUntil=g.ui.noticeUntil=0;
  };
  q.bind('skyWindow',[x,y,z],[2.393,2.454,1.351,3.056],
    s=>{const a=sea(s);return !a.linked?click('触碰车窗'):a.wiped?hand('举起手'):click(rubbing?'移动视角擦开水雾':'触碰水雾');},
    g=>{
      const a=sea(g.state);
      if(!a.linked)return gameLine(g,'潮汐号','黑猫的爪印后面，玻璃冷得发白。我听见另一边有两声轻轻的敲击。');
      if(!a.wiped){
        rubbing=true;g.audio.play('petal');raise(g.time);rub(g);return;
      }
      greeting=true;raise(g.time,'wave');
      if(g.change('beckon')){
        call=g.time;memory.call(call);g.audio.play('hello');
        g.ui.noticeUntil=g.ui.inspectUntil=0;
      }else{greeting=false;note(g,'他在门边等着。');}
    },s=>!sea(s).rang&&!greeting);
  q.frames.push(g=>{
    const a=sea(g.state),age=g.time-call;
    cat.tick(g.time,a.linked?.03:.937,0,a.wiped?.715:.18);
    if(age>=3.35)greeting=false;
    if(rubbing&&Math.hypot(g.cam.position.x-x,g.cam.position.z-z)>4.225)rubbing=false;
    if(rubbing&&g.pilot.aimed?.id==='skyWindow')rub(g);
    fog.show(a,a.wiped?range(g.time-wiped,0,.476):0);
    if(age>=0&&age<1.69)q.conch.visible=false;
  });
  return g=>sea(g.state).called&&g.time-call>=3.35;
}

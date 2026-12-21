import * as T from 'three';
import {PI,TAU,V,tex,mat,lit,group,mesh,box,ball,ring,bar,cyl,lathe,glow,star,batch,noCast,plane,curve} from './geometry.js';
import {gorge,sites,terrain,stone} from './woodland.js';
import {clamp,damp,range,seeded} from './motion.js';
import {grove,connected} from './grove-progress.js';
import {valley,goldenSpan} from './forest-mist.js';
import {inscription,gameLine,note,marker} from './scenery.js';
import {click,hand,needFeather,forSeal,sealed} from './quest.js';

const {sin,cos,abs,hypot}=Math;
function scout(w,x,z){
  const stream=group(w.statics,x,terrain(x,z)-.018,z,.09);
  ball(stream,mat('#58c9bb',{metalness:.43,roughness:.23}),0,0,0,.56,.082,1.17);
  for(let i=0;i<6;i++)ball(stream,'#b6fbf4',sin(i*4)*.19,.085,i*.16-.45,.069,.005,.013,7);
  bar(stream,w.bark,[.57,0,.18],[.55,1.7,.21],.11,.037);
  bar(stream,w.bark,[.57,.73,.18],[.21,1.05,.18],.071,.015);
  box(stream,'#263746',.354,.094,.079,.719,.022,.2);
  box(stream,'#744926',-.366,.095,.079,.719,.022,.2);
  bar(stream,w.bark,[-.652,.04,.13],[-.652,.622,.13],.04);
  bar(stream,w.bark,[-.652,.593,.13],[-.906,.725,.124],.043,.021);
  ring(stream,'gold',-.886,.684,.124,.054,.012);
  cyl(stream,'marine',-.886,.595,.124,.062,.051,.132);
  ball(stream,lit('#ffd56c',2.331),-.886,.461,.124,.107,.13,.109);
  glow(stream,-.886,.461,.124,.959,'#ffd362',.64);
  bar(stream,'#203443',[.22,.11,.04],[-.255,.111,-.22],.047,.018);
  const critter=group(w.scene);
  const coat='#b96632',belly='#fcdea3';
  ball(critter,coat,0,.151,0,.121,.142,.22);
  ball(critter,belly,0,.099,.099,.093,.08,.135);
  ball(critter,coat,0,.249,.171,.123,.109,.124);
  ball(critter,belly,0,.223,.254,.066,.056,.079);
  ball(critter,'ink',0,.232,.32,.023);
  for(const a of [-1,1]){
    ball(critter,coat,a*.073,.35,.121,.039,.081,.042);
    ball(critter,'ink',a*.077,.258,.257,.022,.026,.023);
    for(const i of [-1,1])ball(critter,coat,a*.081,.039,i*.097,.041,.042,.077);
  }
  curve(critter,'#c47637',[[0,.12,-.139],[0,.335,-.325],[0,.577,-.216],[0,.47,-.105]],.09);
  ball(critter,belly,0,.489,-.106,.071,.068,.059);
  batch(critter);
  w.updates.push(t=>{
    const u=t%9/9,a=u<.5?range(u,.133,.337):1-range(u,.62,.824);
    const dx=(.5-a)*1.68;
    critter.position.set(x+dx,terrain(x,z)+.096+abs(sin(t*12))*.049,z+.079);
    critter.rotation.y=u<.5?-PI/2:PI/2;
    critter.rotation.x=.082*cos(t*8);
  });
}

export function shadowBridge(q){
  const w=q.w,p=w.statics,[x,z]=sites[2],y=.238;
  const rng=seeded(46107),rock=mat('#b5ac87',{map:tex.bark});
  valley(w,x,z);
  cyl(p,'#6da49e',x,-4.13,z,4.15,.035);
  for(let i=0;i<54;i++){
    const a=rng()*TAU,r=1.9+rng()*1.82;
    const r0=i%2?4.46:1.67;
    if(abs(sin(a))<.29&&cos(a)>0)continue;
    const o=group(p,x+r0*cos(a),-.914,z+r0*sin(a));
    cyl(o,rock,0,-.7,0,.209+rng()*.31,3.52,.39,7);
    if(i%3===0)curve(o,'#477742',[[0,1,0],[.09,.31,.17],[-.04,-rng()-.36,-.27]],.018);
  }
  const landing=group(p,x+1.151,y,z);
  marker(landing,0,.004,0,.41,'#ffe6a8');
  const bank=group(p,x+4.796,y,z);
  marker(bank,0,.004,0,.446,'#befdc7');
  // One trunk on each bank. Sunlight projects both in parallel. The lantern
  // makes a second, independently directed silhouette on the near side.
  const roots=[x+4.52,x+1.421],wings=[-.828,.828];
  const dark=lit('#132738',1,{side:T.DoubleSide});
  const honey=lit('#ab6c32',1,{side:T.DoubleSide});
  const shadows=[],tips=[];
  const bridgeMid=x+2.97;
  for(const [side,at] of roots.entries()){
    const s=side?1:-1;
    const tree=group(p,at,.173,z+wings[side]);
    const ink=group(w.scene,at,y+.03,z+wings[side]);
    const branches=[
      [[0,0,0],[0,1.52,-s*.136],.259,.192],
      [[0,1.49,-s*.136],[0,2.61,-s*.55],.203,.118],
      [[0,2.564,-s*.55],[0,3.45,-s*.828],.126,.044],
      [[0,1.465,-s*.126],[.181,2.125,s*.547],.156,.067],
      [[.181,2.125,s*.547],[.379,2.73,s*.606],.073,.021],
      [[0,2.23,-s*.383],[.04,2.85,-s*1.29],.127,.019],
      [[0,2.65,-s*.542],[.146,3.162,s*.071],.101,.019]
    ];
    for(const [a,b,d,e] of branches){
      bar(tree,w.bark,a,b,d,e,9);
      bar(ink,side?dark:honey,[a[1]-a[0],0,a[2]],[b[1]-b[0],0,b[2]],d,e,7);
    }
    for(let i=0;i<3;i++)ring(tree,'antique',0,1.065+i*.074,-s*.09,.236,.013,PI/2);
    w.circle(at,z+wings[side],.229);
    batch(ink);noCast(ink);shadows.push(ink);
    const tip=group(w.scene);
    ring(tip,lit(side?'#acebfa':'#ffc774',1.6),0,0,0,.138,.014,PI/2);
    star(tip,lit(side?'#acebfa':'#ffdb82',1.82),0,.01,0,.089).rotation.x=-PI/2;
    glow(tip,0,.003,0,.687,side?'#adf5ff':'#ffc564',.62);
    tips.push(tip);
  }
  // The sun still casts a second near-bank shadow while the lamp is lit.
  const twin=shadows[0].clone();w.scene.add(twin);twin.position.y-=.012;
  twin.traverse(o=>{if(o.isMesh)o.material=dark;});
  const hook=q.hook=V(-5.092,1.033,.209);
  const peg=group(p,hook.x,hook.y+.79,hook.z);
  bar(peg,'antique',[-.744,-.362,.11],[0,.096,0],.038);
  curve(peg,'gold',[[0,.096,0],[0,.009,0],[.07,-.042,0],[.126,.043,0]],.019);
  ring(peg,'gold',-.249,-.101,.05,.111,.02,0,PI/2);
  star(peg,'gold',-.243,-.101,.05,.089,.35,4,.022).rotation.y=PI/2;
  const light=new T.PointLight('#ffbd63',0,4.6,1.73);
  light.position.copy(hook);light.position.y+=.43;w.scene.add(light);
  const crown=ring(w.scene,lit('#ffe4a8',2.094),bridgeMid,y+.047,z,.205,.011,PI/2);
  star(w.scene,lit('#ffe0a5',1.8),bridgeMid,y+.052,z,.153).rotation.x=-PI/2;
  q.bind('lampHook',[hook.x,hook.y+.536,hook.z],[.571,.973,.574,2.956],s=>grove(s).lamp==='log'?click('铜钩'):hand(grove(s).lamp==='hook'?'萤灯提环':'铜钩'),g=>{
    const where=grove(g.state).lamp;
    if(where==='log')return gameLine(g,'空钩','铜钩上落着一点碎金，和倒木边的萤火一样亮。');
    const was=connected(g.state);
    if(g.change(where==='hook'?'unhook':'hangLamp')){
      g.audio.play(where==='hook'?'take':'place');
      if(!was&&connected(g.state)){g.audio.play('end');note(g,'两道树影在河心接上了。');}
      else note(g,where==='hook'?'轻轻摘下了提灯。':'灯光照出了另一道树影。');
    }
  });
  const form=goldenSpan(w,x,y,z);
  const dx=-4.542,dz=2.608,dy=terrain(dx,dz);
  const dial=group(p,dx,dy,dz,PI/2);
  lathe(dial,rock,0,0,0,[[0,-.09],[.54,-.09],[.57,.079],[.23,.27],[.256,.711],[.63,.89],[.64,1.035],[0,1.035]]);
  ring(dial,'gold',0,1.03,0,.62,.039,PI/2);
  inscription(dial,'一 日 双 影',0,.774,.511,.894,.242);
  w.circle(dx,dz,.61);
  const disks=[];
  for(let i=0;i<2;i++){
    const z0=dz+(i?-.326:.326),post=group(p,dx,dy+1.439,z0,PI/2);
    const rot=group(w.scene,dx,dy+1.439,z0,PI/2);
    const key=i?'height':'bearing';
    cyl(post,'marine',0,0,0,.316,.117,.319,34).rotation.x=PI/2;
    ring(post,'gold',0,0,.076,.295,.022);
    for(let j=0;j<(i?4:5);j++){
      const u=TAU*j/(i?4:5);
      ball(post,'gold',.249*sin(u),.249*cos(u),.092,.023);
    }
    bar(rot,'gold',[0,-.128,.102],[0,.201,.102],.046,.022);
    star(rot,lit('#ffce67',1.64),0,.149,.132,.082,.47,8);
    ball(rot,'polished',0,0,.131,.065);
    inscription(post,i?'日高':'方位',0,-.349,.122,.484,.156);
    const shine=glow(post,0,.128,.194,.493,'#88ffb2',0,'twinkle');
    disks.push([key,rot,shine]);
    q.bind(key,[dx+.152,dy+1.415,z0],[.423,.686,.607,2.72],s=>click(connected(s)?'查看日晷':i?'调整日高':'旋转日晷'),g=>{
      if(needFeather(g))return;
      if(g.change(key)){
        const d=grove(g.state);
        if(connected(g.state)){g.audio.play('end');note(g,'两棵树的影子在石门前合拢了',3.1);}
        else {g.audio.play('rune',2);note(g,i?['远岸的树影很短','远岸的树影伸长了','远岸的影尖抵达了河心','影尖越过了河心'][d.height]:['近岸的树影指向河心','光落向林间','远岸的影子转向了我','远岸的树影指向河心','远岸的树影偏向石壁'][d.bearing]);}
        positionSun(d);
        g.display.shadows();
      }else gameLine(g,'日晷','原来影子也能托住脚步。');
    });
  }
  scout(w,-3.96,.343);
  const positionSun=d=>w.sun.position.set(d.bearing===0?22:-22,34-d.height*5.6,d.bearing===0?0:8*(d.bearing-3));
  let open=false,turn=0,len=1,span=0;
  const vector=new T.Vector3(),up=new T.Vector3(0,1,0);
  function cast(ink,dx,dz,tip,offset){
    const len=Math.hypot(dx,dz);
    ink.scale.set(len/3.45,.121,dx>=0?1:-1);
    ink.rotation.y=-Math.atan2(dz,dx);
    if(tip){
      vector.set(len,0,offset*(dx>=0?1:-1)).applyAxisAngle(up,ink.rotation.y);
      tip.position.copy(ink.position).add(vector);tip.position.y+=.034;
    }
  }
  const base=w.terrain;
  w.terrain=(a,b)=>open&&a>x&&abs(b-z)<.85&&a<=x+4.48?y+.085:base(a,b);
  w.constrain=p=>{
    const r=gorge(p.x,p.z);
    if(open&&p.x>x&&r>1.407&&r<4.51&&abs(p.z-z)<1){
      p.z=clamp(p.z,z-.541,z+.541);return;
    }
    if(!open&&r<4.48||open&&r<4.48&&r>=2.94){
      const u=4.48/Math.max(.001,r);p.x=x+(p.x-x)*u;p.z=z+(p.z-z)*u;
    }else if(open&&r>1.395&&r<2.94){
      p.x=x+(p.x-x)*1.395/r;p.z=z+(p.z-z)*1.395/r;
    }
  };
  q.on('gem2',forSeal(2,click('查看石门')),g=>gameLine(g,'新叶','石门前刻着一行小字。只有影子能渡过云海。'),(s,pilot)=>gorge(pilot.pos.x,pilot.pos.z)<2.04);
  const adapt=(s,dt,g)=>{
    const d=grove(s);open=connected(s);
    const angle=open?0:[Math.PI,1.09,.583,0,-.61][d.bearing];
    turn=damp(turn,angle,7,dt);len=damp(len,open?1:[.39,.676,1,1.374][d.height],7,dt);
    const ax=1.549*len*cos(turn),az=1.549*len*sin(turn);
    cast(shadows[1],ax,az,tips[1],-.828);
    const carrying=d.lamp==='hand'&&g&&hypot(g.pilot.pos.x-roots[0],g.pilot.pos.z-z-wings[0])<3.18;
    twin.visible=!!(carrying||open||d.lamp==='hook');
    if(twin.visible)cast(twin,ax,az);
    shadows[0].traverse(m=>{if(m.isMesh)m.material=twin.visible?honey:dark;});
    if(open||d.lamp==='hook')cast(shadows[0],-1.55,0,tips[0],.828);
    else if(carrying){
      const a=Math.atan2(z+wings[0]-g.pilot.pos.z,roots[0]-g.pilot.pos.x);
      cast(shadows[0],1.55*cos(a),1.55*sin(a),tips[0],.828);
    }else cast(shadows[0],ax,az,tips[0],.828);
    light.intensity=damp(light.intensity,d.lamp==='hook'?3.63:0,6,dt);
    crown.visible=!open;tips.forEach(t=>t.visible=!open);
    span=clamp(span+(open?dt:-dt)*1.271,0,1);form(range(span,0,1));
    disks.forEach(([key,o,l],i)=>{
      o.rotation.order='YXZ';o.rotation.z=damp(o.rotation.z,-TAU*d[key]/(i?4:5),6,dt);
      l.material.opacity=open||d[key]===(i?2:3)?.91:0;
    });
  };
  q.resets.push(s=>{
    adapt(s,9);
    const d=grove(s);
    if(connected(s))positionSun({height:2,bearing:3});else positionSun(d);
  });
  q.frames.push((g,dt)=>{
    adapt(g.state,dt,g);
    if(open&&gorge(g.pilot.pos.x,g.pilot.pos.z)<1.74&&g.change('crossShadow')){
      g.audio.play('hello');note(g,'新叶水晶的封印消散了');
    }
  });
}

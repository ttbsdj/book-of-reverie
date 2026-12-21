import * as T from 'three';
import {PI,TAU,V,tex,mat,lit,group,mesh,box,ball,ring,bar,cyl,lathe,glow,star,batch,noCast,plane,curve} from './geometry.js';
import {gorge,sites,terrain,stone} from './woodland.js';
import {clamp,damp,range,seeded} from './motion.js';
import {grove,connected} from './grove-progress.js';
import {valley,goldenSpan} from './forest-mist.js';
import {inscription,gameLine,note,marker} from './scenery.js';
import {click,needFeather,forSeal,sealed} from './quest.js';

const {sin,cos,abs,hypot}=Math;
function scout(w,x,z){
  const stream=group(w.statics,x,terrain(x,z)-.018,z,.09);
  ball(stream,mat('#58c9bb',{metalness:.43,roughness:.23}),0,0,0,.56,.082,1.17);
  for(let i=0;i<6;i++)ball(stream,'#b6fbf4',sin(i*4)*.19,.085,i*.16-.45,.069,.005,.013,7);
  bar(stream,w.bark,[.57,0,.18],[.55,1.7,.21],.11,.037);
  bar(stream,w.bark,[.57,.73,.18],[.21,1.05,.18],.071,.015);
  box(stream,'#263746',.014,.094,.079,1.44,.022,.2);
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
  const trunks=[],shadow=group(w.scene,x+4.5,y+.028,z);
  const inky=lit('#152738',1,{side:T.DoubleSide});
  // The branch silhouettes are built in a local horizontal frame. Rotating
  // the sun changes their bearing, lowering it changes their projected span.
  for(const side of [-1,1]){
    const tree=group(p,x+4.52,.177,z+.817*side);
    const branches=[
      [[0,0,0],[0,1.52,-side*.127],.259,.194],
      [[0,1.49,-side*.127],[0,2.61,-side*.541],.206,.119],
      [[0,2.564,-side*.541],[0,3.45,-side*.664],.122,.032],
      [[0,1.465,-side*.126],[.181,2.125,side*.547],.16,.065],
      [[.181,2.125,side*.547],[.379,2.73,side*.606],.073,.021],
      [[0,2.23,-side*.383],[.04,2.85,-side*1.29],.127,.019],
      [[0,2.65,-side*.542],[.146,3.162,side*.071],.101,.019]
    ];
    for(const [a,b,d,e] of branches){
      bar(tree,w.bark,a,b,d,e,8);
      bar(shadow,inky,[-a[1]+a[0],0,a[2]+side*.817],[-b[1]+b[0],0,b[2]+side*.817],d,e,7);
    }
    for(let i=0;i<3;i++)ring(tree,'antique',0,1.065+i*.074,-side*.09,.236,.013,PI/2);
    w.circle(x+4.52,z+side*.817,.229);
    trunks.push(tree);
  }
  batch(shadow);noCast(shadow);
  const form=goldenSpan(w,x,y,z);
  const dx=-4.542,dz=2.608,dy=terrain(dx,dz);
  const dial=group(p,dx,dy,dz,PI/2);
  lathe(dial,rock,0,0,0,[[0,-.09],[.54,-.09],[.57,.079],[.23,.27],[.256,.711],[.63,.89],[.64,1.035],[0,1.035]]);
  ring(dial,'gold',0,1.03,0,.62,.039,PI/2);
  inscription(dial,'影 随 日 长',0,.774,.511,.894,.242);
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
        else {g.audio.play('rune',2);note(g,i?['树影很短','树影伸长了','树影抵达石岸','树影越过了石岸'][d.height]:['光落向山坡','光落向林间','光移近石门','两道树影指向石门','树影偏离石门'][d.bearing]);}
        w.sun.position.set(22,34-d.height*5.6,-(3-d.bearing)*8);
        g.display.shadows();
      }else gameLine(g,'日晷','原来影子也能托住脚步。');
    });
  }
  scout(w,-3.96,.343);
  let open=false,turn=0,len=1,span=0;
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
  const adapt=(s,dt)=>{
    const d=grove(s);open=connected(s);
    const angle=open?0:(d.bearing-3)*.345;
    turn=damp(turn,angle,7,dt);len=damp(len,open?1:[.39,.676,1,1.374][d.height],7,dt);
    shadow.rotation.y=turn;shadow.scale.set(len,.129,1);
    span=clamp(span+(open?dt:-dt)*1.271,0,1);form(range(span,0,1));
    disks.forEach(([key,o,l],i)=>{
      o.rotation.order='YXZ';o.rotation.z=damp(o.rotation.z,-TAU*d[key]/(i?4:5),6,dt);
      l.material.opacity=open||d[key]===(i?2:3)?.91:0;
    });
  };
  q.resets.push(s=>{
    adapt(s,9);
    const d=grove(s);
    if(connected(s))w.sun.position.set(22,22.8,0);
    else if(d.bearing||d.height)w.sun.position.set(22,34-d.height*5.6,-(3-d.bearing)*8);
    else w.sun.position.set(-23,31,-19);
  });
  q.frames.push((g,dt)=>{
    adapt(g.state,dt);
    if(open&&gorge(g.pilot.pos.x,g.pilot.pos.z)<1.74&&g.change('crossShadow')){
      g.audio.play('hello');note(g,'新叶水晶的封印消散了');
    }
  });
}

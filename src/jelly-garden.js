import * as T from 'three';
import {PI,TAU,V,group,lit,mat,mesh,box,ball,cyl,ring,star,lathe,bar,curve,glow,batch,noCast} from './geometry.js';
import {gameLine,note,inscription,track,marker} from './scenery.js';
import {sea,cleared} from './sea-progress.js';
import {airVolume,conchPort,passage,aqua,lagoon,fire,indigo,porcelain,tints} from './sea-world.js';
import {blueWhale,jellyfish} from './sea-art.js';
import {hand,click} from './quest.js';
import {range,damp,seeded} from './motion.js';
import {floatingCargo} from './floating-cargo.js';

const {sin,cos,hypot}=Math;
function hangingTower(w,stone){
  const root=group(w.statics,0,10.924,-5.721);
  root.rotation.z=PI;
  const slate=stone.tile('#275374'),ivory=stone.tile('#b9ddcf');
  for(const [r,h,y,m] of [[2.204,.243,-.262,lagoon],[2.146,.131,-.142,'gold'],[2.061,.262,.017,ivory]]){
    cyl(root,m,0,y,0,r,h,r,8);
  }
  for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4,p=group(root,1.765*sin(a),0,1.765*cos(a),a);
    lathe(p,ivory,0,0,0,[[.267,.068],[.259,.416],[.163,.53],[.133,2.106],[.238,2.222],[.288,2.39]],14);
    for(const h of [.211,.349,.508,2.056,2.211])ring(p,'gold',0,h,0,h>1?.191:.231,.023,PI/2);
    const arch=group(p,.616,2.23,-.265,-PI/8);
    for(const [r,m] of [[.683,slate],[.557,'gold'],[.487,aqua]])ring(arch,m,0,0,0,r,r>.66?.105:.016,0,0,PI);
    star(p,fire,0,.742,.224,.164,.32,5);
    bar(p,'gold',[0,0,0],[0,-1.165,0],.024);
    ball(p,aqua,0,-1.219,0,.077,.111,.077);
  }
  for(const [h,r] of [[2.85,2.21],[3.14,2.317],[3.36,2.025]])cyl(root,slate,0,h,0,r,.314,r,8);
  lathe(root,lagoon,0,3.361,0,[[2.171,0],[1.839,.351],[1.417,1.496],[.601,2.051],[0,2.192]],26);
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    curve(root,'gold',[[2.147*cos(a),3.465,2.147*sin(a)],[1.791*cos(a),3.848,1.791*sin(a)],[1.391*cos(a),4.96,1.391*sin(a)],[.39*cos(a),5.497,.39*sin(a)],[0,5.743,0]],.025);
  }
  cyl(root,'antique',0,6.117,0,.028,1.139,.273,12);
  ball(root,fire,0,6.773,0,.117,.261,.117);
  glow(w.scene,0,4.06,-5.76,2.05,'#88ffea',.74);
  const bell=group(w.scene,0,9.535,-4.29);
  lathe(bell,'gold',0,-.621,0,[[.531,0],[.538,.08],[.392,.212],[.311,.744],[.246,.826],[.082,.91],[0,.976]],28);
  for(const [y,r] of [[-.554,.561],[-.26,.391],[.06,.335]])ring(bell,lagoon,0,y,0,r,.034,PI/2);
  star(bell,fire,0,-.036,.37,.141,.393,6);
  ball(bell,'antique',0,-.718,0,.132);
  ring(bell,'gold',0,.477,0,.188,.046);
  bar(root,'antique',[0,0,1.435],[0,.977,1.435],.047);
  const halo=glow(bell,0,-.198,.544,2.343,'#efd892',.587);
  batch(bell);noCast(bell);return bell;
}
// The missing span is readable from either shore. The upside-down
// slatted box takes a pocket of air with it, even as the flower beds flood.
function floatingCradle(q,pool){
  const {w}=q,p=w.statics;
  const root=group(w.scene,3.819,.926,1.123,.245),crate=group(root);
  const deep=lit('#062239');
  box(p,deep,2.567,.022,-.666,1.107,.06,4.166);
  for(let j=0;j<2;j++){
    const side=j?1:-1;
    for(let k=0;k<8;k++){
      box(p,indigo,2.567+side*.572,.109,-2.456+k*.506,.173,.246,.489,.037);
      if(k%2)star(p,'gold',2.567+side*.581,.239,-2.456+k*.506,.056,.36,4).rotation.x=-PI/2;
    }
  }
  for(let j=0;j<12;j++){
    const x=2.102+(j*23%11)*.079,z=-2.4+(j*19%13)*.271;
    ball(p,aqua,x,.073,z,.022,.009,.022,7);
  }
  for(let j=0;j<7;j++)box(crate,j%2?'oak':'walnut',0,.496,.165*(j-3),1.286,.103,.156,.014);
  for(const i of [-1,1]){
    box(crate,'antique',i*.463,.55,0,.076,.039,1.151,.009);
    for(const k of [-1,1]){
      box(crate,'oak',i*.511,.147,k*.487,.131,.748,.136,.026);
      ball(crate,'gold',i*.511,.412,k*.565,.027);
    }
    for(let j=0;j<2;j++)box(crate,'walnut',i*.571,.071+.245*j,0,.061,.189,1.08,.013);
    box(crate,'antique',0,.437,i*.556,1.321,.087,.064,.014);
  }
  ring(crate,'gold',0,.659,0,.114,.021);
  const air=ball(root,mat('#92e3f9',{transparent:true,opacity:.298,metalness:.54,roughness:.11,depthWrite:false}),0,-.017,0,.503,.568,.479,32);
  const edge=ring(root,lit('#c9fff3',1.644,{transparent:true,opacity:.64}),0,-.063,0,.486,.012);
  const mote=glow(root,0,-.018,-.063,1.635,'#91faff',.32);
  for(let j=0;j<8;j++)ring(crate,j%3?'gold':'polished',.639*[-1,1][j%2],.241*Math.sin(2.4*j),.412*cos(3.731*j),.047,.012,0,PI/2);
  const minnow=group(root,0,-.083,.164);
  ball(minnow,'#df8455',0,0,0,.156,.079,.059,15);
  for(const sign of [-1,1]){
    ball(minnow,'#f7bc62',-.157,sign*.044,0,.083,.035,.016).rotation.z=-sign*.641;
    ball(minnow,'ink',.091,.021,.054*sign,.013);
    ball(minnow,'#ffdbab',-.009,-.01,.058*sign,.042,.023,.013).rotation.z=.388;
  }
  const wind=group(w.scene);
  const streaks=Array.from({length:15},(_,j)=>{
    const strand=group(wind,2.567+Math.cos(2.44*j)*.341,0,-2.473+.264*j);
    const paint=lit('#cffaff',1.436,{transparent:true,opacity:.659,depthWrite:false});
    curve(strand,paint,[[0,0,0],[-.036,.131,0],[.074,.212,.05],[.091,.291,-.033]],.012,12);
    ball(strand,paint,.091,.291,-.033,.024);
    return strand;
  });
  batch(minnow);batch(crate);noCast(root);noCast(wind);
  const id='cradle';q.labels.set(id,'旧木箱');
  let dropped=-80,bank=0,blown=-80;
  const retreat=(g)=>{
    if(!g.change('dropJelly'))return;
    blown=g.time;g.audio.play('splash');
    gameLine(g,'最小的水母','断口的风掀翻了它的小伞。金色的小家伙又躲回了自己的花托。');
  };
  const item=q.bind(id,root.position.toArray(),[1.19,1.27,1.069,2.98],s=>{
    const a=sea(s);return a.nest===2?hand('箱下的气泡'):a.carried===2?hand('倒扣的木箱'):click('观察旧箱子');
  },g=>{
    const a=sea(g.state);
    if(a.nest===2&&pool.water<.819)return note(g,'水流还在推着箱子往前走。');
    if(a.carried===2&&!a.air)return gameLine(g,'小水母','水满了，旧箱子浮到了对岸。');
    if(g.change('nestJelly')){g.audio.play('place');note(g,'它钻进了箱子下面的小气泡。');}
    else if(g.change('freeJelly')){
      dropped=g.time;g.audio.play('splash');g.audio.play('chime',2);
      note(g,'气泡破了。金色水母轻轻落进花心。');
    }else gameLine(g,'旧木箱',a.nest?'金色的小伞在里面开开合合，箱顶有两道磨亮的水痕。':'箱口朝下。一团空气困在箱底，小鱼从缝隙钻进去，又游了出来。');
  },s=>!(sea(s).jellies&4));
  q.both(id);
  q.resets.push(()=>{dropped=blown=-80;bank=0;});
  q.frames.push((g,dt)=>{
    const a=sea(g.state),t=g.time,d=pool.water;
    const trip=range(d,.151,.864);
    minnow.visible=!a.nest&&!(a.jellies&4);
    minnow.position.x=.566*sin(t*1.738);
    minnow.position.y=-.139+.071*sin(t*3.476);
    minnow.rotation.y=PI*(.5-.5*Math.tanh(5*cos(t*1.738)))+.115*sin(t*9);
    wind.visible=d<.87;
    if(wind.visible)streaks.forEach((streak,j)=>{
      const h=(t*.726+j*.371)%1;
      streak.position.y=.151+1.836*h;
      streak.rotation.y=j+2*h;
      streak.children[0].material.opacity=.69*sin(h*PI)*(1-d);
    });
    const {x,z}=g.pilot.pos;
    // Only react to an actual crossing while carrying the golden jelly.
    // A player reaching over the gap can always back away from the edge.
    if(a.carried===2&&bank*(x-2.567)<0&&z> -2.75&&z<1.42)retreat(g);
    bank=a.carried===2?x-2.567:0;
    root.position.set(3.819-2.437*trip,.852+1.533*d+sin(d*PI)*.514+.09*d*sin(t*1.723),1.123-1.938*trip);
    root.rotation.z=.122*d*cos(1.7*t);root.rotation.y=.319+trip*.573;
    root.visible=!a.raised||t-dropped<1.53;
    track(item,...root.position.toArray());
    air.visible=edge.visible=!(a.jellies&4);
    edge.quaternion.copy(g.cam.quaternion).premultiply(root.quaternion.clone().invert());
    mote.material.opacity=air.visible?.262+.058*sin(3*t):0;
  });
  return {root,retreat,age:t=>t-dropped,returning:t=>range(t-blown,0,.773)};
}

export function jellyGarden(q,textures){
  const w=q.w,p=w.statics,R=seeded(6252),z0=-1.158;
  passage(q,'court',0,0,8.89,PI);
  const pool=airVolume(q,'nursery',0,0,7.097,8.029,11.9);
  const valve=conchPort(q,'nursery',-3.172,0,4.056,'花园水闸',a=>a.air?
    '空气把海水挤了出去。三只圆滚滚的小水母正慢慢落在花托上。':
    a.jellies===7?'水母在海水里撑开了伞。快看中间的石梯！':'海水回来了。小水母们又能往上游啦。',.518);
  w.circle(-3.172,4.056,.396);
  const bell=hangingTower(w,textures);
  const platform=group(w.scene,0,.112,z0);
  const stone=textures.tile('#a7bfae');
  cyl(platform,stone,0,-.145,0,1.57,.31,1.449,36);
  cyl(platform,indigo,0,.022,0,1.466,.076,1.48,42);
  mesh(platform,new T.CircleGeometry(1.412,64),textures.compass,0,.069,0).rotation.x=-PI/2;
  for(const r of [.667,1.432,1.561])ring(platform,'gold',0,.057,0,r,.032,PI/2);
  for(let j=0;j<16;j++){
    const a=j*TAU/16;
    ball(platform,aqua,1.514*cos(a),-.041,1.514*sin(a),.036);
  }
  const pads=[],jellies=[],spots=[[-4.454,-2.724],[.626,3.607],[4.493,-1.073]];
  const cradle=floatingCradle(q,pool);
  const lightColors=['#87f4ff','#ff9fea','#ffdb79'];
  for(const [i,[x,z]] of spots.entries()){
    const a=i*TAU/3-.563;
    const pad=group(platform,1.216*cos(a),.04,1.216*sin(a));
    pads.push(pad);
    for(let l=0;l<5;l++){
      const f=TAU*l/5,g=group(pad,.224*sin(f),0,.224*cos(f),f);
      const petal=ball(g,lagoon,0,.139,0,.149,.231,.083,10);
      petal.rotation.x=.544;
      ring(g,'gold',0,.178,.054,.067,.011);
    }
    cyl(pad,'gold',0,.123,0,.249,.063,.224,12);
    ring(pad,fire,0,.19,0,.209,.024,PI/2);
    const base=group(p,x,0,z);
    lathe(base,indigo,0,0,0,[[.557,0],[.496,.136],[.238,.391],[.334,.703],[.557,.752],[0,.76]],18);
    for(const r of [.35,.511])ring(base,'gold',0,.753,0,r,.031,PI/2);
    for(let j=0;j<9;j++){
      const leaf=group(base,0,.613,0,TAU*j/9);
      ball(leaf,mat(lightColors[i],{roughness:.47}),0,.155,.592,.174,.398,.073,9).rotation.x=.891;
    }
    w.circle(x,z,.495);
    const critter=jellyfish(w.scene,lightColors[i],i*3,true);
    const string=cyl(w.scene,'gold',0,0,0,.013,1,.012,6);
    const id='jelly'+i;
    q.labels.set(id,'浮灯水母');
    const item=q.bind(id,[x,5.273,z],[1.379,1.759,1.39,2.89],s=>sea(s).air?hand('托起小水母'):click('靠近小水母'),g=>{
      const a=sea(g.state);
      if(a.carried>=0)return note(g,'两只手一次只能托住一朵小伞。');
      if(!a.air)return gameLine(g,'浮灯水母','触须一卷，它就从指缝间滑走了。下方的海葵正张开花瓣等它。');
      if(pool.water>.26)return note(g,'等它落回花托上');
      if(g.change({type:'jelly',i})){g.audio.play('petal');note(g,'小水母乖乖蜷在手心');}
    },s=>!(sea(s).jellies&1<<i)&&sea(s).carried!==i&&!(i===2&&sea(s).nest));
    jellies.push({critter,item,string});
  }
  const lift=q.bind('lift',[0,.548,z0],[3.101,1.213,3.057,3.082],s=>sea(s).carried>=0?hand('放进石梯的灯罩'):click('查看石梯'),g=>{
    const a=sea(g.state);
    if(a.carried===2){
      cradle.retreat(g);
      return;
    }
    if(g.change('moor')){
      g.audio.play('chime',a.carried);
      if(sea(g.state).jellies===7)gameLine(g,'石梯','三只水母齐了。它们使劲扇动着小伞，空气却托不起一块石头。');
      else note(g,'水母抱住了金色的灯座。');
    }else gameLine(g,'石梯的铭文',a.raised?'水母已经托起整座石梯。':'浮灯三盏，得水而升。灯座里还有半透明的触须印。');
  });
  q.bind('upBell',[0,9.27,-4.176],[1.546,1.967,1.574,3.341],click('叩响倒悬的铜钟'),g=>{
    if(g.change('wakeTower')){
      g.audio.play('forge');gameLine(g,'浮光之灯','三缕光沿着钟楼游向远处。王庭里亮起了一片新的水纹。',6.26);
    }else if(cleared(sea(g.state)))g.audio.play('chime',2);
    else gameLine(g,'倒悬钟楼','钟舌高高地锁着。它和下面石梯上的三盏空灯连在一起。');
  });
  for(let i=0;i<16;i++){
    const a=i*2.4,r=10.028+R()*6.702,y=2.945+R()*9.337;
    const far=jellyfish(w.scene,lightColors[i%3],i*1.269);
    far.root.scale.setScalar(.502+R()*1.127);
    w.updates.push(t=>{
      far.tick(t);
      far.root.position.set(r*sin(a)+.639*sin(t*.18+i),y+1.13*sin(t*.285+i*2),r*cos(a));
    });
  }
  const callWhale=blueWhale(w,14.14,true);
  let rise=-60,previousHeight=.112,sang=false;
  q.resets.push(s=>{
    rise=-60;previousHeight=platform.position.y=sea(s).raised?7.323:.112;
    sang=sea(s).raised;callWhale(sang?-1:null);
  });
  q.deck=(g,dt)=>{
    const p=g.pilot.pos,above=hypot(p.x,p.z-z0)<1.55;
    const y=platform.position.y;
    const rider=above&&p.y>=previousHeight+1.514&&p.y<=previousHeight+1.843;
    previousHeight=y;
    if(rider&&Math.abs(g.pilot.velocity.y)<.19)p.y=y+1.704;
    return above&&p.y>y+.84?y+.084:0;
  };
  q.frames.push((g,dt)=>{
    const a=sea(g.state),t=g.time,cam=g.cam;
    if(!a.raised&&a.jellies===7&&!a.air&&pool.water>.483&&cradle.age(t)>1.176&&g.change('lift')){
      rise=t;callWhale(t+(g.opts.motion?0:-4.673));
      g.audio.play('unfold');note(g,'石梯升向了倒悬钟楼',4.366);
    }
    if(a.raised&&!sang&&t-rise>(g.opts.motion?5.11:1.06)){
      sang=true;g.audio.play('whale');
      note(g,'水母们一起抬起了头。',4.21);
    }
    platform.position.y=a.raised?.112+7.211*range(t-rise,0,g.opts.motion?5.841:1.17):.112;
    track(lift,0,platform.position.y+.437,z0);
    bell.rotation.z=cleared(a)?.288*sin(t*2.683):.024*sin(t);
    for(const [i,{critter,string,item}] of jellies.entries()){
      const [x,z]=spots[i],root=critter.root,bound=!!(a.jellies&(1<<i));
      root.visible=true;string.visible=bound&&pool.water>.02;
      if(a.carried===i){
        root.position.set(.172,-.066,-.247).applyQuaternion(cam.quaternion).add(cam.position);
        root.quaternion.copy(cam.quaternion);root.scale.setScalar(.104);critter.tick(t);continue;
      }else if(i===2&&a.nest){
        root.position.copy(cradle.root.position);root.position.y-=.099;
        root.scale.setScalar(.529);
      }else if(bound){
        const v=pads[i].position,L=pool.water*1.548;
        root.position.set(v.x,platform.position.y+.71+L+.061*sin(t*2.121+i),z0+v.z);
        if(i===2&&cradle.age(t)<1.18){
          const u=range(cradle.age(t),0,1.096);
          root.position.lerp(cradle.root.position,1-u);
          root.position.y-=.736*sin(PI*u);
          string.visible=u>.89;
        }
        string.position.set(v.x,platform.position.y+.379+L*.5,z0+v.z);string.scale.y=L+.185;
        root.scale.setScalar(.558+.36*pool.water);
      }else{
        const shy=i===2?1-range(hypot(cam.position.x-x,cam.position.z-z),1.03,4.151):0;
        const h=1.293+(3.935+i*.698+2.16*shy)*pool.water;
        root.position.set(x+.199*pool.water*cos(t+i),h+(.076+.29*pool.water)*sin(1.676*t+i),z);
        if(i===2&&cradle.returning(t)<1){
          const u=cradle.returning(t);
          root.position.lerp(cam.position,1-u);
          root.position.y+=.729*sin(u*PI);
          root.scale.setScalar(.104+.61*u);
        }else root.scale.setScalar(.714+.466*pool.water);
        track(item,...root.position.toArray());
      }
      root.lookAt(cam.position);critter.tick(t);
    }
  });
  floatingCargo(q,pool,-4.863,2.582,4.817,5);
  floatingCargo(q,pool,4.331,3.472,4.214,6);
  Object.assign(q.names,{lift:s=>sea(s).carried>=0?'石梯灯座':'石梯',upBell:'倒悬铜钟',jelly2:'金色水母'});
  q.target=(id,a,g)=>{
    if(id!=='jellies')return id;
    const i=spots.map(([x,z],i)=>[i,hypot(x-g.cam.position.x,z-g.cam.position.z)]).filter(([i])=>!(a.jellies&1<<i)).sort((a,b)=>a[1]-b[1])[0];
    return i?'jelly'+i[0]:'lift';
  };

}

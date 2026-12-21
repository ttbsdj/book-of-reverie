import * as T from 'three';
import {PI,TAU,V,group,mat,lit,mesh,box,bar,batch,noCast,ring,ball,cyl,star,glow,tex} from './geometry.js';
import {grove} from './grove-progress.js';
import {sites,moonPool,stone} from './woodland.js';
import {painted,track,inscription,gameLine,note} from './scenery.js';
import {click,hand,sealed,needFeather,forSeal} from './quest.js';
import {damp,range,seeded} from './motion.js';
const {sin,cos,hypot}=Math;

// A single atlas gives the reflection and the lifted globe the same maria.
function moonFace(){
  const random=seeded(817221);
  return painted(512,512,c=>{
    const base=c.createRadialGradient(219,210,16,256,256,264);
    base.addColorStop(0,'#fff7d8');base.addColorStop(.78,'#fee8bc');
    base.addColorStop(.96,'#fff1d0');base.addColorStop(1,'#ffe2a3');
    c.fillStyle=base;c.fillRect(0,0,512,512);
    for(const [x,y,size] of [[151,181,69],[261,147,53],[359,124,42],[391,187,38],[132,285,60],[211,262,37],[369,255,44],[306,355,27],[113,340,32]]){
      for(let i=0;i<75;i++){
        const a=random()*TAU,d=size*Math.sqrt(random());
        c.fillStyle='rgba(92,108,148,.055)';
        c.beginPath();c.arc(x+cos(a)*d,y+sin(a)*d,size*(.09+random()*.41),0,TAU);c.fill();
      }
    }
    for(let i=0;i<1180;i++){
      const x=random()*512,y=random()*512,r=.44+10*random()**5;
      c.fillStyle='rgba(130,106,111,.139)';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
      c.fillStyle='rgba(255,255,222,.34)';c.beginPath();c.arc(x+r*.19,y+r*.34,r*.84,0,TAU);c.fill();
    }
    // A ray crater near the limb catches the light.
    c.strokeStyle='#fffbe1a8';
    for(let i=0;i<54;i++){
      const a=random()*TAU,d=17+random()*117;
      c.lineWidth=.4+random()*2.5;
      c.beginPath();c.moveTo(191,385);c.lineTo(191+d*cos(a),385+d*sin(a));c.stroke();
    }
    c.fillStyle='#fffdec';c.beginPath();c.arc(191,385,11,0,TAU);c.fill();
  });
}

export function moonPoolQuest(q){
  const w=q.w,[x,bank]=sites[4],z=-14.02,p=w.statics;
  const sky=group(w.scene,x,5.06,-18.679);
  const moon=new T.Shape();
  moon.moveTo(.482,.568);moon.bezierCurveTo(-.839,1.102,-1.111,-.873,.181,-.763);
  moon.bezierCurveTo(.54,-.747,.776,-.501,.794,-.263);
  moon.bezierCurveTo(.086,-.744,-.39,.342,.482,.568);
  mesh(sky,new T.ShapeGeometry(moon,42),lit('#fff5c5',2.77,{side:T.DoubleSide}));
  glow(sky,0,0,0,4.81,'#ffeec7',.65);
  star(sky,lit('#fff8d0',2.87),.47,.196,.095,.143);
  // The wind briefly masks only the crescent. The brass shutter can
  // reproduce the effect indefinitely, with no timing check.
  const bough=group(sky,-1.83,1.47,.241);
  bar(bough,'#745332',[0,0,0],[0,-1.483,0],.037,.02);
  const shadeLeaf=group(bough,0,-2.136,0);
  ball(shadeLeaf,'#49783f',0,0,0,.885,1.21,.038,23);
  for(let j=-2;j<3;j++)for(const k of [-1,1])
    bar(shadeLeaf,'#96af54',[0,j*.319+.18,.04],[k*(.736-.054*j*j),j*.319-.251,.04],.017,.007);
  bar(shadeLeaf,'#b3b957',[0,1.217,.041],[0,-1.105,.041],.031,.008);
  batch(bough);noCast(bough);
  const atlas=moonFace();
  const u={env:{value:tex.woodland},t:{value:0},waves:{value:1},disk:{value:1},shade:{value:0},eclipse:{value:1},
    moonMap:{value:atlas},foot:{value:new T.Vector2()},splash:{value:0}};
  const water=mesh(w.scene,new T.CircleGeometry(1,86),new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`varying vec3 world; varying vec2 q;
    void main(){q=position.xy;vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float t,waves,disk,splash,shade,eclipse;uniform vec2 foot;uniform sampler2D env,moonMap;varying vec3 world;varying vec2 q;
    void main(){
      vec2 p=q*vec2(1.,.733);
      float d=length(q-vec2(-.86,.12));
      float a=waves*(.046*sin(55.*d-t*4.)+.028*sin(p.y*82.+sin(11.*p.x)+t*2.1)+.019*cos(p.x*16.-t*3.5));
      float wavefront=length((q-foot)*vec2(1.,.83));
      float wake=splash*(.074*sin(wavefront*35.-t*6.7)+.044*sin(wavefront*59.-t*8.4));
      a+=wake;
      vec3 eye=normalize(world-cameraPosition);
      vec3 r=reflect(eye,normalize(vec3(a*.5,1.,.12*a+sin(p.y*31.+t)*.017)));
      vec3 c=texture2D(env,vec2(.5+atan(r.x,-r.z)/6.283,.24+.61*r.y)).rgb;
      vec3 lake=mix(vec3(.016,.066,.121),c*vec3(.38,.429,.938),.55);
      vec2 moon=p+vec2(a*1.725,.16+a*1.455);
      float edge=length(moon);
      float face=1.-smoothstep(.205,.211,edge);
      vec2 still=p+vec2(0.,.16);
      float other=length(still);
      float inner=length(still-vec2(.085,-.037));
      float stone=(1.-smoothstep(.163,.169,inner))*(1.-smoothstep(.205,.211,other));
      float crescent=smoothstep(.163,.169,length(moon-vec2(.085,-.037)))*face;
      float lunar=max(stone*disk,crescent*eclipse);
      vec3 atlas=texture2D(moonMap,vec2(.5)+moon/.418).rgb;
      vec3 radiance=vec3(1.,.85,.54);
      lake+=radiance*.12*exp(-edge*5.)*max(disk,eclipse);
      lake=mix(lake,atlas+radiance*smoothstep(.175,.215,edge),crescent*eclipse);
      vec2 facet=still-vec2(.061,-.013);
      float glint=pow(abs(cos(3.*atan(facet.y,facet.x))),14.);
      vec3 cut=mix(texture2D(moonMap,vec2(.5)+still/.418).rgb,
        vec3(.31,.82,1.)+vec3(.3,.19,.12)*cos(facet.y*24.+t)+glint*.43,max(shade,.33*splash));
      lake=mix(lake,cut+vec3(.1,.18,.26)*smoothstep(.141,.169,inner),stone*disk);
      lake+=vec3(.37,.94,1.)*disk*shade*(.133+glint*.6)*exp(-other*8.);
      lake+=vec3(.09,.53,.87)*splash*pow(max(0.,cos(wavefront*35.-t*6.7)),9.);
      float stars=sin(216.*p.x+t*.257)*sin(203.*p.y+0.84*sin(151.*p.x+t));
      lake+=vec3(.65,.86,1.)*smoothstep(.989,1.,stars)*(.46+.4*sin(p.x*61.+p.y*211.+t*1.94))*(1.-lunar);
      lake+=vec3(.244,.77,1.)*(pow(max(0.,cos(44.*d-t*4.)),14.)*.455*waves+.063)*smoothstep(.166,1.,length(q));
      gl_FragColor=vec4(lake,1.);
      #include <colorspace_fragment>
    }`
  }),x,.044,z);
  water.rotation.x=-PI/2;water.scale.set(2.32,1.925,1);
  for(let i=0;i<37;i++){
    const a=i*TAU/37;
    if(sin(a)>.81||Math.abs(cos(a))>.95)continue;
    stone(p,x+cos(a)*2.211,.067,z+sin(a)*1.898,.204+.103*sin(i*2.13),.129+.146*cos(i)**2,.239,i);
  }
  const marble=mat('#c7c6ab',{map:tex.bark});
  cyl(p,marble,x,.423,bank,.672,.562,.746,20);
  ring(p,'antique',x,.714,bank,.514,.021,PI/2);
  ring(p,lit('#fae6ff',1.61),x,.719,bank,.471,.01,PI/2);
  // Worn, paired impressions mark the only dry spot facing the full moon.
  for(const sign of [-1,1]){
    const foot=group(p,x+sign*.148,.722,bank+.026,-sign*.174);
    for(const [v,r] of [[-.114,.123],[.083,.079]]){
      ball(foot,lit('#ae8c58'),0,0,v,.084,.014,r);
      ball(foot,lit('#3c4057'),0,.006,v,.073,.013,r*.88);
    }
  }
  star(p,lit('#ffe59e',1.75),x,.744,bank-.352,.076).rotation.x=-PI/2;
  const label=group(p,x+1.33,.17,bank+.124,-.373);
  box(label,marble,0,.433,0,1.264,.876,.232,.081);
  inscription(label,'天上只有一轮月亮。',0,.532,.118,1.205,.304,0,{paper:'#393654',ink:'#fff2c4'});
  ring(label,'gold',0,.221,.127,.131,.015,0,0,PI*1.44);
  w.solid(x+1.33,bank+.124,1.19,.323);
  const mx=x-1.456,mz=bank-.287,my=w.terrain(mx,mz)+1.13;
  const scope=group(p,mx,my,mz,.817);
  for(let i=0;i<3;i++){
    const a=TAU*i/3,foot=[.403*sin(a),-1.214,.403*cos(a)];
    bar(scope,'walnut',foot,[0,-.408,0],.027,.053);
    cyl(scope,'antique',foot[0]*.903,-.978,foot[2]*.903,.049,.125);
  }
  cyl(scope,'antique',0,-.39,0,.117,.259);
  for(const i of [-1,1]){
    bar(scope,'antique',[0,-.431,0],[i*.39,0,0],.036);
    ball(scope,'gold',i*.39,0,0,.071);
  }
  ring(scope,'marine',0,0,0,.38,.057);
  ring(scope,'polished',0,0,.061,.363,.018);
  for(let j=0;j<36;j++){
    const o=group(scope);o.rotation.z=j*TAU/36;
    box(o,j%12?'#c79958':'#fff6cc',0,.387,.057,j%12?.012:.03,j%12?.048:.089,.019);
  }
  const half=mesh(scope,new T.ShapeGeometry(moon,23),lit('#fff1a2',1.96));
  half.scale.setScalar(.197);
  const shutter=group(w.scene,mx,my,mz,.817),leaf=group(shutter,0,0,.136);
  bar(leaf,'polished',[0,.42,0],[0,.127,0],.024);
  ball(leaf,'marine',0,.112,0,.205,.208,.031);
  ring(leaf,'gold',0,.112,.027,.202,.013);
  star(leaf,'gold',0,.112,.037,.102,.44,6,.009);
  ball(leaf,'gold',0,.445,0,.063);
  batch(leaf);noCast(leaf);
  w.circle(mx,mz,.279);
  q.bind('eclipse',[mx,my,mz],[.989,1.47,.78,2.83],click('观星镜的铜盘'),g=>{
    if(needFeather(g))return;
    if(!g.change('shade'))return;
    const stage=grove(g.state).shade;
    g.audio.play('rune',stage);
    if(stage===2)note(g,'透镜暗了下去。湖水深处还亮着一块。');
  },s=>sealed(s,4));
  const old=w.terrain;
  w.terrain=(a,b)=>{const y=old(a,b);return y+(.718-y)*(1-range(hypot(a-x,b-bank),.566,1.381));};
  const boundary=w.constrain;
  w.constrain=p=>{
    boundary(p);
    const r=moonPool(p.x,p.z);
    if(r<.001){p.z=z+1.42;return;}
    if(r<.729){
      p.x=x+(p.x-x)*.729/r;p.z=z+(p.z-z)*.729/r;
    }
  };
  const orb=group(w.scene,x,.056,z+.394);
  const globe=ball(orb,lit('#fffce6',1.13,{map:atlas}),0,0,0,.226,.226,.226,32);
  glow(orb,0,0,0,1.49,'#fff1b2',.53);
  const droplets=Array.from({length:16},(_,i)=>ball(orb,lit(i%2?'#fef1c0':'#a3f6ff',1.85),0,0,0,.009,.023,.009,7));
  const gem=w.pieces[4].anchor,gemTarget=w.items.find(o=>o.id==='gem4');
  // Place the crystal in front of the stone so the player needn't back up
  // or look straight down after the transformation.
  const rest=V(x,1.402,bank-.878),source=V(x,.077,z+.394),handPos=V();
  gem.position.copy(rest);
  track(gemTarget,rest.x,rest.y,rest.z);
  let scoop=-50,wading=false,lastStep=-50,lifting=false,touch=-50;
  let turn=0;
  const read=g=>gameLine(g,'月岩','天上只有一轮月亮。石面上有一双浅浅的脚印，正朝着水面。');
  q.bind('lunarStone',[x+1.33,.61,bank+.124],[1.213,1.046,.54,2.8],click('读月岩碑文'),read);
  q.on('gem4',forSeal(4,click('查看月岩')),read,(s,pilot)=>!lifting&&(!sealed(s,4)||hypot(pilot.pos.x-x,pilot.pos.z-bank)>1.21));
  q.bind('moon',[x,.085,z+.394],[1.61,.359,1.37,4.22],s=>grove(s).quiet?hand('掬起水中月'):click('观察月影'),g=>{
    if(needFeather(g))return;
    const d=hypot(g.pilot.pos.x-x,g.pilot.pos.z-bank);
    if(!grove(g.state).quiet)return gameLine(g,'水中月','树梢上的月亮缺了一角，水里的却是满月。每当远处有水轮声传来，月影就散了。',6);
    if(wading)return gameLine(g,'月影','脚下刚荡开一圈涟漪，月亮又碎开了。');
    if(d>.758)return gameLine(g,'月影','只差一点。水面朝着那块刻有脚印的圆石倾斜。');
    if(grove(g.state).shade!==2){
      touch=g.time;u.foot.value.set(0,-.22);
      g.audio.play('splash');
      return gameLine(g,'空空的手心','涟漪把月牙揉碎了。奇怪，里面还有一块光，一动也没动。');
    }
    if(g.change('scoop')){
      scoop=g.time;lifting=true;g.audio.play('splash');g.audio.play('end');note(g,'月光在手心凝成一颗水晶',3.3);
    }
  },s=>sealed(s,4));
  q.resets.push(s=>{
    scoop=lastStep=touch=-50;turn=grove(s).shade;lifting=wading=false;u.splash.value=0;u.waves.value=grove(s).quiet?0:1;
  });
  q.frames.push(({time:t,state:s,cam,pilot,audio},dt)=>{
    const age=t-scoop,d=range(age,0,1.42);
    const pos=pilot.pos,inPool=moonPool(pos.x,pos.z)<.978&&hypot(pos.x-x,pos.z-bank)>.779;
    if(inPool&&(!wading||t-lastStep>.435&&hypot(pos.x-x-2.32*u.foot.value.x,pos.z-z+1.925*u.foot.value.y)>.42)){
      audio.play('splash');lastStep=t;
      u.foot.value.set((pos.x-x)/2.32,(z-pos.z)/1.925);
    }
    wading=inPool;
    const wet=inPool||t-touch<.86;
    u.splash.value=damp(u.splash.value,wet?1:0,wet?12:3.32,dt);
    const wind=range(cos(t*.735),.599,.985);
    bough.rotation.z=.11+wind*.794+.058*sin(t*1.55);
    const choice=sealed(s,4)?grove(s).shade:0;
    turn=damp(turn,choice,6,dt);
    leaf.rotation.z=(2-turn)*2.094;
    leaf.position.set(-.217*sin(leaf.rotation.z),.217*cos(leaf.rotation.z)-.326*range(turn,1.4,2),.136);
    u.shade.value=range(turn,1.39,1.969);
    u.eclipse.value=(1-u.shade.value)*(1-wind*.929)*(1-.41*(1-Math.abs(Math.min(2,turn)-1)));
    u.t.value=t;u.waves.value=damp(u.waves.value,grove(s).quiet?0:1,2.6,dt);
    u.disk.value=sealed(s,4)?1:1-range(t-scoop,0,.39);
    lifting=age<1.162;
    orb.visible=d<1;
    if(orb.visible){
      handPos.set(.113,-.158,-.817).applyQuaternion(cam.quaternion).add(cam.position);
      orb.position.lerpVectors(source,handPos,range(age,0,.83)).lerp(rest,range(age,.92,1.41));
      orb.scale.setScalar((.91-.43*d)*(1-range(age,.94,1.405)));
      globe.rotation.y=age*.65;
      droplets.forEach((drop,i)=>{
        const a=i*2.4+t*.48,r=.244+.084*sin(i*71.8);
        drop.position.set(sin(a)*r,.311-(age*1.35+i*.159)%1,cos(a)*r);
      });
    }
    gem.scale.setScalar(range(age,.945,1.418));
    sky.lookAt(cam.position);
    sky.visible=cam.position.z> -18;
  });
}

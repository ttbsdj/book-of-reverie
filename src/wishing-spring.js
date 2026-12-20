import * as T from 'three';
import {PI,TAU,V,mat,tex,lit,group,mesh,box,ball,cyl,lathe,ring,bar,curve,star,grid,shade,glow,batch,noCast} from './geometry.js';
import {seeded,range} from './motion.js';
import {particles} from './magic.js';
const {sin,cos,pow}=Math;
const white='#fff2d8',blue='#146679',dark='#114159',gold='gold',aqua='#64dfd9';
const axial=(p,y,r,t,m=gold)=>ring(p,m,0,y,0,r,t,PI/2,0,TAU,84);

// Each petal is a bent double-sided surface with a raised ridge and a gilded rim.
export function lotus(p,y,start,end,rise,sag,count,width,material,offset=0){
  for(let i=0;i<count;i++){
    const petal=group(p,0,y,0,(i+offset)*TAU/count);
    const point=(u,v)=>{
      const widthAt=pow(Math.max(0,sin(PI*u)),.69);
      const x=(v-.5)*widthAt*width;
      return [x,rise*u-sag*sin(u*PI)+widthAt*(v-.5)**2*width*.38,start+(end-start)*u];
    };
    const m=mat(material,{side:T.DoubleSide,roughness:.28,metalness:.07});
    mesh(petal,grid(12,6,point),m);
    for(const edge of [0,1])curve(petal,'polished',Array.from({length:10},(_,j)=>point(j/9,edge)),.009,12,false,4);
    const n=ball(petal,'polished',0,rise,end,.016,.024,.016,7);
  }
}
function mirror(w,y,r,level) {
  const water=new T.ShaderMaterial({
    uniforms:{t:{value:0},r:{value:r},power:level,env:{value:tex.paradise}},
    vertexShader:'varying vec3 wp;void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:[
      'uniform float t, r, power;uniform sampler2D env;varying vec3 wp;',
      'float wave(vec2 p){',
      '  float a=length(p);float b=sin(p.x*19.+sin(p.y*17.+t)*2.+t);',
      '  float c=sin(a*34.-t*2.7+.81*b)+.77*cos(30.*p.y-17.*p.x+t*3.)+.56*sin(p.x*52.+13.*p.y-t*2.);',
      '  return c*.64+.37*b;}',
      'void main(){vec2 p=wp.xz;float d=length(p);float w=wave(p);',
      ' vec3 n=normalize(vec3(w-wave(p+vec2(.008,0.)),3.2,w-wave(p+vec2(0.,.008))));',
      ' vec3 e=normalize(wp-cameraPosition);vec3 R=reflect(e,n);',
      ' vec2 st=vec2(.5+atan(R.x,-R.z)*.159,.38+.45*R.y);',
      ' vec3 sky=texture2D(env,st).rgb;',
      ' float fres=pow(1.-max(0.,dot(-e,n)),2.);',
      ' vec3 base=mix(vec3(.009,.235,.291),vec3(.075,.818,.725),.55+.32*sin(w*1.8)+.14*power);',
      ' vec3 c=mix(base,sky,.14+.43*fres);',
      ' c+=pow(max(0.,dot(R,normalize(vec3(-.43,.77,-.51)))),88.)*vec3(2.1,1.8,1.2);',
      ' c+=vec3(.75,.95,1.)*(.20*smoothstep(r-.081,r,d)+.23*pow(.5+.5*cos(d*35.-t*2.+w*.8),12.));',
      ' gl_FragColor=vec4(c,1.);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const disk=mesh(w.scene,new T.CircleGeometry(r,96),water,0,y,0);
  disk.rotation.x=-PI/2;disk.castShadow=false;
  w.updates.push(()=>{water.uniforms.t.value=w.springAge;});
}
function spill(w,level){
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{time:{value:0},level},
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
      'varying vec2 q;uniform float time,level;',
      'void main(){float a=q.x+.02*sin(q.y*16.-time*2.);',
      'float rib=sin(35.*a+sin(a*53.+time)*.4);float b=sin(a*17.+q.y*6.-time*6.);',
      'float spark=pow(.5+.5*sin(a*46.+q.y*25.-time*13.),7.);',
      'float sides=1.-smoothstep(.19,.51,abs(q.x-.5));',
      'float shine=smoothstep(.68,1.,rib)*.5+.26*b+spark;',
      'float head=1.-smoothstep(time*2.4-.44,time*2.4-.31,q.y);',
      'gl_FragColor=vec4(vec3(.16,.83,.94)+shine*.66,(.26+.25*shine+.13*level)*sides*head);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const falls=group(w.scene);falls.name='Spring • waterfalls';
  for(let j=0;j<8;j++){
    const g=group(falls,0,0,0,(j+.5)*TAU/8);
    const sheet=grid(10,14,(u,v)=>{
      const a=(u-.5)*(.27-.11*v);
      const r=.559+.379*v;
      return [sin(a)*r,1.103+.119*v-.809*v*v,cos(a)*r,u,v];
    });
    mesh(g,sheet,material);
  }
  noCast(falls);
  const foam=[];
  for(let j=0;j<8;j++){
    const g=group(falls,0,.427,0,(j+.5)*TAU/8);
    const glowRing=ring(g,lit('#d2ffff',1.7,{transparent:true,opacity:.55,depthWrite:false}),0,0,.932,.116,.007,PI/2,0,TAU,24);
    foam.push(glowRing);
  }
  w.updates.push(()=>{
    const t=w.springAge;
    falls.visible=t>.14;
    if(!falls.visible)return;
    material.uniforms.time.value=t;
    foam.forEach((o,i)=>{
      const f=(t*.94+.37*i)%1;
      o.scale.setScalar(.27+f*1.305);o.material.opacity=.74*(1-f)*range(t,.56,.74);
    });
  });
}
// All streams, large drops and mist share the same launch equations.
// Horizontal displacement is uniform and vertical acceleration is -9.81 m/s².
// Never alter the age of an airborne drop when the fountain's pressure changes.
const hydraulics=[
  'uniform float elapsed;',
  'const float TAU=6.2831853;',
  'float pulse(float t,float k,float w){float d=(t-k)/w;return exp(-d*d);}',
  'void arc(float kind,float index,float age,float launch,vec3 scatter,out vec3 pt,out vec3 velocity,out float life){',
  ' bool outside=kind<.5,center=kind>1.5;',
  ' float angle=outside?index*TAU/12.:(center?index*TAU/7.:index*TAU/8.+.393);',
  ' float spread=center?.73:outside?.2:.25;',
  ' float start=center?.059:outside?1.24:.315;',
  ' float finish=center?.61:outside?.468:1.118;',
  ' float source=center?1.332:outside?.486:1.10;',
  ' float sink=outside?1.103:.419;',
  ' float stage=center?.58:outside?.046:.307;',
  ' stage+=.033*mod(index,3.);',
  ' float waterAge=launch-stage;',
  ' float peak=pulse(waterAge,1.27,.52)+pulse(waterAge,3.36,.40);',
  ' float height=center?1.91+.58*peak+.145*sin(3.4*waterAge+angle):outside?',
  '   .715+.176*peak+.21*mod(index,2.)+.064*sin(4.1*waterAge+angle*3.):',
  '   1.03+.44*peak+.22*mod(index,2.)+.101*sin(waterAge*3.11+angle*2.);',
  ' height+=.041*scatter.y;',
  ' float vy=sqrt(19.62*height);',
  ' float flight=vy/9.81+sqrt(2.*(height+source-sink)/9.81);',
  ' float fraction=age/flight;',
  ' vec2 axis=vec2(sin(angle),cos(angle)),crossDir=vec2(axis.y,-axis.x);',
  ' vec2 speed=axis*(finish-start+scatter.x*spread)/flight+crossDir*(scatter.z*spread/flight);',
  ' vec2 foot=axis*start+speed*age;',
  ' pt=vec3(foot.x,source+vy*age-4.905*age*age,foot.y);',
  ' velocity=vec3(speed.x,vy-9.81*age,speed.y);',
  ' life=smoothstep(0.,.062,waterAge)*(1.-smoothstep(.975,1.,fraction));',
  // The water in front of the jewel is clear, leaving its silhouette legible
  // even when looking almost straight through the central column.
  ' vec3 jewel=vec3(0.,2.14,0.);vec3 eye=normalize(cameraPosition-jewel);',
  ' vec3 rel=pt-jewel;float z=dot(eye,rel);',
  ' life*=1.-.93*smoothstep(-.04,.2,z)*(1.-smoothstep(.27,.52,length(rel-z*eye)));',
  '}'
].join('\n');
function jets(w,level){
  const root=group(w.scene);root.name='Spring • rising water';
  const age={value:0};
  // Twenty-seven connected water filaments in one instanced draw call.
  const shell=new T.InstancedBufferGeometry();
  const gridTube=new T.PlaneGeometry(1,1,9,70);
  shell.setIndex(gridTube.index);
  for(const name of ['position','uv'])shell.setAttribute(name,gridTube.attributes[name]);
  const lanes=[];
  for(const [kind,n] of [[0,12],[1,8],[2,7]])for(let i=0;i<n;i++)lanes.push(kind,i);
  shell.setAttribute('lane',new T.InstancedBufferAttribute(new Float32Array(lanes),2));
  shell.instanceCount=lanes.length/2;
  const liquid=new T.ShaderMaterial({
    uniforms:{elapsed:age,env:{value:tex.paradise}},transparent:true,depthWrite:false,
    vertexShader:[
      hydraulics,'attribute vec2 lane;varying vec3 normalWorld,pos;varying float v,alive,band;',
      'void main(){',
      ' float k=lane.x,theta=uv.x*TAU;',
      ' float s=uv.y*(k<.5?.905:k<1.5?1.348:1.701);',
      ' vec3 p,vel;arc(k,lane.y,s,elapsed-s,vec3(0.),p,vel,alive);',
      ' vec3 tangent=normalize(vel);',
      ' vec3 side=normalize(cross(tangent,vec3(0.,1.,0.)));',
      ' normalWorld=side*cos(theta)+cross(tangent,side)*sin(theta);',
      ' float wave=sin(34.*(s-elapsed)+lane.y)+.6*cos(76.*(s-elapsed)-theta*3.);',
      ' float thick=k<.5?.021:k<1.5?.024:.047;',
      ' float breakup=k<.5?.34:k<1.5?.46:.53;',
      ' float rate=1.-smoothstep(breakup,breakup+.28,s);',
      ' float width=thick*(1.+wave*.117)*(.62+.38*rate)*(.91+.22*cos(lane.y*4.1));',
      ' alive*=rate;',
      ' v=s;band=lane.y;pos=p+width*normalWorld;',
      ' gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);',
      '}'
    ].join('\n'),
    fragmentShader:[
      'uniform float elapsed;uniform sampler2D env;varying vec3 normalWorld,pos;varying float v,alive,band;',
      'void main(){',
      ' if(alive<.003)discard;',
      ' vec3 n=normalize(normalWorld);vec3 e=normalize(pos-cameraPosition);vec3 R=reflect(e,n);',
      ' vec3 sky=texture2D(env,vec2(.5+atan(R.x,-R.z)*.159,.45+.42*R.y)).rgb;',
      ' float fres=pow(1.-clamp(dot(-e,n),0.,1.),2.4);',
      ' float ripple=.5+.5*sin((v-elapsed)*46.+band+.6*sin((v-elapsed)*79.));',
      ' float spec=pow(max(0.,dot(R,normalize(vec3(-.41,.78,.58)))),24.);',
      ' vec3 c=vec3(.024,.44,.64)+sky*.51+vec3(.46,.78,.91)*(fres+.48*ripple)+spec*1.9;',
      ' gl_FragColor=vec4(c,(.46+.28*fres+.17*ripple)*alive);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const water=mesh(root,shell,liquid);
  water.frustumCulled=false;water.renderOrder=2;
  // Drops separate from each filament, widen into a crown, and land in
  // the bowl. Hits on the lower basin send small secondary beads upward.
  const random=seeded(41739),seeds=[],channels=[];
  for(const [kind,n,count] of [[0,12,134],[1,8,191],[2,7,303],[3,8,64]]){
    for(let i=0;i<n;i++)for(let j=0;j<count;j++){
      channels.push(kind,i);
      seeds.push(random(),random(),random(),random());
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(channels.length*1.5),3));
  geo.setAttribute('jet',new T.Float32BufferAttribute(channels,2));
  geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
  const spray=new T.ShaderMaterial({
    uniforms:{elapsed:age},transparent:true,depthWrite:false,
    vertexShader:[
      hydraulics,'attribute vec4 seed;attribute vec2 jet;',
      'varying float alpha,hot,stretch;varying vec2 direction;',
      'void main(){',
      ' float k=jet.x;float period=k<.5?.90:k<1.5?1.36:k<2.5?1.69:.48;',
      ' float s=mod(elapsed+seed.x*period,period);',
      ' vec3 p,vel;',
      ' if(k<2.5){',
      '   float cloud=.16+.76*seed.y*seed.y;',
      '   vec3 offset=vec3(seed.y*1.45-.62,seed.z*2.-1.,seed.w*2.-1.)*cloud;',
      '   arc(k,jet.y,s,elapsed-s,offset,p,vel,alpha);',
      '   alpha*=smoothstep(.028,.201,s);',
      ' }else{',
      '   float a=(jet.y+.5)*TAU/8.+.163*(seed.z-.5);',
      '   float d=.948+(seed.y-.38)*s*.75;',
      '   float vy=1.03+seed.w*.93;',
      '   p=vec3(d*sin(a),.42+s*(vy-4.905*s),d*cos(a));',
      '   vel=vec3(sin(a)*.3,vy-s*9.81,cos(a)*.3);',
      '   alpha=smoothstep(.775,1.02,elapsed-s)*smoothstep(.415,.439,p.y);',
      ' }',
      ' vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;',
      ' vec3 screen=(viewMatrix*vec4(vel,0.)).xyz;',
      ' direction=normalize(vec2(screen.x,-screen.y)+vec2(.0001,0.));',
      ' hot=step(.905,seed.w)*pow(.5+.5*sin(elapsed*8.+seed.x*383.),6.);',
      ' float sz=(7.+seed.z*12.)*(1.+hot*1.18);',
      ' stretch=1.+min(length(screen.xy)*.205,1.23);',
      ' gl_PointSize=clamp(sz*stretch/max(-mv.z,.01),1.,33.);',
      ' alpha*=.71+.29*seed.x;',
      '}'
    ].join('\n'),
    fragmentShader:[
      'varying float alpha,hot,stretch;varying vec2 direction;',
      'void main(){',
      ' if(alpha<.007)discard;',
      ' vec2 p=gl_PointCoord*2.-1.;',
      ' vec2 q=vec2(dot(p,vec2(-direction.y,direction.x))*stretch,dot(p,direction));',
      ' float r=length(q);float rim=smoothstep(.39,.91,r);',
      ' float shine=1.-smoothstep(.0,.41,length(q-vec2(.18,-.33)));',
      ' float starGlow=hot*max(0.,1.-abs(p.x*p.y)*23.-length(p));',
      ' vec3 tint=mix(vec3(.13,.62,.79),vec3(.99,1.37,1.51),.67*rim+shine);',
      ' gl_FragColor=vec4(tint+starGlow*vec3(2.5,1.76,.82),alpha*max(.76*(1.-smoothstep(.57,.995,r)),starGlow));',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const drops=new T.Points(geo,spray);drops.frustumCulled=false;drops.renderOrder=3;root.add(drops);
  // Three transient coronas echo the colours of the wind chimes.
  const glimmers=[];
  for(let i=0;i<18;i++){
    const a=i*TAU/18;
    const s=glow(root,0,0,0,.36,['#ffe3ff','#ffe4aa','#acffff'][i%3],0,'twinkle');
    glimmers.push({a,s});
  }
  const plume=glow(root,0,3.49,0,1.94,'#a2faff',0);
  const helix=glow(root,0,1.32,0,1.72,'#a2ffff',0);
  noCast(root);
  w.updates.push(()=>{
    const t=w.springAge;age.value=t;
    root.visible=t>0;
    if(!root.visible)return;
    const pulse=Math.exp(-((t-1.89)**2)/.49)+Math.exp(-((t-4.49)**2)/.34);
    plume.material.opacity=range(t,.89,1.49)*(.129+.35*pulse);
    helix.material.opacity=level.value*(.16+.24*pulse);
    glimmers.forEach(({a,s},i)=>{
      const u=(t-.496-(i%3)*.27)/2.75;
      s.visible=u>0&&u<1;
      if(!s.visible)return;
      const theta=a+u*1.93;
      const radius=.41+1.38*sin(u*PI*.85);
      s.position.set(sin(theta)*radius,.86+3.74*u-1.14*u*u,cos(theta)*radius);
      s.material.opacity=sin(u*PI)**2*(.54+.43*cos(i*.31+u*20));
    });
  });
}
function orrery(w,level){
  const sun=group(w.scene,0,1.993,0);
  const jewel=group(sun);
  const facets=new T.OctahedronGeometry(.226,0);
  const gem=mesh(jewel,facets,new T.MeshStandardMaterial({flatShading:true,color:'#62e8eb',metalness:.32,roughness:.122,emissive:'#049dba',emissiveIntensity:.46}));
  gem.scale.y=1.564;
  const wire=new T.LineSegments(new T.EdgesGeometry(facets),new T.LineBasicMaterial({color:'#c5fffa',transparent:true,opacity:.87}));
  wire.scale.copy(gem.scale);jewel.add(wire);
  for(const k of [-1,1]){
    cyl(jewel,'polished',0,.316*k,0,k>0?.013:.049,.073,k>0?.049:.013,8);
    ball(jewel,lit('#fff0a4',1.62),0,.379*k,0,.031);
  }
  const disc=group(sun);
  const inner=group(sun);
  for(const side of [-1,1]){
    ring(disc,'gold',0,0,.026*side,.538,.012,0,0,TAU,84);
    ring(disc,'polished',0,0,.025*side,.491,.008,0,0,TAU,84);
  }
  ring(disc,blue,0,0,0,.516,.022,0,0,TAU,84);
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    const ray=group(disc);ray.rotation.z=a;
    if(i%4===0){
      star(ray,'gold',0,.552,0,.105,.315,4,.021).scale.set(.78,1.42,1);
      ball(ray,lit('#fffbd1',2.08),0,.556,0,.038,.038,.041,8);
    }else{
      const h=i%2?.057:.097;
      cyl(ray,'polished',0,.531+h/2,0,.002,h,.022,5);
    }
  }
  ring(inner,'polished',0,0,0,.457,.014,.66);
  ring(inner,'gold',0,0,0,.428,.009,-.59);
  const rays=glow(sun,0,0,0,2.16,'#9cffff',.43);
  const glint=glow(jewel,.144,.153,.104,.63,'#ffffff',.89,'twinkle');
  const dust=particles(w.scene,204,[2.02,2.73,2.08],545,true);
  dust.mesh.position.y=1.862;
  const gems=[];
  for(let i=0;i<3;i++){
    const a=(i-1)*.75;
    const holder=group(w.scene,1.384*sin(a),.29,1.384*cos(a),a);
    ring(holder,'gold',0,0,.058,.111,.024);
    star(holder,'polished',0,0,.064,.192,.31,4,.02);
    const col=['#d394ff','#6dffec','#ffb26a'][i];
    const m=new T.MeshStandardMaterial({color:col,metalness:.22,roughness:.18,emissive:col,emissiveIntensity:.01});
    const iris=mesh(holder,new T.OctahedronGeometry(.09),m,0,0,.088);iris.scale.y=1.24;
    const halo=glow(holder,0,0,.173,.57,col,.03);
    noCast(holder);gems.push({m,halo});
  }
  noCast(batch(disc));noCast(sun);
  w.updates.push((t,dt,state)=>{
    const f=level.value;
    sun.position.y=1.911+.206*f+.047*sin(1.85*t)+.139*sin(PI*range(w.springAge,.22,2.31));
    jewel.rotation.y=.71*t;inner.rotation.y=-.51*t;disc.rotation.z=t*.131+TAU*range(w.springAge,.12,3.71)/2;
    disc.rotation.y=.35*sin(t*.53);
    gem.material.emissiveIntensity=.43+f*.81;
    rays.material.opacity=.28+f*.441+.055*sin(t*2.3);
    glint.material.opacity=.59+.27*sin(t*2.91);
    dust.tick(t,.44+f*.61);
    gems.forEach(({m,halo},i)=>{
      const on=!!(state.bells&(1<<i));
      halo.material.opacity=on?.83:.033;m.emissiveIntensity=on?1.39:.04;
    });
  });
}

export function fountain(w){
  const g=w.statics,level={value:0};
  // The age clock only starts on the third correct chime. Saved gardens
  // reopen with a flowing fountain and never repeat the awakening.
  let activeAt=null,first=true;
  w.springAge=0;
  w.updates.push((t,dt,s)=>{
    if(s.bells!==7)activeAt=null;
    else if(activeAt===null)activeAt=t-(first?9:0);
    first=false;
    w.springAge=activeAt===null?0:Math.max(0,t-activeAt);
    level.value=range(w.springAge,.04,1.44);
  });
  const altar=mesh(g,new T.CircleGeometry(2.451,128),mat('#ffffff',{map:tex.mosaic,metalness:.09,roughness:.32}),0,.016,0);
  altar.rotation.x=-PI/2;altar.castShadow=false;
  for(const r of [2.39,2.456])axial(g,.019,r,.011);
  shade(g,0,.022,0,3.907,3.907,.57);
  lathe(g,white,0,0,0,[[0,.024],[1.53,.024],[1.571,.067],[1.537,.143],[1.474,.159],[1.435,.224],[1.387,.254],[1.392,.339],[1.454,.401],[1.472,.454],[1.417,.493],[1.334,.488],[1.304,.43],[1.295,.181],[0,.172]],96);
  cyl(g,dark,0,.289,0,1.405,.172,1.442,96);
  for(const [y,r,t,c] of [[.073,1.566,.021,blue],[.159,1.478,.019,gold],[.209,1.439,.023,gold],[.353,1.41,.021,gold],[.402,1.447,.019,blue],[.445,1.469,.013,gold],[.482,1.366,.012,gold]])axial(g,y,r,t,c);
  for(let i=0;i<64;i++){
    const a=group(g,0,0,0,i*TAU/64);
    if(i%8===0)star(a,'polished',0,.29,1.423,.088,.36,8,.012);
    else box(a,'gold',0,.289,1.425,.044,.044,.016).rotation.z=.785;
  }
  for(let i=0;i<12;i++){
    const a=group(g,0,0,0,i*TAU/12);
    lathe(a,'gold',0,.387,1.24,[[.079,0],[.076,.057],[.045,.072],[.057,.107],[0,.109]],12);
  }
  lathe(g,blue,0,.381,0,[[.431,0],[.469,.079],[.376,.127],[.316,.17],[.238,.291],[.255,.442],[.311,.491],[.519,.555],[.563,.599],[.591,.699],[0,.702]],64);
  lotus(g,.417,.17,.62,.313,.112,12,.271,white);
  lotus(g,.476,.134,.47,.354,.089,12,.235,'#70c8c4',.5);
  lotus(g,.757,.141,.685,.352,.111,16,.247,white);
  for(const [y,r,t]of [[.446,.449,.021],[.716,.246,.021],[.787,.273,.017],[.834,.303,.029],[1.068,.59,.016],[1.09,.619,.021]])axial(g,y,r,t);
  lathe(g,white,0,1.034,0,[[.131,0],[.201,.114],[.159,.196],[.082,.303],[.014,.333]],32);
  lotus(g,1.086,.064,.271,.276,.062,12,.143,'#7ad4cf');
  for(const k of [-1,1]){
    const b=group(g,k*.859,.427,.375,1.14*k);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      const pad=ball(b,'#329982',.164*cos(a),.011,.141*sin(a),.132,.012,.077,10);
      pad.rotation.y=-a;
    }
    const flower=group(b,0,.031,0);flower.scale.setScalar(.31);
    lotus(flower,0,.003,.542,.225,.063,9,.301,'#ffaece');
    lotus(flower,0,.003,.353,.4,.062,8,.25,'#ffebef',.5);
    ball(flower,'polished',0,.193,0,.101);
  }
  mirror(w,.418,1.327,level);mirror(w,1.103,.612,level);spill(w,level);jets(w,level);orrery(w,level);
  w.circle(0,0,1.557);w.item('fountain',0,1.194,0,1.461,2.26,1.461,2.701);
}

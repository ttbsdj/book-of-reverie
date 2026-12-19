import * as T from 'three';
import {PI,TAU,V,mat,tex,lit,group,mesh,box,ball,cyl,lathe,ring,bar,curve,star,grid,shade,glow,batch,noCast} from './geometry.js';
import {seeded,damp,range} from './motion.js';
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
  w.updates.push(t=>{water.uniforms.t.value=t;});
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
      'gl_FragColor=vec4(vec3(.16,.83,.94)+shine*.66,(.26+.25*shine+.13*level)*sides);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const falls=group(w.scene);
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
    const g=group(w.scene,0,.427,0,(j+.5)*TAU/8);
    const glowRing=ring(g,lit('#d2ffff',1.7,{transparent:true,opacity:.55,depthWrite:false}),0,0,.932,.116,.007,PI/2,0,TAU,24);
    foam.push(glowRing);
  }
  w.updates.push(t=>{
    material.uniforms.time.value=t;
    foam.forEach((o,i)=>{
      const f=(t*.94+.37*i)%1;
      o.scale.setScalar(.27+f*1.305);o.material.opacity=.74*(1-f);
    });
  });
}
function jets(w,level){
  const r=seeded(32814),n=2320,pts=[],attributes=[];
  for(let i=0;i<n;i++){
    const main=i<1960;
    pts.push(0,0,0);
    attributes.push(TAU*(i%12)/12+(r()-.5)*.037, r(), r(),main?1:0);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('data',new T.Float32BufferAttribute(attributes,4));
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},level},transparent:true,depthWrite:false,
    vertexShader:[
      'attribute vec4 data;uniform float time,level;varying float fade;',
      'void main(){',
      'float a=data.x;float t=fract(data.y+time*(.78+.09*data.z));',
      'float d=mix(1.24,.447,t);float y=mix(.419,1.102,t)+(1.93+level*2.97+data.z*.52)*t*(1.-t);',
      'fade=(.54+.46*data.z)*smoothstep(.03,.26,level);',
      'if(data.w<.5){d=.943+.135*t; y=.418+(.435+data.z*.34)*t*(1.-t);fade=.52+.36*data.z;a+=.393;}',
      'vec4 mv=modelViewMatrix*vec4(d*sin(a),y,d*cos(a),1.);gl_Position=projectionMatrix*mv;',
      'gl_PointSize=clamp((6.+data.z*11.)/max(.2,-mv.z),1.,15.);}'
    ].join('\n'),
    fragmentShader:[
      'varying float fade;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);',
      'gl_FragColor=vec4(vec3(.37,.93,1.14)+(.5-d.y)*.69,(1.-smoothstep(.11,.49,r))*fade);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
  const spray=new T.Points(geo,material);spray.frustumCulled=false;w.scene.add(spray);
  w.updates.push(t=>{material.uniforms.time.value=t;});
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
    const count=(state.bells&1)+((state.bells>>1)&1)+((state.bells>>2)&1);
    level.value=damp(level.value,count/3,2.8,dt);
    const f=level.value;
    sun.position.y=1.911+.206*f+.047*sin(1.85*t);
    jewel.rotation.y=.71*t;inner.rotation.y=-.51*t;disc.rotation.z=t*.131;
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

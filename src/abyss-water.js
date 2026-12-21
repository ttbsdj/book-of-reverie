import * as T from 'three';
import {TAU} from './geometry.js';
import {seeded} from './motion.js';

const {floor,sin,cos}=Math;

// A toroidal distance field captures the narrow ridges between sunlit
// ripples. All of the masonry shares its projection, including the stairs.
function focusMap(){
  const n=256, k=9,r=seeded(721);
  const sites=Array.from({length:k*k},()=>[.1+.8*r(),.1+.8*r()]);
  // Pack the surface slope into BA. Integer wave vectors keep all octaves
  // seamless and let the three travelling layers share a single mip chain.
  const data=new Uint8Array(n*n*4);
  const wave=Float32Array.from({length:n},(_,i)=>sin(TAU*i/n));
  const spectrum=Array.from({length:29},(_,i)=>{
    const angle=r()*TAU,frequency=2+i*i*.063;
    return [Math.round(frequency*cos(angle)),Math.round(frequency*sin(angle)),
      floor(r()*n),cos(angle)*(.125-i*.0026),sin(angle)*(.125-i*.0026)];
  });
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){
    const a=u/n*TAU,b=v/n*TAU;
    const x=u/n*k+.13*sin(a*3+b*2)+.11*cos(b*4-a);
    const y=v/n*k+.14*sin(b*2-a*4)+.12*cos(a*5+b);
    let first=9,second=9;
    for(let i=floor(x)-1;i<=floor(x)+1;i++)for(let j=floor(y)-1;j<=floor(y)+1;j++){
      const p=sites[(i+k)%k+k*((j+k)%k)];
      const d=(i+p[0]-x)**2+(j+p[1]-y)**2;
      if(d<first){second=first;first=d;}else if(d<second)second=d;
    }
    const e=Math.sqrt(second)-Math.sqrt(first);
    let dx=0,dy=0;
    for(let i=0;i<spectrum.length;i++){
      const p=spectrum[i],f=wave[(p[0]*u+p[1]*v+p[2])&255];
      dx+=p[3]*f;dy+=p[4]*f;
    }
    const idx=(v*n+u)*4;
    data[idx]=Math.round(255/(1+210*e*e));
    data[idx+1]=floor(256*r());
    data[idx+2]=128+Math.min(127,Math.max(-127,dx*143));
    data[idx+3]=128+Math.min(127,Math.max(-127,dy*143));
  }
  const t=new T.DataTexture(data,n,n,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}
const celadon=`
  float glints(vec2 uv){
    uv+=.012*sin(uv.yx*16.+time*.52)+.008*sin(uv*25.-time*.37)
       +.034*(texture2D(ripples,uv*.67+time*.007).ba-.5);
    float a=texture2D(ripples,uv+time*.009).r;
    float b=texture2D(ripples,uv.yx*1.08-time*.012).r;
    return min(a,b)*1.25+max(a,b)*.18;
  }
`;

function dapple(w,time,ripples){
  const cache=new Map();
  w.statics.traverse(obj=>{
    if(!obj.isMesh||!obj.material.isMeshStandardMaterial)return;
    const original=obj.material;
    if(!cache.has(original)){
      const m=original.clone();
      m.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{time,ripples});
        shader.vertexShader='varying vec3 tidePos;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
          '#include <worldpos_vertex>\n tidePos=(modelMatrix*vec4(transformed,1.)).xyz;');
        shader.fragmentShader='varying vec3 tidePos; uniform sampler2D ripples; uniform float time;\n'+celadon+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 q=tidePos.xz+tidePos.y*vec2(.57,.31);
          float lightNet=glints(q*.172)+.28*glints(q*.298+.73);
          vec3 hue=vec3(.36,.94,1.08);
          float cloud=(.67+.33*cos(time*.43+q.y*.824-q.x*1.467))*(.68+.32*cos(q.y*2.1-time*.36));
          vec2 stone=tidePos.xz+tidePos.y*vec2(.23,.86);
          float grain=texture2D(ripples,stone*.302).g;
          float age=texture2D(ripples,stone*.014).g;
          float vein=texture2D(ripples,stone*.061+.003*age).r;
          float grainLight=.926+.142*grain-.127*vein+.157*(age-.5);
          outgoingLight=outgoingLight*(vec3(.53,.61,.74)+.52*cloud+hue*lightNet*cloud*1.28)*grainLight+hue*cloud*lightNet*.091;
          #include <opaque_fragment>`);
      };
      cache.set(original,m);
    }
    obj.material=cache.get(original);
  });
}

function ceiling(w,time,ripples,sun){
  const water=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{time,ripples,sun,horizon:{value:w.scene.fog.color}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 h=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=h.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 sun,horizon;
      uniform float time;
      uniform sampler2D ripples;
      void main(){
        vec3 d=normalize(ray);
        float dotSun=max(0.,dot(d,sun));
        vec3 c=mix(vec3(.001,.016,.058),horizon,smoothstep(-.55,.03,d.y));
        if(d.y>.025){
          // Intersect an overhead wave field. A small part of the sky peeks
          // through each wave near the edge of Snell's window.
          vec2 p=(d.xz/max(.07,d.y)*.46+cameraPosition.xz*.021)*vec2(.87,1.45);
          vec2 swell=texture2D(ripples,p+vec2(.005,-.007)*time).ba-.5;
          vec2 chop=texture2D(ripples,p.yx*vec2(2.84,-2.01)+.082*swell+time*.013).ab-.5;
          vec2 fine=texture2D(ripples,5.37*p+.134*chop-.018*time).ba-.5;
          vec3 normal=normalize(vec3(swell.x+.69*chop.x+.37*fine.x,1.47,swell.y+.69*chop.y+.37*fine.y));
          float incidence=dot(normal,d);
          float windowLight=smoothstep(.56,.76,incidence);
          float glimmer=smoothstep(.64,.7,incidence);
          vec3 sky=mix(vec3(.002,.152,.269),vec3(.02,.46,.58),windowLight);
          sky+=vec3(.03,.24,.26)*glimmer*(.38+incidence);
          sky*=.78+.56*incidence;
          float scatter=pow(dotSun,12.);
          float glitter=pow(max(0.,dot(normalize(d+.56*(normal-vec3(0.,1.,0.))),sun)),145.);
          sky+=vec3(.21,.42,.39)*scatter*(.4+glimmer);
          sky+=vec3(1.,1.,.83)*(1.85*glitter+pow(dotSun,244.)*.9);
          c=mix(c,sky,smoothstep(.057,.718,d.y));
          c+=vec3(.034,.143,.136)*dotSun*dotSun*smoothstep(.01,.88,d.y);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  water.frustumCulled=false;water.renderOrder=20;
  w.scene.add(water);
}

// Parallel shafts cross the terrace. Face each strip toward the viewer
// around the light axis so the beams have a soft profile from every angle.
function sunshafts(w,time,ripples,sun){
  const r=seeded(102),pos=[],uv=[],params=[];
  for(const [x,z] of [[-9,-19],[8,-15],[-2,-9],[4.1,-4],[11,2],[-1.3,2.1],[-8,8],[9,16],[-13,-3]]){
    for(let j=0;j<8;j++){
      const width=j===0?2.68:.11+r()**2*.94;
      const ox=x+3.6*(r()-.5),oz=z+2.3*(r()-.5),seed=r();
      const power=j===0?.059:.032+.092*r();
      for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
        pos.push(ox,v*29-4,oz);
        uv.push(u,v);
        params.push(width,power,seed);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('params',new T.Float32BufferAttribute(params,3));
  const m=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time,sun,ripples,transmission:w.sunTransmission??{value:1}},forceSinglePass:true,
    vertexShader:`
      attribute vec3 params;uniform vec3 sun;uniform float time;
      varying vec2 st;varying float distanceToRay;varying float power;varying float seed;
      void main(){
        st=uv;
        seed=params.z;
        vec3 p=position;
        p.xz+=sun.xz*(p.y/sun.y)+.23*sin(time*.28+seed*39.);
        vec3 side=cross(cameraPosition-p,sun);
        p+=side/max(.001,length(side))*uv.x*params.x*(1.52-uv.y);
        power=params.y*(.71+.26*cos(time*.37+seed*42.));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        distanceToRay=-mv.z;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec2 st;varying float distanceToRay;varying float power;varying float seed;
      uniform float time,transmission;uniform sampler2D ripples;
      void main(){
        float a=smoothstep(.55,3.73,distanceToRay)*(1.-smoothstep(16.,44.,distanceToRay));
        a*=smoothstep(.04,.34,st.y)*(1.-smoothstep(.62,1.,st.y));
        float textureLight=texture2D(ripples,vec2(.184*st.x+seed,.037*st.y+seed+time*.008)).b;
        a*=exp(-5.8*st.x*st.x)*(.52+.84*textureLight);
        gl_FragColor=vec4(.45,.91,1.,a*power*transmission);
        #include <colorspace_fragment>
      }`
  });
  const shafts=new T.Mesh(g,m);
  shafts.frustumCulled=false;
  w.scene.add(shafts);
}

function bubbles(w,time){
  const r=seeded(3101),pos=[],kind=[];
  for(let i=0;i<1460;i++){
    const plume=i<183,idx=i%4;
    pos.push(plume?[-3.18,3.35,1.58,-2.3][idx]+r()*.44:r()*32-16,
      r()*16,plume?[1.64,-1,-6.28,6][idx]+r()*.22:r()*36-20);
    kind.push(plume?r()**2*.043+.016:r()*.018+.009,plume?1:0);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('kind',new T.Float32BufferAttribute(kind,2));
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time},
    vertexShader:`
      attribute vec2 kind;uniform float time;varying float alpha;varying float shell;
      void main(){
        vec3 p=position;
        p.y=mod(p.y+time*mix(.11,.72,kind.y)*(1.+kind.x*7.),16.)-1.;
        p.x+=.127*cos(time*1.49+p.y*.6+position.y)+.43*sin(p.y*.82+p.z+time*.59);
        p.z+=.35*sin(p.y+p.x*.5+time*.68);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        shell=kind.y;
        alpha=(1.-smoothstep(6.,22.,-mv.z))*smoothstep(.12,1.43,-mv.z)*(1.-smoothstep(9.,14.9,p.y));
        gl_PointSize=clamp(990.*kind.x/max(1.,-mv.z),1.,41.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying float shell;varying float alpha;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=length(p);
        float soft=1.-smoothstep(.03,.5,d);
        float rim=exp(-abs(d-.391)*24.);
        float spot=1.-smoothstep(.01,.138,length(p+vec2(.174,.198)));
        float a=mix(soft*.45,rim*.46+spot*.84+soft*.046,shell);
        gl_FragColor=vec4(.59,1.,1.,a*alpha);
        #include <colorspace_fragment>
      }`
  });
  w.scene.add(new T.Points(g,m));
}
let sharedRipples;
export function oceanLight(w){
  const time={value:0},ripples={value:sharedRipples??=focusMap()};
  dapple(w,time,ripples);
  const sun={value:w.scene.children.find(o=>o.isDirectionalLight&&o.castShadow).position.clone().normalize()};
  ceiling(w,time,ripples,sun);
  sunshafts(w,time,ripples,sun);
  bubbles(w,time);
  w.updates.push(t=>{time.value=t;});
}

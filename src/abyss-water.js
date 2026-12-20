import * as T from 'three';
import {TAU} from './geometry.js';
import {seeded} from './motion.js';

const {floor,sin,cos}=Math;

// A toroidal distance field captures the narrow ridges between sunlit
// ripples. All of the masonry shares its projection, including the stairs.
function focusMap(){
  const n=256, k=9,r=seeded(721);
  const sites=Array.from({length:k*k},()=>[.1+.8*r(),.1+.8*r()]);
  const data=new Uint8Array(n*n*2);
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
    data[(v*n+u)*2]=Math.round(255/(1+130*e*e));
    data[(v*n+u)*2+1]=Math.floor(256*r());
  }
  const t=new T.DataTexture(data,n,n,T.RGFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}
const celadon=`
  float glints(vec2 uv){
    uv+=.014*sin(uv.yx*16.+time*.52)+.008*sin(uv*25.-time*.37);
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
          float lightNet=glints(q*.14);
          vec3 hue=vec3(.28,1.,1.08);
          float cloud=(.7+.3*cos(time*.62+q.y*.824-q.x*1.467))*(.74+.26*cos(q.y*2.1-time*.36));
          vec2 stone=tidePos.xz+tidePos.y*vec2(.23,.86);
          float grain=texture2D(ripples,stone*.302).g;
          float age=texture2D(ripples,stone*.014).g;
          float vein=texture2D(ripples,stone*.061+.003*age).r;
          float grainLight=.926+.142*grain-.127*vein+.157*(age-.5);
          outgoingLight=outgoingLight*(.77+.36*cloud+hue*lightNet*cloud*.94)*grainLight+hue*cloud*lightNet*.079;
          #include <opaque_fragment>`);
      };
      cache.set(original,m);
    }
    obj.material=cache.get(original);
  });
}

function ceiling(w,time,ripples){
  const water=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    side:T.BackSide,uniforms:{time,ripples},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 h=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=h.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float time;
      uniform sampler2D ripples;
      `+celadon+`
      void main(){
        vec3 d=normalize(ray);
        vec3 sun=normalize(vec3(-.48,.73,-.8));
        float dotSun=max(0.,dot(d,sun));
        vec3 c=mix(vec3(.002,.032,.111),vec3(.005,.155,.258),smoothstep(-.53,.15,d.y));
        if(d.y>0.){
          vec2 p=(d.xz/max(.035,d.y)*1.7+cameraPosition.xz*.038)*vec2(.65,1.);
          float cs=glints(p*.75);
          float visible=smoothstep(.18,.8,d.y);
          float surf=cs+glints(p*1.67-.009*time)*.47;
          float undulation=.67+.18*sin(p.x*21.+2.6*sin(p.y*16.+time*.59))+.15*sin(p.y*8.+sin(p.x*13.+time));
          c=mix(c,vec3(.004,.435,.538)+vec3(.45,.98,.98)*surf*.5,
            smoothstep(0.,.75,d.y)*(.52+.48*undulation));
          c+=vec3(.091,.43,.42)*dotSun*dotSun*smoothstep(.08,.88,d.y);
          c+=visible*vec3(.65,1.,1.)*(undulation+surf*.52)*pow(dotSun,22.);
          c+=vec3(1.,1.05,.94)*pow(dotSun,149.);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  water.frustumCulled=false;water.renderOrder=-4;
  w.scene.add(water);
}

// Radiance comes through windows in the surface. Parallel veils descend
// through the scenery and fade before reaching the paving.
function sunshafts(w,time){
  const r=seeded(102);
  const pos=[],uv=[];
  for(const [x,z] of [[-10,-20],[6,-14],[-3,-8],[11,1],[.6,5],[-8,8],[9,16],[-13,-3]]){
    for(let j=0;j<6;j++){
      const a=r()*TAU,dx=Math.cos(a),dz=Math.sin(a),width=.18+r()**2*1.8;
      const ox=x+4*r()-2,oz=z+4*r()-2;
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const spread=width*(u-.5)*(2.7-v);
        pos.push(ox-v*10+dx*spread,19*v-1.9,oz-v*8.7+dz*spread);
        uv.push(u,v);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time},forceSinglePass:true,
    vertexShader:`
      varying vec2 st; varying float distanceToRay;varying float shift;
      void main(){
        st=uv;shift=position.x+.525*position.y;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        distanceToRay=-mv.z;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec2 st;varying float distanceToRay;varying float shift;
      uniform float time;
      void main(){
        float a=smoothstep(.2,3.8,distanceToRay)*(1.-smoothstep(17.,42.,distanceToRay));
        a*=pow(max(0.,sin(3.14159*st.x)),2.)*smoothstep(.017,.54,st.y);
        a*=.74+.255*cos(time*.72+shift*8.);
        gl_FragColor=vec4(.35,.88,1.,a*.16);
        #include <colorspace_fragment>
      }`
  });
  const shafts=new T.Mesh(g,m);
  w.scene.add(shafts);
}

function bubbles(w,time){
  const r=seeded(3101),pos=[],kind=[];
  for(let i=0;i<800;i++){
    const plume=i<148,idx=i%4;
    pos.push(plume?[-3.18,3.35,1.58,-2.3][idx]+r()*.44:r()*32-16,
      r()*16,plume?[1.64,-1,-6.28,6][idx]+r()*.22:r()*36-20);
    kind.push(plume?r()*.051+.017:r()*.016+.003,plume?1:0);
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
        float a=mix(soft*.32,rim*.46+spot*.84+soft*.046,shell);
        gl_FragColor=vec4(.59,1.,1.,a*alpha);
        #include <colorspace_fragment>
      }`
  });
  w.scene.add(new T.Points(g,m));
}
export function oceanLight(w){
  const time={value:0},ripples={value:focusMap()};
  dapple(w,time,ripples);
  ceiling(w,time,ripples);
  sunshafts(w,time);
  bubbles(w,time);
  w.updates.push(t=>{time.value=t;});
}

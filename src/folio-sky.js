import * as T from 'three';
import {group,plane,lit,mat,PI,TAU,tex,V} from './geometry.js';
import {seeded} from './motion.js';

const noise=`
float hash(vec2 u){
  vec3 a=fract(vec3(u.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise2(vec2 u){
  vec2 id=floor(u),s=fract(u);s=s*s*(3.-2.*s);
  return mix(mix(hash(id),hash(id+vec2(1.,0.)),s.x),mix(hash(id+vec2(0.,1.)),hash(id+1.),s.x),s.y);
}`;

// The horizon is direction-locked. Crossfade into an offset return sweep on
// the far side, so there is no vertical seam or second sun behind the player.
export function skyDome(w,ice=false){
  const uniforms={t:{value:0},rain:{value:0},ice:{value:ice},
    clearPlate:{value:ice?tex.alpine:tex['sea-day']},stormPlate:{value:ice?tex.alpine:tex['sea-night']}};
  const m=new T.ShaderMaterial({uniforms,depthWrite:false,side:T.BackSide,
    vertexShader:`varying vec3 ray;
    void main(){ray=position;vec4 cp=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=cp.xyww;}`,
    fragmentShader:`
    varying vec3 ray; uniform float t,rain; uniform bool ice;
    uniform sampler2D clearPlate,stormPlate;
    ${noise}
    vec3 palette(vec2 uv){
      vec3 lit=texture2D(clearPlate,uv).rgb;
      return ice?lit:mix(lit*1.21,texture2D(stormPlate,uv).rgb*.82,rain);
    }
    void main(){
      vec3 d=normalize(ray);
      float h=asin(clamp(d.y,-1.,1.));
      float a=atan(d.x,-d.z);
      float k=(a+(ice?.01:.188))/3.14159265;
      float u=.5+k;
      float alt=ice?h*.949+.078:h*1.101+.043;
      vec2 uv=vec2(u,alt);
      vec2 back=vec2(fract(u),alt);
      // Join the two elevations before the zenith. Aurora ripples drift
      // above the ridge while the peaks and the stars stay in place.
      if(ice){
        float warp=.017*sin(11.*a+.18*t)+.008*cos(26.*a-.235*t);
        float band=smoothstep(.305,.516,alt);
        uv.y+=band*warp;back.y+=band*warp;
      }else{
        back.x=.60+back.x*.374;
      }
      float join=smoothstep(.395,.498,abs(k));
      if(k<-.5 || k>.5)join=1.;
      if(abs(k)>.395&&abs(k)<.5)back.x=ice?clamp(u-sign(k),0.,1.):(k<0.?.974:.60);
      vec3 clr=palette(clamp(uv,vec2(.001),vec2(.999)));
      clr=mix(clr,palette(back),join);
      if(ice){
        float curtain=smoothstep(.05,.5,clr.g-clr.r*1.22);
        clr+=vec3(.025,.31,.21)*curtain*curtain*(.75+.46*sin(8.*a+9.*alt+t*.6)+.24*noise2(vec2(a*287.,alt+t*.75)));
        clr=mix(clr,vec3(.003,.009,.049),smoothstep(.83,1.15,alt));
        vec2 spark=d.xz/(.4+abs(d.y))*155.;
        float b=hash(floor(spark));
        clr+=smoothstep(.97,1.,b)*(1.-smoothstep(.06,.24,length(fract(spark)-.5)))*smoothstep(.29,.73,d.y)*(.61+.38*sin(b*476.+t*1.57));
      }else{
        float sun=distance(d,normalize(vec3(-.488,.161,-1.)));
        clr+=vec3(1.,.711,.457)*(.108/(1.+sun*sun*61.)+4.*exp(-82.*sun))*(1.-rain);
        clr=mix(clr,mix(vec3(.036,.171,.416),vec3(.003,.014,.044),rain),smoothstep(.73,1.12,alt));
      }
      gl_FragColor=vec4(clr,1.);
      #include <colorspace_fragment>
    }`});
  const sky=new T.Mesh(new T.SphereGeometry(3,40,24),m);
  sky.frustumCulled=false;sky.renderOrder=-20;
  w.scene.add(sky);w.updates.push(t=>uniforms.t.value=t);
  return uniforms.rain;
}

// A plane cut at the waterline removes the underside of the jetty from the
// reflection, keeping lamps, sails and facades visible at grazing angles.
function cutReflection(cam){
  const plane=new T.Plane(V(0,1,0),-.008).applyMatrix4(cam.matrixWorldInverse);
  const clip=new T.Vector4(...plane.normal.toArray(),plane.constant);
  const a=cam.projectionMatrix.elements;
  const far=new T.Vector4((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
  clip.multiplyScalar(2/clip.dot(far));
  a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}

export function dampStone(w,rain){
  const map=tex.pave.clone(),s=group(w.scene),ripples=group(w.scene);
  map.repeat.set(3,4);map.anisotropy=12;
  const street=mat('#d8d5d3',{map,bumpMap:map,bumpScale:.021,roughness:.316});
  for(const z of [11,-11])plane(s,street,0,0,z,12,16,-PI/2);
  const copy=new T.PerspectiveCamera(),rt=new T.WebGLRenderTarget(2,2);
  const u={t:{value:0},night:rain,enabled:{value:false},stone:{value:tex.pave},mirror:{value:rt.texture},proj:{value:new T.Matrix4()}};
  for(const water of [false,true]){
    const material=new T.ShaderMaterial({transparent:!water,depthWrite:water,uniforms:{...u,water:{value:water}},
      vertexShader:`varying vec3 hit;
      void main(){vec4 a=modelMatrix*vec4(position,1.);hit=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`,
      fragmentShader:`
      ${noise}
      varying vec3 hit;
      uniform bool water,enabled;uniform sampler2D mirror,stone;uniform mat4 proj;
      uniform float t,night;
      float rings(vec2 p){
        vec2 id=floor(p);float s=hash(id);
        float age=fract(t*1.59+s*139.);
        vec2 origin=vec2(.29+s*.42,.29+hash(id+2.)*.42);
        float d=length(fract(p)-origin)-age*.302;
        return (1.-age)*(1.-smoothstep(.008,.033,abs(d)))*step(.94-night*.22,s);
      }
      void main(){
        vec2 p=hit.xz;
        vec4 q=proj*vec4(hit.x,0.,hit.z,1.);
        vec2 uv=q.xy/q.w*.5+.5;
        vec3 dir=normalize(hit-cameraPosition);
        float fres=1.-abs(dir.y);
        float glint=distance(normalize(dir.xz),normalize(vec2(-.48,-1.)));
        float ray=pow(max(0.,1.-glint*.92),5.);
        float ripple=rings(p*2.98);
        float swell=noise2(vec2(p.x*4.+t*.86,p.y*29.-t*2.44)+noise2(p*6.+t*.33));
        float wet=.57*noise2(p*1.31)+.43*noise2(p*14.66);
        vec2 coord=vec2(p.x/4.+.5,-p.y/4.+(p.y>0.?.75:.25));
        float grain=texture2D(stone,coord).g;
        float edge=texture2D(stone,coord+vec2(.0,.0034)).g-grain;
        float n=water?swell-.5:wet*.34-.17+edge*1.2;
        vec2 offset=vec2(n*(water?.024:.016),(n+.36*ripple)*(water?.127:.065));
        vec3 c=mix(vec3(.48,.58,.71),vec3(.014,.063,.13),night);
        if(enabled&&q.w>0.)c=texture2D(mirror,clamp(uv+offset,.001,.999)).rgb;
        float sheen=pow(fres,2.)*.51+.17+night*.244;
        float alpha=sheen*(.42+.58*smoothstep(.21,.685,wet))*(.45+.55*smoothstep(.012,.153,grain));
        float spark=smoothstep(.76,.985,swell);
        if(water){
          vec3 sea=mix(vec3(.011,.154,.216),vec3(.002,.033,.064),night);
          c=mix(sea,c,.19+fres*.45)+vec3(.34,.63,.91)*spark*(.32-.22*night);
          c+=vec3(1.,.714,.42)*ray*(.26+spark*4.3)*(1.-night);
          c+=smoothstep(.0,54.,length(p))*mix(vec3(.34,.36,.45),vec3(.014,.058,.125),night);alpha=1.;
        }else{
          float spec=ray*(1.-night)*(.04+max(0.,edge)*1.59+spark*.984);
          c+=vec3(1.32,.69,.345)*spec;
          c+=ripple*vec3(.54,.56,.58);
          c+=max(c-vec3(.48),vec3(0.))*(.81+night*1.44);
        }
        gl_FragColor=vec4(c,alpha);
        #include <colorspace_fragment>
      }`});
    if(water)plane(ripples,material,0,-.74,0,116,116,-PI/2);
    else for(const z of [-11,11])plane(ripples,material,0,.004,z,12,16,-PI/2).renderOrder=1;
  }
  w.updates.push(t=>u.t.value=t);
  const dir=V(),up=V();
  w.beforeDraw=g=>{
    const cam=g.cam,render=g.display.renderer;
    u.enabled.value=g.display.quality!=='low';
    if(!u.enabled.value)return;
    const width=g.display.quality==='high'?1152:768;
    rt.setSize(width,Math.round(width/cam.aspect));
    copy.position.copy(cam.position);copy.position.y*=-1;
    cam.getWorldDirection(dir);dir.y*=-1;
    up.set(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1;
    copy.up.copy(up);copy.lookAt(dir.add(copy.position));
    copy.projectionMatrix.copy(cam.projectionMatrix);copy.updateMatrixWorld();
    u.proj.value.multiplyMatrices(copy.projectionMatrix,copy.matrixWorldInverse);
    cutReflection(copy);
    const target=render.getRenderTarget();ripples.visible=s.visible=false;
    try{render.setRenderTarget(rt);render.render(w.scene,copy);}
    finally{render.setRenderTarget(target);ripples.visible=s.visible=true;}
  };
}

export function rainDrops(w,rain){
  const rand=seeded(9021),n=3841,pts=new Float32Array(n*6),g=new T.BufferGeometry();
  for(let i=0;i<n;i++){
    const x=(rand()-.5)*23,y=rand()*14,z=(rand()-.5)*29;
    pts.set([x,y,z,x-.057,y-.328,z],6*i);
  }
  g.setAttribute('position',new T.BufferAttribute(pts,3));
  const m=new T.LineBasicMaterial({color:0xc5d9ef,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending});
  const obj=new T.LineSegments(g,m);obj.frustumCulled=false;w.scene.add(obj);
  w.updates.push((t,dt)=>{
    m.opacity=.071+rain.value*.108;
    for(let i=0;i<pts.length;i+=6){
      const v=dt*(6.2+(i%7)*.673+rain.value*2.8);
      pts[i]-=v*.179;
      pts[i+1]-=v;
      if(pts[i+1]<-.76){pts[i]=(rand()-.5)*23;pts[i+1]=14;pts[i+2]=(rand()-.5)*29;}
      pts[i+3]=pts[i]-.057;pts[i+4]=pts[i+1]-.328;pts[i+5]=pts[i+2];
    }
    g.attributes.position.needsUpdate=true;
  });
}

// Offset groves give the snowline parallax as the player crosses the stalls.
export function ridges(w,snow=true){
  if(!snow)return;
  const rng=seeded(4017),p=group(w.statics);
  for(let i=0;i<113;i++){
    const a=rng()*TAU,r=14.7+rng()*15;
    const h=2.4+rng()*5.8,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const m=lit(['#adc5e2','#879fc5','#cae3ff','#9ebedb'][i%4],.88,{side:T.DoubleSide,map:tex.fir,alphaTest:.39});
    const tree=group(p,x,-.86,z,Math.atan2(-x,-z));
    plane(tree,m,0,h*.5,0,h*(.39+.2*rng()),h,0,rng()*.47-.235);
    if(r<20)plane(tree,m,0,h*.475,0,h*.442,h*.95,0,PI*.41);
  }
}

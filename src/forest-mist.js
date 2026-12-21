import * as T from 'three';
import {PI,TAU,group,grid,mesh,mat,lit,plane,ball,bar,ring,curve,star,batch,noCast} from './geometry.js';
import {range,seeded} from './motion.js';

const {sin,cos}=Math;
const vertex=`varying vec2 q;
  void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const billow=`
  float hash(vec2 p){vec3 u=fract(p.xyx*vec3(.173,.167,.117));u+=dot(u,u.yzx+21.45);return fract((u.x+u.y)*u.z);}
  float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  float vapor(vec2 p){
    mat2 m=mat2(1.67,-1.18,1.18,1.67);
    return .57*noise(p)+.26*noise(m*p)+.122*noise(m*m*p)+.048*noise(m*m*m*p);
  }`;

function swift(parent,n){
  const bird=group(parent),body=mat(n===0?'#d8e7c8':'#173345',{side:T.DoubleSide});
  const wings=[];
  ball(bird,body,0,0,0,.056,.069,.203,10);
  ball(bird,body,0,.011,.172,.066,.063,.077,8);
  bar(bird,'gold',[0,.004,.209],[0,-.008,.273],.032,.004,6);
  for(const s of [-1,1]){
    const wing=group(bird,.04*s,.023,.042);
    mesh(wing,grid(14,4,(u,v)=>[
      .447*s*u,.047*sin(u*PI),
      .077-.208*u*u-(1-u)*v*(.159+.018*sin(u*33))
    ]),body);
    ball(bird,body,.038*s,.003,-.227,.029,.012,.113,8).rotation.y=-.251*s;
    wings.push(wing);
  }
  noCast(bird);
  return t=>{
    const a=1.657*n+t*(.811+.078*n),r=2.801+.277*sin(1.325*t+n);
    bird.position.set(r*cos(a),-.626+.269*sin(a*2.138)-n*.201,r*sin(a));
    bird.rotation.y=-a;bird.rotation.z=.346+.216*sin(1.516*t+n);
    for(let j=0;j<2;j++)wings[j].rotation.z=(j?1:-1)*(.225+.619*sin(12*t+2.423*n)*range(cos(a*2),-.87,.664));
  };
}
export function valley(w,x,z){
  const field=group(w.scene,x,.012,z),clock={value:0};
  for(let i=0;i<4;i++){
    const fog=mesh(field,new T.CircleGeometry(4.313,64),new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{clock,height:{value:i}},
      vertexShader:vertex,fragmentShader:`
        uniform float clock,height;varying vec2 q;
        ${billow}
        void main(){
          float r=length(q);
          float fill=smoothstep(1.46,1.819,r)*(1.-smoothstep(3.912,4.31,r));
          vec2 p=q*(1.22+.082*height)+vec2(9.*height+clock*.132,.091*clock);
          float f=vapor(p+1.543*vapor(p*.691-.272*clock));
          float a=clamp((f-.171)*1.51,0.,.916)*(.866-.119*height);
          vec3 c=mix(vec3(.025,.173,.237),vec3(.812,.986,.753),f*.771+.066*height);
          gl_FragColor=vec4(c,a*fill);
          #include <colorspace_fragment>
        }`
    }),0,-3.88+i*.836,0);
    fog.rotation.x=-PI/2;fog.renderOrder=i-8;fog.castShadow=false;
  }
  const birds=Array.from({length:3},(_,i)=>swift(field,i));
  w.updates.push(t=>{clock.value=t;birds.forEach(tick=>tick(t));});
}

export function goldenSpan(w,x,y,z){
  const bridge=group(w.scene,x,y,z);
  const time={value:0},formed={value:0};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time,formed},side:T.DoubleSide,
    vertexShader:vertex,fragmentShader:`
      varying vec2 q;uniform float time,formed;
      ${billow}
      void main(){
        vec2 p=q+vec2(.5);
        float t=time*.392;
        float lace=vapor(p*vec2(6.2,2.2)+vec2(t,0.));
        float born=smoothstep(.937,1.11,p.x+formed*1.15);
        float x=p.x*17.,r=abs(q.y)*2.;
        float edge=exp(-abs(r-.924+.025*sin(x+.81*t))*91.);
        float ribbon=exp(-abs(r-(.61+.21*sin(x*.46+t)+.057*sin(x)))*132.);
        float current=pow(max(0.,sin(p.x*24.+p.y*2.327+6.*lace+t*6.7)),14.);
        vec3 ref=mix(vec3(.011,.054,.07),vec3(.203,.48,.384),lace*lace);
        ref+=vec3(1.55,1.014,.392)*(edge+ribbon*.532+current*.084);
        float a=.283+lace*.188+edge+.452*ribbon;
        gl_FragColor=vec4(ref,clamp(a,0.,1.)*born);
        #include <colorspace_fragment>
      }`
  });
  const amber=plane(bridge,material,2.993,.046,0,3.438,1.443,-PI/2);
  amber.renderOrder=-2;
  const twigs=group(bridge);
  for(const sign of [-1,1]){
    const fine=lit('#ffe6a1',1.325);
    for(let i=0;i<11;i++){
      const a=1.572+i*.281;
      const leaf=group(twigs,a,.059,sign*(.518+.059*sin(i*1.486)),sign*.655);
      ball(leaf,fine,0,0,0,.071,.006,.019,7);
      if(i%3===0)ball(leaf,'gold',-.066,.008,-.047*sign,.051,.007,.017,7).rotation.y=-sign*.974;
    }
  }
  for(let i=0;i<5;i++){
    const b=star(twigs,lit('#ffedab',1.756),1.784+i*.541,.056,0,i===2?.136:.081,.331,4);
    b.rotation.x=-PI/2;
  }
  noCast(batch(twigs));noCast(bridge);
  w.updates.push(t=>{time.value=t;});
  return (u)=>{
    bridge.visible=u>0;formed.value=u;
    twigs.visible=u>.3;twigs.scale.setScalar(.001+.999*u);twigs.position.x=4.557*(1-u);
  };
}

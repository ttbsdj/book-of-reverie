import * as T from 'three';
import {mat,mats,tex,group,mesh,grid,PI,bar,curve,star} from './geometry.js';

// Use the grain of a single sheet of material throughout an assembly. Never
// mutate the shared materials from the bedroom, garden or other chapters.
export function workshop(root){
  const surface=new Map();
  const woods=['marine','teal','walnut','cherry','oak','maple','wood','dark','cream'];
  const metal=['antique','gold','polished','darkMetal'];
  for(const key of [...woods,...metal]){
    const m=mats[key].clone();
    if(metal.includes(key)){
      m.map=tex.bronze;m.metalness=.54;m.roughness=key==='polished'?.205:.276;
      m.color.multiplyScalar(1.38);
    }else{
      m.map=tex.timber;
      m.color.multiply(new T.Color(1.89,2.87,3.83));
      if(key==='marine'||key==='teal')m.color.multiply(new T.Color(.88,1.64,1.65));
      m.roughness=.418;
    }
    surface.set(mats[key],m);
  }
  root.traverse(n=>{if(surface.has(n.material))n.material=surface.get(n.material);});
}
export function velour(color='#fff8ef',side=T.FrontSide){
  const m=mat(color,{map:tex.velvet,roughness:.87,side});
  return m;
}
export function leafGold(p,x,y,z,r,roll=0){
  const a=group(p,x,y,z);a.rotation.z=roll;a.scale.setScalar(r);
  const shape=(u,v)=>{
    const theta=(u-.5)*2.03;
    const s=(.71+.06*Math.sin(u*20)+.07*Math.sin(u*PI*2)+.06*Math.cos(7*u))*(1-.18*Math.exp(-Math.abs(.5-u)*41))*v;
    return [s*Math.sin(theta),.31+s*Math.cos(theta),.026*Math.sin(u*PI*14)*v];
  };
  const geo=grid(44,5,shape);
  mesh(a,geo,mat('#ffcb7c',{map:tex.bronze,side:T.DoubleSide,roughness:.27,metalness:.34,emissive:'#512207'}));
  curve(a,'gold',[[0,0,0],[-.024,.16,0],[0,.35,0]],.022,6);
  for(let j=0;j<7;j++){
    const [x,y,z]=shape(j/6,.97);
    bar(a,'polished',[0,.31,.014],[x,y,z+.012],.012,.005,5);
  }
  return a;
}

// A translucent frustum with a radial penumbra and no visible end cap.
export function lightShaft(parent,r0,r1,d,brightness=1,color='#ffc370'){
  const uniforms={power:{value:brightness},tint:{value:new T.Color(color)}};
  const m=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying float along;varying vec3 n; varying vec3 eye;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;eye=-p.xyz;along=uv.y;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying float along;varying vec3 n; varying vec3 eye;uniform vec3 tint;uniform float power;
      void main(){
        float k=clamp(abs(dot(normalize(eye),normalize(n)))*1.14,0.,1.);
        float alpha=(1.-smoothstep(.04,1.,along))*smoothstep(.0,.16,length(eye))/(1.+along*6.8);
        gl_FragColor=vec4(tint,power*alpha*k*k);
        #include <colorspace_fragment>
      }`});
  const geo=new T.CylinderGeometry(r1,r0,d,48,1,true);
  geo.translate(0,d/2,0);geo.rotateX(PI/2);
  const shaft=new T.Mesh(geo,m);shaft.renderOrder=2;shaft.userData.noBatch=true;
  parent.add(shaft);return shaft;
}

export function inlay(p,x,y,z,w,h,rotation=0){
  const a=group(p,x,y,z,rotation);
  for(const s of [-1,1]){
    const path=[[.02,.03],[.21,.08],[.32,.38],[.28,.58],[.186,.54],[.16,.39],[.224,.351],[.238,.435]];
    curve(a,'gold',path.map(([u,v])=>[u*w*s,v*h,0]),.018,23);
    curve(a,'gold',[[.18*w*s,.073*h,0],[.45*w*s,.33*h,0],[.15*w*s,.73*h,0],[0,.98*h,0]],.012,22);
  }
  star(a,'polished',0,.45*h,0,.144*Math.min(w,h),.24,4);
  return a;
}

import * as T from 'three';
import {PI,group,curve,ball,grid,mesh,mat,batch,noCast} from './geometry.js';

// A six-petal lily. All copies share the same meshes, including the flower
// carried between worlds. Local origin is the cut stem, and +Z faces out.
let model;
const {sin,cos,abs,pow}=Math;
function lily(){
  const root=group(),tepal=mat('#ffffff',{side:T.DoubleSide,vertexColors:true,roughness:.59});
  const stalk='#437456';
  curve(root,stalk,[[0,0,0],[.016,.119,.003],[-.009,.267,-.009],[0,.364,0]],.0054);
  for(const [height,angle,length] of [[.075,1.32,.142],[.121,-1.86,.153],[.196,3.6,.13],[.223,.82,.097]]){
    const x=height<.16?.014:-.005;
    const leaf=group(root,x,height,0,angle);
    mesh(leaf,grid(8,16,(u,v)=>{
      const w=u*2-1,b=sin(v*PI),half=.226*length*pow(b,.86);
      const y=length*(.5*v+.4*b)+half*(.26*abs(w)+.35*v*w);
      const green=new T.Color('#185246').lerp(new T.Color('#bce99e'),.13+.4*v+.28*(1-abs(w)));
      return [half*w+.015*v*v,y,v*length,u,v,green.toArray()];
    }),tepal);
    curve(leaf,'#94bc66',[0,.25,.5,.75,.98].map(v=>
      [.015*v*v,.0003+length*(.5*v+.4*sin(v*PI)),v*length]),.0011,12);
  }
  const head=group(root,0,.364,0);head.rotation.x=.367;
  ball(head,stalk,0,-.008,0,.022,.025,.022);
  // Outer tepals fall away from the cup sooner. A shallow keel and soft
  // pleats along each blade preserve the silhouette at oblique angles.
  for(let i=0;i<6;i++){
    const petal=group(head,0,0,0,i*PI/3+.065);
    const inner=i%2;
    mesh(petal,grid(16,24,(u,v)=>{
      const w=2*u-1,b=sin(PI*v);
      const half=(.06-.005*inner)*pow(b,.74)*(.81+.35*v);
      const x=half*w+.009*v*v*sin(i*2.35);
      const h=(.114+.026*inner)*sin(v*2.1)-.066*v*v*v;
      const y=h+half*(w*w*.27+.047*cos(w*PI*3)+w*.121*sin(7*v+i));
      const z=.009+(.164-.024*inner)*pow(v,1.34);
      const rim=T.MathUtils.smoothstep(v+.094*abs(w),.47,1);
      const ink=new T.Color('#ffd68d').lerp(new T.Color('#fffcff'),Math.min(1,4*v));
      ink.lerp(new T.Color(inner?'#7564cb':'#6374db'),rim);
      ink.lerp(new T.Color('#babffa'),b*.15*(1+cos(w*PI*3)));
      return [x,y,z,u,v,ink.toArray()];
    }),tepal);
    const z=.043+.007*sin(i*1.4),y=.112+.013*cos(i*1.25);
    curve(petal,'#ffda71',[[0,.002,.005],[0,.058,.013],[0,y,z]],.0022,10);
    const anther=ball(petal,'#ee9e28',0,y,z,.013,.0057,.006,10);
    anther.rotation.z=.46*sin(i*3.7);
  }
  curve(head,'#f4bd39',[[0,0,0],[0,.095,-.002],[.008,.142,-.001]],.004);
  for(let i=0;i<3;i++)ball(head,'#ffce51',.008+.005*sin(i*2.094),.142,.005*cos(i*2.094),.0065);
  const size=new T.Box3().setFromObject(root,true).max.y;
  root.scale.setScalar(.52/size);
  const flower=group();flower.add(root);
  return noCast(batch(flower));
}

export function makeBloom(parent){
  model??=lily();
  const instance=model.clone();
  parent?.add(instance);
  return instance;
}

import * as T from 'three';
import {TAU,PI,V,mat,tex,group,grid,mesh,bar,ball,plane,lit,glow,shade,ring,curve,lathe,cyl,box,noCast,batch} from './geometry.js';
import {mix,range,seeded,clamp} from './motion.js';
import {particles} from './magic.js';

const {sin,cos,abs,sqrt,hypot,pow}=Math;
export const sites=[[-3.54,9.22],[8.37,6.72],[-10.36,1.16],[9.38,-6.31],[-6.68,-11.56]];
export const pathX=z=>mix(2.18*sin(z*.364+.72)*range(z,-15.8,-8.8)*(1-range(z,9.1,15)),
  -.039,range(z,6.55,7.89)*(1-range(z,10.52,11.425)));
// Fixed groups along the winding trail, starting at the forest entrance.
// x, z, scale, lean. Keep independent of random vegetation and graphics settings.
export const RED_MUSHROOMS=[
  [-2.16,11.48,.83,-.13],[-3.09,11.51,1.06,.12],
  [1.43,6.31,1.08,-.11],
  [3.42,1.94,.83,-.1],[2.91,1.28,1.12,.15],
  [-2.79,-4.35,1.08,.12],
  [-.04,-9.54,1.09,.15],[.68,-9.07,.79,-.15]
];
const pond=(x,z)=>hypot((x-6.9)/3.08,(z-.14)/2.76);
export const bloomSite=[11.24,.19];
export const gorge=(x,z)=>hypot(x-sites[2][0],z-sites[2][1]);
export const moonPool=(x,z)=>hypot((x+6.68)/2.17,(z+14.02)/1.82);
const stage=(x,z)=>gorge(x,z)<5.36||moonPool(x,z)<1.35||
 (x>-5.66&&x<-.6&&z>7.85&&z<10.5)||
 (x>5.6&&x<10.21&&z>3.35&&z<7.25)||
 (x>7.46&&x<11.4&&z>-7.4&&z< -5.13);
export function terrain(x,z){
  const outside=Math.max(abs(x)-13.3,abs(z)-15.89);
  const slope=range(abs(x),1.74,9)*range(z,-16.9,-12.8);
  const hills=sin(z*.42)*.23+sin(x*.614-z*.14)*.26+.21*cos(z*.79+x*.29);
  const ripples=.04*sin(1.55*x+.32*z)*cos(z*1.62-x*.27);
  const y=(.242+hills)*slope+ripples*range(z,-16,-11);
  const rim=range(outside,-.17,5.3)*(.9+.32*sin(z*.81)+.62*cos(x*.51+z*.651));
  const r=gorge(x,z);
  let h=mix(-.258,y,range(pond(x,z),.79,1.34))+rim;
  h=mix(.216,h,range(r,4.68,6));
  h-=5.81*range(r,1.55,2.25)*(1-range(r,3.75,4.39));
  h=mix(.095,h,range(moonPool(x,z),1.04,1.45));
  return h-.308*(1-range(moonPool(x,z),.83,1.06));
}

function sky(w){
  const sc=w.scene;
  sc.background=new T.Color('#c4d6ab');
  sc.environment=tex.skyLight;sc.environmentIntensity=.22;
  sc.fog=new T.FogExp2('#97baab',.027);
  const far=tex.woodland.clone();
  far.wrapS=T.MirroredRepeatWrapping;far.repeat.set(4,1);far.offset.x=.15;
  const bg=mesh(sc,new T.CylinderGeometry(48,48,36,112,1,true),
    lit('#ffffff',1.07,{map:far,side:T.BackSide,fog:false}),0,10.4,0);
  bg.rotation.y=-.37;
  bg.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.298,.452,.365),.48);');
  };
  const roof=plane(sc,lit('#eff9d9',1.12,{map:tex.canopy,fog:false,side:T.DoubleSide}),0,25,0,95,95,-PI/2);
  const leaf=tex.canopy.clone();leaf.wrapS=leaf.wrapT=T.MirroredRepeatWrapping;leaf.repeat.set(8,8);
  roof.material.map=leaf;
  roof.material.alphaTest=.38;
  sc.add(new T.HemisphereLight(0xd5edff,0xa5b881,1.21));
  const sun=w.sun=new T.DirectionalLight(0xffebbe,3.74);
  sun.position.set(-23,31,-19);sun.target.position.set(0,0,0);
  sc.add(sun,sun.target);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.3,far:82});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.00012;sun.shadow.normalBias=.026;
  const fill=new T.DirectionalLight(0xffdfb0,.56);fill.position.set(7,8,11);sc.add(fill);
  glow(sc,-19,16.5,-22,21,'#fff4a3',.82);
}
function earth(w){
  const geo=grid(216,232,(u,v)=>{
    const x=(u-.5)*51,z=(.5-v)*55,y=terrain(x,z);
    const lane=abs(x-pathX(z))+.122*sin(z*3.41+x*3)+.108*sin(z*4.2-x*5);
    const p=1-range(lane,.38,1.685+.25*cos(z*.86));
    const tone=.72+.122*cos(x*.98-z*.62)+.12*sin(z*1.16+x*2.5)+.102*sin(z*2.17+x*1.6);
    return [x,y,z,x*.296,z*.296,[p,tone,range(pond(x,z),1,1.38)]];
  });
  // A material splat mask follows the path. Two frequency bands break up
  // repeating ground detail. The walker's elevation samples this same surface.
  const ground=new T.MeshStandardMaterial({map:tex.moss,roughness:.99,vertexColors:true,bumpMap:tex.moss,bumpScale:.086});
  ground.onBeforeCompile=s=>{
    s.uniforms.soil={value:tex.soil};
    s.fragmentShader='uniform sampler2D soil;\n'+s.fragmentShader.replace('#include <color_fragment>',[
      'vec2 u=vMapUv;',
      'vec3 gravel=texture2D(soil,mat2(.83,-.56,.56,.83)*u*1.8).rgb;',
      'float sand=smoothstep(.19,.82,vColor.r+(gravel.g-.21)*.72+(.16-diffuseColor.g)*.64);',
      'vec3 d2=texture2D(map,mat2(.71,.71,-.71,.71)*u*.58).rgb;',
      'vec3 green=mix(diffuseColor.rgb,d2,.22)*vec3(.89,1.,.94);',
      'vec3 road=mix(gravel*vec3(1.05,.94,.86),green,.094);',
      'diffuseColor.rgb=mix(green,road,sand)*(.52+.59*vColor.g)*mix(.59,1.,vColor.b);'
    ].join('\n'));
  };
  mesh(w.scene,geo,ground).castShadow=false;
}
function cards(w,map,tint,values,wind,shadeCast=false,leafy=false){
  if(!values.length)return;
  const m=new T.MeshLambertMaterial({color:tint,map,alphaTest:leafy?.46:.34,side:T.DoubleSide,forceSinglePass:true});
  if(leafy){m.emissive.set('#687a48');m.emissiveMap=map;m.emissiveIntensity=.92;}
  const tm={value:0};
  m.onBeforeCompile=s=>{
    s.uniforms.breeze=tm;
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',[
      '#include <begin_vertex>',
      'float a=breeze+instanceMatrix[3].x*.79+instanceMatrix[3].z*.56;',
      'transformed.x+=('+wind.toFixed(4)+')*uv.y*(sin(a)+.38*sin(2.1*a));',
      'transformed.z+=.015*uv.y*cos(a*1.18);'
    ].join('\n'));
  };
  m.customProgramCacheKey=()=>map.name+wind;
  w.updates.push(t=>{tm.value=t*1.53;});
  const g=new T.PlaneGeometry(1,1,2,2);
  const plant=new T.InstancedMesh(g,m,values.length),t=new T.Object3D(),c=new T.Color();
  let i=0;
  for(const [x,y,z,width,h,ax,ay,az,brightness] of values){
    t.position.set(x,y,z);t.scale.set(width,h,1);t.rotation.set(ax,ay,az,'YXZ');t.updateMatrix();
    plant.setMatrixAt(i,t.matrix);
    c.setRGB(brightness*.93,brightness,brightness*.98);plant.setColorAt(i,c);i++;
  }
  plant.castShadow=shadeCast;plant.receiveShadow=!leafy;
  w.scene.add(plant);
}
export function trunk(p,bark,x,y,z,r,h,seed=1,detail=true,lean=.12) {
  // Flared, fluted lower trunks twist into the crown. The high-frequency
  // grooves and the coarser root ridges have separate scales.
  const sides=detail?20:9;
  const geo=grid(sides,detail?13:5,(u,v)=>{
    const f=pow(v,1.66),a=u*TAU+.105*sin(f*5+seed);
    const root=pow(1-f,19);
    const ridge=.076*sin(5*a+seed)+.052*cos(8*a+2*seed)+.042*sin(4*a+f*12);
    const rad=r*(1-.61*f+ridge+root*(.48+.37*sin(5*a+seed)));
    return [sin(a)*rad+lean*f+.12*sin(f*4+seed)*f,f*h,cos(a)*rad+.38*f*cos(seed),
      u*Math.max(1,Math.round(r*3.35)),f*h/(r>1?3.12:2.14)+seed];
  });
  return mesh(p,geo,bark,x,y,z);
}
export function stone(p,x,y,z,r,h,d,index=0,moss=true){
  const geo=new T.IcosahedronGeometry(1,2);
  const a=geo.attributes.position,colors=[];
  const c=new T.Color();
  for(let i=0;i<a.count;i++){
    const u=a.getX(i),v=a.getY(i),s=a.getZ(i);
    const k=.96+.113*sin(u*4.7+index)*cos(s*5.1+v*4.2)+.086*sin(s*3.2+u*5-v);
    a.setXYZ(i,r*(k*u+v*.13),h*(k*v+.08*sin(5*u)),d*k*s);
    const f=range(v+.28*sin(4*s+u*3+index),-.14,.57);
    c.setRGB(.32+.24*f,.305+.47*f,.29+.14*f);
    colors.push(c.r,c.g,c.b);
  }
  geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const m=mat('#cae2cf',{map:moss?tex.moss:tex.bark,vertexColors:true});
  const o=mesh(p,geo,m,x,y,z);o.rotation.y=index*.73;return o;
}

function trees(w,R){
  const p=w.statics;
  const bark=mat('#e4ddce',{map:tex.bark,bumpMap:tex.bark,bumpScale:.128});
  w.bark=bark;
  const crowns=[],low=[],bush=[],trees=[];
  const addTree=(x,z,r,h,near=true)=>{
    const y=terrain(x,z)-.114,seed=R()*55,lean=(R()-.5)*h*.205;
    trees.push([x,z,r]);
    const main=trunk(p,bark,x,y,z,r,h,seed,near,lean);
    if(near){
      w.circle(x,z,r*1.22);
      for(let k=0;k<5;k++){
        const a=k*TAU/5+seed,l=r*(1.94+R()*1.53),dx=sin(a),dz=cos(a);
        const t=terrain(x+dx*l,z+dz*l);
        bar(p,bark,[x+dx*r*.53,y+r*1.79,z+dz*r*.54],[x+dx*r*1.29,y+r*.59,z+dz*r*1.29],r*.48,r*.31,7);
        bar(p,bark,[x+dx*r*1.23,y+r*.61,z+dz*r*1.23],[x+dx*l,t-.08,z+dz*l],r*.32,.018,7);
      }
      if(r>.46)for(let j=0;j<2;j++){
        const a=R()*TAU,rad=(1.35+R()*.8)*r,bx=x+sin(a)*rad,bz=z+cos(a)*rad;
        stone(p,bx,terrain(bx,bz)-.05,bz,r*.78,r*.51,r*.66,seed+j);
      }
    }else main.castShadow=false;
    const n=near?4:2;
    for(let j=0;j<n;j++){
      const a=seed+j*2.39,b=R()*.65+.55;
      const y0=y+(near?3.12+R()*3.88:h*.38+R()*2.4);
      const dx=sin(a)*b,dz=cos(a)*b;
      const sx=x+lean*(y0-y)/h,sz=z+.16*cos(seed);
      const endX=sx+dx*2.36,endZ=sz+dz*2.36;
      if(near||r>.35){
        bar(p,bark,[sx,y0,sz],[sx+dx*1.05,y0+1.25,sz+dz*1.05],r*.33,r*.195,7);
        bar(p,bark,[sx+dx,y0+1.22,sz+dz],[endX,y0+1.72,endZ],r*.207,.024,6);
        if(near)bar(p,bark,[sx+dx*.71,y0+.87,sz+dz*.71],[sx+dx*.58+dz,y0+2.18,sz+dz*.53-dx],r*.169,.019,6);
      }
      const size=2.92+R()*2.31;
      const leaves=[endX,y0+1.76,endZ,size,size*.78,-.93+R()*.74,a+R(),R()-.5,.76+R()*.72];
      (near&&j<2?low:crowns).push(leaves);
    }
    const sz=5.1+R()*3;
    crowns.push([x+lean,y+h-.99,z,sz,sz,-1.34,R()*TAU,.14,1.14+R()*.44]);
  };
  // Composed foreground framing and clear sightlines to the first glade.
  for(const [x,z,r]of [[-3.38,13.23,.578],[3.96,12.33,.622],[-6.21,9.04,.66],[2.52,7.33,.443],
    [-5.17,4.87,.54],[-1.04,3.49,.36],[11.09,4.26,.79],[-7.06,-2.82,.62],
    [3.83,-4.52,.57],[-4.78,-7.1,.49],[6.14,-9.27,.72],[-9.67,-12.41,.717],
    [8.37,-14.11,.59],[-12.18,10.66,.46],[12.23,-1.61,.537],[-10.65,5.75,.41]]){
    addTree(x,z,r,11+R()*6);
  }
  for(let i=0;i<240&&trees.length<51;i++){
    const x=(R()-.5)*28,z=(R()-.5)*32;
    if(stage(x,z))continue;
    if(abs(x)<3.46||abs(x-pathX(z))<2.15||pond(x,z)<1.63||
       sites.some(([a,b])=>hypot(x-a,z-b)<2.68)||trees.some(([a,b])=>hypot(x-a,z-b)<2.46))continue;
    addTree(x,z,.195+R()*.342,10+R()*6.5);
  }
  for(let i=0;i<162;i++){
    const side=i%4,rad=14.9+R()*9.42,l=(R()-.5)*45;
    const x=side<2?l:(side===2?rad:-rad),z=side<2?(side===0?-rad-2.1:rad+2.1):l;
    if(abs(x)<4.2&&z<0||gorge(x,z)<4.77||(z<-14&&abs(x+6.68)<2.31))continue;
    addTree(x,z,.143+R()*.449,10+R()*10,false);
  }
  for(let i=0;i<210;i++){
    const a=R()*TAU,d=1/Math.max(abs(cos(a))/15,abs(sin(a))/17)+R()*3.69;
    const x=cos(a)*d,z=sin(a)*d;
    if(abs(x)<3.6&&z<0||abs(x)<2.8&&z>0||gorge(x,z)<4.71||(z<-14&&abs(x+6.68)<2.31))continue;
    bush.push([x,terrain(x,z)+.49,z,3.3+R()*2.3,1.31+R()*2.4,R()*.55-.32,R()*TAU,R()*.74-.37,.39+R()*.57]);
  }
  cards(w,tex.canopy,'#c5dc9c',low,.02,true,true);
  cards(w,tex.canopy,'#c8e8b1',crowns,.012,false,true);
  cards(w,tex.canopy,'#a8cd91',bush,.016,false,true);
}
function trailMushrooms(w){
  const model=group();
  const red=mat('#e71920',{emissive:'#bb0308',emissiveIntensity:.45,roughness:.48});
  lathe(model,'#f5e4c3',0,0,0,[[.095,-.055],[.113,.068],[.074,.195],[.067,.277],[.088,.4]],20);
  lathe(model,'#fff7d8',0,0,0,[[.069,.237],[.128,.222],[.094,.265],[.07,.28]],20);
  lathe(model,'#ffe5bd',0,0,0,[[.07,.352],[.22,.334],[.307,.364]],28);
  lathe(model,red,0,0,0,[[.278,.349],[.311,.36],[.311,.386],[.284,.456],[.227,.536],
    [.151,.594],[.063,.621],[0,.625]],32);
  // Raised ivory flecks follow the curvature of the cap.
  for(const [n,r,y,tilt,size] of [[1,0,.625,0,.042],[6,.131,.6,.32,.036],
    [9,.239,.521,.93,.029],[12,.29,.44,1.2,.018]]){
    for(let j=0;j<n;j++){
      const a=TAU*j/n+r*22, d=size*(1+.24*sin(j*2.52));
      const dot=ball(model,'#fff9de',sin(a)*r,y,cos(a)*r,d,.012,d*.89,7);
      dot.rotation.set(tilt,a,0,'YXZ');
    }
  }
  batch(model);
  const pose=group();
  for(const part of model.children){
    const row=new T.InstancedMesh(part.geometry,part.material,RED_MUSHROOMS.length);
    row.name=part.material===red?'scarlet-caps':'ivory-stems';
    row.castShadow=row.receiveShadow=true;
    RED_MUSHROOMS.forEach(([x,z,s,lean],i)=>{
      pose.position.set(x,terrain(x,z),z);pose.scale.setScalar(s);
      pose.rotation.set(.04*sin(i),i*1.32,lean);pose.updateMatrix();
      row.setMatrixAt(i,pose.matrix);
    });
    w.scene.add(row);
  }
}
function groundCover(w,R){
  const ferns=[],blooms=[],p=w.statics;
  const pos=[],color=[],col=new T.Color();
  for(let i=0;i<1850;i++){
    const x=(R()-.5)*34,z=(R()-.5)*38,y=terrain(x,z);
    const lane=abs(x-pathX(z));
    if(lane<1.07+R()*.74||pond(x,z)<1.18||(z<-11.75&&abs(x)<3.61))continue;
    const fern=R()>.41;
    const size=(fern?.51:.36)+R()*(fern?1.19:.61),h=size*(.51+R()*.26),a=R()*TAU;
    const bright=.68+R()*.46,arr=fern?ferns:blooms;
    // Leave a pocket of grass around each cap. Still advance the seeded
    // generator so the same forest grows around older saves.
    const clear=stage(x,z)||RED_MUSHROOMS.some(([mx,mz])=>hypot(x-mx,z-mz)<.49+size*.46)
      || hypot(x-bloomSite[0],z-bloomSite[1])<.44+size*.46;
    for(let j=0;j<2;j++){
      const card=[x,y+h*.357,z,size,h,-.105-R()*.27,a+PI*.5*j,(R()-.5)*.158,bright];
      if(!clear)arr.push(card);
    }
  }
  cards(w,tex.fern,'#b9e1bb',ferns,.023);
  cards(w,tex.blooms,'#eaf5ef',blooms,.038);
  // Individual blades at ground level keep low-angle parallax at the path.
  for(let i=0;i<6000;i++){
    const x=(R()-.5)*30,z=(R()-.5)*34;
    const d=abs(x-pathX(z));if(d<.78+R()*.7||pond(x,z)<1.09||stage(x,z))continue;
    const y=terrain(x,z)-.021;
    const scale=.064+.21*R(),base=.53+R()*.52;
    for(let j=0;j<5;j++){
      const a=R()*TAU,dx=cos(a),dz=sin(a),r=.006+R()*.013;
      const px=x+.145*dx*R(),pz=z+.145*dz*R(),h=scale*(.55+.65*R());
      pos.push(px-r*dz,y,pz+dx*r,px+dz*r,y,pz-dx*r,px+dx*h*.56,y+h,pz+dz*h*.56);
      col.setRGB(.038*base,.092*base,.019*base);
      color.push(...col.toArray(),...col.toArray(),.32*base,.494*base,.075*base);
    }
  }
  const grass=new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(pos,3));grass.setAttribute('color',new T.Float32BufferAttribute(color,3));
  const normals=new Float32Array(pos.length);
  for(let i=1;i<pos.length;i+=3)normals[i]=1;
  grass.setAttribute('normal',new T.BufferAttribute(normals,3));
  mesh(w.scene,grass,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})).castShadow=false;
  for(let i=0;i<79;i++){
    const x=(R()-.5)*29,z=(R()-.5)*33;
    if(stage(x,z)||abs(x-pathX(z))<1.8||pond(x,z)<1.41||sites.some(([a,b])=>hypot(x-a,z-b)<2))continue;
    const r=.136+R()*.49;
    stone(p,x,terrain(x,z)-.073,z,r,r*.72,r*.87,i);
    if(r>.5)w.circle(x,z,r*.81);
  }
  for(let i=0;i<500;i++){
    const z=(R()-.5)*32.9,x=pathX(z)+(R()-.5)*2.92;
    const r=.011+.054*R();
    const o=ball(p,['#89755c','#776854','#aa8969','#99896d'][i%4],x,terrain(x,z)+.002,z,r,r*.4,r*1.32,5);o.rotation.y=R()*TAU;
  }
}
function pool(w,R){
  const p=w.statics,x=6.9,z=.14;
  const surface=w.choirWater=mesh(w.scene,new T.CircleGeometry(1,80),new T.ShaderMaterial({
    uniforms:{pic:{value:tex.woodland},clock:{value:0},song:{value:null},shimmer:{value:0}},
    vertexShader:'varying vec3 wp;void main(){vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:[
      'uniform sampler2D pic,song;uniform float clock,shimmer;varying vec3 wp;',
      'void main(){vec2 p=wp.xz;float t=clock;float r=length(p-vec2(6.9,.14));',
      'float a=.016*sin(p.x*21.+sin(p.y*14.+t)*1.3+t)+.009*sin(p.y*33.+t*.76)+.008*sin(r*13.-t*2.);',
      'vec3 e=normalize(wp-cameraPosition);vec3 n=normalize(vec3(a,1.,.022*cos(p.y*18.+a*21.+t)));',
      'vec3 R=reflect(e,n);vec2 st=vec2(.5+atan(R.x,-R.z)/6.283,.18+.68*R.y);',
      'vec3 c=texture2D(pic,st).rgb;float f=pow(1.-clamp(dot(-e,n),0.,1.),2.);',
      'gl_FragColor=vec4(mix(vec3(.017,.134,.135),c*1.17,.24+.62*f)+pow(max(0.,dot(R,normalize(vec3(-.42,.69,-.62)))),180.)*vec3(2.,1.7,.81),1.);',
      'vec2 glass=vec2((p.x-7.32)/4.78+.5,.5-(p.y-.05)/3.94);',
      'glass.x+=a*.215;glass.y+=a*.247;',
      'if(shimmer>0.&&all(greaterThan(glass,vec2(0.)))&&all(lessThan(glass,vec2(1.)))){',
      ' vec4 ink=texture2D(song,glass);gl_FragColor.rgb=mix(gl_FragColor.rgb,ink.rgb*1.056,ink.a*shimmer);}',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  }),x,.018,z);
  surface.scale.set(3.86,3.44,1);surface.rotation.x=-PI/2;
  w.updates.push(t=>{surface.material.uniforms.clock.value=t;});
  w.circle(x,z,3.11);
  for(let i=0;i<36;i++){
    const a=i/36*TAU,r=.23+R()*.49;
    stone(p,x+cos(a)*3.42,0,z+sin(a)*3.1,r,r*.62,r*.91,i);
  }
  // The east-bank outcrop shields the far shore from the main path.
  stone(p,10.36,.19,.24,.626,1.087,.681,5);
  stone(p,10.5,.09,-.485,.438,.664,.557,3);
  w.circle(10.36,.24,.697);
  for(let i=0;i<26;i++){
    const a=R()*TAU,r=1.54+R()*1.04,px=x+cos(a)*r,pz=z+sin(a)*r*.84;
    const pad=mesh(p,new T.CircleGeometry(.09+R()*.157,17,.09,6.02),i%2?'#41844b':'#548b49',px,.034+R()*.007,pz);
    pad.rotation.set(-PI/2,R()*TAU,0,'YXZ');
    if(i%3===0)for(let j=0;j<7;j++){
      const g=group(p,px,.058,pz,j*TAU/7);
      ball(g,'#ffe7ee',0,.031,.061,.034,.029,.077,7).rotation.x=-.38;
      if(!j)ball(g,'#efb347',0,.052,0,.039);
    }
  }
}
function sunshafts(w,R){
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 q;varying float dist;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);dist=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:[
      'varying vec2 q;varying float dist;void main(){',
      'float a=pow(max(0.,sin(q.x*3.14159)),2.35)*smoothstep(0.,.37,q.y)*(1.-smoothstep(.79,1.,q.y));',
      'a*=smoothstep(1.,6.,dist)*(.67+.33*sin(q.x*39.));',
      'gl_FragColor=vec4(1.,.86,.49,.098*a);}',
    ].join('\n')
  });
  for(let i=0;i<22;i++){
    const xx=(R()-.5)*32,zz=(R()-.5)*29;
    const width=.3+R()*2.58;
    const g=grid(1,1,(u,v)=>[xx+(u-.5)*width-v*9.4,v*12-.89,zz-(u-.5)*width-v*7.8]);
    mesh(w.scene,g,material).renderOrder=2;
  }
  const motes=particles(w.scene,1480,[30,5.46,34],65,false);
  motes.mesh.position.y=2.38;motes.mesh.material.uniforms.speed.value=.105;
  motes.mesh.material.uniforms.scale.value=17;
  w.updates.push(t=>motes.tick(t,.78));
}
export function woodland(w){
  const rng=seeded(22844);
  w.terrain=terrain;
  sky(w);earth(w);trees(w,rng);groundCover(w,rng);trailMushrooms(w);pool(w,rng);sunshafts(w,rng);
}

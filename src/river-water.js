import * as T from 'three';
import {tex} from './geometry.js';
import {seeded} from './motion.js';
import {daylight,nearby} from './river-course.js';

function currentMap(){
  const random=seeded(6177),data=new Uint8Array(256*256*4);
  for(let i=0;i<data.length;i++)data[i]=random()*256;
  const map=new T.DataTexture(data,256,256,T.RGBAFormat);
  map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;return map;
}
const skyVert=`
 varying vec3 ray;
 void main(){
   ray=position;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   gl_Position.z=gl_Position.w;
 }`;
const skyFrag=`
 uniform sampler2D daySky,nightSky;
 uniform float dusk;
 varying vec3 ray;
 void main(){
   vec3 dir=normalize(ray);
   vec2 a=vec2(atan(dir.x,-dir.z),asin(dir.y));
   float elevation=.224+a.y*.992;
   if(elevation>.86)elevation=.86+.138*(1.-exp(-7.2*(elevation-.86)));
   vec2 uv=vec2(.443+a.x*.325,elevation);
   // Reflect the far edge only outside the normal forward field of view.
   uv.x=1.-abs(mod(uv.x,2.)-1.);
   vec3 base=mix(texture2D(daySky,uv).rgb,texture2D(nightSky,uv).rgb,dusk);
   base=mix(base,mix(vec3(.15,.46,.64),vec3(.018,.046,.24),dusk),smoothstep(.68,1.41,a.y));
   base+=vec3(1.,.78,.35)*1.2*(1.-dusk)*exp(-85.*length((uv-vec2(.410,.375))*vec2(2.4,1.)));
   gl_FragColor=vec4(base,1.);
   #include <colorspace_fragment>
 }`;
const waterVert=`
 varying vec3 w;
 varying vec4 mirrorCoord;
 uniform mat4 mvp;
 void main(){
   vec4 point=modelMatrix*vec4(position,1.);
   w=point.xyz;mirrorCoord=mvp*point;
   gl_Position=projectionMatrix*viewMatrix*point;
 }`;
const waterFrag=`
 varying vec3 w;
 varying vec4 mirrorCoord;
 uniform sampler2D mirror,grain;
 uniform float t,dusk,pace;
 uniform vec3 mist;
 uniform vec2 bow,heading;
 uniform vec4 rocks[5]; // x, z, radius, type
 vec4 noise4(vec2 p){return texture2D(grain,p/256.);}
 float sat(float v){return clamp(v,0.,1.);}
 float power(float x,float n){return pow(sat(x),n);}
 mat2 spin(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
 float line(float f,float width){return 1.-smoothstep(.0,width,abs(f));}
 void main(){
   vec2 p=w.xz;
   vec3 ray=normalize(cameraPosition-w);
   float dist=distance(w,cameraPosition);
   float along=-p.y;
   float ax=9.4*sin(along*.0205-.77)+5.1*sin(along*.034+1.16)+2.7*cos(along*.012);
   float halfWidth=12.9+1.18*sin(along*.061)+.68*cos(along*.095)+smoothstep(474.,514.,along)*3.8;
   float sideOfBank=sign(p.x-ax);
   halfWidth+=1.82*pow(.5+.5*sin(.063*along+2.41*sideOfBank),2.)+.88*(1.+cos(.128*along+.41*sideOfBank));
   halfWidth+=3.08*max(.0,1.-abs(along-291.)/29.);
   float beach=halfWidth-abs(ax-p.x);
   float shore=(1.-smoothstep(-.32,4.,beach));
   float foam=0.,shadow=0.;
   float vortex=0.,pit=0.,rim=0.;
   vec2 q=p+vec2(.0,t*.60);
   vec4 a=noise4(q*vec2(.79,1.53)+vec2(.06,-.23)*t);
   vec4 b=noise4(spin(.32)*q*vec2(1.81,4.12)-t*vec2(.41,.58)+a.rb*1.14);
   vec4 c=noise4(q*vec2(5.43,10.57)+b.rg*.886+vec2(.61,.74)*t);
   vec4 fine=noise4(q*vec2(11.,23.)+a.rg*.75+b.rg*.77);
   vec2 ripple=(a.rg-.5)*.64+(b.bg-.5)*.49+(c.ba-.5)*.27+(fine.gb-.5)*.21;
   ripple.y+=.18*sin(p.y*6.2+t*2.8+2.4*a.x+p.x*1.36);
   vec2 curl=vec2(0.);
   for(int i=0;i<5;i++){
     vec4 site=rocks[i];
     vec2 d=p-site.xy;
     if(site.z<.01||dot(d,d)>site.z*site.z*3.45)continue;
     vec2 dir=normalize(d+vec2(.0001,.0001));
     if(site.w>1.5){
       float r=length(d)/site.z;
       float sw=atan(d.y,d.x)*3.+r*18.-t*4.0;
       float turbulent=(b.g-.5)*1.86+(c.r-.5)*1.31;
       float spiral=.5+.5*sin(sw+turbulent);
       float ribbon=smoothstep(.53,.93,spiral);
       float core=1.-smoothstep(.08,.34,r);
       float wake=1.-smoothstep(.56,1.18,r+turbulent*.058);
       float lip=power(1.-abs(.72-r),7.);
       float inner=line(r-.258-.045*sin(sw),.103);
       foam+=wake*((.79*lip+.42)*ribbon*step(.27,r)+.23*inner)+
         (.25+.36*fine.r)*line(r+.032*turbulent-.9,.088)*smoothstep(.08,.76,spiral);
       vortex=max(vortex,wake);pit=max(pit,core);rim=max(rim,lip);
       curl+=vec2(dir.y,-dir.x)*wake*(.16+spiral*.55);
     }else{
       float r=site.w>.5?length(vec2(max(abs(d.x)-site.z+.61,0.),d.y))/.60:length(d*vec2(1.,1.27))/site.z;
       float eddy=r+(a.b-.5)*.14+(c.b-.5)*.15;
       float spray=sin(eddy*30.-t*4.+b.g*3.+c.a*2.)*.5+.5;
       foam+=line(eddy-.94,.39)*smoothstep(.08,.83,spray)*(.32+.8*fine.g);
       shadow=max(shadow,1.-smoothstep(.77,1.45,r));
     }
   }
   // An opening V follows the moving bow. The side wash breaks into flecks.
   vec2 delta=p-bow;
   float back=1.689-dot(delta,heading);
   float side=abs(dot(delta,vec2(-heading.y,heading.x)));
   float wakeDist=side-sqrt(max(.0,back))*.688-back*.082;
   float trail=smoothstep(.0,.84,back)*(1.-smoothstep(3.6,8.,back))*pace;
   foam+=trail*line(wakeDist+.32*(b.b-.5),.243)*(.32+.72*c.x);
   foam+=trail*line(wakeDist-.28+.23*(c.a-.5),.72)*smoothstep(.53,.9,fine.b)*.52;
   foam+=line(beach-.34+a.b*.55,.48)*.47*smoothstep(.39,.76,c.a);
   shadow+=.16*trail*(1.-smoothstep(-.2,.32,wakeDist));
   vec2 uv=mirrorCoord.xy/mirrorCoord.w*.5+.5;
   vec2 distortion=(ripple+curl)*vec2(.043,.105)*(.40+.60*smoothstep(.004,.32,ray.y));
   vec2 margin=smoothstep(vec2(0.),vec2(.06),min(uv,1.-uv));
   uv+=distortion*margin;
   vec3 refl=texture2D(mirror,clamp(uv,vec2(.002),vec2(.998))).rgb;
   vec3 deep=mix(vec3(.009,.221,.264),vec3(.008,.06,.142),dusk);
   vec3 shallow=mix(vec3(.048,.571,.436),vec3(.014,.203,.253),dusk);
   float sunlit=.5+.5*sin(p.y*.31+p.x*.48+2.*a.b);
   vec3 water=mix(deep,shallow,sat(0.56*shore+(a.a+b.g)*.20+.2*sunlit));
   float fresnel=.21+.71*power(1.-ray.y,2.28);
   vec3 col=mix(water,refl*vec3(.90,.983,1.03),fresnel);
   // Wide broken band of low golden light and the tiny moving glints around it.
   vec3 nor=normalize(vec3(ripple.x*.43,1.,ripple.y*.35));
   vec3 halfV=normalize(ray+normalize(vec3(-.102,.148,-1.)));
   float spec=power(dot(nor,halfV),570.);
   float sunBand=exp(-abs(ray.x-.10+ripple.x*.32)*9.)*(1.-smoothstep(.12,.8,ray.y));
   float gleam=(spec*2.25+sunBand*(.093+.21*c.g+.18*b.b))*(1.-.94*dusk);
   float stars=power(.72*c.r+.28*fine.a,17.)*.80;
   col+=vec3(1.18,.82,.37)*gleam+vec3(.86,1.,1.)*stars;
   col+=vec3(.17,.37,.29)*smoothstep(.796,.971,c.g)*(.17+.45*shore)*(1.-dusk*.64);
   col*=1.-.57*sat(shadow);
   col=mix(col,mix(vec3(.008,.077,.147),vec3(.018,.56,.63),rim),sat(vortex*1.28));
   col=mix(col,vec3(.003,.012,.049),pit);
   col+=vec3(.1,.76,.89)*rim*.56;
   col=mix(col,vec3(.74,1.11,1.14),sat(foam*(.94-.19*dusk)));
   col+=vec3(.22,.95,1.)*vortex*power(foam,2.);
   col=mix(col,mist,smoothstep(43.,112.,dist)*.76);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`;

export function riverWater(scene,display){
  const renderer=display.renderer;
  const dusk={value:0};
  const sky=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({
    vertexShader:skyVert,fragmentShader:skyFrag,side:T.BackSide,depthWrite:false,
    uniforms:{daySky:{value:tex.riverSky},nightSky:{value:tex.riverNight},dusk}
  }));
  sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
  const mirror=new T.WebGLRenderTarget(4,4,{
    type:display.supported?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true
  });
  const grain=currentMap();
  const u={t:{value:0},dusk,pace:{value:0},grain:{value:grain},mirror:{value:mirror.texture},
    bow:{value:new T.Vector2()},heading:{value:new T.Vector2()},mist:{value:scene.fog.color},
    rocks:{value:Array.from({length:5},()=>new T.Vector4())},mvp:{value:new T.Matrix4()}};
  const plane=new T.Mesh(new T.PlaneGeometry(128,188),new T.ShaderMaterial({
    uniforms:u,vertexShader:waterVert,fragmentShader:waterFrag
  }));
  plane.rotation.x=-Math.PI/2;plane.renderOrder=1;scene.add(plane);
  const reflection=new T.PerspectiveCamera(),look=new T.Vector3();
  const clip=[new T.Plane(new T.Vector3(0,1,0),-.006)];
  function update(s,t,boat,speed){
    u.t.value=t;dusk.value=daylight(s);
    plane.position.z=-s-57;
    u.pace.value=Math.min(1,speed*.18);
    const dir=u.heading.value.set(-Math.sin(boat.rotation.y),-Math.cos(boat.rotation.y));
    u.bow.value.set(boat.position.x,boat.position.z).addScaledVector(dir,2.8);
    const group=nearby(s);
    u.rocks.value.forEach((v,i)=>{
      const h=group[i];
      if(h)v.set(h.worldX,-h.s,h.r,h.kind==='rock'?0:h.kind==='log'?1:2);
      else v.set(0,0,0,0);
    });
  }
  // The reflected camera shares the real projection. In particular, include
  // the tiny steering roll. Project world points, never flip screen pixels.
  function reflect(cam,hidden){
    const frame=renderer.getRenderTarget(),old=renderer.clippingPlanes;
    const ratio=display.quality==='high'?.53:display.quality==='medium'?.42:.32;
    const {width,height}=renderer.domElement;
    mirror.setSize(Math.max(2,Math.round(width*ratio)),Math.max(2,Math.round(height*ratio)));
    reflection.projectionMatrix.copy(cam.projectionMatrix);
    reflection.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    reflection.position.copy(cam.position);reflection.position.y*=-1;
    cam.getWorldDirection(look);look.y*=-1;
    reflection.up.set(0,1,0).applyQuaternion(cam.quaternion);reflection.up.y*=-1;
    reflection.lookAt(look.add(reflection.position));reflection.updateMatrixWorld(true);
    u.mvp.value.multiplyMatrices(reflection.projectionMatrix,reflection.matrixWorldInverse);
    const keep=hidden.map(x=>x.visible);
    try{
      hidden.forEach(x=>x.visible=false);
      plane.visible=false;renderer.clippingPlanes=clip;
      renderer.setRenderTarget(mirror);renderer.render(scene,reflection);
    }finally{
      renderer.setRenderTarget(frame);renderer.clippingPlanes=old;
      hidden.forEach((x,i)=>x.visible=keep[i]);plane.visible=true;
    }
  }
  return {update,reflect,dispose(){mirror.dispose();grain.dispose();}};
}
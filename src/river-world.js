import * as T from 'three';
import {tex} from './geometry.js';
import {axis,ease,mix,memories,hazards,CRUISE,daylight,reviewS,END} from './river-course.js';
import {landmarks} from './river-landmarks.js';
import {riverWater} from './river-water.js';
import {drift} from './river-drift.js';
import {banks} from './river-banks.js';
import {stoneShape,rapids,skiff} from './river-skiff.js';

export function riverWorld(display,marks){
  const scene=new T.Scene();
  const day=new T.Color('#ffd4ac'),eve=new T.Color('#868ad4');
  scene.fog=new T.FogExp2(day,.0176);
  scene.environment=tex.skyLight;scene.environmentIntensity=.368;
  const fill=new T.HemisphereLight('#fff4e3','#9fb7d6',1.83);
  const sun=new T.DirectionalLight('#ffdc9f',2.43);
  sun.position.set(-14,18,-13);scene.add(fill,sun);
  const glint=new T.DirectionalLight('#ffedca',.678);
  glint.position.set(6,5,4);scene.add(glint);
  const camera=new T.PerspectiveCamera(57,1,.075,174);
  const stones=Array.from({length:3},(_,i)=>stoneShape(i));
  const water=riverWater(scene,display),coast=banks(scene,stones);
  const sites=landmarks(scene,marks),air=drift(scene,stones);
  const craft=skiff(scene),rapid=rapids(scene,hazards,stones);
  const target=new T.Vector3();
  const blue=new T.Color('#93b3ff'),warm=new T.Color('#fff4e3');
  const duskSun=new T.Color('#ffac9d'),gold=new T.Color('#ffdc9f');
  function draw(q,motion=true,lookX=0,lookY=0){
    const review=q.phase==='review',s=review?reviewS(q):q.s;
    const dock=q.phase==='dock'?ease(.16,3.55,q.age):q.arrived&&!review?1:0;
    const time=q.time,t=motion?time:time*.56;
    const speed=review?0:q.speed,tilt=motion?1:0;
    const night=daylight(s),x=review?0:q.x,v=review?0:q.v;
    const hit=q.phase==='hit'?Math.sin(Math.min(1,q.age/.644)*Math.PI)*tilt:0;
    const a=innerWidth/Math.max(1,innerHeight);
    const xf=axis(s)+x,point=axis(s+13)-axis(s);
    // Under way the lens follows the bow. A close-up is available only
    // when the player explicitly opens a shot after disembarking.
    let yaw=Math.atan(point/13)+v*.008*tilt;
    let pitch=-.138+.011*tilt*Math.sin(t*1.82)*.38+.028*hit;
    if(review){
      const i=q.review,at=memories[i].at,dz=at-s;
      const dx=[0,11.12,0][i],dy=[5.24,2.19,1.02][i];
      yaw=Math.atan((axis(at)+dx-xf)/dz);
      pitch=Math.atan((dy-2.13)/dz);
    }
    yaw+=lookX*(1-dock);
    pitch+=lookY*(1-dock);
    const cx=mix(xf,axis(END+6),dock);
    camera.position.set(cx,mix(2.19+.025*tilt*Math.sin(t*2.58),2.51,dock)+.08*hit,-s-6.35*dock);
    yaw=mix(yaw,.03,dock);pitch=mix(pitch,-.044,dock);
    target.set(cx+Math.sin(yaw)*10,camera.position.y+Math.tan(pitch)*10,camera.position.z-Math.cos(yaw)*10);
    camera.lookAt(target);
    camera.rotateZ((-.0031*v+.0048*Math.sin(1.81*t))*tilt*(1-dock)+hit*.046);
    const vfov=Math.min(103,2*Math.atan(.877/Math.max(.34,a))*180/Math.PI);
    camera.fov=Math.max(56.5,vfov)-(review?13:0)+1.92*speed/CRUISE*tilt;
    camera.aspect=a;camera.updateProjectionMatrix();
    fill.color.copy(warm).lerp(blue,night);
    fill.intensity=1.88-.39*night;
    sun.color.copy(gold).lerp(duskSun,night);
    sun.intensity=2.46-1.71*night;
    glint.intensity=.79-.31*night;
    scene.fog.color.copy(day).lerp(eve,night);
    scene.fog.density=.0138+night*.00123;
    const boat=craft.boat;
    boat.visible=!review&&dock<.36;
    craft.tick(t,{s,x,v,speed},motion);
    coast(s,t);rapid(s,t);sites(s,t,q.question,x);water.update(s,t,boat,speed);
    air.tick(s,t,display.renderer.domElement.height);
    water.reflect(camera,[boat,air.hide]);
    display.render(scene,camera);
  }
  return {draw,dispose(){
    const disposable=new Set();
    scene.traverse(o=>{
      if(o.geometry)disposable.add(o.geometry);
      if(o.userData.localTexture)disposable.add(o.userData.localTexture);
      if(o.isInstancedMesh)disposable.add(o);
      if(o.material)for(const m of [o.material].flat())disposable.add(m);
    });
    for(const res of disposable)res.dispose?.();
    scene.clear();water.dispose();display.shadows();
  }};
}
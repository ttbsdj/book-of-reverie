import * as T from 'three';
import {PI,TAU,V,group,ring,mesh,glow,lit,box,star,ball,bar,shade} from './geometry.js';
import {mix,range} from './motion.js';
import {makeStation} from './tide-station.js';
import {traveler,blackCat} from './travelers.js';

const {cos,sin}=Math;
// The glass is a window onto a second 3-D scene. Its compass, planks,
// lamps, railway and fracture are the same meshes used at the surface.
export function stationMemory(q){
  const w=q.w,frame=group(w.statics,0,8.825,-5.24);
  frame.rotation.x=.564;
  const r=3.776;
  for(const [m,a,d] of [['#11405d',r+.327,.392],['gold',r+.673,.077],['gold',r+.034,.06],['polished',r+.214,.042],['antique',r+.48,.034]]){
    ring(frame,m,0,0,d>.3?0:.35,a,d,0,0,TAU,96);
  }
  for(let i=0;i<72;i++){
    const b=group(frame);b.rotation.z=TAU*i/72;
    box(b,i%6?'gold':'polished',0,r+.364,.387,i%6?.023:.047,i%6?.129:.345,.041);
    if(i%6===0){
      star(b,'gold',0,r+.783,.357,.387,.314,4);
      ball(b,lit('#fff0b0',1.413),0,r+.789,.422,.112,.132,.074);
      glow(b,0,r+.784,.423,1.208,'#ffe09d',.641);
    }
  }
  const dial=group(w.scene,0,8.825,-5.24);dial.rotation.x=frame.rotation.x;
  const target=new T.WebGLRenderTarget(768,768,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const time={value:0},ripple={value:0};
  const glass=new T.ShaderMaterial({
    uniforms:{image:{value:target.texture},time,ripple},side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 v;uniform sampler2D image;uniform float time,ripple;
      void main(){
        vec2 p=(v-.5)*2.;
        float r=length(p),rim=smoothstep(.68,1.,r);
        float k=sin(r*31.-time*8.+sin(p.x*3.));
        vec2 q=v+p*(k*(.0009+rim*.009+.008*ripple)-rim*.022);
        vec3 c=texture2D(image,clamp(q,.002,.998)).rgb*1.37;
        c+=vec3(.018,.074,.097)*(.39+rim*1.61);
        c+=rim*vec3(.32,.85,1.)*(.14+.076*k+pow(r,21.)*.68);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const window=mesh(dial,new T.CircleGeometry(r+.058,96),glass,0,0,.257);
  window.castShadow=false;
  const edge=ring(dial,lit('#8ffff2',1.747),0,0,.331,r-.012,.024,0,0,TAU,96);
  const surface=makeStation(true),camera=new T.PerspectiveCamera(49,1,.06,86);
  const young=traveler(surface.scene),cat=blackCat(surface.scene);
  const feet=shade(surface.scene,0,.035,0,1.145,.754,.8);
  cat.root.position.set(1.207,.012,-.369);cat.root.rotation.y=.637;
  shade(surface.scene,1.207,.026,-.369,.98,.746,.812);
  let last=-100,t=0,staticShot=false;
  const bounds=new T.Sphere(dial.position,r+.537),frustum=new T.Frustum(),m=new T.Matrix4();
  w.beforeDraw=g=>{
    const c=g.cam,renderer=g.display.renderer;
    c.updateMatrixWorld();
    frustum.setFromProjectionMatrix(m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
    if(!frustum.intersectsSphere(bounds))return;
    const frozen=t>9.81||t===0;
    const size=g.opts.quality==='low'?512:g.opts.quality==='high'?1024:768;
    if(size!==target.width){target.setSize(size,size);last=-100;}
    if(g.time-last<1/(frozen?12:size===512?20:36))return;
    last=g.time;
    const surge=range(t,3.316,3.633)*(1-range(t,4.519,5.577));
    const turn=range(t,3.439,4.45),walk=range(t,5.435,7.708),fall=range(t,7.779,8.946);
    const step=sin(8.69*(t-5.435))*sin(PI*walk);
    const shake=surge*.043*(staticShot?0:1);
    const x=mix(2.292,.053,walk),z=mix(-.72,1.117,walk);
    young.root.position.set(x,-fall*4.959-fall**4*13.8+.027*step**2,z);
    young.root.visible=t<8.814;
    young.root.rotation.set(.337*fall,mix(1.796,-.927,turn)+fall*.676,.235*fall);
    young.pose(g.time,{step,wave:range(t,7.06,8.3),ticket:true,reach:.883+.062*sin(g.time*2.959)});
    young.head.rotation.x+=turn*.439;
    feet.visible=t<7.891;feet.position.set(x,.032,z);
    cat.tick(g.time);cat.root.rotation.y=.616-turn*1.313;
    const pull=staticShot?.653:range(t,2.66,5.362),down=staticShot?0:range(t,6.24,8.967);
    camera.position.set(-.518-1.612*pull+1.272*down+shake*sin(t*47),2.206+1.76*pull+.384*down+shake*sin(t*61),2.125+1.311*pull-.915*down);
    camera.lookAt(2.225-1.347*pull-.778*down,1.164-.664*pull-.691*down,-.664+.981*pull+.792*down);
    camera.rotateZ(shake*.411*cos(t*33));
    surface.rift.set(range(t,4.27,6.962));
    for(const update of surface.updates)update(g.time,0,g.state);
    const rt=renderer.getRenderTarget(),refresh=renderer.shadowMap.needsUpdate;
    try{
      renderer.setRenderTarget(target);
      renderer.render(surface.scene,camera);
    }finally{
      renderer.setRenderTarget(rt);renderer.shadowMap.needsUpdate=refresh;
    }
  };
  q.exits.push(()=>{target.dispose();last=-100;});
  w.updates.push(clock=>{time.value=clock;edge.scale.setScalar(1+.003*sin(clock*1.449));});
  return {dial,set(sec,still=false){
    t=sec;staticShot=still;
    ripple.value=range(t,2.32,2.972)*(1-range(t,3.78,4.452));
  }};
}

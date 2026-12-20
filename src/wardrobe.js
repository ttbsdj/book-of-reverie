import * as T from 'three';
import {PI,TAU,V,group,grid,mesh,box,plane,ball,bar,curve,ring,star,shade,glow,batch,noCast,point} from './geometry.js';
import {mix,range} from './motion.js';
import {particles} from './magic.js';
import {knob} from './props.js';
import {makeBloom} from './moon-flower.js';

const X=3.052,Z=3.135,heart=1.486;
const {sin,cos}=Math;

// The false back is a window. Stars stay at infinity and water is sampled at
// the intersection of each viewing ray with the sea.
function moonSea(parent){
  const material=new T.ShaderMaterial({
    uniforms:{tm:{value:0},opening:{value:0}},
    vertexShader:`
      varying vec3 direction;
      varying vec2 place;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        direction=(p.xyz-cameraPosition)*vec3(-1.,1.,1.);
        place=uv;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 direction;
      varying vec2 place;
      uniform float tm,opening;
      float randomCell(vec2 v){
        vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
        p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float cloud(vec2 p){
        vec2 a=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(randomCell(a),randomCell(a+vec2(1.,0.)),f.x),
                   mix(randomCell(a+vec2(0.,1.)),randomCell(a+1.),f.x),f.y);
      }
      float stars(vec2 p){
        vec2 cell=floor(p);
        float seed=randomCell(cell);
        vec2 off=fract(p)-.2-.6*vec2(fract(seed*15.55),fract(seed*27.88));
        float lum=1.-smoothstep(0.,.09,length(off));
        lum+=.52*(1.-smoothstep(0.,.22,length(off)+abs(off.x*off.y)*140.));
        return step(.72,seed)*lum*(.56+.44*cos(tm*1.9+seed*367.));
      }
      void main(){
        vec3 ray=normalize(direction);
        vec2 q=vec2(atan(ray.x,ray.z),asin(ray.y)+.091);
        float y=abs(q.y);
        vec2 m=vec2(q.x,y)-vec2(.023,.232);
        float r=length(m);
        float horizon=exp(-14.*y);
        vec3 col;
        if(q.y>0.){
          col=mix(vec3(.008,.013,.094),vec3(.128,.215,.638),exp(-6.5*y));
          col+=vec3(.52,.23,.202)*horizon;
          float w=cloud(vec2(q.x*5.+tm*.073,y*1.64));
          float arc=.155+w*.18+sin(q.x*7.+tm*.16)*.053;
          float veil=exp(-abs(y-arc)*14.)*smoothstep(.085,.16,y);
          col+=veil*vec3(.012,.587,.573)*(.37+.63*cloud(vec2(q.x*101.+tm*.21,y*8.)));
          col+=vec3(.39,.088,.39)*exp(-abs(y-arc-.134)*11.);
          col+=vec3(.68,1.,1.47)*stars(q*58.)+vec3(.91,.78,.65)*stars(q*33.+88.);
          col+=vec3(.268,.484,.979)*exp(-r*10.);
          float disk=1.-smoothstep(.062,.0637,r);
          col+=disk*vec3(2.44,2.31,2.12)*(1.-.57*cloud(m*67.));
          col+=vec3(.87,.59,.4)*.69*exp(-77.*abs(r-.059));
          col+=vec3(.52,.45,.38)*.68*exp(-970.*abs(r-.097));
          float shore=.008+cloud(vec2(q.x*29.,1.38))*.039
                       +cloud(vec2(q.x*14.,3.21))*.095*smoothstep(.045,.36,abs(q.x));
          col=mix(vec3(.044,.106,.259)+.38*horizon*vec3(.366,.117,.224),col,smoothstep(shore-.001,shore,y));
        }else{
          vec2 sea=ray.xz/max(y,.004)*.19;
          float ripple=.7*cloud(sea*vec2(17.,39.)+vec2(tm*.94,tm*1.8))
                      +.3*cloud(sea*vec2(22.,84.)-vec2(tm*.31,tm*2.33));
          col=mix(vec3(.008,.062,.189),vec3(.004,.46,.577),ripple*ripple);
          col+=vec3(.217,.058,.236)*horizon+vec3(.29,.91,.99)*smoothstep(.73,.88,ripple);
          float path=abs(m.x+(ripple-.48)*(.069+y*.44));
          col+=vec3(.38,.53,1.37)*exp(-16.*path);
          col+=vec3(1.94,1.62,.91)*exp(-31.*path)*smoothstep(.45,.69,ripple);
          col+=vec3(.2,.28,.51)*exp(-234.*y);
        }
        vec2 edge=min(place,1.-place)*vec2(1.56,1.88);
        col+=vec3(.17,.49,.98)*exp(-min(edge.x,edge.y)*20.);
        gl_FragColor=vec4(col*opening,1.);
        #include <colorspace_fragment>
      }`
  });
  const surface=plane(parent,material,0,1.416,-.345,1.617,1.94);
  surface.castShadow=surface.receiveShadow=false;
  return (t,p)=>{
    surface.visible=p>0;
    material.uniforms.tm.value=t;
    material.uniforms.opening.value=p;
  };
}

// A small six-petal cloisonné setting turns with the right leaf.
function setting(p){
  const g=group(p,0,heart,.483);
  const enamel=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.18,roughness:.36});
  ball(g,'antique',0,0,0,.084,.084,.013);
  ball(g,'marine',0,0,.008,.077,.077,.012);
  ring(g,'gold',0,0,.013,.081,.004);
  for(let i=0;i<6;i++){
    const petal=group(g);petal.rotation.z=TAU*i/6;
    mesh(petal,grid(6,10,(u,v)=>{
      const x=2*u-1,a=Math.pow(sin(v*PI),.81);
      const color=new T.Color('#fff0cd').lerp(new T.Color('#756bc9'),range(v,.4,1));
      return [x*a*.015,.006+v*.061,.021+.007*a*(1-x*x),u,v,color.toArray()];
    }),enamel);
    ball(petal,'polished',0,.073,.019,.0023);
  }
  ball(g,'gold',0,0,.025,.012);
}

function panel(parent,k){
  const hinge=group(parent,k*.774,0,.397),leaf=group(hinge,-k*.774,0,-.397);
  const x=k*.398;
  box(leaf,'oak',x,1.434,.397,.751,1.839,.065,.029);
  box(leaf,'cherry',x,1.435,.427,.614,1.689,.054,.028);
  box(leaf,'walnut',x,1.438,.447,.552,1.628,.043,.018);
  ring(leaf,'antique',x,1.686,.475,.173,.012);
  star(leaf,'gold',x,1.682,.482,.208,.231,4,.017);
  bar(leaf,'gold',[x,.736,.482],[x,1.28,.482],.009);
  knob(leaf,k*.099,1.21,.486,1.226);
  if(k===1)setting(leaf);
  batch(leaf);noCast(hinge);
  return {hinge,leaf,k};
}

function tracery(parent,k){
  const lines=group(parent),m=new T.MeshBasicMaterial({color:'#fff5ad',transparent:true,depthWrite:false});
  m.color.multiplyScalar(2.3);
  const paths=[
    [[.04,heart],[.17,heart],[.224,1.65],[.337,1.848],[.545,1.778],[.53,1.56],[.398,1.514]],
    [[.398,1.514],[.398,1.32],[.398,.737],[.544,.658],[.63,.8],[.63,2.09],[.47,2.192],[.14,2.18]]
  ].map(path=>curve(lines,m,path.map(([x,y])=>[k*x,y,.51]),.0063,64, false,5));
  const knot=star(lines,m,k*.398,1.682,.511,.208,.231,4,.004);
  const shine=glow(lines,k*.398,1.68,.526,1,'#ffe997');
  return (age)=>{
    const progress=range(age,1.01,2.02);
    const alpha=range(age,1,1.15)*(1-range(age,2.31,3.31));
    lines.visible=alpha>.001;
    if(!lines.visible)return;
    m.opacity=alpha;shine.material.opacity=alpha*range(age,1.31,1.62);
    knot.visible=progress>.42;
    paths.forEach((p,i)=>{
      const k=range(progress,i*.42,i===0?.42:1);
      p.geometry.setDrawRange(0,Math.floor(k*64)*30);
    });
  };
}

export function wardrobe(world) {
  const frame=group(world.statics,X,0,Z,PI),inner=group(world.scene,X,0,Z,PI);
  world.solid(X,Z,1.739,.926);
  shade(frame,0,.002,.012,2.963,1.89,.72);
  box(frame,'walnut',0,1.266,-.377,1.672,2.4,.043,.013);
  box(frame,'walnut',0,.264,0,1.67,.4,.762,.037);
  box(frame,'walnut',0,2.43,0,1.67,.14,.762,.031);
  for(const [h,w,d] of [[.14,1.774,.854],[.417,1.674,.821],[2.421,1.753,.84],[2.526,1.809,.892]]) {
    box(frame,'cherry',0,h,0,w,.132,d,.018);
    box(frame,'gold',0,h+.046,0,w+.015,.019,d+.012,.006);
  }
  const hinges=[],traces=[];
  for(const k of [-1,1]) {
    const x=k*.398;
    box(frame,'walnut',k*.798,1.266,0,.083,2.4,.762,.017);
    box(frame,'oak',x,.29,.403,.742,.142,.026);
    knob(frame,x,.291,.432,.757);
    const door=panel(inner,k);
    hinges.push(door);traces.push(tracery(door.leaf,k));
  }
  const moving=group(inner),bloom=makeBloom(moving);
  const aura=glow(moving,0,0,.012,.48,'#fffada',.35);
  const spill=point(inner,'#91d9ff',0,3.336,0,heart,.723);
  const flash=glow(inner,0,heart,.569,1.69,'#ffedc7',0);
  const sea=moonSea(inner);
  const passage=group(inner);
  const mist=particles(passage,142,[1.228,2.24,.96],2154,true);
  mist.mesh.position.set(0,1.41,.319);
  const ribbon=new T.MeshBasicMaterial({color:'#90edff'});
  ribbon.color.multiplyScalar(1.88);
  for(const k of [-1,1]){
    bar(passage,ribbon,[k*.795,.51,.436],[k*.795,2.339,.436],.006);
    bar(passage,ribbon,[-.795,1.419+k*.921,.478],[.795,1.419+k*.921,.478],.006);
    for(let i=0;i<3;i++){
      const y=.519+.90*i;
      glow(passage,k*.789,y,.446,.422,'#a5ddff',.71);
      star(passage,ribbon,k*.791,y,.441,.049,.23,4,.005);
    }
  }
  const base=glow(passage,0,.487,.464,1.616,'#78d7ff',.45);base.scale.y=.481;
  noCast(inner);
  world.item('wardrobe',X,1.253,Z,1.749,2.604,1.023,2.32);
  let start=-Infinity;
  const from=V(),target=V(0,heart,.54);
  const control=world.wardrobe={
    ready:false,
    restore(s){
      start=-Infinity;
      tick(0,0,s);
    },
    offer(t,origin){
      start=t;
      if(origin)inner.worldToLocal(from.copy(origin));else from.set(-.22,1.06,1.29);
      from.y+=.072;
      control.ready=false;
    }
  };
  function tick(t,dt,s){
    const active=s.bloom==='placed',unlocked=active&&s.complete;
    const age=active?t-start:-1;
    const open=unlocked?range(age,1.84,3.46):0;
    control.ready=open>.98;
    hinges.forEach(({hinge,k})=>{hinge.rotation.y=-k*open*1.54;});
    traces.forEach(draw=>draw(age));
    // The flower rests in the setting until the doors part. Then the
    // current takes it through the opening before the player follows.
    moving.visible=active&&(!unlocked||age<3.54);
    if(moving.visible){
      const f=range(age,0,1.21),arc=sin(f*PI),drift=unlocked?range(age,2.06,3.54):0;
      moving.position.copy(from).lerp(target,f);
      moving.position.y+=.118*arc+.095*sin(drift*PI)-.214*drift;
      moving.position.x-=.068*arc+.144*sin(drift*PI);
      moving.position.z-=.881*drift;
      bloom.rotation.set(.16+.54*f-.37*drift,-.18*arc+1.1*drift,.23*f-.93*drift);
      const size=mix(.187+.617*range(age,.02,.665),.457,range(age,.738,1.31));
      bloom.scale.setScalar(size*(1-range(drift,.68,1)));
      bloom.position.set(0,-.37,0).multiplyScalar(bloom.scale.x).applyQuaternion(bloom.quaternion);
      aura.material.opacity=.37*arc+.41*sin(drift*PI);
    }
    const burst=range(age,.762,1.213)*(1-range(age,1.277,1.92));
    flash.material.opacity=burst*.91+(active&&!unlocked?.12:0);
    flash.visible=flash.material.opacity>0;
    spill.intensity=burst*1.45+open*(1.23+.09*sin(t*2.1));
    sea(t,range(open,0,.2));passage.visible=open>.001;
    if(passage.visible)mist.tick(t,open*(1.24+.26*sin(t*1.6)));
  }
  world.updates.push(tick);control.restore({});
}

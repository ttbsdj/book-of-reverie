import * as T from 'three';
import {PI,TAU,group,mesh,ring,box,ball,curve,glow,lit,lathe,point,batch,noCast} from './geometry.js';
import {surface} from './materials.js';
import {range,seeded} from './motion.js';
import {particles} from './magic.js';

const {sin,cos}=Math;
const R=1.28,Z=1.117;

// The station compass is painted once in the plane of the unbroken plate.
// Pieces share these coordinates so that every tooth meets its neighbour.
function dial(){
  return surface('tideCompass',1024,1024,(c,w)=>{
    c.translate(w/2,w/2);
    const glaze=c.createRadialGradient(-96,-154,24,0,0,548);
    for(const [u,color] of [[0,'#278591'],[.58,'#114154'],[.81,'#0f2538'],[1,'#1f6667']])glaze.addColorStop(u,color);
    c.fillStyle=glaze;c.fillRect(-512,-512,1024,1024);
    const brass=c.createLinearGradient(-260,-240,210,340);
    for(const [u,color] of [[0,'#e4944c'],[.27,'#ffedaf'],[.53,'#cf7a31'],[.81,'#ffc765'],[1,'#fff3bc']])brass.addColorStop(u,color);
    const circle=(r,thickness,ink=brass)=>{
      c.strokeStyle=ink;c.lineWidth=thickness;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    };
    for(const i of [124,243,329,366,385,459,473,495])circle(i,i===473?7:2);
    c.fillStyle=brass;
    for(let i=0;i<120;i++){
      c.rotate(PI/60);
      if(i%10)c.fillRect(-1,340,2,16);
      if(i%5===0)c.fillRect(-4,330,8,36);
    }
    c.textAlign='center';c.textBaseline='middle';c.font='bold 39px Georgia,serif';
    for(const value of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
      c.fillText(value,0,-421);
      c.rotate(PI/12);c.fillRect(-3,-432,6,22);
      c.rotate(PI/12);
    }
    // Bicolour wind rose with a lozenge on each of the eight bearings.
    for(let i=0;i<8;i++){
      c.save();c.rotate(PI/8);c.translate(0,-284);c.rotate(PI/4);
      c.fillStyle=brass;c.fillRect(-9,-9,18,18);c.restore();
      const len=i%2?291:363;
      for(const k of [-1,1]){
        c.beginPath();c.moveTo(0,0);c.lineTo(k*44,-106);c.lineTo(0,-len);c.closePath();
        c.fillStyle=k>0?'#ad6028':brass;c.fill();
        c.lineWidth=3;c.strokeStyle='#f8d389';c.stroke();
      }
      c.rotate(PI/4);
    }
    circle(55,12);circle(46,7,'#1c3d4f');circle(21,42,brass);
  },false);
}

function fracture(parent){
  const glass=dial();
  const face=new T.MeshStandardMaterial({map:glass,metalness:.23,roughness:.41});
  const edge=new T.MeshStandardMaterial({color:'#253c52',emissive:'#136c9c'});
  const ember=lit('#9dffff',3.6,{transparent:true,depthWrite:false});
  const plate=group(parent);plate.rotation.x=-PI/2;
  const n=12,rand=seeded(127),segments=54;
  const cuts=Array.from({length:n},(_,i)=>{
    const pts=[[0,0]];
    for(let j=1;j<=12;j++){
      const a=TAU*i/n+(rand()-.5)*(.118+.18*(1-j/12));
      const r=R*j/12;
      pts.push([r*sin(a),r*cos(a)]);
    }
    return pts;
  });
  const pieces=cuts.map((points,i)=>{
    const next=cuts[(i+1)%n],path=new T.Shape();
    points.forEach(([x,y],j)=>j?path.lineTo(x,y):path.moveTo(x,y));
    const angle=pts=>Math.atan2(pts.at(-1)[0],pts.at(-1)[1]);
    const from=angle(points),end=angle(next);
    const arc=(end-from+TAU)%TAU;
    for(let j=1;j<10;j++){
      const a=from+arc*j/10;
      path.lineTo(R*sin(a),R*cos(a));
    }
    for(const [x,y] of next.slice(1).reverse())path.lineTo(x,y);
    path.closePath();
    const geo=new T.ExtrudeGeometry(path,{depth:.13,bevelEnabled:false});
    const {position,uv}=geo.attributes;
    for(let j=0;j<position.count;j++)uv.setXY(j,.5+position.getX(j)/(2*R),.5+position.getY(j)/(2*R));
    const mid=from+.5*arc,x=.78*sin(mid),y=.78*cos(mid);
    geo.translate(-x,-y,-.065);
    const panel=new T.Mesh(geo,[face,edge]);
    panel.receiveShadow=true;plate.add(panel);
    const vein=curve(plate,ember,points.map(([u,v])=>[u,v,.029]),.009,segments,false,4);
    const seed=rand(),delay=i%3*.037+seed*.043;
    return p=>{
      const progress=range(p,.045+delay,.245+delay);
      vein.geometry.setDrawRange(0,Math.ceil(segments*progress)*24);
      vein.visible=p<.422;
      const rise=range(p,.336+delay*.67,.525+delay*.58);
      const f=range(p,.484+delay,.862+delay);
      const lift=rise*(1-f),drift=1+.073*lift-.53*f;
      panel.position.set(x*drift,y*drift,-.045+(.071+.28*seed)*lift-6.71*f*f);
      panel.rotation.set((seed-.5)*(.4*lift+5*f),sin(i)*(.22*lift+6*f),cos(i)*1.25*f);
      panel.scale.setScalar(1-.55*f);
    };
  });
  return p=>{
    plate.visible=p<.981;
    if(!plate.visible)return;
    ember.opacity=1-range(p,.338,.422);
    edge.emissiveIntensity=.2+2.4*range(p,.12,.472);
    pieces.forEach(fn=>fn(p));
  };
}

// The shaft is wider than its lip. Layered orreries rotate at different
// depths while a moving aurora wraps around the interior wall.
function well(parent){
  const g=group(parent),clock={value:0};
  const aurora=new T.ShaderMaterial({
    uniforms:{time:clock},side:T.BackSide,
    vertexShader:`
      varying vec3 pos;
      void main(){
        pos=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 pos;
      uniform float time;
      float hash(vec2 q){
        vec3 p=fract(q.xyx*vec3(.031,.081,.107));
        p+=dot(p,p.yzx+17.58);return fract((p.x+p.y)*p.z);
      }
      float stars(vec2 uv){
        vec2 st=floor(uv);
        float k=hash(st);
        float r=length(fract(uv)-mix(vec2(.18),vec2(.82),vec2(hash(st+77.),hash(st-65.))));
        return step(.91,k)*(.72+.28*sin(time*2.+k*521.))*exp(-r*28.);
      }
      void main(){
        float y=-pos.y;
        float depth=max(0.,1.-length(pos.xz)/3.4)*smoothstep(15.,17.,y);
        float t=log(1.+y)+1.85*depth;
        float a=atan(pos.x,pos.z)+t*1.9-.18*time;
        float b=a*3.+.51*sin(a*7.+t*4.-time*.12)+.18*cos(a*11.-t*5.);
        float f=cos(b);
        float ribbon=exp(-abs(f)*2.)*(.3+.7*abs(sin(b*4.+t*2.)));
        float filament=exp(-abs(f)*10.);
        vec3 shell=mix(vec3(.09,.27,1.),vec3(.035,.88,1.),.5+.5*cos(a+t));
        vec3 col=vec3(.004,.009,.061)+vec3(.19,.028,.3)*(.32+.27*sin(b+2.));
        col+=shell*(.55*ribbon+.86*filament);
        col+=vec3(.09,.18,.46)*smoothstep(5.,16.,y);
        col+=vec3(.73,1.59,2.7)*pow(depth,3.);
        col+=vec3(1.,.93,.72)*(stars(vec2(a*24.,t*37.))+stars(vec2(a*43.,t*31.)));
        col+=vec3(.02,.61,.94)*exp(-y*3.5);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  lathe(g,aurora,0,0,0,[[0,-17],[3.4,-16.93],[4.3,-8],[3.5,-2],[2,-.93],[R,-.275],[R,.016]],96);
  const aqua=lit('#64dfff',1.86),gold=lit('#ffc46a',1.62);
  const wheels=[[-.414,1.39],[-.885,1.78],[-1.73,2.78],[-3.38,3.19],[-5.99,3.49],[-9.09,3.66],[-13.45,3.12]].map(([y,r],i)=>{
    const hoop=group(g,0,y,0);
    ring(hoop,i%2?gold:aqua,0,0,0,r,.012,PI/2,0,TAU,80);
    ring(hoop,i%2?aqua:gold,0,0,0,r-.096,.005,PI/2,0,TAU,80);
    for(let j=0;j<60;j++){
      const k=j%5===0,arm=group(hoop,0,0,0,TAU*j/60);
      box(arm,k?gold:aqua,0,0,r-.052,k?.022:.01,.012,k?.165:.049);
      if(k)box(arm,gold,0,0,r-.208,.058,.018,.058).rotation.y=PI/4;
    }
    batch(hoop);
    return hoop;
  });
  const pins=group(g);
  for(let i=0;i<34;i++){
    const a=TAU*i/34;
    box(pins,'antique',1.248*sin(a),-.113,1.248*cos(a),.039,.234,.064).rotation.y=a;
  }
  batch(pins);
  const motes=particles(g,246,[2.08,8.5,2.08],456,true);motes.mesh.position.y=-2.61;
  const catchLight=glow(g,0,-.52,.04,3.08,'#48bdfe',.33);
  const wake=glow(g,0,.113,0,3.01,'#aeefff',.4);
  return (t,p)=>{
    g.visible=p>.043;
    if(!g.visible)return;
    clock.value=t;
    wheels.forEach((obj,i)=>obj.rotation.y=t*(i%2?-.21:.27)+i);
    motes.tick(t,range(p,.28,.6));
    catchLight.material.opacity=.34+.13*sin(2.4*t);
    wake.material.opacity=range(p,.055,.36)*(1-range(p,.495,.785))*.87;
  };
}

export function stationRift(w){
  const base=group(w.statics,0,0,Z);
  mesh(base,new T.RingGeometry(R-.018,1.61,96),'marine',0,.012,0).rotation.x=-PI/2;
  mesh(base,new T.RingGeometry(R-.015,4.24,96),'darkMetal',0,-.23,0).rotation.x=-PI/2;
  for(const r of [1.264,1.317,1.514,1.56,1.6])ring(base,'gold',0,.019,0,r,r===1.264 ? .028 : .012,PI/2,0,TAU,96);
  for(let i=0;i<96;i++){
    const side=group(base,0,0,0,TAU*i/96);
    if(i%8)box(side,'gold',0,.019,1.409,.012,.012,i%2 ? .075 : .133);
    else{
      box(side,'polished',0,.022,1.411,.114,.022,.114).rotation.y=PI/4;
      ball(side,'teal',0,.033,1.411,.044,.031,.044,10);
    }
  }
  const centre=group(w.scene,0,0,Z),split=fracture(centre),tick=well(centre);
  noCast(centre);
  const light=point(w.scene,'#61dcff',0,4.8,0,.46,Z);
  w.item('rift',0,.028,Z,2*R,.307,2*R,3.34);
  let progress,time=0;
  w.rift={x:0,z:Z,radius:R,set(p){
    if(p===progress)return;
    progress=p;
    split(p);
    tick(time,p);
    light.intensity=range(p,.087,.4)*(6.42-4.9*range(p,.49,.78));
  }};
  w.updates.push(t=>{time=t;tick(t,progress);});
  w.rift.set(0);
}

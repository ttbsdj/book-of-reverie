import * as T from 'three';
import {group,grid,mesh,tex,glow} from './geometry.js';
import {seeded} from './motion.js';
import {axis,bank,ease,daylight,clamp} from './river-course.js';
const {sin,cos,PI}=Math;
const tag=(s,a,r)=>Math.max(0,1-Math.abs(s-a)/r);
const cliffs=s=>Math.max(tag(s,171,49),tag(s,222,41),tag(s,390,72),tag(s,445,36),tag(s,41,25)*.26);
const open=s=>Math.max(tag(s,120,12),tag(s,289,34),tag(s,558,32));
const site=(s,k)=>{
  const widening=1.82*(.5+.50*sin(.063*s+2.41*k))**2+.88*(1+cos(.128*s+.41*k));
  return axis(s)+k*(bank(s)+widening+3.08*tag(s,291,29));
};
function bankGeo(k,s0,len){
  return grid(11,len,(u,v)=>{
    const t=u**1.53,s=s0+len*v,d=t*32;
    const x=site(s,k)+k*(d-1+sin(s*1.19)*.28+cos(s*.628)*.41);
    const wave=.28*sin(s*.74+d*.21)+.25*sin(s*1.61+d*1.8)+.28*cos(s*.27+d*2);
    let height=-1.45+Math.min(2.64,d*1.42)+wave+Math.min(1,d*.22);
    height+=Math.max(0,d-5)*(.198+.315*sin(s*.082)+cliffs(s)*.816)*(1-open(s));
    const light=(.77+.14*sin(d*.4+s*.27)+.15*cos(s*.64))*(d>1?1:.43);
    return [x,height,-s,x/4.6,s/4.63,[light*1.13,light*1.11,light*.94]];
  });
}
function instances(p,g,m,list){
  if(!list||!list.length)return;
  const n=new T.InstancedMesh(g,m,list.length),o=new T.Object3D();
  for(const [i,[x,y,z,w,h,d,ry,c,rz=0,rx=0]] of list.entries()){
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');
    o.scale.set(w,h,d);o.updateMatrix();n.setMatrixAt(i,o.matrix);
    if(c)n.setColorAt(i,c);
  }
  p.add(n);return n;
}
export function banks(scene,stones){
  const R=seeded(311871),pick=(a,b)=>a+(b-a)*R(),t={value:0},night={value:0};
  const tile=new T.PlaneGeometry(1,1,5,5);
  tile.translate(0,.5,0);
  const shrub=new T.MeshLambertMaterial({map:tex.moss,color:'#ddd29c',vertexColors:true,side:T.DoubleSide});
  const stone=new T.MeshLambertMaterial({map:tex.plaster,vertexColors:true,side:T.DoubleSide});
  const foliage={},pieces=[];
  for(const id of ['riverWillow','riverPine','sakura','canopy','fern','blooms','wisteria']){
    const m=foliage[id]=new T.MeshBasicMaterial({
      map:tex[id],alphaTest:.34,side:T.DoubleSide,alphaToCoverage:true
    });
    // Wind is applied near the outermost leaves, leaving trunks rooted.
    const weight={riverWillow:.018,riverPine:.009,sakura:.02,wisteria:.054,blooms:.08,fern:.029,canopy:.022}[id];
    m.customProgramCacheKey=()=>id;
    m.onBeforeCompile=shader=>{
      shader.uniforms.clock=t;shader.uniforms.dusk=night;
      shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float phase=clock*1.44+instanceMatrix[3].z*1.72+instanceMatrix[3].x;
        transformed.x+=(.62*sin(phase+uv.x*3.)+.38*sin(phase*1.64+uv.y*6.))*uv.y*uv.y*${weight.toFixed(4)};
        transformed.z+=.035*sin(uv.x*3.14159)*sin(uv.y*3.14159);
      `);
      shader.fragmentShader='uniform float dusk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb*=mix(vec3(.48,.64,.71),vec3(1.28,1.15,.94),smoothstep(.0,.92,vMapUv.y));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.31,.45,.78),dusk);
      `);
    };
  }
  const rockTint=['#53706d','#636563','#687474','#847268','#516970'];
  for(let start=-48;start<632;start+=48){
    const p=group(scene);pieces.push({start,p});
    const plants={},rocks=stones.map(()=>[]);
    function grove(kind,x,y,s,w,h,yaw,color,roll=0){
      (plants[kind]??=[]).push([x,y,-s,w,h,1,yaw,new T.Color(color),roll]);
    }
    function crag(x,y,s,width,height,depth,c,angle=0){
      const n=~~(R()*stones.length);
      rocks[n].push([x,y,-s,width,height,depth,R()*6,new T.Color(c),angle]);
    }
    for(const side of [-1,1]){
      const k=side;
      mesh(p,bankGeo(k,start,48),shrub);
      for(let i=0;i<42;i++){
        const s=start+R()*48,x=site(s,k)+k*pick(.0,1.54),r=pick(.42,1.83);
        const l=cliffs(s);
        crag(x,.12,s,r,r*pick(.6,1.82)+.58*l,r*1.22,rockTint[~~(R()*5)]);
        const z=x+k*pick(.91,2.1);
        const w=pick(1.14,2.84);
        grove('fern',z,.64,s,w,w*pick(.62,.83),-k*pick(.05,1.3),'#b8d998',pick(-.19,.19));
        if(i%2===0)grove('canopy',z,.76,s+.25,w*1.23,w*.68,-k*pick(.18,1.28),'#84b790');
      }
      for(let i=0;i<52;i++){
        const s=start+R()*48,x=site(s,k)+k*pick(-.52,2.4),w=pick(.68,2.6);
        grove('blooms',x,pick(.086,.67),s,w,w*pick(.46,.88),-k*pick(.25,1.54),i%4?'#fff2c7':'#e4fff0',pick(-.13,.13));
      }
      for(let i=0;i<12;i++){
        const s=start+4*i+R()*2.38,x=site(s,k)+k*pick(4.34,16),l=cliffs(s);
        if(open(s)>.51)continue;
        const height=pick(4,12)+l*2;
        grove('riverPine',x,.69,s,height*pick(1.03,1.51),height,-k*pick(.14,1.34),'#92bfa4',pick(-.19,.19));
        if(l>.17||i%4===1){
          const h=pick(5,11)+l*pick(8,23);
          const z=site(s,k)+k*pick(6.8,19.25);
          crag(z,.3,s,pick(4.4,7.14),h,pick(4.52,7.15),i%2?'#5b6c70':'#72766d',k*.08);
          grove('riverPine',z,h*.72,s,pick(6,12),pick(5,11),-k*pick(.11,1.5),'#b3ccbe');
        }
      }
      // Deliberate gaps for the village, its wharf, and the bridge.
      for(let i=0;i<6;i++){
        const s=start+8*i+R()*2.21;
        if(open(s)>.42)continue;
        const x=site(s,k),h=pick(5.69,10.82);
        if(((i+k)%3===0||s<8)&&cliffs(s)<.84){
          const w=h*pick(1.05,1.33);
          grove('riverWillow',x+k*1.67,pick(.21,.68),s,-w*k,h,-k*pick(.12,.84),'#fff8ce');
        }else if((s<123||s>444||i%4===1)&&cliffs(s)<.54){
          const hue=R()<.38?'#ffc5c2':'#fff0e1';
          crag(x+k*4,.83,s,2.81,3.53,3.46,'#585753');
          for(let j=0;j<3;j++){
            const a=pick(.59,.77);
            grove('sakura',x+k*pick(1.61,5.96),pick(1.46,3.815),s+j*1.51,h*a*1.38,h*a,-k*pick(.08,1.33),hue,pick(-.38,.38));
          }
          if(R()<.5)grove('wisteria',x+k*.5,2.25,s,h*.7,h*.4,-k*pick(.25,.89),'#e4d2fe');
        }else{
          grove('riverPine',x+k*3,.76,s,h*1.2,h,-k*pick(.12,1.14),'#ffffcb');
        }
      }
      for(let j=0;j<9;j++){
        const s=start+j*5.2;
        if(open(s)>.3)continue;
        const l=cliffs(s),d=pick(14,27),x=site(s,k)+k*d;
        const h=pick(9,18)+l*10;
        grove('riverPine',x,1.02,s,h*1.25,h,-k*R(),'#89b5a1');
      }
    }
    for(const [id,list] of Object.entries(plants))instances(p,tile,foliage[id],list);
    rocks.forEach((items,i)=>instances(p,stones[i],stone,items));
  }
  return (s,time)=>{
    t.value=time;night.value=daylight(s);
    for(const {start,p} of pieces)p.visible=start<s+119&&start+48>s-16;
  };
}
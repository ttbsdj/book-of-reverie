import * as T from 'three';
import {V,PI,TAU,mesh,group,bar,ball,noCast,grid,batch,star} from './geometry.js';
import {seeded} from './motion.js';
const {sin,cos,pow,abs}=Math;

// Reefs are built as one indexed mesh. The normals on each of a branch's
// shared rings smooth out the joints, even at the very tips of the antlers.
export function coralGardens(w){
  const rand=seeded(91832),P=[],C=[],I=[];
  const rgb=c=>new T.Color(c);
  function flush(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('color',new T.Float32BufferAttribute(C,3));
    g.setIndex(I);g.computeVertexNormals();
    const plant=mesh(w.scene,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));
    plant.castShadow=false;plant.receiveShadow=true;
    P.length=C.length=I.length=0;
  }
  function stroke(spine,n,base,tip,flatten=1){
    let last;
    for(let j=0;j<spine.length;j++){
      const [x,y,z,r]=spine[j],o=P.length/3;
      const tangent=V(...spine[Math.min(spine.length-1,j+1)]).sub(V(...spine[Math.max(j-1,0)])).normalize();
      const u=V().crossVectors(tangent,last||V(0,0,1)).normalize();
      const v=V().crossVectors(u,tangent).normalize();
      last=v;
      const t=j/(spine.length-1);
      const shade=rgb(base).lerp(rgb(tip),t*t);
      for(let i=0;i<n;i++){
        const pos=V(x,y,z).addScaledVector(u,r*cos(TAU*i/n)).addScaledVector(v,r*flatten*sin(TAU*i/n));
        P.push(pos.x,pos.y,pos.z);C.push(shade.r,shade.g,shade.b);
        if(j>0){
          const a=o+i,b=o+(i+1)%n;
          I.push(a-n,a,b,b,b-n,a-n);
        }
      }
    }
  }
  const palette=[['#fb4465','#ffdfa1'],['#ce294c','#ff6c84'],['#fe7840','#fff195'],['#8839b9','#f592fb'],['#fd655b','#ffd4a0']];
  function antler(x,y,z,h,tint){
    const a=rand()*2-1;
    const arm=(X,Y,Z,size,dir,depth)=>{
      const dx=size*sin(dir)*cos(a),dy=size*cos(dir),dz=size*sin(dir)*sin(a);
      const x1=X+dx+.052*h*(rand()-.5),y1=Y+dy,z1=Z+dz+.107*h*(rand()-.5);
      const r=size*(depth ? .099 : .122);
      stroke([[X,Y,Z,r],[X+dx*.55,Y+dy*.5,Z+dz*.63,r*.79],[x1,y1,z1,r*.79],
        [x1+dx*.079,y1+dy*.079,z1+dz*.079,depth?r*.57:.001]],5,depth?tint[0]:rgb(tint[0]).lerp(rgb(tint[1]),.24),depth?tint[0]:tint[1]);
      if(depth){
        arm(x1,y1,z1,size*.741,dir*.64+rand()*.6-.26,depth-1);
        arm(x1,y1,z1,size*(rand()*.22+.634),dir*.56+(rand()<.5?-1:1)*(.61+rand()*.63),depth-1);
      }
    };
    arm(x,y,z,h*.36,rand()-.5,3);
    for(const k of [-1,1])arm(x,y,z,h*.325,k*(.49+rand()*.71),3);
  }
  function reed(x,y,z,h){
    const count=9+rand()*5;
    for(let i=0;i<count;i++){
      const a=rand()*TAU,L=(.3+rand()*.92)*h,d=(.07+rand()*.66)*h,f=h*(.034+rand()*.057),spine=[];
      for(let j=0;j<=7;j++){
        const s=j/7;
        const bend=d*(.16+pow(s,.84))+.089*sin(a+s*7.2)*h*s;
        spine.push([x+cos(a)*bend+.15*s*h,y+L*s,z+sin(a)*bend,f*(.105+sin(PI*pow(s,.69)))]);
      }
      stroke(spine,4,'#105764',['#54e2c7','#c6d971','#0ed9ac'][i%3],.31);
    }
  }
  function tube(x,y,z,h,c){
    for(let i=0;i<7;i++){
      const a=TAU*i/7;
      const H=h*(.4+rand()*.6),d=cos(a)*H*.51,e=sin(a)*H*.51;
      stroke([[x,y,z,h*.074],[x+d*.72,y+H*.7,z+e*.72,h*.088],[x+d,y+H,z+e,h*.11],
        [x+d,y+H*.99,z+e,h*.079],[x+d*.74,y+H*.735,z+e*.74,.002]],8,c[0],c[1]);
    }
  }
  const rocks=[new T.IcosahedronGeometry(1,0),new T.IcosahedronGeometry(1,1)];
  function cluster(x,y,z,s,interior=false){
    if(interior)w.circle(x,z,.43*s);
    for(let i=-1;i<=1;i++){
      const p=mesh(w.statics,rocks[+!i],['#2a4053','#375868','#275363'][i+1],x+i*.3*s,y+.011,z+sin(i*3)*s);
      p.scale.set(.495*s,(i?.308:.48)*s,.451*s);
      p.rotation.set(rand(),rand(),rand());
    }
    for(let j=0;j<(interior?2:1);j++){
      const a=TAU*rand();
      antler(x+cos(a)*s*.36,y+.211*s,z+sin(a)*s*.35,(.7+rand()*.741)*s,palette[floorChoice()]);
      reed(x+cos(a+2)*s*.58,y,z+sin(a+2)*s*.48,(.46+rand()*.63)*s);
      tube(x+cos(a+4)*s*.51,y+.148*s,z+sin(a+4)*s*.56,(.45+rand()*.433)*s,palette[floorChoice()]);
    }
  }
  const floorChoice=()=>Math.floor(rand()*palette.length);
  for(const k of [-1,1]){
    for(const z of [-7.8,-4.23,-1.41,1.95,4.67,7.98]){
      cluster(5.27*k,-.16,z,.9+rand()*.62,true);
      if(z===-1.41||z===7.98)flush();
    }
    for(const [x,z,s] of [[3.25,1.54,1.167],[3.99,5.24,.735],[3.64,-5.01,.956],[1.86,7.91,.88],[2.57,-8.21,.673]]){
      cluster(k*x,-.107,z,s,true);
    }
    flush();
    for(let i=0;i<8;i++)cluster(k*(6.8+rand()*3.5),-1.97,3.09*(i-4),1.6+rand()*1.55);
    flush();
    for(const [x,z] of [[1.91,-7.92],[2.71,2.26],[4,-1.65],[2.22,6.78]]){
      const a=star(w.statics,'#ff8054',k*x,.018,z,.218,.36,5,.035);a.rotation.set(-PI/2,0,rand()*PI);
      for(let j=0;j<6;j++)ball(w.statics,'#ffe19d',x*k+.058*sin(TAU*j/6),.059,z+.058*cos(TAU*j/6),.013,.012,.013,6);
    }
  }
}

function school(w){
  const s=group(),rnd=seeded(141);
  const gold='#ffbd45';
  ball(s,gold,.016,0,0,.23,.115,.058,11);
  for(const k of [-1,1]){
    ball(s,'#fff1a2',.11,.017,k*.039,.026,.026,.014,8);
    ball(s,'#1b2033',.114,.017,k*.049,.018,.018,.009,7);
    ball(s,'#ff7237',-.229,.047*k,0,.118,.043,.01,7).rotation.z=-k*.54;
    const fin=ball(s,'#fff3ba',0,-.018,.068*k,.083,.032,.01,7);
    fin.rotation.set(0,k*.4,.25);
    ball(s,'#ff8132',-.026,k*.093,0,.107,.042,.013,7).rotation.z=k*.23;
  }
  batch(s);
  const template=s.children.find(v=>v.isMesh);
  const m=template.material.clone(),time={value:0};
  m.onBeforeCompile=shader=>{
    shader.uniforms.time=time;
    shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float stripe=abs(position.x+.22*position.y+.023);
      if(vColor.r>.8 && vColor.g>.39 && vColor.b<.098 && abs(stripe-.054)<.028){
        vColor=vec3(1.,.96,.76);
      }
      transformed.z+=max(0.,.121-position.x)*.246*sin(time*8.+float(gl_InstanceID)*6.9+position.x*7.);
    `);
  };
  const swarm=new T.InstancedMesh(template.geometry,m,52),at=new T.Object3D(),data=[];
  for(let i=0;i<swarm.count;i++)data.push([rnd(),rnd(),rnd(),rnd()]);
  const tick=t=>{
    time.value=t;
    for(let i=0;i<data.length;i++){
      const [a,b,c,d]=data[i];
      const squad=Math.floor(i/13);
      const u=t*(squad%2 ? .091 : -.08)+.48*(a-.5)+squad*PI/2+.31;
      const radius=8.62+1.9*c;
      at.position.set(sin(u)*radius,[3.27,1.59,4.53,2.31][squad]+(b-.5)*1.47+.156*sin(t*.85+i),.39-(radius+1.8)*cos(u));
      at.rotation.set(.112*sin(t+i),-u+(squad%2?0:PI)+.109*sin(i+t*1.16),.051*sin(t+i));
      at.scale.setScalar(.64+.73*d);at.updateMatrix();
      swarm.setMatrixAt(i,at.matrix);
    }
    swarm.instanceMatrix.needsUpdate=true;
  };
  swarm.frustumCulled=false;w.scene.add(swarm);w.updates.push(tick);tick(0);
}

function manta(w){
  const ray=group(w.scene);
  const clock={value:0};
  // The wing's leading and trailing edges sweep back at different rates.
  const wing=grid(52,16,(u,v)=>{
    const x=2*u-1,a=abs(x),q=pow(a,.55);
    const z=-1.16+1.4*a+(2.63-1.38*q-1.235*a)*v;
    const y=sin(PI*v)*.285*pow(1-a,4)+.062*sin(TAU*v)*(1-a);
    const c=new T.Color(a<.38&&abs(v-.39)<.046?'#86d4de':v<.11?'#40a9c8':'#154877');
    return [x*2.69,y,z,u,v,c.toArray()];
  });
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.482});
  material.onBeforeCompile=shader=>{
    shader.uniforms.time=clock;
    shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float a=abs(position.x);
      transformed.y+=a*a*.154*sin(time*1.46-.86*a-position.z*.74);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.83,.88),.69);
    `);
  };
  mesh(ray,wing,material);
  ball(ray,'#245784',0,0,.045,.37,.204,1.163,20);
  ball(ray,'#add4ce',0,-.063,.018,.348,.178,1.05,18);
  for(const k of [-1,1]){
    const horn=ball(ray,'#317ea8',k*.278,.032,-.959,.083,.102,.352);
    horn.rotation.y=-k*.283;
    ball(ray,'#152538',k*.28,.06,-.644,.064,.056,.04);
  }
  bar(ray,'#234764',[0,.018,1.045],[0,.11,3.31],.049,.006);
  noCast(ray);
  const tick=t=>{
    clock.value=t;
    const u=t*.067-.53;
    ray.position.set(10.069*sin(u),5.89+.67*sin(u*2),-11.73*cos(u)-.43);
    ray.rotation.set(.086*cos(1.349*t),-PI/2-u,.211+.064*sin(t*1.46),'YXZ');
    ray.scale.setScalar(1.31);
  };
  w.updates.push(tick);tick(0);
}
export function seaLife(w){school(w);manta(w);}

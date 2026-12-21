import * as T from 'three';
import {V,PI,TAU,mesh,group,bar,ball,noCast,grid,batch} from './geometry.js';
import {seeded,smooth} from './motion.js';
const {sin,cos,pow,abs}=Math;

// Spatial batches allow frustum culling without issuing a draw per colony.
// The bend attribute is zero along the rocks, gradually increasing at leaf tips.
export function coralGardens(w,coast=null){
  const rand=seeded(91832),P=[],C=[],I=[],B=[];
  const rgb=c=>new T.Color(c);
  const time={value:0};
  w.updates.push(t=>{time.value=t;});
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.reefTime=time;
    shader.vertexShader='uniform float reefTime;attribute float bend;varying vec3 place;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      place=position;
      float surge=sin(reefTime*1.33+position.x*1.2+position.z*.84+position.y*2.);
      transformed.x+=bend*surge;
      transformed.z+=.48*bend*sin(position.y*3.+position.x+reefTime*.79);
    `);
    shader.fragmentShader='uniform float reefTime;varying vec3 place;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=place.xz+place.y*vec2(.59,.46);
      vec3 grain=place*142.;
      float polyp=sin(grain.x+cos(grain.y*.37))*cos(grain.z+sin(grain.x*.7))*sin(grain.y);
      float fine=1.-smoothstep(3.,8.,length(vViewPosition));
      float caustic=sin(11.*p.x+sin(8.*p.y+reefTime*.66)*2.+reefTime*.52);
      float ripple=sin(6.*p.y-reefTime*.6+sin(p.x*5.)*1.64);
      float net=smoothstep(.51,1.,caustic*ripple);
      diffuseColor.rgb*=(.86+.17*polyp*fine+.067*ripple)+vec3(.34,.54,.74)*net;
      diffuseColor.rgb+=.021*max(0.,polyp)*fine;
    `);
  };
  function flush(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('color',new T.Float32BufferAttribute(C,3));
    g.setAttribute('bend',new T.Float32BufferAttribute(B,1));
    g.setIndex(I);g.computeVertexNormals();
    const plant=mesh(w.scene,g,material);
    plant.castShadow=false;plant.receiveShadow=true;
    P.length=C.length=I.length=B.length=0;
  }
  function vertex(x,y,z,c,bend=0){
    P.push(x,y,z);C.push(c.r,c.g,c.b);B.push(bend);
  }
  function join(n,loop=true){
    const o=P.length/3-n;
    for(let i=0;i<(loop?n:n-1);i++){
      const a=o+i,b=o+(i+1)%n;
      I.push(a-n,a,b,b,b-n,a-n);
    }
  }
  function stroke(spine,n,base,tip){
    let last;
    for(let j=0;j<spine.length;j++){
      const [x,y,z,r]=spine[j];
      const tangent=V(...spine[Math.min(spine.length-1,j+1)]).sub(V(...spine[Math.max(j-1,0)])).normalize();
      const u=V().crossVectors(tangent,last||V(0,0,1)).normalize();
      const v=V().crossVectors(u,tangent).normalize();
      last=v;
      const t=j/(spine.length-1);
      const shade=rgb(base).lerp(rgb(tip),t*t*t);
      for(let i=0;i<n;i++){
        const pos=V(x,y,z).addScaledVector(u,r*cos(TAU*i/n)).addScaledVector(v,r*sin(TAU*i/n));
        vertex(pos.x,pos.y,pos.z,shade);
      }
      if(j)join(n);
    }
  }
  const palette=[['#bc4860','#ffce94'],['#b94866','#ffb4a8'],['#d97132','#ffdb81'],['#7551ae','#ecadfa'],['#eb6663','#ffd6b8']];
  function antler(x,y,z,h,tint){
    const a=rand()*2-1;
    function shoot(X,Y,Z,size,dir,depth){
      const r=size*(depth?.125:.105),spine=[];
      const bend=rand()*.56-.28,twist=rand()-.5;
      for(let j=0;j<=6;j++){
        const t=j<5?j*.22:j===5?.972:1;
        const dx=size*(sin(dir)*t+sin(PI*t)*bend*.36);
        const dy=size*(cos(dir)*t+.21*t*t);
        const dz=size*(sin(PI*t)*.082+t*twist*.32);
        spine.push([X+cos(a)*dx-sin(a)*dz,Y+dy,Z+sin(a)*dx+cos(a)*dz,
          r*(j<5?1.-.39*t:j===5?.45:.003)]);
      }
      const base=rgb(tint[0]).lerp(rgb(tint[1]),depth?.031:.29);
      stroke(spine,6,base,tint[1]);
      if(depth){
        for(const k of [-1,1]){
          const [u,v,w]=spine[k<0?2:4];
          shoot(u,v,w,size*(rand()*.22+.54),dir*.54+k*(.23+rand()*.89),depth-1);
        }
      }
    }
    for(const k of [-1,0,1])shoot(x,y,z,h*(.42+.15*rand()),k*(.61+rand()*.62)+rand()*.31-.16,2);
  }
  function reed(x,y,z,h){
    for(let i=0;i<16;i++){
      const a=rand()*TAU,L=(.4+rand()*.87)*h,d=(.12+rand()*.46)*h,f=h*(.036+rand()*.047);
      const tint=['#76d5ae','#d3d98c','#40bfab','#188f99'][i%4];
      for(let j=0;j<=10;j++){
        const s=j/10;
        const bend=d*(.09+pow(s,.78))+.107*sin(a+s*7.2)*h*s;
        const twist=a+s*3.9;
        const width=f*(.016+sin(PI*pow(s,.75)))*(1+.21*sin(a+s*21.));
        for(const k of [-1,0,1]){
          const c=rgb('#0b374b').lerp(rgb(tint),s*s*.8+.17*s).multiplyScalar(k?.74:1.15);
          vertex(x+cos(a)*bend+.15*s*h+width*(k*sin(twist)+.29*abs(k)*cos(twist)),
            y+L*s,z+sin(a)*bend+width*(k*cos(twist)-.29*abs(k)*sin(twist)),c,.128*h*s*s);
        }
        if(j)join(3,false);
      }
    }
  }
  // Each family of whorled plates grows out of a common base. The ridges
  // follow the scalloped rim so the underside and lip read as one shell.
  function plates(x,y,z,h,c){
    const count=4+Math.floor(rand()*5);
    for(let l=0;l<count;l++){
      const a=2.4*l,step=l/count,R=h*(.34+rand()*.19)*(1.-.53*step),seed=TAU*rand();
      const X=x+cos(a)*R*.73,Z=z+sin(a)*R*.73;
      for(let j=0;j<6;j++){
        const r=[.02,.56,.941,1,.78,.016][j];
        const elevation=[-.34,-.18,.07,.18,.107,-.127][j];
        const tint=rgb(c[0]).lerp(rgb(c[1]),[.018,.049,.19,.93,.45,.076][j]);
        for(let i=0;i<34;i++){
          const u=i*TAU/34,s=sin(u*5+seed)*.082+cos(u*11)*.023;
          const rr=r*R*(1.+s*.67+sin(u*3.-seed)*.13);
          const color=tint.clone().multiplyScalar((.94+.19*cos(u*11))*(.73+.61*step));
          vertex(X+cos(u)*rr,y+h*(.17+.61*step)+elevation*R+rr*(s+.33*cos(u-a)+.12*sin(u*3+seed)),Z+sin(u)*rr,color);
        }
        if(j)join(34);
      }
    }
  }
  function tube(x,y,z,h,c){
    for(let i=0;i<7;i++){
      const a=TAU*i/7;
      const H=h*(.35+rand()*.71),d=cos(a)*H*.53,e=sin(a)*H*.53;
      for(let j=0;j<7;j++){
        const t=[0,.44,.91,.99,1,.91,.58][j],R=h*[.059,.094,.11,.129,.097,.081,.028][j];
        const tint=rgb(c[0]).lerp(rgb(c[1]),[0,.15,.48,.94,.79,.1,.01][j]).multiplyScalar(j>4?.23:.85);
        for(let k=0;k<10;k++){
          const u=k*TAU/10;
          vertex(x+d*t*t+R*cos(u),y+H*t-R*.5*cos(u-a),z+e*t*t+R*sin(u),tint);
        }
        if(j)join(10);
      }
    }
  }
  function cluster(x,y,z,s,interior=false){
    if(interior)w.circle(x,z,.43*s);
    for(let i=-1;i<=1;i++){
      const xr=x+i*.32*s,zr=z+sin(i*3)*s,seed=rand()*TAU;
      for(let j=0;j<6;j++){
        const r=cos(j*.314)*(i?.42:.54)*s;
        const tint=rgb('#112334').lerp(rgb('#397776'),j*.19);
        for(let k=0;k<13;k++){
          const a=k*TAU/13;
          const rr=r*(1.+.15*sin(a*4+seed)+.055*sin(a*7+j));
          vertex(xr+cos(a)*rr,y+sin(j*.314)*(i?.32:.46)*s+rr*.079*cos(a*3),zr+sin(a)*rr,
            tint.clone().multiplyScalar(.62+rand()*.53));
        }
        if(j)join(13);
      }
    }
    const a=rand()*TAU,pick=floorChoice();
    antler(x+cos(a)*s*.27,y+.231*s,z+sin(a)*s*.27,(1.09+rand()*.54)*s,palette[pick]);
    reed(x+cos(a+1.72)*s*.51,y,z+sin(a+1.72)*s*.46,(.75+rand()*.74)*s);
    const b=a+4.51;
    tube(x+cos(b)*s*.46,y+.12*s,z+sin(b)*s*.43,(.43+rand()*.37)*s,palette[(pick+2)%5]);
    const side=x<0?1:-1;
    plates(x+side*.22*s,y+.147*s,z+.27*s,(.59+rand()*.37)*s,palette[(pick+4)%5]);
    if(interior)reed(x+cos(a+3.4)*s*.54,y,z+sin(a+3.4)*s*.56,(.45+rand()*.69)*s);
  }
  function starfish(x,z){
    const angle=TAU*rand();
    for(let i=0;i<5;i++){
      const a=angle+i*TAU/5;
      const spine=[];
      for(let j=0;j<=7;j++){
        const t=j/7,d=.216*t,u=a+.17*sin(t*3.14);
        const X=x+d*sin(u),Z=z+d*cos(u),r=.046*(1.-t*.68-.314*t**7);
        spine.push([X,.026-.011*t,Z,r]);
        if(j<7)ball(w.statics,'#ffe4ac',X,.027-.011*t+r,Z,.006,.006,.006,5);
      }
      stroke(spine,7,'#fc6339','#ffb85a');
    }
  }
  const floorChoice=()=>Math.floor(rand()*palette.length);
  if(coast){
    const [x,z]=coast;
    for(const side of [-1,1]){
      for(let i=-4;i<=4;i++){
        cluster(side*(x+.718+rand()*1.33),-.52,i*z*.255,1.031+rand()*1.11);
        if(i%3===1)flush();
      }
      flush();
      for(let i=-3;i<=3;i++){
        if(i===0)continue;
        cluster(x*i*.263,-.288,side*(z+.668+rand()*.727),.871+rand());
      }
      for(let i=0;i<6;i++)starfish(side*(x-.49-rand()*1.191),(.5-rand())*z*1.73);
      flush();
    }
    return;
  }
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
    for(const [x,z] of [[1.91,-7.92],[2.71,2.26],[4,-1.65],[2.22,6.78]])starfish(k*x,z);
    flush();
  }
}

function school(w){
  const s=group(),rnd=seeded(141);
  const paint=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.49});
  // A tapered flank, forked tail and separate dorsal and pelvic fins. Colour
  // and lateral flex are evaluated per fish, while all shoals share a draw.
  mesh(s,grid(16,12,(u,v)=>{
    const q=sin(u*PI)**.64*(.36+.87*u),theta=v*TAU;
    const color=new T.Color('#ed862f').lerp(new T.Color('#fff0b0'),.5-.42*cos(theta));
    return [.46*u-.218,.122*q*cos(theta),.053*q*sin(theta),u,v,color.toArray()];
  }),paint);
  mesh(s,grid(4,10,(u,v)=>{
    const a=2*v-1;
    const c=new T.Color('#ffaa39').lerp(new T.Color('#c64524'),u*u);
    return [-.176-u*(.089+.061*a*a),a*(.025+.093*u),.009*sin(PI*u),u,v,c.toArray()];
  }),paint);
  for(const k of [-1,1]){
    mesh(s,grid(8,3,(u,v)=>{
      const c=new T.Color('#f4af39').lerp(new T.Color('#e56334'),v*v);
      return [.113-.249*u-.048*v,k*(.073+.035*sin(PI*u)+v*.051*sin(PI*u*1.23)),0,u,v,c.toArray()];
    }),paint);
    mesh(s,grid(5,2,(u,v)=>[.081-u*.136,-.018-.048*u+.049*(v-.5)*sin(PI*u),k*(.046+.061*u),u,v,[1.,.66,.18]]),paint);
    const eye=ball(s,paint,.154,.03,k*.044,.018,.018,.008,7);
    eye.geometry=eye.geometry.clone();
    const black=new Float32Array(eye.geometry.attributes.position.count*3).fill(.008);
    eye.geometry.setAttribute('color',new T.BufferAttribute(black,3));
  }
  batch(s);
  const template=s.children.find(v=>v.isMesh);
  const m=template.material.clone(),time={value:0};
  m.onBeforeCompile=shader=>{
    shader.uniforms.time=time;
    shader.vertexShader='uniform float time;varying vec3 flank;varying float species;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      flank=position;
      species=mod(floor(float(gl_InstanceID)/13.),2.);
      transformed.z+=max(0.,.121-position.x)*.22*sin(time*8.+float(gl_InstanceID)*6.9+position.x*7.);
    `);
    shader.fragmentShader='varying vec3 flank;varying float species;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(diffuseColor.r>.025){
        float band=abs(abs(flank.x-.27*flank.y*flank.y-.039)-.081);
        if(species>.5){
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.025,.28,.51),smoothstep(-.2,-.13,flank.x));
          diffuseColor.rgb+=vec3(.05,.52,.54)*(1.-smoothstep(.0,.018,abs(flank.y-.027)));
        }else if(band<.035&&abs(flank.z)<.058){
          diffuseColor.rgb=mix(vec3(.96,.89,.72),vec3(.075,.03,.046),smoothstep(.017,.031,band));
        }
      }
    `);
  };
  const swarm=new T.InstancedMesh(template.geometry,m,52),at=new T.Object3D(),data=[];
  for(let i=0;i<swarm.count;i++)data.push([rnd(),rnd(),rnd(),rnd()]);
  // The inner lane curves around the columns and keeps the central gate clear.
  function lane(u,c){
    const x=7.19+(3.72+.77*c)*cos(u);
    return x+smooth(-cos(u)/.67)*(2.21+.73*c-x);
  }
  const tick=t=>{
    time.value=t;
    for(let i=0;i<data.length;i++){
      const [a,b,c,d]=data[i];
      const squad=Math.floor(i/13),side=squad<2?-1:1;
      const u=t*(.098+.009*squad)+.61*(a-.5)+squad*2.86+.39;
      const x=side*lane(u,c),z=10.83*sin(u);
      const dx=side*(lane(u+.01,c)-lane(u-.01,c))/.02;
      const h=[2.43,3.92,2.61,4.32][squad]+(b-.5)*1.29+.55*cos(u*3.)+.119*sin(t*.85+i);
      at.position.set(x,h,z);
      at.rotation.set(.112*sin(t+i),Math.atan2(-10.83*cos(u),dx)+.109*sin(i+t*1.16),.086*sin(t+i),'YXZ');
      at.scale.setScalar(.64+.64*d);at.updateMatrix();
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
    const u=t*.067-1.37;
    ray.position.set(10.069*sin(u),6.21+4.93*pow(Math.max(0,cos(u)),4),-11.73*cos(u)-.43);
    ray.rotation.set(.086*cos(1.349*t),-PI/2-u,.211+.064*sin(t*1.46),'YXZ');
    ray.scale.setScalar(1.31);
  };
  w.updates.push(tick);tick(0);
}
export function seaLife(w){school(w);manta(w);}

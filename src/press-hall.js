import {bindingHall} from './printworks.js';
import * as T from 'three';
import {group,box,bar,curve,ring,cyl,ball,lit,plane,star,point,PI,TAU,batch,tex,mat,grid,mesh} from './geometry.js';
import {inscription} from './scenery.js';
import {lantern,lights,flurry} from './folio-world.js';
import {skyDome} from './folio-sky.js';
import {paperGirl} from './stage-props.js';
import {seeded} from './motion.js';

function aquarium(w){
  // Sunlit caustics on the underside of the sea above the station.
  const water=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0},marine:{value:tex.oceanlight}},
    vertexShader:`varying vec3 world;varying vec2 chart;
    void main(){chart=uv;world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`
    varying vec3 world;varying vec2 chart;uniform float clock;uniform sampler2D marine;
    void main(){
      vec2 uv=world.xz*vec2(.4,.27);
      vec2 p=uv;
      float f=.0;
      for(int i=0;i<5;i++){
        float n=float(i)+1.;
        p+=vec2(cos(p.y*n*1.4+clock*.282),sin(p.x*n+.3*clock))*.29;
        f+=sin(p.x*(n+.46)+.334*clock+sin(p.y*n))*cos(p.y*(n+.71)-.282*clock)/n;
      }
      vec3 c=texture2D(marine,chart).rgb;
      float caustic=pow(1.-abs(sin(f*5.724)),8.);
      c=c*(1.27+caustic*.54)+vec3(.072,.141,.096)*caustic;
      c+=vec3(.021,.119,.137)*max(0.,f)*.41;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const roof=mesh(w.scene,grid(72,16,(u,v)=>{
    const a=PI*u;
    return [-8.066*Math.cos(a),5.31+4.629*Math.sin(a),9.941-19.882*v,u,v];
  }),water);roof.castShadow=roof.receiveShadow=false;
  for(const z of [-9.888,9.888]){
    const end=mesh(w.scene,grid(60,2,(u,v)=>[(u-.5)*16.38,5.393+v*4.808*Math.sqrt(Math.max(0.,1-(2*u-1)**2)),z,u,.076+v*.66]),water);
    end.castShadow=end.receiveShadow=false;
  }
  const rand=seeded(15),shoal=[];
  for(let i=0;i<48;i++){
    const a=group(w.scene,0,8.743+rand()*.72,rand()*22-11);
    const color=lit(i%6===0?'#ecb66e':'#1b5563');
    ball(a,color,0,0,0,.343,.133,.118,8);
    for(const s of [-1,1])ball(a,color,-.348,.018,s*.072,.101,.056,.039,7).rotation.y=s*.351;
    a.scale.setScalar(.48+rand()*.724);batch(a);
    shoal.push([a,rand()*30,.223+.312*rand()]);
  }
  w.updates.push(t=>{
    water.uniforms.clock.value=t;
    for(let i=0;i<shoal.length;i++){
      const [a,offset,v]=shoal[i];a.position.x=(t*v+offset)%14-7;a.position.y=5.888+2.567*Math.sqrt(Math.max(0,1-(a.position.x/7)**2))+.153*Math.sin(t*.471+i);a.rotation.y=.38*Math.sin(t*1.52+i);
    }
  });
}

export function printHall(w){
  lights(w,'#dff6ff','#ffbb87','#ffe9b7',[-17,16,-8],1.124);
  w.scene.environmentIntensity=.301;w.scene.fog=new T.FogExp2('#14404c',.015);
  skyDome(w);aquarium(w);bindingHall(w);
  flurry(w,{width:16,top:8,count:761,size:.067,color:'#ffe7af',speed:.123,drift:.59});
  const a=w.statics,cream=lit('#ffdf92',1.94),segments=[-7.26,-3.865,-.47,2.925,6.32];
  const floor=tex.timber.clone();floor.repeat.set(5,7);
  plane(a,mat('#c7a08b',{map:floor,roughness:.369}),0,-.009,0,16.864,18.954,-PI/2);
  for(const z of [-8.223,-3.49,3.076,7.854])for(let s of [-1,1])
    box(a,'gold',0,.004,z+s*.093,16.233,.016,.033);
  for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
    const x=i*3.137;
    if(!i)continue;
    for(let k=0;k<2;k++)ring(a,k?'antique':'gold',x,.011,5.457-j*3.61,.631-k*.104,.012,PI/2);
    star(a,'gold',x,.018,5.457-j*3.61,.317,.38,8).rotation.x=-PI/2;
  }
  for(const s of [-1,1]){
    const x=7.638*s;
    box(a,'marine',x,1.017,0,.377,2.048,19.1);
    box(a,'gold',x,1.981,0,.462,.116,19.1);
    box(a,'marine',x,5.617,0,.514,.314,19.1);
    for(const z of segments){
      const wall=group(a,x,2,z+1.62,-s*PI/2);
      for(let k of [-1,0,1]){
        plane(wall,lit(k===0?'#fffaff':'#8bc8cf',1.126,{map:tex.oceanlight}),k*.964,1.772,.05,.943,3.59);
        for(let y of [.562,1.616,2.584])box(wall,'marine',k*.964,y,.154,1.072,.056,.063);
        box(wall,'gold',k*.964,1.772,.15,.039,3.648,.06);
      }
    }
  }
  for(const z of segments){
    for(const s of [-1,1]){
      const x=7.088*s;
      const col=group(a,x,0,z);
      cyl(col,'teal',0,2.873,0,.192,5.792,.225,12);
      cyl(col,'marine',0,.568,0,.265,1.192,.413,12);
      for(const [y,r] of [[.176,.414],[.293,.391],[1.123,.31],[1.231,.243],[5.239,.251],[5.416,.321],[5.579,.41]])cyl(col,'gold',0,y,0,r,.121,r,12);
      curve(col,'antique',[[0,2.361,0],[-s*.243,2.719,0],[-s*.636,2.767,0]],.032);
      lantern(col,-s*.619,2.379,0,1.16);
      w.circle(x,z,.428);
    }
    for(const dy of [-.11,.181]){
      const arc=Array.from({length:31},(_,i)=>[7.081*Math.cos(PI*i/30),5.525+3.109*Math.sin(PI*i/30)+dy,z]);
      curve(a,dy<0?'teal':'gold',arc,dy<0?.157:.061,48);
    }
    for(let i=2;i<19;i++){
      const k=PI*i/20;
      ball(a,cream,7.084*Math.cos(k),5.251+3.109*Math.sin(k),z,.062,.081,.062,7);
    }
    bar(a,'antique',[-7.098,5.421,z],[7.098,5.421,z],.041);
  }
  for(let i=-2;i<=2;i++)box(a,'antique',i*2.52,8.673-Math.abs(i)**2*.236,0,.095,.081,19.73);
  const rand=seeded(8038);
  for(let j=0;j<3;j++){
    const z=5.854-5.112*j;
    const line=u=>[(u-.5)*14.582,5.586-.772*Math.sin(u*PI),z+.14*Math.sin(u*TAU)];
    curve(a,'antique',Array.from({length:21},(_,i)=>line(i/20)),.016);
    for(let n=0;n<14;n++){
      const [x,y,h]=line((n+.5)/14);
      if(!j&&Math.abs(x)<2.89)continue;
      const p=group(w.scene,x,y,h,rand()*.4-.2);
      box(p,'walnut',0,0,0,.072,.193,.067);
      if(n%3===1){
        const girl=paperGirl(p,0,-.907,0);girl.scale.setScalar(.566);
      }else{
        box(p,'sheet',0,-.481,0,.638,.851,.012);
        for(let i=0;i<7;i++)box(p,i===1?'#ad4138':'#6d6c57',0,-.257-i*.062,.009,.412+rand()*.14,.016,.008);
        box(p,'gold',0,-.78,.009,.249,.034,.008);
      }
      batch(p);w.updates.push(t=>p.rotation.x=Math.sin(t*1.35+n)*.157);
    }
  }
  for(const z of [-8.879,8.913]){
    const back=group(a,0,0,z,z>0?PI:0);
    if(z>0)box(back,'teal',0,2.721,0,15.533,5.534,.399);
    else{
      for(const sign of [-1,1])box(back,'teal',sign*5.411,2.721,0,4.731,5.534,.399);
      box(back,'teal',0,4.594,0,6.126,1.952,.399);
    }
    for(let x=-6;x<=6;x+=2){
      if(z>0||Math.abs(x)>2){
        box(back,'cherry',x,2.582,.229,1.978,4.901,.142);
        for(let dx of [-.754,.761])box(back,'gold',x+dx,2.751,.309,.043,5.424,.094);
      }
      ring(back,'gold',x,4.374,.411,.49,.052);
      cyl(back,lit('#a4ddd3',1.05),x,4.374,.387,.45,.057,.45,40).rotation.x=PI/2;
      if(z>0)for(let i=-1;i<=1;i++)box(back,'walnut',x,1.739+i*.685,.331,1.335,.524,.055);
    }
    box(back,'marine',0,5.537,.087,15.872,.409,.862);
    for(const s of [-1,1])box(back,'gold',0,5.531+s*.213,.524,15.878,.041,.083);
    if(z>0)inscription(back,'旧 港 印 刷 所　·　校 样 间',0,3.566,.389,6.224,.706);
  }
  point(w.scene,'#ffbb6d',13.89,9.5,1,3.011,3.73);
  point(w.scene,'#7efaea',21.17,11.47,0,5.853,.182);
  point(w.scene,'#ffbb6d',10.2,7.6,-3.81,2.699,-2.26);
  point(w.scene,'#86ffed',10.84,6.915,0,3.83,-6.47);
}

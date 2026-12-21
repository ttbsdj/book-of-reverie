import * as T from 'three';
import {PI,TAU,V,group,grid,mesh,mat,lit,box,bar,ball,ring,cyl,star,curve,lathe,shade,glow,plane,batch,noCast} from './geometry.js';
import {fire,aqua,indigo,lagoon,porcelain} from './sea-world.js';
import {seeded,range,clamp} from './motion.js';
const {sin,cos,abs,hypot,sqrt,pow}=Math;

export function atoll(w,tex,{ruin=true,carpet=true,crown=true}={}){
  const [X,Z]=w.limits,p=w.statics,rnd=seeded(116);
  const rock=tex.tile('#7baeb3'),slate=tex.tile('#28657c'),mosaic=tex.tile('#185063');
  box(p,slate,0,-.34,0,X*2+.362,.592,Z*2+.285);
  const nx=Math.ceil(X*1.23),nz=Math.ceil(Z*1.22),dx=X*2/nx,dz=Z*2/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=-X+(i+.5)*dx,z=-Z+(j+.5)*dz;
    const block=box(p,(i===0||j===0||i===nx-1||j===nz-1)?mosaic:(i+2*j)%7?rock:slate,x,-.061,z,dx-.02,.113,dz-.016);
    if(carpet&&abs(x)<1.81)box(p,slate,x,-.017,z,dx-.021,.038,dz-.016);
  }
  for(const s of [-1,1]){
    box(p,'gold',s*(X-.132),.004,0,.042,.021,2*Z);
    box(p,'gold',0,.004,s*(Z-.098),X*2,.024,.041);
    if(carpet){
      for(const x of [1.584,1.673,2.113])box(p,'antique',s*x,.007,0,.034,.011,2*Z-.174);
      for(let i=0;i<11;i++)plane(p,tex.frieze,s*1.88,.015,(i-5)*Z*2/11,Z*2/11-.016,.296,-PI/2,s*PI/2);
    }
    for(let j=-3;j<=3;j++){
      const g=group(p,s*(X+.192),0,j*Z*.321);
      if(crown){
        const h=7.618;
        const base=group(g,0,0,0,PI/2);
        lathe(base,rock,0,0,0,[[.677,-.345],[.671,.112],[.535,.243],[.531,.457],[.363,.553],[.276,h-.679],[.573,h-.428],[.611,h]],12);
        for(const y of [.097,.227,.553,1.131,h-.726,h-.472,h-.206,h])ring(base,'antique',0,y,0,y>h-.7?.586:y<.54?.61:.373,.032,PI/2);
        for(let i=0;i<6;i++){
          const t=TAU*i/6;
          bar(base,'gold',[.368*cos(t),.645,.368*sin(t)],[.284*cos(t),h-.688,.284*sin(t)],.012);
        }
        if(j<3){
          const r=Z*.1605;
          const g1=group(base,-r,h-.18,0);
          for(const [m,t] of [[slate,.193],['gold',.034],[fire,.019]]){
            const a=ring(g1,m,0,0,0,m===slate?r:m==='gold'?r+.195:r-.195,t,0,0,PI,30);
            a.scale.y=1.332;
          }
          bar(g1,'gold',[0,.21,0],[0,r*1.336,0],.018);
          star(g1,fire,0,.072,0,.252,.332,6);
        }
        ball(base,fire,0,h+.193,0,.116,.254,.116);
        w.circle(s*(X+.192),j*Z*.321,.393);
      }else{
        cyl(g,slate,0,.288,0,.092,.611,.144,10);
        ball(g,fire,0,.654,0,.077);
        if(j<3)curve(g,'antique',[[0,.512,0],[0,.203,Z*.158],[0,.512,Z*.321]],.025,10);
      }
    }
  }
  if(!ruin)return;
  const far=group(w.scene),deep=mat('#22536b',{roughness:.94});
  for(let j=0;j<41;j++){
    const a=j*2.396,r=14.861+rnd()*19.76;
    const x=cos(a)*r,z=sin(a)*r,base=group(far,x,-5.35,z,a);
    const h=4.57+rnd()*10.21,size=.618+rnd()*2.09;
    const geo=new T.IcosahedronGeometry(1,1);
    mesh(base,geo,deep,0,-3.615,0).scale.set(size*1.783,6.51,size*1.687);
    cyl(base,'#255a71',0,h*.5,0,size*.883,h,size,9);
    for(const y of [h-1.672,h-.197])cyl(base,'#316a7c',0,y,0,size*1.08,.177,size*1.09,9);
    const roof=ball(base,'#1a4964',0,h-.022,0,size*.874,size*1.054,size*.874,11);
    cyl(base,'antique',0,h+size,0,.023,1.557,.123,7);
    ball(base,aqua,0,h+size+.817,0,.064,.146,.064);
    for(let i=0;i<9;i++){
      const k=group(base,0,h-.943,0,i*TAU/9);
      box(k,i%4?fire:aqua,0,0,size*.867,.17,.765,.109);
      ball(k,i%4?fire:aqua,0,.338,size*.867,.085,.16,.054,8);
    }
  }
  noCast(batch(far));box(p,deep,0,-5.192,0,105,1.093,105);
}

export function jellyfish(parent,tint='#92ebff',seed=0,smile=false){
  const root=group(parent);
  const bell=group(root);
  const dome=grid(40,16,(u,v)=>{
    const a=u*TAU,b=(1-v)*PI*.542;
    const radius=sin(b)*(.487+.018*cos(9*a)*(1-v));
    return [radius*cos(a),.425*cos(b)+.049*sin(9*a)*(1-v)**4,radius*sin(a)];
  });
  const glass=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{c:{value:new T.Color(tint)}},
    vertexShader:`varying vec3 n,d;varying vec2 v;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.xyz;n=normalMatrix*normal;v=uv;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 n,d;varying vec2 v;uniform vec3 c;
      void main(){
        float rim=pow(1.-abs(dot(normalize(d),normalize(n))),2.6);
        float vein=pow(max(.0,cos(v.x*56.5487)),17.)*(1.-v.y);
        float light=.238+.433*vein+rim+.26*v.y;
        gl_FragColor=vec4(c*(.76+1.333*light)+vec3(.82,.98,1.)*light*.469,min(.961,.278+light*.51));
        #include <colorspace_fragment>
      }`
  });
  mesh(bell,dome,glass);
  const flare=lit(tint,1.251,{transparent:true,opacity:.82,depthWrite:false});
  ring(bell,flare,0,-.047,0,.474,.021,PI/2);
  ball(bell,lit(tint,1.11,{transparent:true,opacity:.596,depthWrite:false}),0,.065,0,.326,.202,.331);
  const inner=glow(root,0,.083,0,1.658,tint,.466);
  const tendrils=group(root),tm={value:0};
  for(let j=0;j<12;j++){
    const a=j*TAU/12,L=.696+.627*(.5+.5*cos(j*37.13+seed));
    curve(tendrils,flare,Array.from({length:11},(_,i)=>{
      const d=i/10,r=.326+.059*cos(j*2.601+d*6.157);
      return [cos(a)*r+.036*sin(9*d+a),-.057-d*L,sin(a)*r+.054*sin(a+10*d)];
    }),j%3?.013:.024,12,false,5);
    ball(bell,flare,.416*sin(a),-.041,.416*cos(a),.057,.119,.057,7);
  }
  batch(tendrils);
  for(const strand of tendrils.children){
    strand.material=flare.clone();
    strand.material.onBeforeCompile=s=>{
      s.uniforms.swim=tm;
      s.vertexShader='uniform float swim;\n'+s.vertexShader.replace('#include <begin_vertex>',[
        '#include <begin_vertex>',
        'float w=max(0.,-position.y);transformed.x+=w*(.143*sin(swim+w*4.+position.z*4.)+.069*sin(swim*.55));',
        'transformed.z+=w*.081*cos(swim+position.x*4.+w*3.1);'
      ].join('\n'));
    };
  }
  if(smile){
    for(const side of [-1,1]){
      ball(bell,'#122c46',.145*side,.111,.45,.034,.052,.046);
      ball(bell,fire,.138*side,.133,.488,.01);
      ball(bell,lit('#ffb595'),.223*side,.045,.409,.048,.021,.019);
    }
    curve(bell,'#164865',[[-.056,.07,.488],[0,.039,.493],[.056,.07,.488]],.011,9);
    star(bell,fire,-.277,.281,.237,.104);
  }
  noCast(root);
  return {root,tick(t){
    const f=sin(2.724*t+seed);
    bell.scale.set(1+.068*f,1-.107*f,1+.068*f);
    tendrils.scale.y=1-.077*cos(t*2.724+seed);
    tm.value=t*1.774+seed;inner.material.opacity=.469+.128*f;
  }};
}

// A fluked blue whale, with an articulated peduncle, paired flippers and
// ventral grooves. The caudal end moves vertically in a travelling wave.
export function blueWhale(w,height=11.686,onCue=false){
  const root=group(w.scene),skin=mat('#f1ffff',{roughness:.57,side:T.DoubleSide,vertexColors:true,emissive:'#0c2035'});
  const profile=u=>Math.max(.001,(1-.665*u)*Math.pow(Math.max(.0001,sin(PI*Math.pow(u,.632))),.419));
  const geo=grid(64,34,(u,v)=>{
    const a=TAU*v,r=profile(u),front=1-range(u,.41,.83);
    const rib=1+front*.024*cos(a*28)*Math.max(0,-sin(a));
    const shade=.052*cos(u*206+sin(35*a)*2);
    const belly=range(-sin(a)+.032*cos(u*51),.264,.713);
    const c=new T.Color('#467496').lerp(new T.Color('#fff2d2'),belly).multiplyScalar(.983+shade+.113*belly*cos(a*28));
    return [(u-.5)*13.8,1.994*r*sin(a)*rib,1.944*r*cos(a),u,v,c.toArray()];
  });
  mesh(root,geo,skin);
  const coords=geo.attributes.position,base=coords.array.slice();
  const ivory=mat('#9ccad0',{roughness:.576});
  const flukes=group(root,6.482,0,0),fins=[];
  for(const side of [-1,1]){
    const fin=group(root,-2.914,-.491,side*1.12);
    fins.push(fin);
    const g=grid(20,8,(u,v)=>{
      const f=sin(u*PI)**.471;
      return [2.947*u+(v-.5)*1.45*f,-u*.822+f*(.134+.133*sin(v*PI)),side*(u*3.473+.174*sin(u*PI))];
    });
    mesh(fin,g,mat('#85aec2',{side:T.DoubleSide}));
    mesh(flukes,grid(22,7,(u,v)=>[1.239*u+1.723*(v-.5)*sin(u*PI)**.586,.129*sin(v*PI),side*u*2.477]),
      mat('#477390',{side:T.DoubleSide}));
    const eye=group(root,-4.829,-.035,side*1.632);
    ball(eye,'#193046',0,0,0,.122,.087,.072);
    ball(eye,aqua,-.021,.028,.041*side,.04,.032,.032);
    const mouth=Array.from({length:16},(_,j)=>{
      const u=.009+j*.012,a=-.161-.2*u;
      return [(u-.5)*13.8,1.988*profile(u)*sin(a),1.961*profile(u)*side*cos(a)];
    });
    curve(root,'#24374d',mouth,.026,22);
    for(let i=0;i<22;i++){
      const u=.144+.354*(i%8)/8,a=.364+.19*Math.floor(i/8);
      ball(root,ivory,(u-.5)*13.8,1.984*profile(u)*sin(a),1.95*profile(u)*side*cos(a),.045,.031,.036,5);
    }
  }
  noCast(root);
  const shadow=shade(w.scene,0,.058,0,20,9.5,.15);
  const key=w.scene.children.find(n=>n.isDirectionalLight&&n.castShadow);
  const sunPower=key?.intensity;
  let called=null;
  w.sunTransmission={value:1};
  w.updates.push(t=>{
    if(onCue&&called===null){root.visible=shadow.visible=false;return;}
    if(called===-1)called=t;
    root.visible=shadow.visible=true;
    const walk=onCue?((t-called)*1.545+6.976)%54:(t*.951+12)%49;
    const x=21.11-walk;
    const age=t*1.264;
    root.position.set(x,height+.599*sin(.459*t),onCue?-1.859+.713*cos(t*.211):-5.207+2.164*cos(t*.227));
    root.rotation.y=-.079*cos(t*.392);root.rotation.x=.098*sin(t*.563);
    for(let j=0;j<coords.count;j++){
      const u=base[3*j]/13.8+.5;
      coords.setY(j,base[3*j+1]+range(u,.439,1)*1.264*sin(age-u*3.79));
    }
    coords.needsUpdate=true;
    flukes.position.y=1.263*sin(age-3.718);flukes.rotation.z=-.278*cos(age-3.632);
    fins.forEach((fin,i)=>fin.rotation.x=(i?1:-1)*(.218+.329*sin(t*.714)));
    shadow.position.x=x+1.273;shadow.position.z=root.position.z+3.367;
    const occlusion=1-range(abs(x+1.23),.27,7.96);
    shadow.material.opacity=.49*occlusion;
    w.sunTransmission.value=1-.762*occlusion;
    if(key)key.intensity=sunPower*(1-.546*occlusion);
  });
  return at=>{
    called=at;
    if(key)key.intensity=sunPower;
    w.sunTransmission.value=1;
  };
}

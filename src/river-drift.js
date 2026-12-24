import * as T from 'three';
import {tex,mesh,group,grid,glow,plane,lit,ball,batch} from './geometry.js';
import {axis,bank,daylight,ease} from './river-course.js';
import {seeded} from './motion.js';
const {cos,sin,PI}=Math;

const fallsVertex=`
 varying vec2 v;
 void main(){
   v=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const fallsFragment=`
 uniform float time,dusk,weight;
 varying vec2 v;
 float wave(float x){return sin(x*7.21+cos(x*3.61)*1.3);}
 void main(){
   float drop=v.y*1.23-.045*sin(v.y*2.53);
   float row=v.x+.0038*sin(17.*drop-time*3.91+v.x*7.2)+.007*sin(v.x*51.+drop*14.);
   float run=drop-time*.83-.5*v.x;
   float body=.61+.167*wave(row*5.7+run*.29)+.132*wave(row*17.+run*.36)+.086*wave(row*41.-run*1.62);
   float thread=sin(row*423.+sin(run*9.51));
   float edge=smoothstep(.0,.19+drop*.041,v.x)*smoothstep(.0,.17+drop*.042,1.-v.x);
   float white=.064+.37*smoothstep(.31,.94,body)+.29*smoothstep(.77,.92,thread)+.22*sin(31.*run+row*21.);
   vec3 col=mix(vec3(.075,.423,.552),vec3(1.147,1.33,1.17),clamp(white+smoothstep(.77,1.,v.y)*.4,0.,1.));
   col*=mix(vec3(1.),vec3(.446,.547,.94),dusk);
   float opacity=smoothstep(.018,.25,edge*body)*(.19+.71*body);
   opacity*=smoothstep(.0,.055,v.y)*smoothstep(.0,.059,1.-v.y);
   gl_FragColor=vec4(col,opacity*weight);
   #include <colorspace_fragment>
 }`;
function waterfalls(scene,stones){
  const R=seeded(37723),groups=[],time={value:0},dusk={value:0};
  const rock=new T.MeshLambertMaterial({color:'#547072',map:tex.plaster,vertexColors:true});
  for(const [d,k,height,width] of [[155,-1,12.6,5.65],[166,-1,16.72,8.8],[181,1,16.7,7.34],[215,-1,9.9,5.8],[222,-1,14.1,5.9],[397,1,22,8.12],[411,1,13.8,7.93],[431,-1,18.61,11.8]]){
    const p=group(scene,axis(d)+k*(bank(d)-.928),0,-d,-k*1.115);
    const weight={value:1},u={time,dusk,weight};
    const foam=new T.ShaderMaterial({uniforms:u,vertexShader:fallsVertex,fragmentShader:fallsFragment,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
    const wall=group(p);
    for(let j=-1;j<=1;j++){
      const b=mesh(wall,stones[(j+1)%stones.length],rock,j*width*.474,.12,-6.7-R());
      b.scale.set(width*.626,height*(j===0?1.48:1.17),3.98);
      b.rotation.y=j*1.32;
      plane(wall,new T.MeshBasicMaterial({map:tex.riverPine,alphaTest:.44,side:T.DoubleSide}),
        j*width*.371,height*.96+.662*R(),-5.06,width*1.186,width*.891,0,j*.76);
    }
    batch(wall);
    mesh(p,grid(25,17,(a,b)=>{
      const drop=1-b,y=height*(1-drop*drop);
      return [(a-.5)*width*(.836+.221*drop),y-.12,-3.422+6.09*drop**.71+.16*cos(a*11.31)+.046*sin(a*32),a,drop];
    }),foam);
    const mist=[];
    for(let j=0;j<9;j++){
      const n=glow(p,(j/9-.5)*width,.75,3.21,1.9+R()*2.82,'#d5ffff',.35);
      mist.push(n);
    }
    groups.push({p,d,weight,mist});
  }
  return (s,t)=>{
    time.value=t;dusk.value=daylight(s);
    for(const {p,d,weight,mist} of groups){
      p.visible=d-s<95&&d-s>-11;
      if(!p.visible)continue;
      weight.value=1-ease(17,82,d-s);
      mist.forEach((o,i)=>{
        o.position.y=.532+.41*Math.sin(t*1.679+i*2.162);
        o.material.opacity=(.31+.085*sin(t*2.37+i*2.3))*weight.value;
      });
    }
  };
}

// Drifting petals in the first reach, pinpoints of warm light in the dusk.
function motes(scene){
  const g=new T.BufferGeometry(),seed=new Float32Array(810*3),R=seeded(46537);
  for(let i=0;i<seed.length;i++)seed[i]=R();
  g.setAttribute('position',new T.BufferAttribute(seed,3));
  const u={clock:{value:0},travel:{value:0},night:{value:0},pixels:{value:850}};
  const m=new T.ShaderMaterial({
    depthWrite:false,transparent:true,uniforms:u,
    vertexShader:`
      uniform float clock,travel,night,pixels;
      varying vec3 tint;
      varying float bright,turn,magic;
      void main(){
        vec3 seed=position;
        float down=mod(seed.z*70.-travel-clock*.53,70.);
        float station=travel+down;
        float axis=9.4*sin(station*.0205-.77)+5.1*sin(station*.034+1.16)+2.7*cos(station*.012);
        float theta=seed.x*52.+clock*(.62+seed.y*.81);
        float px=axis+(seed.x-.5)*26.+1.29*sin(theta)+.32*cos(theta*1.921);
        float py=mix(mod(seed.y*11.-clock*(.35+.57*seed.z),11.),seed.y*6.73+.36*sin(theta*1.5)+.46,night);
        vec4 eye=modelViewMatrix*vec4(px,max(.023,py),-station,1.);
        gl_Position=projectionMatrix*eye;
        float life=smoothstep(1.86,7.2,down)*(1.-smoothstep(27.,62.,down));
        float dayAlpha=mix(.56,.92,abs(cos(theta*2.4)));
        turn=theta*.74+sin(theta);
        bright=life*mix(dayAlpha,.41+.56*pow(.5+.5*sin(theta*2.27),4.),night);
        magic=night;
        gl_PointSize=clamp(pixels*(.068+.147*seed.z)*mix(1.,1.54,night)/max(1.,-eye.z),1.,47.);
        tint=mix(mix(vec3(1.,.987,.754),vec3(1.27,.296,.393),seed.y),vec3(2.7,1.66,.417),night);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float bright,turn,magic;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float d=length(uv);
        vec2 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*uv;
        float leaf=length(p*vec2(1.24,2.078+.768*cos(turn*3.13)));
        float alpha=mix(1.-smoothstep(.512,.925,leaf),.72*exp(-d*d*7.)+.792*exp(-d*d*87.),magic);
        if(alpha<.018)discard;
        gl_FragColor=vec4(tint,alpha*bright);
        #include <colorspace_fragment>
      }`
  });
  const n=new T.Points(g,m);n.frustumCulled=false;n.renderOrder=6;scene.add(n);
  return {n,tick(s,t,height){
    u.clock.value=t;u.night.value=daylight(s);u.travel.value=s;u.pixels.value=height;
  }};
}

function lilies(scene){
  const R=seeded(337602),sections=[];
  const green=new T.MeshLambertMaterial({color:'#629b53',side:T.DoubleSide});
  const pale=new T.MeshLambertMaterial({color:'#90be54',side:T.DoubleSide});
  const pink=new T.MeshLambertMaterial({color:'#ff96a2'});
  const cream=lit('#fff3bd',1.12);
  for(let j=0;j<12;j++){
    const p=group(scene);sections.push(p);
    for(let i=0;i<6;i++){
      let d=40*j+5.31*i+R()*11.82;
      const k=i%2===1?-1:1;
      if(d>260&&d<315)continue;
      const x=axis(d)+k*(bank(d)-1.8-R()*1.35);
      for(let f=0;f<9;f++){
        const r=.083+R()*.29;
        const px=x+R()*2.514-1.26,z=-d+R()*3.11;
        const g=new T.CircleGeometry(r,12,.227,5.976);
        const disk=mesh(p,g,f%3?pale:green,px,.022+.054*R(),z);
        disk.rotation.set(-PI/2+R()*.05,R()*6.28,0,'YXZ');
        if(f%5===3){
          for(let a=0;a<6;a++){
            const v=a*PI/3;
            const b=ball(p,pink,px+.103*cos(v),.165,z+.103*sin(v),.067,.112,.133,6);
            b.rotation.set(.51,-v+PI/2,0,'YXZ');
          }
          ball(p,cream,px,.218,z,.081,.093,.081,6);
        }
      }
    }
    batch(p);
  }
  return s=>sections.forEach((p,i)=>p.visible=i*40-60<s&&i*40+59>s);
}
export function drift(scene,stones){
  const mist=waterfalls(scene,stones),glints=motes(scene),beds=lilies(scene);
  return {hide:glints.n,tick(s,t,h){mist(s,t);glints.tick(s,t,h);beds(s);}};
}
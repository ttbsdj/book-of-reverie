import * as T from 'three';
import { PI,TAU,mat,lit,tex,group,mesh,box,cyl,ball,bar,plane,ring,star,lathe,grid,glow,batch,noCast,point } from './geometry.js';
import { mix, range, clamp } from './motion.js';
import { Z, DOOR_X as X } from './architecture.js';
import { particles } from './magic.js';
import { AREAS } from './story.js';

export function buildDoor(world) {
  const { statics,scene }=world;
  world.gate={x:X,half:.71};
  const frame=group(statics,X,0,-Z);
  for(const k of [-1,1]){
    box(frame,'walnut',k*.788,1.34,.02,.18,2.68,.32,.013);
    box(frame,'oak',k*.779,1.31,.175,.127,2.61,.064,.013);
    box(frame,'gold',k*.746,1.31,.216,.014,2.61,.023,.004);
    box(frame,'walnut',k*.783,.137,.094,.246,.272,.331,.012);
    for(const y of [.268,.34,2.466,2.602]){
      box(frame,'gold',k*.78,y,.091,.215,.034,.298,.006);
    }
  }
  for(const [y,w,h,m] of [[2.643,1.78,.204,'walnut'],[2.744,1.935,.1,'cherry'],[2.795,1.957,.034,'gold'],[2.844,2.036,.079,'walnut']]){
    box(frame,m,0,y,.062,w,h,.349,.017);
  }
  ring(frame,'antique',0,2.81,.091,.552,.048,0,0,PI);
  ring(frame,'gold',0,2.81,.131,.472,.015,0,0,PI);
  for(let i=1;i<8;i++){
    const a=i*PI/8;
    bar(frame,'gold',[.168*Math.cos(a),2.818+.168*Math.sin(a),.125],[.492*Math.cos(a),2.818+.492*Math.sin(a),.125],.018);
  }
  star(frame,'gold',0,2.882,.26,.17,.31,8,.023);
  box(frame,'antique',0,.016,0,1.5,.027,.48,.01);
  const pivot=group(scene,X-.699,0,-Z+.026);
  const slab=group(pivot,.699,0,0);
  const panel=group(slab);
  box(panel,'marine',0,1.303,0,1.402,2.609,.115,.009);
  for(let i=-3;i<=3;i++){
    box(panel,'teal',.16*i,1.303,.059,.156,2.327,.032,.005);
  }
  for(const k of [-1,1]){
    box(panel,'marine',k*.627,1.31,.074,.138,2.565,.046,.01);
    box(panel,'gold',k*.557,1.314,.086,.021,2.336,.024);
    for(const v of [-1,1]){
      box(panel,'antique',k*.536,1.31+v*.988,.092,.065,.294,.025);
      star(panel,'gold',k*.536,1.31+v*.828,.105,.073,.39,4,.009);
    }
    box(panel,'marine',0,1.31+1.228*k,.073,1.289,.139,.067,.012);
    box(panel,'gold',0,1.31+1.159*k,.102,1.118,.02,.018);
    box(panel,'antique',0,1.31+1.118*k,.106,.987,.016,.017);
    star(panel,'antique',0,1.432+k*.628,.118,.098,.24,4,.01);
    box(panel,'gold',0,1.44+k*.464,.106,.015,.327,.012);
  }
  for(const y of [.276,1.21,2.293])cyl(panel,'gold',-.686,y,.068,.029,.138);
  for(const r of [.419,.383,.246,.192]){
    ring(panel,r>.3?'antique':'gold',0,1.424,.109,r,.014);
  }
  for(let i=0;i<12;i++) {
    const a=TAU*i/12;
    star(panel,'gold',Math.cos(a)*.38,1.424+Math.sin(a)*.38,.126,.048,.3,4,.015).rotation.z=a;
  }
  const plate=cyl(panel,'gold',.54,1.057,.116,.088,.052);plate.rotation.x=PI/2;
  bar(panel,'antique',[.532,1.057,.122],[.532,1.057,.224],.028);
  ball(panel,'gold',.537,1.057,.216,.068);
  star(panel,'gold',0,.594,.112,.148,.25,4,.028);
  box(panel,'gold',0,.401,.112,.013,.33,.013);
  batch(panel);
  const seal=group(slab,0,1.424,.155);
  const gem=new T.MeshStandardMaterial({color:0xffd475,metalness:.35,roughness:.24,emissive:0xffb832,emissiveIntensity:.08});
  star(seal,gem,0,0,0,.318,.35,8,.028);
  star(seal,'marine',0,0,.031,.221,.41,4,.016);
  star(seal,gem,0,0,.056,.187,.34,4,.022);
  const crystal=mesh(seal,new T.OctahedronGeometry(.086),mat('#3bdbd8',{emissive:'#1b9b9a',emissiveIntensity:.4}),0,0,.089);
  crystal.scale.y=1.29;
  ring(seal,gem,0,0,.019,.31,.012);
  const glowSeal=glow(seal,0,0,.193,1.04,'#ffe071',.18);
  const ringSpark=particles(seal,27,[.87,.93,.17],112,true);
  noCast(pivot);
  const portal=group(scene,X,0,-Z-.184);
  const surface=plane(portal,new T.ShaderMaterial({
    uniforms:{time:{value:0},opened:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
      'uniform float time, opened; varying vec2 v; void main(){',
      'vec2 p=v-.5; float d=length(p*vec2(1.2,1.));',
      'float wave=sin(d*46.-time*2.+p.y*5.)*.05;',
      'vec3 col=mix(vec3(1.,1.,.94),vec3(.30,.89,.88),smoothstep(.20,.55,d+wave));',
      'gl_FragColor=vec4(mix(vec3(.16,.102,.066),col,opened),1.);}'
    ].join('\n')
  }),0,1.36,0,2.15,3.41);
  surface.castShadow=false;
  const dust=particles(portal,76,[1.32,2.64,.43],47,true);
  dust.mesh.position.set(0,1.3,.258);
  const flare=glow(portal,0,1.28,.375,4.43,'#fff4bb',0);
  const spill=point(scene,'#90ffdc',0,3.1,X,1.5,-Z+.46);
  world.item('door',X,1.29,-Z+.067,1.46,2.58,.26,2.55);
  world.door={open:0,unlock:0};
  world.updates.push((time,dt,s)=>{
    const a=world.door;
    a.unlock=clamp(a.unlock+dt*(!world.epilogue&&AREAS.room.complete(s)?1.07:-2),0,1);
    a.open=clamp(a.open+dt*(s.door?.74:-1),0,1);
    const t=range(a.open,0,1), k=range(a.unlock,0,1);
    pivot.rotation.y=t*1.67;
    seal.rotation.z=-k*PI/2;
    glowSeal.material.opacity=.11+.06*Math.sin(time*1.7)+k*(.73+.14*Math.cos(time*3));
    ringSpark.tick(time,.21+.76*k);
    gem.emissiveIntensity=.074+k*.98;
    surface.material.uniforms.opened.value=k;
    surface.material.uniforms.time.value=time;
    spill.intensity=k*1.06+t*2.96;
    flare.material.opacity=t*.73;
    dust.tick(time,t);
  });
}

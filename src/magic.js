import * as T from 'three';
import { PI,TAU, V, mat, lit, tex, mesh,group, box,ball,cyl,plane,curve,ring,star,grid,glow,batch,noCast } from './geometry.js';
import { mix, seeded, smooth, clamp } from './motion.js';

const LEAF_W=.337, LEAF_H=.45;
function makeHalf(parent,side) {
  const wing=group(parent,side*.0025,0,0);
  const binding=group(wing);
  // Marbled leather binding with gold cutwork on both outer covers.
  const w=LEAF_W+.02, h=LEAF_H+.032;
  box(binding,'dark',side*w*.5,0,-.051,w,.008+h,.022,.009);
  box(binding,'marine',side*w*.5,0,-.060,w-.004,h,.022,.008);
  for (const k of [-1,1]){
    box(binding,'gold',side*w*.5,k*(h*.5-.012),-.073,w-.023,.004,.004);
    box(binding,'polished',side*(w*.5+k*(w*.5-.012)),0,-.073,.004,h-.02,.004);
    box(binding,'gold',side*w*.5,k*(h*.5-.025),-.073,w-.052,.002,.003);
    for (const i of [0,1]){
      const x=side*(i?w-.022:.022);
      box(binding,'gold',x,k*(h*.5-.022),-.058,.047,.046,.035,.006);
      ball(binding,'polished',x,k*(h*.5-.022),-.079,.009,.009,.005,8);
      star(binding,'antique',x,k*(h*.5-.056),-.075,.018,.34,4,.004);
    }
  }
  for(const r of [.065,.101,.113]) ring(binding,'gold',w/2*side,0,-.074,r,.0025);
  star(binding,'polished',w/2*side,0,-.079,.137,.27,8,.006);
  star(binding,'gold',w/2*side,0,-.081,.121,.25,4,.004);
  ball(binding,mat('#12b8bd',{metalness:.27,roughness:.19,emissive:0x0a6778}),w/2*side,0,-.083,.028,.028,.013);
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    star(binding,'polished',side*w*.5+Math.cos(a)*.101,Math.sin(a)*.101,-.079,.012,.3,4,.004);
  }
  const f = a => .027*Math.sin(a*PI)+.014*a;
  const surf=grid(34,8,(u,v)=>{
    const a=side>0?u:1-u;
    return [side*a*LEAF_W,(v-.5)*LEAF_H, f(a), (1+a*side)*.5, v];
  });
  const m=new T.MeshStandardMaterial({map:tex.pages,roughness:.79,emissiveMap:tex.pages,emissive:0xffdda4,emissiveIntensity:.38,side:T.DoubleSide});
  mesh(wing,surf,m);
  const edge=mat('#ffe1a3',{map:tex.paperEdges,side:T.DoubleSide});
  for(const k of [-1,1]){
    mesh(binding,grid(32,1,(u,v)=>[side*u*LEAF_W,k*LEAF_H/2,mix(-.044,f(u),v)]),edge);
  }
  mesh(binding,grid(1,1,(u,v)=>[side*LEAF_W,(u-.5)*LEAF_H,mix(-.044,f(1),v)]),edge);
  for(let i=0;i<3;i++){
    box(binding,i===1?'antique':'polished',side*(LEAF_W+.001),0,-.0015-i*.015,.002,LEAF_H+.002,.0014);
  }
  batch(binding);
  return {wing, paper:m};
}

function makeRibbon(p,side) {
  const path=grid(4,16,(u,v)=>{
    const x=.083*side+(u-.5)*.034+v*v*.038*side;
    return [x,-.18-v*(side>0?.228:.166)+Math.abs(.5-u)*v**8*.038,-.006+Math.sin(v*5)*.016];
  });
  const m=mat(side>0?'#b82324':'#d09c3f',{side:T.DoubleSide,roughness:.55});
  return mesh(p,path,m);
}

export function createBook(scene) {
  const root=group(scene), body=group(root), parts=[makeHalf(body,-1),makeHalf(body,1)];
  const spine=group(body);
  cyl(spine,'marine',0,0,-.047,.038,.49,.038,20);
  for(const y of [-.224,-.187,.187,.224]) cyl(spine,'gold',0,y,-.047,.04,.016);
  batch(spine);
  const cords=parts.map(({wing},i)=>makeRibbon(wing,i?1:-1));
  curve(body,'gold',[[0,-.18,.008],[-.01,-.26,.008],[.009,-.296,.016],[.005,-.358,.017]],.0021);
  star(body,'polished',.006,-.373,.015,.029,.33,4,.007);
  const flap=mesh(body,grid(28,5,(u,v)=>[u*LEAF_W,(v-.5)*LEAF_H,Math.sin(u*PI)*.062+.013*u,.5+.5*u,v]),
    new T.MeshStandardMaterial({map:tex.pages,emissiveMap:tex.pages,emissive:0xffdb93,emissiveIntensity:.27,side:T.DoubleSide}));
  flap.visible=false;
  const aura=group(root,0,0,-.125);
  const glyph=lit('#ffdd76',1.22,{transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false});
  const inner=group(aura);
  for(const r of [.43,.452,.526]){
    for(let i=0;i<4;i++){
      const arc=ring(inner,glyph,0,0,0,r,r===.452?.0018:.0007,0,0,1.37,36);
      arc.rotation.z=PI/2*i+.1;
    }
  }
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    if(i%4===0) star(inner,glyph,.452*Math.sin(a),.452*Math.cos(a),0,i%8?.027:.043,.23,4,.002).rotation.z=-a;
    else ball(inner,glyph,.452*Math.sin(a),.452*Math.cos(a),0,.003,.003,.003,6);
  }
  batch(inner);
  const haze=glow(aura,0,0,-.01,1.65,'#ffc74a',.64);
  const sheen=glow(body,0,.022,.065,.51,'#ffe88d',.38);
  const spark=particles(root,68,[1.04,1.02,.5],42,true);
  const turns = [0,1].map((_,i)=>glow(body,(i?1:-1)*.327,(i?1:-1)*.215,.058,.106,'#fff6bb',1,'twinkle'));
  noCast(root);
  let lastFlip=-3;
  return {
    root, body,
    turn(time){ lastFlip=time; },
    tick(t, {open=1,talk=0,magic=1,bob=1,flip=null}={}) {
      const angle=mix(1.536,.33,open)+open*(.045*Math.sin(2*t)+Math.sin(t*9)*.05*talk);
      parts[0].wing.rotation.y=angle;
      parts[1].wing.rotation.y=-angle;
      body.position.y=(.028*Math.sin(t*2.13)+talk*.009*Math.sin(t*10))*bob;
      body.rotation.x=(.035*Math.sin(t*1.72)+.073*talk*Math.sin(t*6))*bob;
      body.rotation.z=.04*Math.sin(t*1.2)*bob;
      for(let i=0;i<2;i++){
        cords[i].rotation.x=.056*Math.sin(t*3+i);
        parts[i].paper.emissiveIntensity=.36+magic*.16+.05*Math.sin(t*3.2);
        turns[i].material.opacity=magic*(.25+.76*Math.max(0,Math.sin(t*2.66+i*2))**6);
      }
      const u=flip??((t-lastFlip)/.78);
      flap.visible = open>.82 && u>=0 && u<=1;
      if(flap.visible)flap.rotation.y=mix(-angle,angle-PI,smooth(u));
      aura.visible=magic>.01;aura.scale.setScalar(.62+.38*open);
      inner.rotation.z=t*.12;
      const a=magic*(.46+.12*Math.sin(t*2.1));
      inner.traverse(n=>{if(n.isMesh) n.material.opacity=a;});
      haze.material.opacity=(.55+Math.sin(t*2.1)*.12)*magic;
      sheen.material.opacity=(.38+.15*Math.sin(t*2.6))*magic;
      spark.tick(t,magic);spark.mesh.position.y=body.position.y;
    }
  };
}

// Point sprites are measured in world units, so distant dust remains subtle.
export function particles(p,n,size,seed=1,magic=false) {
  const rand=seeded(seed), g=new T.BufferGeometry(), pos=[], seeds=[];
  for(let i=0;i<n;i++){
    const a=rand()*TAU,r=.32+rand()*.27;
    pos.push((magic?Math.cos(a)*r:rand()-.5)*size[0],(rand()-.5)*size[1],(magic?Math.sin(a)*r:rand()-.5)*size[2]);
    seeds.push(rand(),rand(),rand());
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  const material=new T.ShaderMaterial({
    uniforms:{tm:{value:0},alpha:{value:1},height:{value:size[1]},scale:{value:magic?15:6.5},speed:{value:magic?.29:.056}},
    vertexShader: [
      'attribute vec3 seed; uniform float tm, height, scale, speed; varying float v, ray;',
      'void main(){',
      'vec3 q=position; float a=tm*(.4+seed.y*.7)+seed.x*27.;',
      'q.x+=sin(a)*.072; q.z+=cos(a)*.051; q.y=mod(q.y+tm*speed*(.42+seed.z),height)-.5*height;',
      'vec4 mv=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mv;',
      'float life=1.-smoothstep(.29,.5,abs(q.y)/height); ray=step(.72,seed.y);',
      'v=life*(.25+.75*pow(.5+.5*sin(a*3.),3.));',
      'gl_PointSize=clamp(scale*(.4+seed.z)*(1.+1.3*ray)/max(.15,-mv.z),1.6,46.);}'
    ].join('\n'),
    fragmentShader: [
      'uniform float alpha; varying float v,ray;',
      'void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float r=length(p);',
      'float a=smoothstep(1.,0.,r); a=a*a+ray*max(0.,1.-(p.x*p.y*34.+r));',
      'gl_FragColor=vec4(1.,.855,.455,alpha*a*v);}'
    ].join('\n'),
    blending:T.AdditiveBlending,depthWrite:false,transparent:true
  });
  const points=new T.Points(g,material);points.frustumCulled=false;points.renderOrder=5;p.add(points);
  return {mesh:points,tick(t,a=1){material.uniforms.tm.value=t;material.uniforms.alpha.value=a;}};
}

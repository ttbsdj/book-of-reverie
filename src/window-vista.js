import * as T from 'three';
import {V,tex,group,grid,mesh,batch,noCast,TAU} from './geometry.js';
import {seeded,mix} from './motion.js';

// Only direction matters for the distant valley. The sky follows the eye,
// while the swallows, branches and treetops remain at their own world depths.
function valley(scene){
  const dome=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{painting:{value:tex.sky}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform sampler2D painting;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float lon=atan(d.x,-d.z);
        float v=.397+1.028*asin(clamp(d.y,-1.,1.));
        float u=.712+.484*sin(lon)+.064*lon;
        // The painting's two edges share mountains at the same height.
        // Cross-fade them away from the main island instead of mirroring it.
        vec3 a=texture2D(painting,vec2(u,v)).rgb;
        vec3 b=texture2D(painting,vec2(u-.852,v)).rgb;
        vec3 sky=mix(a,b,smoothstep(.868,.987,u))*1.09;
        vec3 zenith=mix(vec3(.085,.385,.948),vec3(.028,.19,.597),smoothstep(.5,1.,d.y));
        sky=mix(sky,zenith,smoothstep(.804,.999,v));
        sky=mix(vec3(.123,.263,.148),sky,smoothstep(.003,.144,v));
        float sun=max(dot(d,normalize(vec3(-.54,.658,-1.))),0.);
        sky+=vec3(1.,.748,.34)*(.16*pow(sun,7.)+.578*pow(sun,63.)+3.27*pow(sun,984.));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }));
  dome.frustumCulled=false;
  dome.renderOrder=10;
  dome.name='morning-sky';
  scene.add(dome);
}

// Tapered branches follow curved spines. A whole stand of trees uses one
// bark batch, with two instanced meshes for green and flowering crowns.
function orchard(root){
  const rng=seeded(1679),boughs=group(root);
  const bark=new T.MeshLambertMaterial({map:tex.bark,color:'#b58e72'});
  const leaves=[],flowers=[];
  function branch(points,radius,tip){
    const c=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    const n=points.length*3,frames=c.computeFrenetFrames(n,false);
    const length=c.getLength();
    const g=grid(8,n,(u,v)=>{
      const i=Math.round(v*n),r=mix(radius,tip,v);
      const q=c.getPointAt(v).addScaledVector(frames.normals[i],Math.cos(u*TAU)*r)
        .addScaledVector(frames.binormals[i],Math.sin(u*TAU)*r);
      return [...q.toArray(),u,v*length*.46];
    });
    mesh(boughs,g,bark);
  }
  function spray(list,x,y,z,r,brightness=1){
    const size=.88+rng()*.21;
    list.push([x,y,z,r*size,r*(.545+.292*rng()),rng()*.77-.49,rng()*.96-.48,rng()*.94-.47,brightness]);
    list.push([x+.071,y+.043,z-.29,r*.876,r*.704,.67+rng()*.411,rng()*2.57,rng()*.56-.28,.871*brightness]);
  }
  for(const side of [-1,1]){
    const pt=(x,y,z)=>[x*side,y,z];
    const list=side>0?flowers:leaves;
    branch([pt(3.25,-4,-2.72),pt(3.83,.4,-2.97),pt(3.62,2.26,-2.63),pt(3.08,3.23,-2.21),pt(3.21,4.39,-2.49),pt(2.49,5.72,-2.36)],.338,.012);
    branch([pt(3.58,2.29,-2.63),pt(3.04,2.61,-2.83),pt(2.56,2.79,-3.06),pt(2.02,3.39,-3.29)],.122,.012);
    branch([pt(3.1,3.38,-2.24),pt(2.62,3.88,-1.97),pt(1.4,4.361,-2.08),pt(.82,4.91,-2.166)],.112,.011);
    branch([pt(3.8,1.11,-2.94),pt(3.456,1.48,-2.37),pt(3.27,1.62,-1.93),pt(2.94,1.67,-1.39)],.093,.012);
    const reach=side===1?1.07:1.57;
    branch([pt(2.58,2.78,-3.056),pt(2.35,2.96,-2.948),pt(1.87,2.968,-2.818),pt(reach,2.61,-2.537)],.047,.005);
    branch([pt(1.46,4.35,-2.074),pt(1.12,4.516,-2.14),pt(.977,4.447,-2.349)],.041,.006);
    for(const [x,y,z,r] of [[3.83,3.12,-3.03,2.41],[2.98,3.457,-3.112,2.15],
      [2.41,3.27,-3.04,1.56],[2.61,4.68,-2.65,3.05],[2.138,4.144,-1.998,1.544],
      [1.23,4.91,-2.04,1.671],[3.98,1.724,-1.688,2.39],[3.03,1.79,-1.292,1.263]]){
      spray(list,...pt(x,y+rng()*.287,z),r,1.01+rng()*.45);
    }
    for(const [x,y,z,r] of [[reach,2.73,-2.577,.586],[reach+.314,2.93,-2.63,.804],
      [1.83,3.318,-3.04,.867],[1.003,4.52,-2.02,.907],[.84,4.94,-2.25,.966]]){
      spray(list,...pt(x,y,z),r,1.37);
    }
  }
  for(let j=0;j<3;j++){
    const d=1.744+j*2.177;
    for(let i=-6;i<=6;i++){
      const x=i*1.92+rng()*.883;
      const y=-1.16-j*.444+Math.min(1,Math.abs(x)*.147)+.371*Math.sin(i*1.77+j*2);
      spray(i%3===0&&j===1?flowers:leaves,x,y,-d-.91*rng(),2.832+rng()*1.31,1.035+rng()*.5);
    }
  }
  spray(flowers,2.32,5.617,-2.03,2.175,1.24);
  spray(flowers,1.163,4.333,-1.98,.722,1.26);
  spray(leaves,-2.36,5.62,-2.12,2.028,1.26);
  batch(noCast(boughs));
  const time={value:0};
  const geometry=grid(6,5,(u,v)=>[u-.5,v-.5,.115-.31*((u-.5)**2+(v-.5)**2),u,v]);
  for(const [map,list] of [[tex.canopy,leaves],[tex.sakura,flowers]]){
    const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.435});
    material.onBeforeCompile=s=>{
      s.uniforms.tm=time;
      s.vertexShader='uniform float tm;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float w=tm*1.135+instanceMatrix[3].x*1.28+instanceMatrix[3].z*.852;
        transformed.x+=.017*(sin(w)+.19*cos(w*3.1))*uv.y;
        transformed.y+=.011*sin(1.3*w+position.x*1.12);
      `);
    };
    const cloud=new T.InstancedMesh(geometry,material,list.length);
    const t=new T.Object3D();
    list.forEach(([x,y,z,w,h,rx,ry,rz,b],i)=>{
      t.position.set(x,y,z);t.rotation.set(rx,ry,rz,'YXZ');t.scale.set(w,h,w);t.updateMatrix();
      cloud.setMatrixAt(i,t.matrix);
      cloud.setColorAt(i,new T.Color('#fff5e3').multiplyScalar(b));
    });
    root.add(cloud);
  }
  return t=>{time.value=t;};
}

// A handful of distant swifts bank above the clouds. Wing hinges, tips,
// forked tails and body positions share a single dynamic vertex buffer.
function swifts(root){
  const geo=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(4*2*9*3),3);
  coords.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',coords);
  const flock=new T.Mesh(geo,new T.MeshBasicMaterial({color:'#395075',side:T.DoubleSide}));
  flock.frustumCulled=false;
  root.add(flock);
  return t=>{
    let v=0;
    for(let i=0;i<4;i++){
      const a=t*.096+.038-i*.112;
      const x=13.5*Math.sin(a),y=4.847+.474*Math.cos(2*a)+.316*Math.sin(4*i+.79*t),z=-18+4.6*Math.cos(a)-i*.41;
      const phase=t*11.87+i*1.71;
      const flap=.69*Math.sin(phase)*Math.max(0,Math.cos(a*16+i*.528));
      const bank=.41*Math.cos(a*4+i*.326);
      for(const sign of [-1,1]){
        const lift=bank*sign+flap;
        const p=(dx,dy,dz)=>coords.setXYZ(v++,x+sign*dx,y+dy+lift*dx,z+dz);
        p(0,0,.13);p(.135,.049,.013);p(0,-.042,-.053);
        p(.135,.049,.013);p(.29,-.009,-.099);p(0,-.042,-.053);
        p(0,.007,.13);p(.058,-.032,-.164);p(-.02,-.036,-.086);
      }
    }
    coords.needsUpdate=true;
  };
}

export function morningVista(scene,x,z){
  valley(scene);
  const foreground=group(scene,x,0,z);
  foreground.name='window-orchard';
  const trees=orchard(foreground),birds=swifts(foreground);
  return t=>{trees(t);birds(t);};
}

import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI, TAU = PI * 2, V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
export const mats = {}, tex = {};
const cache = new Map();
export function mat(color, props = {}) {
  if (color?.isMaterial) return color;
  if (mats[color]) return mats[color];
  if (typeof props === 'string') props = { map: tex[props] };
  const key = String(color) + JSON.stringify({...props, map:props.map?.uuid});
  if (!cache.has(key)) {
    cache.set(key,new T.MeshStandardMaterial({color, roughness:.82, ...props}));
  }
  return cache.get(key);
}
export const lit = (color, intensity=1, extra={}) => new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity), ...extra});
export function group(parent, x=0,y=0,z=0, yaw=0) {
  const g = new T.Group();
  g.position.set(x,y,z);
  g.rotation.y=yaw;
  parent?.add(g); return g;
}
export function mesh(p, geometry, material, x=0, y=0, z=0) {
  const m = new T.Mesh(geometry,mat(material));
  m.position.set(x,y,z);
  m.castShadow = !m.material.transparent && !m.material.isMeshBasicMaterial;
  m.receiveShadow = !m.material.isMeshBasicMaterial;
  p?.add(m);
  return m;
}
const unitBox = new T.BoxGeometry(), unitPlane = new T.PlaneGeometry();
const spheres = new Map();
export function box(p,m,x,y,z,w,h,d,r=0) {
  if (r) return mesh(p,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
  const n = mesh(p,unitBox,m,x,y,z);
  n.scale.set(w,h,d); return n;
}
export function plane(p,m,x,y,z,w,h,rx=0,ry=0,rz=0) {
  const n = mesh(p,unitPlane,m,x,y,z);
  n.scale.set(w,h,1);
  n.rotation.set(rx,ry,rz,'YXZ');
  return n;
}
export function ball(p,m,x,y,z,rx,ry=rx,rz=rx,segments=16) {
  if(!spheres.has(segments)) spheres.set(segments,new T.SphereGeometry(1,segments,Math.max(5,Math.round(segments*.65))));
  const n = mesh(p,spheres.get(segments),m,x,y,z);
  n.scale.set(rx,ry,rz); return n;
}
export function cyl(p,m,x,y,z,r,h,r2=r,n=24,open=false) {
  return mesh(p,new T.CylinderGeometry(r,r2,h,n,1,open),m,x,y,z);
}
export function lathe(p,m,x,y,z,pairs,n=32) {
  return mesh(p,new T.LatheGeometry(pairs.map(a=>new T.Vector2(...a)),n),m,x,y,z);
}
export function ring(p,m,x,y,z,r,t,rx=0,ry=0,angle=TAU,n=48) {
  const a = mesh(p,new T.TorusGeometry(r,t,8,n,angle),m,x,y,z);
  a.rotation.set(rx,ry,0,'YXZ'); return a;
}
export function bar(p,m,a,b,r,r2=r,n=10) {
  const u=V(...a), v=V(...b), delta=v.clone().sub(u), center=u.clone().lerp(v,.5);
  const s=cyl(p,m,...center.toArray(),r2,delta.length(),r,n);
  s.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return s;
}
export function curve(p,m,pts,r,n=24,closed=false,segments=6) {
  const c = new T.CatmullRomCurve3(pts.map(a=>V(...a)),closed);
  return mesh(p,new T.TubeGeometry(c,n,r,segments,closed),m);
}
// 参数曲面。法线由 increasing u × increasing v 确定。
export function grid(cols,rows,evalPoint) {
  const geo = new T.BufferGeometry(), pos=[], uv=[], indices=[], colors=[];
  for (let j=0;j<=rows;j++) for (let i=0;i<=cols;i++) {
    const u=i/cols,v=j/rows, o=evalPoint(u,v);
    pos.push(o[0],o[1],o[2]); uv.push(o[3]??u,o[4]??v);
    if (o[5]) colors.push(...o[5]);
    if (i && j) {
      const d=j*(cols+1)+i, c=d-1, b=d-cols-1, a=b-1;
      indices.push(a,b,d,a,d,c);
    }
  }
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if (colors.length) geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals(); return geo;
}
export function star(p,m,x,y,z,r,ratio=.27,points=4,depth=.012) {
  const sh=new T.Shape();
  for(let i=0;i<points*2;i++) {
    const t = i*PI/points, k = r*(i%2?ratio:1);
    sh[i?'lineTo':'moveTo'](Math.sin(t)*k,Math.cos(t)*k);
  }
  sh.closePath();
  return mesh(p,new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false}),m,x,y,z);
}
export function shade(p,x,y,z,w,d,opacity=.55) {
  const material = new T.MeshBasicMaterial({map:tex.shadow,color:0x250e0e,opacity,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const a=plane(p,material,x,y+.001,z,w,d,-PI/2);
  a.renderOrder=1;
  return a;
}
export function glow(p,x,y,z,r,color='#ffb458',opacity=.42,which='glow') {
  const m=new T.SpriteMaterial({map:tex[which],color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity});
  const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(r,r,1);s.renderOrder=4;p.add(s);return s;
}
export function noCast(o) {
  o.traverse(n=>{n.castShadow=false;});return o;
}
export function point(p,color,power,dist,x,y,z) {
  const l=new T.PointLight(color,power,dist,1.65);l.position.set(x,y,z);p.add(l);return l;
}

// Bake static drawables to local coordinates and tint per vertex. Thousands of
// hand-placed trim pieces and leaves become a small set of material batches.
export function batch(root) {
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(), buckets=new Map();
  root.traverse(n=>{
    if(!n.isMesh || n.userData.noBatch) return;
    const m=n.material, g=n.geometry;
    const k=[m.type, m.map?.uuid, m.emissive?.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.side,m.alphaTest,m.transparent,m.opacity,m.depthWrite,m.blending,n.receiveShadow,n.castShadow,n.renderOrder].join('|');
    if (!buckets.has(k)) buckets.set(k,[]);
    buckets.get(k).push(n);
  });
  for(const list of buckets.values()){
    if(list.length===1 && !list[0].geometry.attributes.color) continue;
    const first=list[0], mat=first.material.clone();
    mat.color.set(0xffffff);mat.vertexColors=true;
    const pieces=[];
    for(const n of list) {
      const g=n.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,n.matrixWorld));
      const count=g.attributes.position.count;
      const color=n.material.color, a=g.getAttribute('color');
      const vals=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        vals[i*3]=color.r*(a?a.getX(i):1);
        vals[i*3+1]=color.g*(a?a.getY(i):1);
        vals[i*3+2]=color.b*(a?a.getZ(i):1);
      }
      g.setAttribute('color',new T.BufferAttribute(vals,3));
      if (!g.index) {
        const ar=new Uint32Array(count);
        for(let j=0;j<count;j++) ar[j]=j;
        g.setIndex(new T.BufferAttribute(ar,1));
      }
      pieces.push(g);
      n.removeFromParent();
    }
    const out=mesh(root,mergeGeometries(pieces),mat);
    out.castShadow=first.castShadow;out.receiveShadow=first.receiveShadow;out.renderOrder=first.renderOrder;
    out.name='batch-'+(mat.map?.name || mat.type);
  }
  return root;
}
export function zone(name,limits) {
  const scene = new T.Scene(), statics=group(scene);
  scene.name=name;
  return {
    name, scene, statics, limits, blocks:[], items:[], updates:[],
    solid(x,z,w,d) {this.blocks.push({x,z,w:w/2,d:d/2});},
    circle(x,z,r) {this.blocks.push({x,z,r});},
    item(id,x,y,z,w,h,d,reach=2.3) {
      const pos=V(x,y,z), half=V(w/2,h/2,d/2);
      const a={id,pos,half,box:new T.Box3(pos.clone().sub(half),pos.clone().add(half)),reach};
      this.items.push(a);return a;
    }
  };
}

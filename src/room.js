import * as T from 'three';
import { group, batch, noCast, zone, shade, glow, V } from './geometry.js';
import { lighting, roomShell, X, Z } from './architecture.js';
import { buildDoor } from './door.js';
import { furnish, APPLE, DISH, BOOK_AT } from './furniture.js';
import { makeApple } from './props.js';
import { createBook, particles } from './magic.js';
import { clamp, mix, range } from './motion.js';

export const onDesk=V(...APPLE);
export const onPlate=V(...DISH).add(V(0,.125,0));
export const shelfBook=V(...BOOK_AT);
export function makeRoom(epilogue=false) {
  const w=zone('room',[X,Z]);
  w.epilogue=epilogue;
  lighting(w);
  roomShell(w);
  furnish(w);
  buildDoor(w);
  batch(w.statics);
  w.book=createBook(w.scene);
  w.book.root.position.copy(shelfBook);
  w.book.root.rotation.set(-.361,-.168,.062);
  w.apple=makeApple(w.scene);w.apple.position.copy(onDesk);
  const appleShade=shade(w.scene,onDesk.x,.923,onDesk.z,.412,.412,.76);
  const dishShade=shade(w.scene,onPlate.x,.886,onPlate.z,.411,.411,.71);
  const sparkle=glow(w.scene,onDesk.x-.063,onDesk.y+.13,onDesk.z,.157,'#ffde83',.76,'twinkle');
  w.dust=particles(w.scene,234,[7.9,3.93,6.92],5523);
  w.dust.mesh.position.y=2.064;
  w.updates.push((t,dt,s)=>{
    w.dust.tick(t,.69);
    appleShade.visible=s.apple==='desk';
    dishShade.visible=s.apple==='plated' && !w.flight;
    sparkle.visible=s.apple==='desk';
    sparkle.material.opacity=.09+.72*Math.max(0,Math.sin(t*2.72))**3;
  });
  return w;
}
export function cameraPose(cam,pos,target,fov=60,roll=0) {
  cam.position.copy(pos);
  cam.lookAt(target);
  cam.rotateZ(roll);
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();}
}

// The title is a live scene. Keep the codex in frame as the aspect ratio changes.
export function titlePose(w,cam,t,bob=1) {
  const aspect=cam.aspect;
  const compact=aspect<1.05;
  const fov=compact?65:53;
  const eye=V(.924+.11*Math.sin(t*.18)*bob,1.673+.019*Math.sin(t*.38)*bob,2.613);
  cameraPose(cam,eye,V(-.392,1.507,-2.371),fov);
  const d=1.52, hh=d*Math.tan(fov*Math.PI/360);
  const b=w.book.root;
  b.position.copy(V((compact?0:.367)*hh*aspect,(compact?.35:.085)*hh,-d).applyQuaternion(cam.quaternion).add(eye));
  b.quaternion.copy(cam.quaternion);
  b.rotateY(compact?.08:-.211);b.rotateX(-.296);b.rotateZ(-.119);
  b.scale.setScalar(compact?Math.min(1.075,aspect*1.46):Math.min(1.47,1.09*aspect));
  const cycle=(t+4)%11;
  w.book.tick(t,{talk:0,flip:cycle/.95,bob});
}

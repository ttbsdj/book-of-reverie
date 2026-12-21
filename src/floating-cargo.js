import {PI,group,bar,box,ball,cyl,ring,star,shade,mat,tex,batch,noCast} from './geometry.js';
import {clamp} from './motion.js';
import {sea} from './sea-progress.js';

// A short anchor rope limits travel. Around the waterline, a partially
// submerged crate displaces more water as it sinks and rises again.
export function floatingCargo(q,volume,x,z,rope,code){
  const w=q.w,p=group(w.scene,x,0,z);
  const deck=q.deck;
  const grain=mat('#a36137',{map:tex.wood,roughness:.623});
  box(p,'walnut',0,-.373,0,1.264,.713,1.137,.062);
  for(let i=0;i<6;i++)box(p,grain,0,-.064,(i-2.5)*.188,1.25,.094,.181,.019);
  for(const side of [-1,1]){
    box(p,'antique',side*.487,-.353,0,.054,.724,1.149,.018);
    for(const y of [-.667,-.103])box(p,'oak',0,y,0,1.294,.106,1.18,.013);
    const face=group(p,0,-.362,side*.582,side===1?0:PI);
    for(const k of [-1,1]){
      box(face,grain,0,0,0,1.169,.088,.064).rotation.z=k*.438;
      for(const y of [-.256,.256])ball(face,'gold',k*.524,y,.033,.027);
    }
    star(face,'polished',0,0,.054,.173,.467,code);
  }
  ring(p,'gold',0,-.003,0,.249,.014,PI/2);
  star(p,'polished',0,0,0,.169,.459,code).rotation.x=-PI/2;
  noCast(batch(p));
  const line=cyl(w.scene,'antique',x,.376,z,.016,.113,.017,7);
  ring(w.statics,'gold',x,.034,z,.209,.032,PI/2);
  const contact=shade(w.scene,x,.05,z,2.369,2.1,.516);
  w.solid(x,z,1.27,1.147);
  const collision=w.blocks.at(-1);
  let y=rope,velocity=0;
  const low=.768;
  q.resets.push(s=>{
    y=sea(s).air===volume.id?low:rope;
    velocity=0;collision.disabled=y>2.776;
  });
  q.deck=(g,dt)=>{
    const floor=deck?.(g,dt)??0,loc=g.pilot.pos,old=y;
    const feet=loc.y-1.62;
    const onTop=Math.abs(loc.x-x)<.707&&Math.abs(loc.z-z)<.662;
    const ride=onTop&&feet>old-.182&&feet<old+.086&&g.pilot.velocity.y<.131;
    const bob=volume.water*.046*Math.sin(g.time*1.963+x);
    const surface=volume.level+bob;
    const immersed=clamp((surface-y+.744)/.74,0,1);
    const force=immersed*23.82-10.56-(ride?1.617:0);
    velocity+=force*dt;
    velocity*=Math.exp(-(immersed*4.282+.306)*dt);
    y=clamp(y+velocity*dt,low,rope);
    if(y<=low||y>=rope)velocity=0;
    p.position.y=y;line.visible=y>low+.024;
    line.position.y=(y-.691)*.5;line.scale.y=(y-.722)/.113;
    contact.material.opacity=.453/Math.max(1,y*y);
    if(ride)loc.y=y+1.62;
    const above=ride||feet>y-.151;
    collision.disabled=above||loc.y<y-.886;
    return onTop&&above?Math.max(floor,y):floor;
  };
}

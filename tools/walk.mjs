import assert from 'node:assert/strict';
export const pathfinder=p=>async(id,at,{aim=true}={})=>{
  // Compute a route around solid obstacles. Simulate only turning and holding
  // the same W key as the player, never write camera position or quest flags.
  const outcome=await p.evaluate(([id,at])=>{
    const {pilot:w,w:world,cam}=game;
    const item=world.items.find(i=>i.id===id);if(!item)throw Error('unknown item '+id); const target=item.pos;
    const blocked=(x,z)=>{
      const f={x,y:w.pos.y,z};world.constrain?.(f);
      if(Math.hypot(x-f.x,z-f.z)>.005)return true;
      return world.blocks.some(o=>{if(o.disabled)return false;
      const dx=Math.abs(x-o.x),dz=Math.abs(z-o.z);
      return o.r?Math.hypot(dx,dz)<o.r+.323:Math.hypot(Math.max(0,dx-o.w),Math.max(0,dz-o.d))<.323;
    });};
    const dist=(x,z)=>Math.hypot(x-target.x,z-target.z);
    const q=[[w.pos.x,w.pos.z,null]],visited=new Set();
    let goal=null;
    for(let j=0;j<q.length;j++){
      const cell=q[j],[x,z]=cell;
      const near=at?Math.hypot(x-at[0],z-at[1])<.232:id==='bloom'? Math.hypot(x-target.x-1.1,z-target.z+.15)<.22 :
        id==='wardrobe'?Math.hypot(x-target.x,z-target.z+1.57)<.24 : dist(x,z)<(id==='oak'?1.86:1.63);
      if(near){goal=cell;break;}
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const nx=x+dx*.298,nz=z+dz*.298;
        if(Math.abs(nx)>world.limits[0]-.32||Math.abs(nz)>world.limits[1]-.32||blocked(nx,nz))continue;
        const k=Math.round(nx/.298)+','+Math.round(nz/.298);
        if(visited.has(k))continue;
        visited.add(k);q.push([nx,nz,cell]);
      }
    }
    if(!goal)throw Error('no route to '+id);
    const path=[];for(let c=goal;c;c=c[2])path.unshift(c.slice(0,2));
    const face=(x,y,z)=>{
      const yaw=Math.atan2(w.pos.x-x,w.pos.z-z);
      const pitch=Math.atan2(y-cam.position.y,Math.hypot(x-w.pos.x,z-w.pos.z));
      w.look((w.yaw-yaw)/.00217,(w.pitch-pitch)/.00217,100);
    };
    let i=0;
    while(i<path.length-1){
      let last=i+1;
      for(let j=i+2;j<path.length;j++){
        const [x,z]=path[j];let good=true;
        const n=Math.ceil(Math.hypot(x-w.pos.x,z-w.pos.z)/.12);
        for(let k=1;k<=n;k++)if(blocked(w.pos.x+(x-w.pos.x)*k/n,w.pos.z+(z-w.pos.z)*k/n)){good=false;break;}
        if(!good)break;
        last=j;
      }
      const [x,z]=path[last];face(x,1.5,z);
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
      runFor(Math.hypot(x-w.pos.x,z-w.pos.z)/({garden:2.68,house:2.37,forest:3.32,room:2.37,station:2.37}[world.name]??world.quest.speed),false);
      document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));runFor(.46,false);
      i=last;
    }
    face(target.x,target.y,target.z);runFor(.04,false);
    return {aim:w.aimed?.id,at:w.pos.toArray(),steps:path.length};
  },[id,at]);
  console.log('walk+aim',id,outcome.aim,outcome.steps);
  if(aim)assert.equal(outcome.aim,id,JSON.stringify(outcome));
  return outcome;
};

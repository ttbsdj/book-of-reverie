import {askKey} from './scenery.js';

// Scene-specific controls plug into the same ray, keyboard, pointer lock and
// save pipeline as the bedroom. Moving objects keep their original target id.
export class Quest {
  constructor(world){
    this.w=world;
    this.controls=new Map();
    this.names=Object.create(null);
    this.frames=[];this.resets=[];this.exits=[];
  }
  on(id,prompt,use,allowed){
    this.controls.set(id,{prompt,use,allowed});
  }
  bind(id,pos,box,prompt,use,allowed){
    this.on(id,prompt,use,allowed);
    return this.w.item(id,...pos,...box);
  }
  allowed(id,s,pilot){
    return this.controls.get(id)?.allowed?.(s,pilot);
  }
  action(id,s){
    const f=this.controls.get(id)?.prompt;
    const pair=typeof f==='function'?f(s):f;
    const name=this.names[id];
    if(!name||!pair)return pair;
    const text=typeof name==='function'?name(s):name;
    return text?[pair[0],text]:pair;
  }
  use(g,id,button){
    const target=this.controls.get(id);
    if(!target)return false;
    const p=this.action(id,g.state);
    if(p===undefined)return false;
    if(p&&p[0]!=='注视'&&(button==='E')!==(p[0]==='E')&&!target.both)
      return askKey(g,p[0],p[1]);
    return target.use(g,button)!==false;
  }
  both(id){this.controls.get(id).both=true;}
  tick(g,dt){for(const frame of this.frames)frame(g,dt);}
  reset(s){for(const reset of this.resets)reset(s);}
  exit(){for(const exit of this.exits)exit();}
}
export const click=action=>['左键',action];
export const hand=action=>['E',action];
export const sealed=(s,k)=>!(s.unsealed&(1<<k));
export const forSeal=(k,prompt)=>s=>s.feather&&sealed(s,k)?prompt:undefined;
export function needFeather(g){
  if(g.state.feather)return false;
  g.pilot.senseUntil=g.time+8;
  g.ui.describe('羽毛刻痕','林口的栗羽好像在等我。',g.time);
  return true;
}

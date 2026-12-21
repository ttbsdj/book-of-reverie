import {gameLine} from './scenery.js';

// Observations, a rule, then a concrete step. Only the third deliberate
// request can point at a solution. A new situation always starts at tier one.
export function clues(q,voice,choose){
  let last='',level=-1,until=-1,goal='';
  q.resets.push(()=>{last='';level=-1;until=-1;goal='';});
  q.hint=g=>{
    const [id,look,rule,action,target]=choose(g);
    level=id===last&&g.time<until&&level<2?level+1:0;
    last=id;until=g.time+38;goal=level===2?target:'';
    g.audio.play('hello');
    g.pilot.senseUntil=g.time+10;
    const label=['观察　·　H 了解规律','规律　·　再按 H 展开做法','做法'][level];
    gameLine(g,voice+'　/　'+label,[look,rule,action][level],8.36);
  };
  q.reveal=g=>level===2&&goal&&g.time<until-26&&last===choose(g)[0]?goal:'';
}

// The compass can help find a district. Within it, leave discovery to the
// player. Item pickup and travel remain legible after the puzzle is solved.
export function district(g,item,radius){
  const dest=g.w.items.find(o=>o.id===item);
  if(!dest)return '';
  const p=g.pilot.pos;
  return Math.hypot(p.x-dest.pos.x,p.z-dest.pos.z)>radius?item:'';
}

import { fresh, forestTrial } from './story.js';
import { enterPage,lateAreas } from './folio-progress.js';
import { finishedSea } from './sea-progress.js';

// The main route is linear, even though players can revisit earlier areas.
// Remember only the furthest arrival, separately from the replaceable save.
const route=['room','garden','forest','house','station','tunnel','ocean',...lateAreas];

export function visitedAreas(save,history){
  let last=route.indexOf(history);
  if(save){
    // A legacy save may be on the way back. A solved exit alone does
    // not prove the player has crossed it.
    const visited=save.sea?'ocean':save.blessed?'tunnel':save.ticket||save.platform?'station':save.complete?'house':
      save.feather||save.bloom==='held'||save.bloom==='placed'?'forest':save.heard||save.ended?'garden':'room';
    last=Math.max(last,route.indexOf(save.area),route.indexOf(visited));
  }
  return route.slice(0,last+1);
}

// Each replay starts with just the prerequisites of the selected area.
// In particular, the tunnel begins with the fall, before the first memory.
export function chapterStart(area){
  if(area==='room')return fresh();
  if(area==='garden')return {...fresh(),area,apple:'plated',door:true};
  if(area==='forest')return forestTrial();
  const house={...forestTrial(),area:'house',feather:true,unsealed:31,shards:31,key:true,unlocked:true};
  if(area==='house')return house;
  const station={...house,area:'station',complete:true,bloom:'placed'};
  if(area==='station')return station;
  const tunnel={...station,area:'tunnel',ticket:true,rift:true};
  if(area==='tunnel')return tunnel;
  if(area==='ocean')return {...tunnel,area,blessed:true,memories:63,vault:true,depth:72};
  if(lateAreas.includes(area))return enterPage({...tunnel,blessed:true,memories:63,vault:true,depth:72,sea:finishedSea()},area);
  return null;
}

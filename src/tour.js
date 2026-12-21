import {chapterStart,visitedAreas} from './chapters.js';
import {route,shrines} from './sea-progress.js';
import {step} from './story.js';

// Local review build only. The shipping chapter menu never reads these
// checkpoints. Build each entry from gameplay operations, not a second save format.
export function tourAreas(){
  return [...visitedAreas(null,'ocean'),...[...shrines,'palace','depth'].map(x=>'sea-'+x)];
}
export function tourStart(area){
  if(!area.startsWith('sea-'))return chapterStart(area);
  const zone=area.slice(4);
  const s=step(chapterStart('ocean'),'takeShell');
  if(shrines.includes(zone))return step(s,route('court',zone));
  if(zone!=='palace'&&zone!=='depth')return null;
  const air=id=>({type:'air',id});
  const words=ids=>ids.flatMap(i=>[{type:'fishWord',i},'write']);
  const stages={
    garden:[air('nursery'),...[0,1,2].flatMap(i=>[{type:'jelly',i},'moor']),air('nursery'),'lift','wakeTower'],
    library:[...words([1]),air('stacks'),...words([2]),'bookmark',air('stacks'),...words([0,3,4]),'farShore'],
    ship:['readLog','freeBall',air('stern'),air('bow'),'weigh',air('cabin'),'captain'],
    mirror:['takePearl','throughGlass','together']
  };
  const court=shrines.flatMap(k=>[route('court',k),...stages[k],route(k,'court')]).reduce(step,s);
  const palace=step(court,route('court','palace'));
  return zone==='depth'?['warn','greatBell',route('palace',zone)].reduce(step,palace):palace;
}

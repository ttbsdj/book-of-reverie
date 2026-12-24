import {chapterStart,visitedAreas} from './chapters.js';
import {reaches} from './river-course.js';
import {route,shrines} from './sea-progress.js';
import {step} from './story.js';
import {lateAreas} from './folio-progress.js';

// Local review build only. The shipping chapter menu never reads these
// checkpoints. Build each entry from gameplay operations, not a second save format.
export function tourAreas(){
  return [...visitedAreas(null,'ocean'),...[...shrines,'palace','depth'].map(x=>'sea-'+x),...lateAreas];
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
    garden:[air('nursery'),...[0,1].flatMap(i=>[{type:'jelly',i},'moor']),{type:'jelly',i:2},'nestJelly',air('nursery'),'freeJelly','lift','wakeTower'],
    library:[...words([1]),air('stacks'),...words([2]),'bookmark',air('stacks'),...words([0,3,4]),{type:'farShore',gates:reaches.length,seen:7,marks:[1,0,2],answers:[1,0,2]}],
    ship:['readLog','freeBall',air('stern'),air('bow'),'weigh',air('cabin'),'untie','unlatch',air('cabin'),'captain'],
    mirror:['takePearl','throughGlass','together',{type:'mime',at:2},'replayHand']
  };
  const court=shrines.flatMap(k=>[route('court',k),...stages[k],route(k,'court')]).reduce(step,s);
  const palace=step(court,route('court','palace'));
  return zone==='depth'?['warn','tideLink','wipeGlass','beckon','greatBell',route('palace',zone)].reduce(step,palace):palace;
}
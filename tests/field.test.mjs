import {test} from 'node:test';
import assert from 'node:assert/strict';
import {step,restore} from '../src/story.js';
import {chapterStart} from '../src/chapters.js';
import {connected,grove} from '../src/grove-progress.js';
import {platform,soundProgress} from '../src/platform-progress.js';
import {sale,inspection,enterRail,restoreVoice} from './routes.mjs';
const replay=s=>restore(JSON.stringify(s));
function walk(s,...ops){
  for(const a of ops){
    const old=JSON.stringify(s);
    const next=step(s,a);assert.notEqual(next,s,JSON.stringify(a));
    assert.equal(old,JSON.stringify(s));s=replay(next);
    assert.deepEqual(s,next);
  }return s;
}
function invalid(s,...ops){for(const a of ops)assert.equal(step(s,a),s,JSON.stringify(a));}
test('the wheel, sluice and moon form a durable dependency across return trips',()=>{
  const f=chapterStart('forest');
  invalid(f,'plank','mend','scoop','sluice','bearing','escapeLamp');
  const start=walk(f,'keeper');invalid(start,'mend','scoop','sluice','gem0');
  const wood=walk(start,'plank','garden','woods');
  assert.equal(grove(wood).plank,true);
  invalid(wood,'plank','scoop','sluice');
  const wheel=walk(wood,'mend','gem0');invalid(wheel,'plank','mend','scoop');
  const water=walk(wheel,'sluice','sluice','sluice','scoop','gem4');
  assert.equal(water.shards,17);
  assert.equal(replay({...water,grove:{...water.grove,plank:true}}),null);
});
test('both projections must meet and escaped light must be returned',()=>{
  let s=walk(chapterStart('forest'),'keeper','escapeLamp');
  invalid(s,'gem3','escapeLamp','crossShadow');
  s=walk(s,'bearing','height','bearing','bearing');assert.ok(!connected(s));
  s=walk(s,'height');assert.ok(connected(s));invalid(s,'bearing','height','gem2');
  s=walk(s,'crossShadow','gem2','relight','gem3');assert.equal(s.shards,12);
  assert.equal(grove(s).spark,false);
  for(const k of ['bearing','height'])assert.equal(replay({...s,grove:{...s.grove,[k]:-1}}),null);
});
test('every step in the station survives reload and detours. Only the reflected door opens the rift',()=>{
  let s=chapterStart('station');
  invalid(s,'ticket','rail','openOffice','validatePass','descend');
  for(const [i,a] of [...sale,...enterRail].entries()){
    if(platform(s).stage<17)invalid(s,'rail','descend');
    if(!s.ticket&&platform(s).stage<6)invalid(s,'ticket');
    s=walk(s,a);assert.deepEqual(walk(s,'home','passage'),s);
  }
  assert.equal(s.rift,true);assert.equal(walk(s,'descend').area,'tunnel');
  const old={...chapterStart('station'),ticket:true,rift:true};
  assert.equal(walk(old,'descend').area,'tunnel');
});
test('misplaced sounds can be swapped, retrieved, returned and cannot be duplicated',()=>{
  const s=walk(chapterStart('station'),...sale,...inspection);
  invalid(s,'peel','openPlatform','rail',{type:'bottle',i:10},{type:'giveSound',i:3});
  const meow={type:'bottle',i:5},door={type:'giveSound',i:4};
  const wrong=walk(s,meow,door);
  assert.equal(platform(wrong).sounds[4],5);invalid(wrong,meow);
  const swap=walk(wrong,...restoreVoice(4));assert.equal(platform(swap).hand,5);
  const right=walk(swap,{type:'giveSound',i:5});assert.equal(soundProgress(platform(right)),2);
  const b=walk(right,door,'putBack');assert.equal(soundProgress(platform(b)),1);
  const c=walk(b,...[4,1,0,2,3,6].flatMap(restoreVoice));
  assert.equal(platform(c).stage,13);
  invalid(c,meow,door,'rail');
  for(const bad of [{hand:1},{stage:17},{stage:-1},{sounds:[0,0]},{channel:4},{hand:-2},{beam:2}]){
    assert.equal(replay({...c,platform:{...c.platform,...bad}}),null);
  }
});

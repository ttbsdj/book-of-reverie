import {test} from 'node:test';
import assert from 'node:assert/strict';
import {step,restore} from '../src/story.js';
import {chapterStart} from '../src/chapters.js';
import {connected,grove} from '../src/grove-progress.js';
import {platform,soundProgress} from '../src/platform-progress.js';
import {sale,inspection,enterRail,restoreVoice,startShift,finishShift,swap,playTone} from './routes.mjs';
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
  const quiet=walk(wheel,'sluice','sluice','sluice','shade');
  invalid(quiet,'scoop');
  const water=walk(quiet,'shade','scoop','gem4');
  assert.equal(water.shards,17);
  assert.equal(replay({...water,grove:{...water.grove,plank:true}}),null);
});
test('both projections must meet and escaped light must be returned',()=>{
  let s=walk(chapterStart('forest'),'keeper','escapeLamp');
  invalid(s,'gem3','escapeLamp','crossShadow');
  s=walk(s,'bearing','height','bearing','bearing');assert.ok(!connected(s));
  s=walk(s,'height');assert.ok(!connected(s));invalid(s,'borrow','hangLamp','crossShadow');
  s=walk(s,'relight','borrow','replaceLamp','borrow','hangLamp');
  assert.ok(connected(s));invalid(s,'bearing','height','gem2');
  s=walk(s,'unhook','replaceLamp','crossShadow','gem2','gem3');assert.equal(s.shards,12);
  assert.equal(grove(s).spark,false);
  for(const k of ['bearing','height'])assert.equal(replay({...s,grove:{...s.grove,[k]:-1}}),null);
});
test('the final phrase persists and 0.1.6 sun bridges stay connected after migration',()=>{
  const f=walk(chapterStart('forest'),'keeper');
  invalid(f,'choir');
  const old=replay({...f,grove:{plank:false,spark:false,bearing:3,height:2,quiet:false}});
  assert.ok(connected(old));
  const v=walk(old,'screen','screen','verse','garden','woods');
  assert.ok(grove(v).verse&&connected(v));
  const end=walk(v,'choir','gem1','crossShadow','gem2');
  assert.equal(end.shards,6);
  for(const extra of [{shade:3},{lamp:'hand'},{screen:1}])assert.equal(replay({...end,grove:{...end.grove,...extra}}),null);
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
  const c=walk(b,...[4,1,0,3,6].flatMap(restoreVoice),...finishShift);
  assert.equal(platform(c).stage,13);
  invalid(c,meow,door,'rail');
  for(const bad of [{hand:1},{stage:17},{stage:-1},{sounds:[0,0]},{channel:4},{hand:-2},{beam:2}]){
    assert.equal(replay({...c,platform:{...c.platform,...bad}}),null);
  }
});

test('night window uses sound reactions and accepts either the book or the shoes',()=>{
  const at=walk(chapterStart('station'),...sale.slice(0,5));
  invalid(at,'servePass','ticket');
  const clerk=walk(at,...sale.slice(5),...inspection);
  invalid(clerk,{type:'bottle',i:2},'claimWhistle');
  const n=walk(clerk,...startShift);
  invalid(n,'claimWhistle',{type:'giveSound',i:6},swap(0,0),playTone(2,5));
  const scare=walk(n,swap(0,2),playTone(2,1));assert.equal(scare.platform.night.cat,0);
  const quiet=walk(n,swap(1,3),swap(1,2),playTone(3,1),playTone(3,2),playTone(3,3),swap(0,1));
  invalid(quiet,'claimWhistle');
  const win=walk(quiet,swap(1,3),playTone(3,3),'claimWhistle');
  assert.equal(win.platform.quietTicket,true);assert.equal(win.platform.hand,2);
  const left=walk(win,'putBack',{type:'bottle',i:2});
  const door=walk(left,{type:'giveSound',i:2},'peel','openPlatform','liftVerb','waitTrain','focusLamp','focusLamp','clearSpout','clearGrate');
  invalid(door,'fitVerb','rail',{type:'shunt',z:NaN},{type:'shunt',z:8});
  const part=walk(door,{type:'shunt',z:1.13});invalid(part,'rail','fitVerb');
  const dock=walk(part,{type:'shunt',z:-.57});invalid(dock,'rail');
  assert.ok(walk(dock,'fitVerb','rail').rift);
  assert.ok(!walk(n,...finishShift).platform.quietTicket);
  const old={...clerk,platform:{...clerk.platform,hand:2}};
  assert.equal(walk(replay(old),'putBack',{type:'bottle',i:2}).platform.freed,true);
});

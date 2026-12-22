import assert from 'node:assert/strict';
import test from 'node:test';
import {AREAS, fresh, restore, step, lines, bookClue, isMushroomAnswer} from '../src/story.js';
import {RADIUS, move, walkVector} from '../src/motion.js';
import {unlocks,forge} from './routes.mjs';
const run=(...actions)=>actions.reduce(step,fresh());
const cross=['take','place','open','enter'];
const tune=['bell0','bell2','bell1'];

test('the prologue, the five crystals, the key and the treehouse have independent gates',()=>{
  const g=run(...cross,...tune);
  assert.equal(step(g,'woods'),g);
  const forest=step(step(g,'finish'),'woods');
  assert.equal(step(forest,'seal0'),forest);
  assert.equal(step(forest,'gem0'),forest);
  const f=step(forest,'keeper');
  assert.equal(f.area,'forest');
  let permutations=0;
  function visit(s,remaining){
    assert.deepEqual(restore(JSON.stringify(s)),s);
    assert.equal(step(s,'unlock'),s);
    assert.equal(step(s,{type:'unlock',answer:'8'}),s);
    assert.equal(step(s,'inside'),s);
    if(remaining.length){
      assert.equal(step(s,'forge'),s);assert.equal(step(s,forge),s);
      for(const i of remaining){
        assert.equal(step(s,'seal'+i),s);
        if(!(s.unsealed&(1<<i)))assert.equal(step(s,'gem'+i),s);
        // The mill must run before the moon can be taken. Its own
        // crystal can be collected at any time after the repair.
        const ready=i===4&&!(s.unsealed&1)?unlocks[0].reduce(step,s):
          i===2&&!(s.unsealed&8)?unlocks[3].reduce(step,s):s;
        const marked=unlocks[i].reduce(step,ready);
        assert.ok(marked.unsealed&(1<<i));
        assert.deepEqual(restore(JSON.stringify(marked)),marked);
        assert.equal(step(marked,'seal'+i),marked);
        const t=step(marked,'gem'+i);
        assert.equal(step(t,'gem'+i),t);
        visit(t,remaining.filter(n=>n!==i));
      }
      return;
    }
    permutations++;
    assert.equal(s.shards,31);
    assert.equal(step(s,'forge'),s);
    const key=step(s,forge);
    assert.equal(key.key,true);
    assert.equal(step(key,'inside'),key);
    assert.equal(step(key,'unlock'),key);
    for(const answer of ['7','',9,'78','-8','十八','8.8','8+0'])assert.equal(step(key,{type:'unlock',answer}),key);
    const open=step(key,{type:'unlock',answer:'八朵'});
    assert.equal(open.unlocked,true);
    const h=step(open,'inside');
    assert.equal(h.area,'house');
    const end=step(h,'read');
    assert.equal(end.complete,true);
    assert.deepEqual(restore(JSON.stringify(end)),end);
    assert.equal(step(end,'outside').shards,31);
  }
  visit(f,[0,1,2,3,4]);
  assert.equal(permutations,120);
  for(const invalid of [{key:true},{unlocked:true},{complete:true},{shards:32},{shards:-1},{area:'house'},
    {shards:1,unsealed:2},{unsealed:1,feather:false},{unsealed:32},{unsealed:-1},{feather:'false'}])
    assert.equal(restore(JSON.stringify({...f,...invalid})),null);
});

test('a pre-seal save keeps earned crystals but cannot bypass any new puzzle',()=>{
  const old={area:'forest',apple:'plated',bells:7,door:true,ended:true,shards:18,key:false,complete:false,unlocked:false};
  const s=restore(JSON.stringify(old));
  assert.equal(s.feather,true);assert.equal(s.unsealed,18);assert.equal(s.shards,18);
  assert.equal(step(s,'gem0'),s);
  assert.equal(step(s,'gem1'),s);
  assert.equal(step(s,'forge'),s);
  const end=restore(JSON.stringify({...old,area:'house',shards:31,key:true,complete:true,unlocked:true}));
  assert.equal(end.complete,true);assert.equal(end.unsealed,31);
  assert.equal(restore(JSON.stringify({...old,shards:0})).feather,false);
  const partial=unlocks[3].reduce(step,s);
  assert.deepEqual(step(step(partial,'garden'),'woods'),partial);
});

test('only breakfast gates the bedroom, observations are optional and never a second task',()=>{
  const s=fresh();
  for(const action of ['place','open','enter','return','bell0','finish','invalid'])assert.equal(step(s,action),s);
  assert.equal(run('take','open','enter').area,'room');
  assert.equal(run('take','take','open','enter').door,false);
  assert.equal(run('take','place','enter').area,'room');
  assert.equal(AREAS.room.complete(run('take')),false);
  assert.equal(AREAS.room.complete(run('take','place')),true);
  for(const clue of ['note','globe','chair']){
    assert.deepEqual(run(clue,...cross),run(...cross));
    assert.equal(run('take','place',clue,clue,clue,'open').door,true);
  }
  assert.equal(run('globe','chair','note','open').door,false);
  assert.equal(run('chair','note','take','globe','place','open').door,true);
  assert.equal(run(...cross).area,'garden');
});

test('the objective and clues follow the item',()=>{
  let s=fresh();
  for(const [goal,action,word] of [['apple','take','苹果'],['plate','place','盘'],['door','open','门'],['door','enter','光']]){
    assert.doesNotMatch(AREAS.room.goal(s)[1]+bookClue(s),/铃|顺序|曲谱/);
    assert.equal(AREAS[s.area].goal(s)[0],goal);
    assert.ok(bookClue(s).includes(word));
    s=step(s,action);
  }
  assert.equal(AREAS.garden.goal(s)[0],'bells');
  assert.ok(lines.some(arr=>arr[1].includes('困')));
  assert.ok(lines.some(arr=>arr[1].includes('谜')));
});

test('exactly one of the 27 three-note tunes wakes the spring, wrong bells reset the phrase',()=>{
  for(const a of tune)for(const b of tune)for(const c of tune){
    assert.equal(AREAS.garden.complete(run(...cross,a,b,c)),[a,b,c].join()===tune.join());
  }
  assert.equal(run(...cross,'bell0','bell0').bells,0);
  assert.equal(run(...cross,'bell0','bell1').bells,0);
  let s=run(...cross,'bell0','bell2','return');
  assert.equal(s.area,'room');
  assert.equal(s.bells,5);
  assert.equal(s.apple,'plated');
  assert.equal(s.door,true);
  s=step(s,'enter');
  assert.equal(step(s,'finish'),s);
  s=step(s,'bell1');
  assert.equal(AREAS.garden.complete(s),true);
  assert.equal(step(s,'bell0'),s);
  assert.equal(AREAS.garden.goal(s)[0],'journal');
  assert.equal(step(s,'finish').ended,true);
  assert.equal(AREAS.garden.goal(step(s,'finish'))[0],'journal');
});

test('legacy unfinished tunes reset in place and completed gardens stay completed',()=>{
  const old={apple:'plated',door:true,bells:3,area:'garden',ended:false};
  const s=restore(JSON.stringify(old));
  assert.deepEqual(s,run(...cross));
  assert.deepEqual(restore(JSON.stringify({...old,bells:7})),run(...cross,...tune));
  for(const value of ['8','  ８  ','八个','8 朵','八',8])assert.ok(isMushroomAnswer(value));
});

test('all reachable saves round-trip, corrupt or impossible saves cannot skip a lock',()=>{
  const seen=new Set(),todo=[fresh()];
  while(todo.length){
    const s=todo.pop(), json=JSON.stringify(s);
    if(seen.has(json))continue;
    seen.add(json);assert.deepEqual(restore(json),s);
    if(s.area==='garden')assert.ok(s.door && s.apple==='plated');
    if(s.ended)assert.equal(s.bells,7);
    for(const a of [...cross,'bell0','bell1','bell2','return','finish'])todo.push(step(s,a));
  }
  assert.equal(seen.size,15);
  for(const delta of [{heard:1},{heard:'false'},{bells:1},{bells:3,heard:true},{bells:6,heard:true},{bells:4,heard:true}])
    assert.equal(restore(JSON.stringify({...run(...cross),...delta})),null);
  for(const raw of ['','{','undefined','[]','null',...[
    {area:'garden'}, {door:true},{area:'constructor'},{apple:'gone'},{bells:8},{bells:1},{ended:true}
  ].map(delta=>JSON.stringify({...fresh(),...delta}))])assert.equal(restore(raw),null);
});

test('W and strafe are camera-relative and diagonals are normalized',()=>{
  for(let a=-3.5;a<3.5;a+=.31){
    const [x,z]=walkVector(a,1,1);assert.ok(Math.abs(Math.hypot(x,z)-1)<1e-6);
    const w=walkVector(a,0,1),right=walkVector(a,1,0);
    assert.ok(Math.abs(w[0]*right[0]+w[1]*right[1])<1e-6);
  }
  assert.equal(walkVector(0,0,1)[1],-1);
  assert.equal(walkVector(Math.PI/2,0,1)[0],-1);
});

test('substeps block tunnelling through furniture, walls and the shut gate',()=>{
  const w={limits:[4,3],blocks:[{x:-1,z:0,w:.6,d:.05},{x:2,z:0,r:.6}],gate:{x:0,half:.702}};
  let p={x:-1.4,z:1};
  move(p,.4,-4,w,true);
  assert.ok(p.z>=.05+RADIUS-1e-6 && p.x>-1.16);
  p={x:2,z:1.24};move(p,0,-4,w,true);
  assert.ok(p.z>=.6+RADIUS-1e-6);
  p={x:0,z:1};assert.equal(move(p,0,-5,w,false),false);
  assert.ok(p.z>=-3+RADIUS-1e-6);
  assert.equal(move(p,0,-1,w,true),true);
  p={x:.556,z:1};assert.equal(move(p,0,-5,w,true),false);
});

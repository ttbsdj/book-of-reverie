import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,newTrip,depart,answer,reaches,memories,END,CRUISE,reviewS,startReview,returnToDock,crossing,isCrossing} from '../src/river-course.js';
import {seeded} from '../src/motion.js';

const line=[5,-1.15,5,-1.08,5.8,-5.4,0,6.3,-5.4];
function steer(q){
  const target=line[q.passed]??0;
  return Math.abs(target-q.x-q.v*.119)<.296?0:Math.sign(target-q.x-q.v*.119);
}
function follow(q,dt=1/60,slow=false){
  for(let i=0;i<1200/dt&&q.phase!=='quiz';i++){
    advance(q,dt,steer(q),slow);
    assert.ok(q.bumps<=3,'failed repeatedly at '+q.s);
  }
}
test('a journey takes steering, even when hugging one bank or drifting backwards from a collision',()=>{
  for(const side of [0,1,-1]){
    const q=newTrip();advance(q,10);assert.equal(q.s,0);
    depart(q);advance(q,126,side);
    assert.equal(q.arrived,false);assert.ok(q.bumps>0);assert.equal(crossing(q),null);
  }
});
test('ordinary single-key steering gets through all rapids at different frame rates',()=>{
  for(const dt of [1/12,1/24,1/60,1/144]){
    const q=newTrip();depart(q);follow(q,dt);
    assert.equal(q.bumps,0);
    assert.equal(q.s,END);assert.equal(q.seen,7);assert.equal(q.passed,reaches.length);
    assert.ok(q.time>68&&q.time<130);
    assert.equal(q.phase,'quiz');
    const slow=newTrip();depart(slow);follow(slow,dt,true);
    assert.equal(slow.bumps,0);assert.ok(slow.time>q.time*2);
  }
});
test('guided recovery always retries only the current rapid and keeps the scenery',()=>{
  const q=newTrip(),marks=[...q.marks];depart(q);
  while(q.passed<4)advance(q,.05,steer(q));
  const before=q.seen;
  let n=0;
  while(!q.bumps&&n++<430)advance(q,.05,Math.sign(-q.x));
  assert.equal(q.phase,'hit');assert.equal(q.hit.kind,'whirl');
  advance(q,1.46);assert.equal(q.phase,'sail');
  assert.ok(q.s>reaches[3]&&q.s<reaches[4]-25);
  assert.equal(q.seen,before);assert.deepEqual(q.marks,marks);
  follow(q);assert.equal(q.phase,'quiz');assert.equal(q.bumps,1);
});
test('the three memories must be noticed during one run and restored on shore',()=>{
  const combinations=new Set();
  for(let i=0;i<90;i++){
    const q=newTrip(seeded(i*9719));
    assert.equal(answer(q,0),false);
    const marks=[...q.marks];depart(q);follow(q,.08);
    combinations.add(marks.join(''));
    assert.equal(crossing(q),null);
    for(let j=0;j<3;j++){
      assert.deepEqual([...q.choices[j]].sort(),[0,1,2]);
      assert.equal(answer(q,(marks[j]+1)%3),false);assert.equal(q.phase,'miss');
      assert.equal(answer(q,marks[j]),false);assert.equal(q.question,j);
      startReview(q);advance(q,4.15);assert.ok(reviewS(q)<memories[j].at);
      assert.deepEqual(q.marks,marks);assert.equal(q.s,END);assert.equal(answer(q,marks[j]),false);
      returnToDock(q);assert.ok(answer(q,marks[j]));
    }
    assert.equal(q.phase,'ending');assert.equal(answer(q,0),false);
    const proof=crossing(q);assert.ok(isCrossing(proof));
    for(const bad of [[3,0,0],[],Array(3),[1,'2',0],[.1,0,0]]){
      assert.equal(isCrossing({...proof,answers:bad,marks:bad}),false);
    }
    assert.equal(isCrossing({...proof,gates:reaches.length-1}),false);
  }
  assert.ok(combinations.size>=24);
});
test('the route keeps cruise speed through all three sights with no scripted slowdown',()=>{
  for(const dt of [1/12,1/30,1/60,1/144]){
    const q=newTrip();depart(q);
    let sampled=0;
    while(q.phase==='sail'&&q.time<100){
      advance(q,dt,steer(q));
      if(q.s>60&&q.s<=END-16){
        assert.ok(Math.abs(q.speed-CRUISE)<.00001,'speed changed at '+q.s);
        memories.forEach(({at},i)=>{if(Math.abs(q.s-at)<1)sampled|=1<<i;});
      }
    }
    assert.equal(sampled,7);
    assert.equal(q.bumps,0);assert.equal(q.phase,'dock');
    assert.ok(q.time>=82&&q.time<=87,'unexpected transit time '+q.time);
  }
});
test('only the player can brake mid-river and releasing restores speed even at a landmark',()=>{
  for(const {at} of memories){
    const q=newTrip();depart(q);q.s=at-32;q.started=10;q.speed=CRUISE;
    advance(q,1,0,true);assert.ok(q.speed<CRUISE*.4);
    advance(q,3,0,false);assert.ok(q.speed>CRUISE-.001);
    assert.ok(q.s<at&&q.s>at-18);
  }
});
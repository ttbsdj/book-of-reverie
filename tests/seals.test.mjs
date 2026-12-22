import test from 'node:test';
import assert from 'node:assert/strict';
import {turn,solved,hint,traceWater,makeBoard} from '../src/seals.js';
import {pathX,RED_MUSHROOMS} from '../src/woodland.js';
import {forestTrial,isMushroomAnswer,step,restore} from '../src/story.js';

test('the gate answer counts unique, well-spaced red caps on both sides of the trail',()=>{
  const n=RED_MUSHROOMS.length;
  assert.equal(n,8);
  const sides=new Set();
  for(const [i,[x,z,scale]] of RED_MUSHROOMS.entries()){
    const offset=x-pathX(z);
    sides.add(Math.sign(offset));
    assert.ok(Math.abs(offset)>.65&&Math.abs(offset)<1.95);
    assert.ok(z<14&&z>-13&&scale>=.75);
    for(const [a,b,size] of RED_MUSHROOMS.slice(i+1))assert.ok(Math.hypot(x-a,z-b)>.32*(scale+size));
  }
  assert.equal(sides.size,2);
  for(let i=0;i<=50;i++)assert.equal(isMushroomAnswer(i),i===n);
  for(const answer of ['八','八朵','８',' 8个 '])assert.ok(isMushroomAnswer(answer));
});

test('the tree house only opens with the assembled key and the observed number of mushrooms',()=>{
  const forest={...forestTrial(),feather:true,shards:31,unsealed:31};
  const answer={type:'unlock',answer:String(RED_MUSHROOMS.length)};
  assert.equal(step(forest,answer),forest);
  const keyed=step(forest,{type:'forge',order:[1,2,3,4,5]});
  for(const wrong of ['unlock',{type:'unlock'},{type:'unlock',answer:'7'},{type:'unlock',answer:'8九'}]){
    assert.equal(step(keyed,wrong),keyed);
    assert.equal(step(keyed,'inside'),keyed);
  }
  const cleared=restore(JSON.stringify(step(keyed,answer)));
  assert.ok(cleared.unlocked);
  assert.equal(step(cleared,'inside').area,'house');
});

const solutions=[
  [0,1,1,2,2,2,3,3,3,4,4,5,6,8,8,8,9,10,11],
  [0,2,1,3,1,2,2,0],
  [10,5,0,1,2,7,6,11,16,17,18,19,14,13,8,9,4],
  [0,2,4,5,7],
  [0,0,1,1,1,2,2]
];

for(const [i,moves] of solutions.entries())test('forest seal '+i+' requires its complete puzzle and ignores invalid moves',()=>{
  const b=makeBoard(i);
  assert.equal(solved(b),false);
  assert.equal(turn(b,-1),'ignore');assert.equal(turn(b,55),'ignore');
  assert.deepEqual(b,makeBoard(i));
  for(const n of moves){
    assert.ok(hint(b,1).length>0);assert.ok(hint(b,2).length>0);
    assert.equal(solved(b),false);
    turn(b,n);
  }
  assert.equal(solved(b),true);
  assert.equal(turn(b,0),'ignore');
  assert.equal(solved(makeBoard(i)),false);
});

test('water entering the pool early does not leave bypassed channels dry',()=>{
  const shortcut=[10,10,10,12,0,0,0,5,0,0,0,3];
  assert.equal(traceWater(shortcut).flows,false);
  assert.equal(traceWater(shortcut).wet.length,6);
});
test('a wrong tone repeats only the current line and ignores already completed lines',()=>{
  const b=makeBoard(1);
  for(const n of [0,2,1,3])turn(b,n);
  assert.equal(turn(b,0),'miss');assert.equal(b.round,1);assert.equal(b.heard,0);
  for(const n of [3,1,2,2,0])turn(b,n);
  assert.equal(solved(b),true);
});
test('the leaf trail rejects shortcuts and supports undo with hints',()=>{
  const b=makeBoard(2);
  assert.equal(turn(b,11),'jump');
  assert.equal(turn(b,12),'ignore');
  turn(b,16);assert.match(hint(b,2),/走岔/);
  assert.equal(turn(b,15),'undo');
  for(const n of [16,17,18,19,14,9])turn(b,n);
  assert.equal(turn(b,4),'early');assert.equal(solved(b),false);
});
test('a corner firefly toggles only itself and the two adjacent lamps, not the next row',()=>{
  const b=makeBoard(3);
  const start=b.lamps;
  turn(b,2);assert.equal(start^b.lamps,4|2|32);
  turn(b,2);assert.equal(b.lamps,start);
});
test('all 512 possible lamp states admit a useful contextual hint',()=>{
  for(let i=0;i<511;i++){
    const b=makeBoard(3);b.lamps=i;
    for(let step=0;step<9&&!solved(b);step++){
      const [,r,c]=hint(b,2).match(/第 (\d) 行第 (\d) 列/);
      turn(b,(Number(r)-1)*3+Number(c)-1);
    }
    assert.ok(solved(b),'unreachable state '+i);
  }
});

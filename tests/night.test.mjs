import test from 'node:test';
import assert from 'node:assert/strict';
import {initialShift,stamped,perform,validShift} from '../src/night-progress.js';

// Search the actual action space. The player can only take adjacent steps,
// the cord always rings at the horn, and the book follows the player.
test('every reachable cat, player and sound arrangement has a path to the window without a reset',t=>{
  const id=(s,pos)=>[pos,s.cat,+s.sleep,+s.scared,+s.chimed,...s.slots].join('');
  const states=new Map(),queue=[];
  function add(n,pos){
    const key=id(n,pos);
    if(!states.has(key)){
      assert.ok(validShift(n));
      const node={pos,n,prev:[],solved:pos===3&&stamped(n)};
      states.set(key,node);queue.push(node);
    }
    return states.get(key);
  }
  for(let pos=0;pos<4;pos++)add(initialShift(),pos);
  for(const cur of queue){
    const {pos,n}=cur;
    const visit=(action,at=pos)=>add(perform(n,action).next,at).prev.push(cur);
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++)visit({type:'swapTones',i,j});
    for(const i of [1,3])visit({type:'playTone',i,at:pos});
    for(const at of [pos-1,pos+1])if(at>=0&&at<4)visit({type:'playTone',i:2,at},at);
  }
  const wins=queue.filter(n=>n.solved);
  assert.ok(wins.some(w=>w.n.chimed)&&wins.some(w=>!w.n.chimed));
  const quiet=wins.filter(n=>!n.n.chimed);
  for(const target of quiet){
    for(const prev of target.prev)if(!prev.quiet&&!prev.n.chimed){prev.quiet=true;quiet.push(prev);}
  }
  for(const target of wins){
    for(const prev of target.prev)if(!prev.solved){prev.solved=true;wins.push(prev);}
  }
  assert.equal(wins.length,states.size);
  assert.ok(queue.every(n=>n.n.chimed||n.quiet||n.pos===3&&stamped(n.n)));
  t.diagnostic(states.size+' reachable combinations, including '+queue.filter(n=>!n.n.chimed).length+' without bell shoes');
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,fresh,restore,step} from '../src/story.js';
import {cases,correct,countMemories,depths,knownDigits,vaultCode} from '../src/dossiers.js';
import {sale,enterRail} from './routes.mjs';

// A real pre-tunnel save shape. Do not spread fresh() here, as that would
// silently populate fields that were absent in 1.4.
const oldStation={
  area:'station',apple:'plated',door:true,heard:true,bells:7,ended:true,
  feather:true,unsealed:31,shards:31,key:true,unlocked:true,complete:true,
  bloom:'placed',ticket:true
};
const reload=s=>restore(JSON.stringify(s));
const roundtrip=s=>{
  const loaded=reload(s);
  assert.deepEqual(loaded,s);
  return loaded;
};
const station=reload(oldStation);
const rift=enterRail.reduce(step,station);
const fall=step(rift,'descend');
const floating=step(fall,'bless');

const answers=[
  ['scarf','basket','cat'],['glass','tower'],['tag','blue'],
  ['window','match','lamp','mirror'],['shell','needle'],['curtain','cork','print','stop','door','go']
];
const recall=(i,answer=answers[i])=>({type:'recall',i,answer});
const dial=code=>({type:'dial',code});
const reject=(s,...actions)=>{
  for(const action of actions)assert.equal(step(s,action),s,JSON.stringify(action));
};

test('loading a 1.4 station save keeps the ticket and initializes only the new fields',()=>{
  const initial={rift:false,blessed:false,memories:0,vault:false,depth:0};
  assert.deepEqual(station,{...oldStation,...initial});
  assert.deepEqual(reload({...oldStation,ticket:false}),{...oldStation,...initial,ticket:false});
  roundtrip(fresh());
  assert.equal(AREAS.station.goal(station)[0],'gate');
});

test('only a ticket holder can trigger the rail event and enter the opening',()=>{
  const early=reload({...oldStation,ticket:false});
  reject(early,'rail','descend','bless','cross',recall(0),dial(vaultCode));
  reject(early,'ticket','openOffice');
  const {platform,...ticket}=sale.reduce(step,early);
  assert.deepEqual(ticket,station);assert.equal(platform.stage,7);
  reject(station,'rail','descend','cross');
  assert.equal(roundtrip(rift).rift,true);
  assert.equal(AREAS.station.goal(rift)[0],'rift');
  assert.deepEqual(step(roundtrip(step(rift,'home')),'passage'),rift);
  assert.equal(roundtrip(fall).area,'tunnel');
  reject(fall,recall(0),dial(vaultCode),'cross');
  assert.equal(roundtrip(floating).blessed,true);
  assert.equal(countMemories(floating),0);
  assert.equal(AREAS.tunnel.goal(floating)[0],'memories');
});

test('blank, wrong, or repeated answers never grant additional digits',()=>{
  reject(floating,recall(-1,answers[0]),recall(6,answers[0]),recall(2.5,answers[2]));
  for(const [i,answer] of answers.entries()){
    const here={...floating,depth:depths[i]};
    assert.equal(correct(i,answer),true,cases[i].name);
    const wrong=answer.slice();
    wrong[0]='unknown';
    reject(here,recall(i,[]),recall(i,wrong),recall(i,null));
    const solved=roundtrip(step(here,recall(i)));
    assert.equal(solved.memories,1<<i);
    assert.equal(countMemories(solved),1);
    reject(solved,recall(i),recall(i,wrong));
  }
});

test('solution order never changes the six stamped positions or the route back from the ocean',()=>{
  assert.match(vaultCode,/^\d{6}$/);
  for(const order of [[0,1,2,3,4,5],[5,4,3,2,1,0],[2,4,1,5,0,3]]){
    let state=floating;
    const digits=Array(6).fill('·');
    for(const [n,i] of order.entries()){
      // Even a player who already knows the code needs all six memories.
      reject({...state,depth:72},dial(vaultCode),'cross');
      state=roundtrip(step({...state,depth:depths[i]+.125},recall(i)));
      if(state.proof){
        assert.equal(state.proof.i,i);reject(state,'matchGlass','slideGlass','liftEnvelope',recall(i));
        assert.equal(knownDigits(state)[i],'·');
        for(const action of ['turnGlass','matchGlass','slideGlass','liftEnvelope'])state=roundtrip(step(state,action));
        assert.equal(state.proof,undefined);
      }
      digits[i]=cases[i].digit;
      assert.deepEqual(knownDigits(state),digits);
      assert.equal(countMemories(state),n+1);
    }
    assert.equal(state.memories,63);
    assert.equal(knownDigits(state).join(''),'425769');
    reject({...state,depth:72},dial('425769'));
    assert.equal(AREAS.tunnel.goal(state)[0],'vault');
    reject({...state,depth:12},dial(vaultCode),'cross');
    const bottom=roundtrip({...state,depth:72});
    const wrong=(Number(vaultCode[0])+1)%10+vaultCode.slice(1);
    reject(bottom,dial(''),dial(vaultCode.slice(1)),dial(wrong),dial(vaultCode+'1'),'cross');
    const unlocked=roundtrip(step(bottom,dial(vaultCode)));
    assert.equal(unlocked.vault,true);
    assert.equal(AREAS.tunnel.complete(unlocked),true);
    const sea=roundtrip(step(unlocked,'cross'));
    assert.equal(sea.area,'ocean');
    const back=roundtrip(step(sea,'backtime'));
    assert.deepEqual(back,unlocked);
    assert.deepEqual(step(back,'cross'),sea);
  }
});

test('restore rejects malformed depth, flags, memories and inconsistent late-game saves',()=>{
  for(const depth of [-1,72.1,'4',null])assert.equal(reload({...floating,depth}),null);
  for(const memories of [-1,64,1.5,'2',null])assert.equal(reload({...floating,memories}),null);
  for(const flag of ['rift','blessed','vault'])assert.equal(reload({...floating,[flag]:1}),null);
  for(const bad of [
    {...rift,ticket:false},{...fall,rift:false},{...station,blessed:true},
    {...fall,depth:1},{...fall,memories:1},{...floating,vault:true,memories:62},
    {...floating,area:'ocean',memories:63,vault:false}
  ])assert.equal(reload(bad),null,JSON.stringify(bad));
});

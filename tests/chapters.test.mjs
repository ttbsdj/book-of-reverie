import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,step,restore} from '../src/story.js';
import {chapterStart,visitedAreas} from '../src/chapters.js';
import {sale,enterRail} from './routes.mjs';

const route=['room','garden','forest','house','station','tunnel','ocean','harbour','theatre','snow','press','dawn'];

test('each revisited segment has a valid independent starting state',()=>{
  for(const [i,area] of route.entries()){
    const s=chapterStart(area);
    assert.equal(s.area,area);
    assert.deepEqual(restore(JSON.stringify(s)),s);
    assert.deepEqual(visitedAreas(s,null),route.slice(0,i+1));
    s.area='edited';
    assert.equal(chapterStart(area).area,area);
  }
  assert.equal(chapterStart('unknown'),null);
});

test('unlock on entry, never for simply solving the exit',()=>{
  const door=['take','place','open'].reduce(step,fresh());
  assert.deepEqual(visitedAreas(door),['room']);
  const garden=step(door,'enter');
  assert.deepEqual(visitedAreas(garden),['room','garden']);
  const forest=chapterStart('forest');
  const ready={...forest,feather:true,unsealed:31,shards:31,key:true,unlocked:true};
  assert.equal(visitedAreas(ready).at(-1),'forest');
  assert.equal(visitedAreas(step(ready,'inside')).at(-1),'house');
  const hole=[...sale,...enterRail].reduce(step,chapterStart('station'));
  assert.equal(hole.rift,true);
  assert.equal(visitedAreas(hole).at(-1),'station');
  const vault=step(chapterStart('ocean'),'backtime');
  assert.equal(visitedAreas(vault).at(-1),'tunnel');
  assert.equal(visitedAreas(vault,'ocean').at(-1),'ocean');
});

test('retain previous highest arrival across earlier saves and restarts',()=>{
  for(const [i,area] of route.entries()){
    assert.deepEqual(visitedAreas(fresh(),area),route.slice(0,i+1));
    assert.deepEqual(visitedAreas(null,area),route.slice(0,i+1));
  }
  assert.deepEqual(visitedAreas(null,'unknown'),[]);
  assert.deepEqual(visitedAreas(null,['ocean']),[]);
  const home=step(sale.reduce(step,chapterStart('station')),'home');
  assert.equal(visitedAreas(home).at(-1),'station');
  const outside=step(step(chapterStart('house'),'read'),'outside');
  assert.equal(visitedAreas(outside).at(-1),'house');
  const back=step(step(chapterStart('garden'),'bell1'),'return');
  assert.equal(visitedAreas(back).at(-1),'garden');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,restore,step} from '../src/story.js';
import {sea,seaGoal,cleared,countLights,route,shrines,unlockedWord} from '../src/sea-progress.js';
import {chapterStart,visitedAreas} from '../src/chapters.js';

const oldOcean=chapterStart('ocean');
const revisit=s=>restore(JSON.stringify(s));
const start=step(oldOcean,'takeShell');
const go=k=>route('court',k),back=k=>route(k,'court');
const air=id=>({type:'air',id}),fishWord=i=>({type:'fishWord',i}),jelly=i=>({type:'jelly',i});
const write=i=>[fishWord(i),'write'];
const paths={
  garden:[air('nursery'),...[1,2,0].flatMap(i=>[jelly(i),'moor']),air('nursery'),'lift','wakeTower'],
  library:[...write(0),...write(3),...write(1),air('stacks'),...write(2),'bookmark',air('stacks'),...write(4),'farShore'],
  ship:['readLog','freeBall',air('stern'),air('bow'),'weigh',air('cabin'),'captain'],
  mirror:['takePearl','throughGlass','together']
};
const loop=k=>[go(k),...paths[k],back(k)];
function play(s,...events){
  for(const e of events){
    const before=JSON.stringify(s);
    const after=step(s,e);
    assert.equal(JSON.stringify(s),before);
    assert.notEqual(after,s,'blocked in '+sea(s).zone+' at '+JSON.stringify(e));
    assert.deepEqual(revisit(after),after,'lost save after '+JSON.stringify(e));
    s=after;
  }
  return s;
}
function refuse(s,...events){
  for(const op of events)assert.equal(step(s,op),s,'invalid action succeeded '+JSON.stringify(op));
}
test('0.1.5 ocean and tunnel saves enter the expanded court without replaying the vault',()=>{
  assert.deepEqual(revisit(oldOcean),oldOcean);
  assert.equal(seaGoal(oldOcean)[0],'shell');
  refuse(oldOcean,go('ship'),go('palace'),'greatBell','depart');
  const b=play(start,go('garden'),air('nursery'),jelly(0),back('garden'),'backtime');
  assert.equal(b.area,'tunnel');
  assert.equal(sea(b).air,'');
  assert.equal(sea(b).carried,0);
  assert.equal(visitedAreas(b).at(-1),'ocean');
  const c=play(b,'cross',go('garden'),'moor');
  assert.equal(sea(c).jellies,1);
  assert.equal(sea(c).carried,-1);
  refuse(c,'backtime',go('ship'),route('garden','mirror'),route('garden','depth'));
});
test('a jelly needs a drained garden and a free cradle, all three need water to lift the platform',()=>{
  let s=play(start,go('garden'));
  refuse(s,jelly(1),jelly(8),'moor','lift','wakeTower');
  s=play(s,air('nursery'),jelly(1));
  refuse(s,jelly(0),'lift','wakeTower',air('bow'));
  s=play(s,'moor',jelly(2),'moor',jelly(0),'moor');
  refuse(s,jelly(1),'moor','lift','wakeTower');
  s=play(s,air('nursery'),'lift','wakeTower');
  assert.ok(cleared(sea(s)));assert.equal(seaGoal(s)[0],'to_court');
  refuse(s,'lift','wakeTower',air('nursery'));
});
test('the library responds to all five substitutions, and to air returning to the ink',()=>{
  let s=play(start,go('library'));
  refuse(s,fishWord(2),fishWord(3),fishWord(4),fishWord(-1),'write','bookmark','farShore');
  s=play(s,...write(0),air('stacks'),...write(3));
  assert.ok(!unlockedWord(sea(s),4));refuse(s,fishWord(4));
  s=play(s,air('stacks'),...write(4));
  assert.equal(sea(s).story,9);refuse(s,'farShore');
  s=play(s,...write(1));refuse(s,fishWord(2));
  s=play(s,air('stacks'),...write(2),'bookmark',...write(4),'farShore');
  assert.equal(sea(s).story,15);assert.ok(cleared(sea(s)));
  refuse(s,fishWord(0),'write','farShore');
  const after=play(start,go('library'),air('stacks'),...write(0),...write(3),back('library'));
  assert.ok(unlockedWord(sea(after),4));
});
test('an unwedged ball needs a real slope and the captain needs a dry cabin',()=>{
  let s=play(start,go('ship'),air('bow'));
  refuse(s,'captain','weigh',air('cabin'));
  s=play(s,'freeBall');
  refuse(s,'weigh','captain');
  s=play(s,air('stern'),'weigh',air('cabin'));
  refuse(s,'captain');
  s=play(s,'readLog',air('cabin'));refuse(s,'captain');
  s=play(s,air('cabin'),'captain');
  assert.equal(sea(s).seals,4);
});
test('the mirror receives exactly one pearl before the two levers can join',()=>{
  let s=play(start,go('mirror'));
  refuse(s,'throughGlass','together','greatBell');
  s=play(s,'takePearl');refuse(s,'takePearl','together');
  s=play(s,'throughGlass',back('mirror'),go('mirror'),'together');
  assert.equal(sea(s).pearl,3);
  refuse(s,'takePearl','throughGlass','together');
});
const orders=xs=>xs.length?xs.flatMap(x=>orders(xs.filter(y=>x!==y)).map(ys=>[x,...ys])):[[]];
test('all 24 trial orders lead to the same ending and permit returning from the train',()=>{
  for(const order of orders(shrines)){
    let s=start;
    for(const [i,k] of order.entries()){
      refuse(s,go('palace'),go('depth'),'greatBell','depart');
      s=play(s,...loop(k));
      assert.equal(countLights(sea(s)),i+1);
    }
    assert.equal(seaGoal(s)[0],'to_palace');
    s=play(s,go('palace'));
    refuse(s,'greatBell',route('palace','depth'));
    s=play(s,'warn','greatBell',route('palace','depth'));
    assert.equal(AREAS.ocean.complete(s),false);
    s=play(s,'depart');refuse(s,'depart');
    assert.ok(AREAS.ocean.complete(s));
    s=play(s,back('depth'),'backtime','cross',go('palace'),route('palace','depth'),route('depth','palace'));
    assert.equal(sea(s).seals,15);
    assert.ok(AREAS.ocean.complete(s));
  }
});
test('bad nested saves are rejected and the sea cannot be unlocked from other areas',()=>{
  for(const patch of [
    {shell:false},{seals:17},{air:'bow'},{jellies:8},{raised:true},{zone:'depth'},{zone:'palace'},
    {zone:'constructor'},{word:2},{ink:4},{air:'nursery'},{pearl:9},{pearl:3},{rang:true},{finished:true},
    {bookmark:true},{story:8},{diary:'no'},{carried:1,jellies:2},{air:'cabin',zone:'ship'},
    {seals:4,plate:true},{seals:1},{seals:2},{seals:8},{plate:true},{word:0,ink:0}
  ])assert.equal(revisit({...start,sea:{...sea(start),...patch}}),null,JSON.stringify(patch));
  assert.equal(revisit({...chapterStart('forest'),sea:sea(start)}),null);
  assert.equal(revisit({...start,sea:null}),null);
});

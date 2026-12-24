import assert from 'node:assert/strict';
import {test} from 'node:test';
import {step,restore,AREAS,fresh} from '../src/story.js';
import {chapterStart,visitedAreas} from '../src/chapters.js';
import {tourAreas,tourStart} from '../src/tour.js';
import {inRain,speaker,lateAreas,fitsShadow} from '../src/folio-progress.js';
import {entries} from '../src/handbook.js';
import {trace,ink,sign} from './routes.mjs';

const stored=s=>restore(JSON.stringify(s));
const goodCopy={type:'trim',prop:'girl',spin:0,x:62,scale:34};
const goodDoor={type:'trim',prop:'ticket',spin:1,x:38,scale:80};
const pivot=i=>({type:'pivot',i});
const unquote=bit=>({type:'unquote',bit});
const run=(s,...actions)=>actions.reduce((state,op)=>{
  const n=step(state,op);assert.notEqual(n,state,'should accept '+JSON.stringify(op));
  assert.deepEqual(stored(n),n);return n;
},s);
const blocked=(s,...ops)=>ops.forEach(op=>assert.equal(step(s,op),s,JSON.stringify(op)));
const corrupt=(s,patch)=>assert.equal(stored({...s,leaf:{...s.leaf,...patch}}),null);

test('the last 0.1.7 compartment is a playable checkpoint, not a chapter unlock',()=>{
  const unlocked=tourStart('sea-depth');
  blocked(unlocked,'toHarbour');
  const last=run(unlocked,'depart');
  assert.equal(visitedAreas(last).at(-1),'ocean');
  assert.equal(AREAS.ocean.goal(last)[0],'compartment');
  const shore=run(stored(last),'toHarbour');
  assert.equal(shore.area,'harbour');
  assert.deepEqual(shore.sea,last.sea);
  assert.equal(visitedAreas(shore).at(-1),'harbour');
  assert.equal(tourAreas().length,18);
  assert.deepEqual(tourAreas().slice(-5),lateAreas);
  for(const area of lateAreas){
    const s=tourStart(area);
    assert.deepEqual(stored(s),s);assert.equal(visitedAreas(s).at(-1),area);
    assert.equal(stored({...s,sea:{...s.sea,finished:false}}),null);
    assert.equal(stored({...s,leaf:null}),null);
  }
  assert.equal(stored({...fresh(),leaf:{}}),null);
});

test('no reachable state can strand the player in any of the five new locations',()=>{
  const actions={
    harbour:['hangPrint','yellow','ringWeather','left','right','lock','rollCart',trace,'birdFlight'],
    theatre:['meetGirl','program',goodCopy,'liftGirl','audience','hem',goodDoor,'throughCut'],
    snow:[pivot(0),pivot(1),pivot(2),'listenRow','blockLight',ink,'printHall'],
    press:['lookProof','not',unquote(1),unquote(2),'connect','confidence',sign,'offerPen','turnSign','keepView','secondWindow','morning'],
    dawn:['slice',{type:'splice',interview:false},{type:'splice',interview:true},'cinema','project','curtain','backDesk']
  };
  for(const area of lateAreas){
    const key=s=>JSON.stringify(s.leaf),queue=[chapterStart(area)];
    const seen=new Set(queue.map(key)),success=new Set(),parents=new Map();
    for(const s of queue){
      assert.deepEqual(stored(s),s);
      assert.ok(AREAS[area].goal(s)[1].length);
      assert.ok(entries(s).every(lines=>lines.length>=3));
      if(area==='dawn'&&s.leaf.finished)success.add(key(s));
      for(const op of actions[area]){
        const n=step(s,op);
        if(n===s)continue;
        if(n.area!==area){success.add(key(s));continue;}
        if(!seen.has(key(n))){seen.add(key(n));queue.push(n);}
        if(!parents.has(key(n)))parents.set(key(n),new Set());
        parents.get(key(n)).add(key(s));
      }
    }
    for(const child of success)for(const parent of parents.get(child)??[])success.add(parent);
    assert.ok(seen.size>=3);
    assert.equal(success.size,seen.size,area+' contains a dead end');
  }
});

test('shade is sampled before the cart vanishes, and the half-bridge cannot finish the page',()=>{
  const start=chapterStart('harbour');
  blocked(start,'rollCart','left','lock','trace','birdFlight');
  const half=run(start,'yellow','left','ringWeather','yellow');
  assert.equal(half.leaf.left,true);assert.equal(half.leaf.right,false);
  blocked(half,'trace');
  const both=run(start,'ringWeather','yellow','lock','ringWeather','rollCart','yellow','left','ringWeather');
  assert.ok(inRain(both.leaf));assert.equal(both.leaf.cart,false);
  blocked(both,'trace','birdFlight');
  blocked(both,trace);blocked(run(both,'yellow'),'trace',{...trace,path:[0,2,8]});
  const complete=run(both,'yellow',trace);
  blocked(complete,'ringWeather','left');
  assert.equal(run(complete,'birdFlight').area,'theatre');
  corrupt(complete,{right:false});corrupt(start,{umbrella:'wall'});corrupt(start,{cart:true});
});

test('matching the shadow requires the right prop, size, position and orientation',()=>{
  const s=chapterStart('theatre');
  assert.ok(fitsShadow(false,{...goodCopy,x:65,scale:38}));
  assert.equal(fitsShadow(true,{...goodDoor,x:NaN}),false);
  blocked(s,goodCopy,'throughCut','audience');
  const copy=run(s,'program','meetGirl',goodCopy);
  blocked(copy,goodDoor,'hem','audience','throughCut');
  const mask=run(copy,'liftGirl','audience','hem');
  blocked(mask,...[{spin:3},{prop:'key'},{prop:'bird'},{x:43},{scale:73}].map(x=>({...goodDoor,...x})));
  assert.equal(run(mask,goodDoor,'throughCut').area,'snow');
  corrupt(s,{girl:'seat'});corrupt(copy,{cut:true});corrupt(copy,{wish:false});
});

test('all eight directions and all six permutations work, feedback alone is not silence',()=>{
  assert.deepEqual([0,1,2,3,4,5,6,7].map(speaker),[2,-1,0,-1,1,-1,0,-1]);
  for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
    let s=chapterStart('snow');
    const face=mask=>{for(let i=0;i<3;i++)if((s.leaf.rows^mask)&(1<<i))s=run(s,pivot(i));};
    blocked(s,'printHall','redInk','blockLight',pivot(3));
    face(7);blocked(s,'listenRow');
    for(const i of order){face([6,4,0][i]);s=run(s,'listenRow');blocked(s,'listenRow');}
    assert.equal(s.leaf.records,7);
    face(1);blocked(s,'listenRow');face(7);
    s=run(s,'listenRow');blocked(s,pivot(1),'redInk','printHall');
    corrupt(s,{rows:6});corrupt(s,{records:3});
    blocked(s,ink);blocked(run(s,'blockLight'),'redInk',{...ink,edits:[0,1,2]});
    assert.equal(run(s,'blockLight',ink,'printHall').area,'press');
  }
});

test('switching the published cue cannot play the original take, and either quote can be connected first',()=>{
  for(const bit of [1,2]){
    const s=run(chapterStart('press'),'lookProof','not');
    blocked(s,'connect','sign','confidence','morning');
    const partial=run(s,unquote(bit),'connect');
    blocked(partial,unquote(bit),'confidence','turnSign','sign','not');
    const called=run(partial,unquote(3-bit),'connect','confidence');
    blocked(called,'sign',{...sign,bins:sign.bins.map(()=>'print')});
    const story=run(called,sign);
    blocked(story,'keepView','turnSign','secondWindow','morning');
    corrupt(story,{quotes:1});corrupt(partial,{authors:true});
    const train=run(story,'offerPen','turnSign','keepView','secondWindow','morning');
    assert.equal(train.area,'dawn');blocked(train,'eighth','cinema','project','curtain');
    const breakfast=run(train,'slice');blocked(breakfast,'eighth','project','curtain');
    const hall=run(breakfast,'cinema');blocked(hall,'curtain','cinema');
    const ending=run(hall,'project','curtain');
    assert.equal(ending.leaf.finished,true);corrupt(ending,{shared:false});
  }
});

test('the notebook never previews the colour order, optional flower, mushroom count or the private conversation',()=>{
  for(const id of ['room','garden','forest']){
    const words=JSON.stringify(entries(chapterStart(id)));
    assert.doesNotMatch(words,/风铃|藤紫|薄荷绿|蜜橙|衣柜|野花|八朵|七朵|林小页/);
  }
  const at=chapterStart('snow');
  assert.doesNotMatch(JSON.stringify(entries(at)),/后排 · 售票|笑场|买了票/);
  assert.match(JSON.stringify(entries(step(at,'listenRow'))),/后排 · 售票/);
  assert.doesNotMatch(JSON.stringify(entries(chapterStart('dawn'))),/六点二十|爸坐在我左边/);
});

test('breakfast, opening the cylinder and the final choice are three different discoveries',()=>{
  const dawn=chapterStart('dawn');
  const cuts=[false,true].map(interview=>({type:'splice',interview}));
  blocked(dawn,...cuts);
  corrupt(dawn,{interview:false});
  const breakfast=run(dawn,'slice');
  assert.doesNotMatch(JSON.stringify(entries(breakfast)),/白纸里头就是海|四秒安静/);
  blocked(breakfast,{type:'splice',interview:1});
  for(const op of cuts){
    const opposite=cuts[+!op.interview];
    const projected=run(breakfast,op,'cinema','project');
    blocked(projected,op,opposite);
    assert.match(JSON.stringify(entries(projected)),/白纸里头就是海/);
    const done=run(projected,'curtain');
    assert.equal(done.leaf.interview,op.interview);
    const alternate=run(done,opposite);
    assert.equal(alternate.leaf.finished,true);
    assert.notDeepEqual(entries(done).at(-1),entries(alternate).at(-1));
    assert.equal(run(alternate,'backDesk','cinema').leaf.interview,!op.interview);
  }
});

test('the optional family photograph develops in the rain without opening a gate',()=>{
  const market=chapterStart('harbour');
  const drying=run(market,'hangPrint');
  assert.equal(drying.leaf.portrait,1);
  const wet=run(drying,'ringWeather');
  assert.equal(wet.leaf.portrait,2);
  assert.equal(wet.leaf.left,false);assert.equal(wet.leaf.right,false);
  assert.equal(run(wet,'ringWeather').leaf.portrait,2);
  blocked(wet,'trace');
});

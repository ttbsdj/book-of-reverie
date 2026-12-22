import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapterStart} from '../src/chapters.js';
import {step,restore} from '../src/story.js';
import {thread} from '../src/thread.js';
import {tourAreas,tourStart} from '../src/tour.js';
import {ticketError,reverseHole,restoredPhoto,slides,stops,joins,pathError,recordError,pageError} from '../src/reconstruction.js';
import {stamp,trace,ink,sign,forge,sale} from './routes.mjs';

function* arrangements(items,prefix=[]){
  if(!items.length)yield prefix;
  for(let i=0;i<items.length;i++)yield* arrangements(items.filter((_,j)=>j!==i),[...prefix,items[i]]);
}
function* fill(options,n,prefix=[]){
  if(n===0){yield prefix;return;}
  for(const option of options)yield* fill(options,n-1,[...prefix,option]);
}

test('the crystal strips have one continuous upright composition among 3840 arrangements',()=>{
  assert.equal(restoredPhoto(slides),false);
  const valid=[];
  for(const a of arrangements([1,2,3,4,5]))for(const turns of fill([-1,1],5)){
    const order=a.map((x,i)=>x*turns[i]);if(restoredPhoto(order))valid.push(order);
  }
  assert.deepEqual(valid,[forge.order]);
});

test('each hole goes through both faces. Exactly one set of three tickets fits both requests',()=>{
  const answers=[];
  for(let i=0;i<12;i++){
    assert.equal(reverseHole(reverseHole(i)),i);
    for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(!ticketError([i,j,k]))answers.push([i,j,k]);
  }
  assert.deepEqual(answers,[stamp.holes]);
  const s=sale.slice(0,3).reduce(step,chapterStart('station'));
  assert.equal(s.platform.stage,3);
  for(const holes of arrangements(stamp.holes))assert.equal(step(s,{...stamp,holes}).platform.stage,4);
  for(const holes of [null,[],Array(3),[3,3,9],[3,8,-1],[0,1,3],[3,'8',9],[3,8,9,10]])assert.equal(step(s,{...stamp,holes}),s);
  assert.equal(step(s,'stampPass'),s);
});

test('the harbour clues eliminate every other simple walk to the station',()=>{
  const walks=[];
  const visit=path=>{
    if(path.at(-1)===8){walks.push(path);return;}
    for(let i=0;i<stops.length;i++)if(!path.includes(i)&&joins(path.at(-1),i))visit([...path,i]);
  };
  visit([0]);assert.ok(walks.length>=10);
  assert.deepEqual(walks.filter(path=>!pathError(path)),[trace.path]);
  assert.match(pathError([0,2,8]),/桥/);
  assert.match(pathError([0,1,3,4,6,8]),/青苔/);
  assert.match(pathError([0,1,4,5,8]),/钟楼/);
  for(const invalid of [[0,8],[0,1,4,6,4,6,8],[0,1,4,6],null])assert.ok(pathError(invalid));
});

test('matching all the changes and sources is necessary to reveal the last writer',()=>{
  const valid=[];
  for(const order of arrangements([0,1,2,3]))for(const edits of fill([0,1,2],3)){
    if(!recordError(order,edits))valid.push({order,edits});
  }
  assert.deepEqual(valid,[{order:ink.order,edits:ink.edits}]);
});

test('an all-print, all-private or all-reject layout cannot substitute for listening',()=>{
  const valid=[];
  for(const bins of fill(['print','keep','return'],6)){
    if(!pageError(bins))valid.push(bins);
  }
  assert.deepEqual(valid,[sign.bins]);
  for(const incomplete of [undefined,{},Array(6),Array(5).fill('print')])assert.ok(pageError(incomplete));
});

test('the current question is readable in every replay and an old checkpoint never leaks later discoveries',()=>{
  for(const area of tourAreas()){
    const s=tourStart(area);
    const [q,fact,next]=thread(s);
    assert.ok(q.length<=22&&fact.length&&next.length,area);
    assert.deepEqual(thread(restore(JSON.stringify(s))),thread(s));
  }
  for(const area of ['room','garden','forest','house','station','tunnel','ocean','harbour','theatre']){
    assert.doesNotMatch(thread(tourStart(area)).join(''),/林小页|风铃|数漏|八朵|衣柜|野花|是我自己添的/);
  }
  assert.doesNotMatch(thread(chapterStart('harbour')).join(''),/伤员|外堤/);
  assert.doesNotMatch(thread(chapterStart('snow')).join(''),/邻居|报纸|添的/);
  const old=chapterStart('snow');old.leaf={records:7,rows:7,quiet:true,screen:true,lit:true};
  assert.equal(restore(JSON.stringify(old)).leaf.lit,true);
  assert.equal(step(old,'printHall').area,'press');
  assert.match(thread(old)[1],/睡着前，我把它写成了「我不怕」/);
  const done=chapterStart('dawn');done.leaf={shared:true,finished:true};
  assert.match(thread(done)[1],/第八朵/);
});

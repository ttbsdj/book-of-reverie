import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reels,storyStart} from '../src/story-preview.js';
import {entries} from '../src/handbook.js';
import {thread} from '../src/thread.js';
import {step,restore} from '../src/story.js';
import {chapterStart} from '../src/chapters.js';
import {tourAreas,tourStart} from '../src/tour.js';
import {makeTape,segment,playTape,stopTape} from '../src/reel-sound.js';
import {ink} from './routes.mjs';
import {readFile} from 'node:fs/promises';

test('all story and tour entry points use the same valid checkpoints as the game',async()=>{
  assert.equal(reels.length,10);
  for(const [i,[asset,part,title,action,...paragraphs]] of reels.entries()){
    const s=storyStart(i);
    assert.deepEqual(restore(JSON.stringify(s)),s);
    assert.ok((await readFile('assets/folio/'+asset+'.png')).length>10240);
    assert.ok([part,title,action,...paragraphs].every(Boolean));
  }
  for(const area of tourAreas()){
    const s=tourStart(area),words=JSON.stringify([thread(s),entries(s)]);
    assert.doesNotMatch(words,/我不怕|故意数|灯塔|海事馆|印绘本/);
  }
  assert.doesNotMatch(JSON.stringify(thread(chapterStart('station'))),/红叉|第二卷/);
  assert.equal(storyStart(9).leaf.interview,true);
  assert.equal(storyStart(9).leaf.projecting,false);
});

test('a completed 0.1.9 breakfast remains playable and can reach the new screening',()=>{
  const old=chapterStart('dawn');
  old.leaf={shared:true,finished:true};
  const restored=restore(JSON.stringify(old));
  assert.deepEqual(restored,old);
  const hall=[{type:'splice',interview:false},'cinema','project'].reduce(step,restored);
  assert.deepEqual(hall.leaf,{shared:true,finished:true,screening:true,projecting:true,interview:false});
  assert.equal(step(hall,'curtain'),hall);
  assert.deepEqual(restore(JSON.stringify(hall)),hall);
  assert.equal(step(hall,'backDesk').leaf.screening,false);
});

test('matching the four pieces of the recording gives the master, sample for sample',()=>{
  const rate=24000,tape=makeTape(rate);
  assert.equal(tape.length,Math.round(9.4*rate));
  assert.ok(tape.every(s=>Number.isFinite(s)&&Math.abs(s)<=1));
  let position=0;
  for(const i of ink.order){
    const [a,b]=segment(i).map(t=>Math.round(t*rate));
    assert.equal(position,a);
    assert.ok(tape.subarray(a,b).some(v=>Math.abs(v)>.15));
    position=b;
  }
  assert.equal(position,tape.length);
  const sources=[],gain={setValueAtTime(){},linearRampToValueAtTime(){}};
  const audio={master:{},ctx:{currentTime:0,
    createBuffer(ch,length,sampleRate){
      const data=new Float32Array(length);
      return {sampleRate,duration:length/sampleRate,copyToChannel:(v,id,i=0)=>data.set(v,i),getChannelData:()=>data};
    },
    createGain:()=>({gain,connect(){},disconnect(){}}),
    createBufferSource(){
      const node={connect(){},disconnect(){},start(){},stop(){this.stopped=true;}};
      sources.push(node);return node;
    }
  }};
  let callbacks=0;
  playTape(audio,ink.order,()=>callbacks++);
  assert.deepEqual(sources[0].buffer.getChannelData(0),tape);
  playTape(audio,[3],()=>callbacks++);
  assert.ok(sources[0].stopped);
  sources[0].onended();assert.equal(callbacks,1);
  stopTape(audio);sources[1].onended();assert.equal(callbacks,2);
  playTape({},[0],()=>callbacks++);assert.equal(callbacks,3);
});

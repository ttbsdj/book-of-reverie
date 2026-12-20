import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {keeperDialogue,keeperLines} from '../src/keeper-lines.js';
import {forestTrial,step} from '../src/story.js';
import {hint,makeBoard} from '../src/seals.js';

test('the owl notices scenery but never tells the player how to reach the next chapter',()=>{
  const start=forestTrial();
  const intro=keeperDialogue(start);
  assert.deepEqual(intro.map(line=>line.id),['hello','feather','scenery']);
  assert.match(keeperLines.scenery,/沿途的风景/);
  let s=step(start,'keeper');
  const ids=()=>keeperDialogue(s).map(line=>line.id);
  assert.deepEqual(ids(),['trail']);
  const advance=(...actions)=>{s=actions.reduce(step,s);};
  for(let i=0;i<5;i++)advance('seal'+i,'gem'+i);
  assert.deepEqual(ids(),['forge']);
  advance('forge');
  assert.deepEqual(ids(),['key']);
  advance({type:'unlock',answer:'八'});
  assert.deepEqual(ids(),['unlocked']);
  advance('inside','read','outside');
  assert.deepEqual(ids(),['after']);
  const reply=keeperDialogue(s);
  advance('pluck');
  assert.deepEqual(keeperDialogue(s),reply);
  advance('garden','return','offer','passage','ticket','home','enter','woods');
  assert.deepEqual(ids(),['ticket']);
  for(const line of Object.values(keeperLines))assert.doesNotMatch(line,/衣柜|采花|花朵|放入|第二关|下一关|车站|八朵|八个|8/);
});

test('the five first hints match their subtitles and every line has an embedded Opus take',async()=>{
  for(let i=0;i<5;i++)assert.equal(keeperLines['hint'+i],hint(makeBoard(i),1));
  for(const id of Object.keys(keeperLines)){
    const ogg=await readFile(new URL('../assets/keeper/'+id+'.ogg',import.meta.url));
    assert.ok(ogg.subarray(0,4).toString()==='OggS'&&ogg.includes('OpusHead'),id);
  }
});

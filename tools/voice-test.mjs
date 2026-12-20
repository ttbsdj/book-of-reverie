import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {keeperLines} from '../src/keeper-lines.js';

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
  await mkdir('.test-results/voice',{recursive:true});
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await p.context().setOffline(true);
  await p.goto(new URL('../tmp/debug.html?manual',import.meta.url).href);
  await p.waitForFunction(()=>window.game&&window.runFor);
  await p.click('#trial');
  const clips=await p.evaluate(async()=>{
    const data={};
    for(const [k,encoded] of Object.entries(KEEPER_VOICE)){
      const song=await game.audio.ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
      const channel=song.getChannelData(0);
      const power=channel.reduce((sum,v)=>sum+v*v,0)/channel.length;
      data[k]=[song.duration,Math.sqrt(power)];
    }
    return data;
  });
  assert.deepEqual(Object.keys(clips).sort(),Object.keys(keeperLines).sort());
  for(const [id,[duration,rms]] of Object.entries(clips)){
    assert.ok(duration>3&&duration<12&&rms>.04&&rms<.25,id+' '+duration+'s rms '+rms);
  }
  console.log('PASS offline decode and levels for',Object.keys(clips).length,'Mandarin clips');
  const speak=async id=>{
    await p.waitForFunction(id=>{
      runFor(.03,false);
      return game.audio.line?.id===id&&game.w.talkLevel>.19;
    },id,{timeout:8000});
    assert.equal(await p.textContent('.keeper-lines p'),keeperLines[id]);
  };
  const shot=async name=>{
    await p.evaluate(()=>game.draw());
    await p.screenshot({path:'.test-results/voice/'+name+'.jpg',quality:94});
  };
  await p.evaluate(()=>{
    const w=game.pilot;
    w.pos.set(.54,1.62,13.09);
    w.yaw=Math.atan2(.54-.92,13.09-11.67);w.pitch=-.08;
    runFor(2);
    game.opts.music=false;game.audioSync();
  });
  const now=await p.evaluate(()=>game.time);
  await p.mouse.click(680,400);
  await speak('hello');await shot('hello');
  assert.equal(await p.evaluate(()=>game.time),now);
  const start=await p.evaluate(()=>game.audio.line.start);
  await p.click('[data-rite=repeat]');await speak('hello');
  assert.ok(await p.evaluate(()=>game.audio.line.start)>start);
  await p.click('[data-rite=next]');await speak('feather');
  await p.setViewportSize({width:854,height:490});
  await shot('feather');
  await p.click('[data-rite=next]');await speak('scenery');
  await p.setViewportSize({width:1366,height:768});await shot('scenery');
  await p.click('[data-rite=accept]');
  assert.ok(await p.evaluate(()=>game.state.feather&&game.w.talkLevel===0&&!game.audio.line));
  await p.evaluate(()=>{
    Object.assign(game.state,{shards:31,unsealed:31,key:true,unlocked:true,complete:true});
    runFor(.5);
    game.rites.talk();
  });
  await speak('after');await shot('after');
  await p.keyboard.press('Escape');
  await p.evaluate(()=>{
    game.rites.talk();
    game.rites.leave();
  });
  await p.waitForTimeout(250);
  assert.ok(await p.evaluate(()=>!game.audio.line&&!game.modal&&game.w.talkLevel===0));
  await p.evaluate(()=>game.rites.open(0));
  await p.click('[data-rite=hint]');
  await p.waitForFunction(()=>game.audio.line?.id==='hint0'&&game.audio.talkLevel()>0);
  await p.click('[data-rite=hint]');
  assert.ok(await p.evaluate(()=>!game.audio.line));
  await p.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  console.log('PASS talking animation, replay, muted music, subtitles, branching, hints, quick paging and dismissal');
}finally{await browser.close();}

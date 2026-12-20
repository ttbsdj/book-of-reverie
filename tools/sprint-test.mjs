import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {forestTrial} from '../src/story.js';

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:854,height:490}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(new URL('../tmp/debug.html?manual',import.meta.url).href);
  await page.waitForFunction(()=>window.game&&window.runFor);
  const state={...forestTrial(),feather:true,unsealed:31,shards:31,key:true,unlocked:true,complete:true,bloom:'placed'};

  // Keep W held throughout. Let the velocity settle, then sample the final
  // frame's real horizontal displacement on the short path from each spawn.
  const speed=()=>page.evaluate(()=>{
    runFor(.2,false);
    const pos=game.pilot.pos,{x,z}=pos;
    runFor(1/60,false);
    return 60*Math.hypot(pos.x-x,pos.z-z);
  });
  for(const area of ['room','garden','forest','house','station']){
    for(const shift of ['ShiftLeft','ShiftRight']){
      await page.evaluate(save=>{
        game.state=save;
        game.setWorld(save.area);
        game.enterWorld(false,false);
      },{...state,area});
      await page.keyboard.down('KeyW');
      const walk=await speed();
      await page.keyboard.down(shift);
      const run=await speed();
      await page.keyboard.up(shift);
      const resumed=await speed();
      await page.keyboard.up('KeyW');
      const label=area+' '+shift+' '+[walk,run,resumed].map(v=>v.toFixed(2)).join(' → ');
      assert.ok(walk>2 && run>walk*1.4 && Math.abs(resumed/walk-1)<.08,label);
      console.log('PASS',label);
    }
  }
  await page.keyboard.down('ShiftRight');
  await page.evaluate(()=>{
    game.transfer('home');
    runFor(2.1,false);
    // Turn down the aisle instead of walking directly into the sofa.
    game.pilot.yaw=Math.PI/2;
  });
  assert.equal(await page.evaluate(()=>game.state.area),'room');
  await page.keyboard.down('KeyW');
  const afterDoor=await speed();
  await page.keyboard.up('ShiftRight');
  const normal=await speed();
  await page.keyboard.up('KeyW');
  assert.ok(afterDoor>3.55&&normal<2.52,'Shift held while changing areas');
  console.log('PASS holding Shift through an area change');
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
}

import assert from 'node:assert/strict';
import {pathfinder} from './walk.mjs';

export function stationRoute({p,run,shot,locked}){
  const reach=pathfinder(p);
  const action=async key=>{if(key==='click'){await p.mouse.down();await p.mouse.up();}else await p.keyboard.press(key);await run(.116);};
  const state=()=>p.evaluate(()=>game.state);
  const check=async n=>{const a=await state();assert.equal(a.platform?.stage??0,n,JSON.stringify(a.platform));};
  const act=async(id,at,key='click')=>{await reach(id,at);await action(key);};
  async function sale(){
    await act('gate',[-16.33,1.743]);await check(0);
    await act('ticket',[-20.744,-.539]);await check(1);
    await run(5.73);assert.match(await p.textContent('#inspectText'),/手册/);await shot('s01-wait');
    await act('sideDoor',[-18.427,-3.73]);await run(.69);
    await act('cap',[-20.337,-3.896],'e');await run(2.18);await check(3);
    await reach('stamp',[-20.337,-3.896]);await shot('s02-me');await action('click');
    await act('perforation',[-20.337,-3.896],'e');
    await act('serve',[-20.337,-3.896],'e');await check(6);
    await run(1.93);await act('ticket',[-20.726,-.534]);await check(7);
    assert.equal(await p.evaluate(()=>game.modal),'ticket');await shot('s03-ticket');
    await p.click('#ticket [data-do=resume]');await run(.36);
    if(locked)await p.waitForFunction(()=>game.locked);
    assert.ok((await state()).ticket);return true;
  }
  async function route(){
    await sale();
    await act('gate',[-16.491,1.639]);await check(8);
    assert.match(await p.textContent('#inspectText'),/两名/);await run(4.11);
    await shot('s04-passengers');await act('runaway',[-17.132,1.183],'e');await check(9);
    await act('locker',[-16.817,3.157],'e');await run(2.02);await check(10);
    await act('gate',[-16.308,1.731]);await check(11);await run(1);
    await act('conveyor',[-13.292,2.254],'e');await check(12);await run(.622);
    assert.equal(await p.evaluate(()=>!!game.audio.lost),true);
    await act('exitSign',[-6.221,0]);await check(12);
    const bottles=[-11.531,-7.971,-7.081,-9.751,-12.421,-8.861,-10.641];
    const take=async i=>{
      await reach('bottle'+i,[bottles[i],-4.065]);await action('click');
      assert.match(await p.textContent('#inspectName'),/号瓶/);await action('e');
      assert.equal((await state()).platform.hand,i);
    };
    await take(5);await shot('s05-bottles');
    await act('serviceBell',[-6.747,3.395],'e');
    assert.match(await p.textContent('#inspectText'),/喵/);
    await take(4);await act('serviceBell',[-6.714,3.369],'e');
    assert.equal((await state()).platform.hand,5);
    await act('stationCat',[-8.295,3.377],'e');await shot('s06-cat');
    await take(1);await act('boots',undefined,'e');await shot('s07-shoes');
    await take(0);await act('seaWindow',[-10.277,5.934],'e');
    await take(3);await act('umbrella',[-7.51,-1.917],'e');
    await take(2);await act('whistle',[-11.243,-2.425],'e');
    await take(6);await act('guidePages',[-11.997,1.425],'e');await check(13);
    assert.equal(await p.evaluate(()=>!!game.audio.lost),false);
    await act('exitSign',[-6.594,.039],'e');
    assert.equal(await p.evaluate(()=>document.pointerLockElement),null);
    assert.match(await p.textContent('#stickerClue'),/回家/);await shot('s08-sticker');
    await p.keyboard.press('Escape');await run(.26);await check(13);
    if(locked)await p.waitForFunction(()=>game.locked);
    await act('exitSign',[-6.594,.039]);const a=await p.locator('#peel').boundingBox();
    await p.mouse.move(a.x+a.width*.75,a.y+a.height*.6);await p.mouse.down();
    await p.mouse.move(a.x+.21*a.width,a.y-24,{steps:11});await p.mouse.up();
    await check(14);await shot('s09-door');
    await p.keyboard.press('e');await run(1.2);await check(15);
    if(locked)await p.waitForFunction(()=>game.locked);
    await act('rail',[2.94,.73]);await run(4.71);await check(16);
    await reach('puddle',[.331,-1.538]);await shot('s10-puddles');
    await act('grate',[.676,3.173],'e');
    await act('spout',[.698,-3.771],'e');
    await act('searchlight',[-.367,-3.006]);await action('click');await check(17);await run(1.626);
    await reach('trainDoor',[.281,-1.484]);await shot('s11-train');
    assert.equal((await state()).rift,false);
    await action('click');assert.equal((await state()).rift,true);
    console.log('PASS station loop, refused double occupancy, storage, seven lost sounds, swapped cat, held sticker, train and rift');
  }
  return {sale,route};
}

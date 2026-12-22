import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Object3D,PerspectiveCamera} from 'three';
import {Pilot} from '../src/explore.js';
import {RADIUS} from '../src/motion.js';
import {AREAS} from '../src/story.js';
import {chapterStart} from '../src/chapters.js';

function walker(area){
  const cam=new PerspectiveCamera(),pilot=new Pilot(cam);
  const w={
    name:area,limits:[50,50],blocks:[],items:[],terrain:()=>0,watch(){},
    apple:new Object3D(),book:{root:new Object3D(),tick(){}}
  };
  const game={
    w,cam,time:0,state:chapterStart(area),opts:{motion:false,guides:false},
    ui:{prompt(){},mark(){},tick(){}},audio:{water(){},play(){}}
  };
  pilot.spawn(w);
  pilot.pos.set(0,1.62,0);
  pilot.yaw=0;
  function advance(frames=60,dt=1/60){
    for(let i=0;i<frames;i++){game.time+=dt;pilot.tick(game,dt);}
    // In the tunnel the vertical drift is independent of WASD.
    return Math.hypot(pilot.velocity.x,pilot.velocity.z);
  }
  return {pilot,w,advance};
}

for(const area of Object.keys(AREAS)){
  test(area+' keeps its normal pace, boosts either Shift and slows on release',()=>{
    const {pilot,advance}=walker(area);
    const walk=area==='forest'?3.32:area==='garden'?2.68:2.37;
    const run=walk*5.35/3.32;
    const near=(speed,expected)=>assert.ok(Math.abs(speed-expected)<.00001);
    pilot.keys.add('KeyW');
    near(advance(),walk);
    pilot.keys.add('ShiftLeft');
    near(advance(),run);
    pilot.keys.add('ShiftRight');
    pilot.keys.add('KeyD');
    near(advance(),run);
    pilot.keys.delete('ShiftLeft');
    near(advance(),run);
    pilot.keys.delete('ShiftRight');
    near(advance(),walk);
    pilot.clear();
    pilot.keys.add('ShiftRight');
    assert.equal(advance(),0);
  });
}

test('sprinting into a thin obstacle at low frame rate still stops at its surface',()=>{
  const {pilot,w,advance}=walker('forest');
  w.blocks.push({x:0,z:-2,w:1,d:.02});
  pilot.keys.add('KeyW');
  pilot.keys.add('ShiftRight');
  advance(20,.083);
  assert.ok(Math.abs(pilot.pos.z-(-2+.02+RADIUS))<1e-6);
});

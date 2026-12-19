import test from 'node:test';
import assert from 'node:assert/strict';
import {MouseLook} from '../src/mouse-look.js';

function setup(){
  const doc=new EventTarget();
  doc.pointerLockElement=null;
  const moves=[],requests=[];
  let lost=0,denied=0;
  const canvas={ownerDocument:doc};
  function setLock(target){
    doc.pointerLockElement=target;
    doc.dispatchEvent(new Event('pointerlockchange'));
  }
  const lock=()=>setLock(canvas);
  doc.exitPointerLock=()=>setLock(null);
  canvas.requestPointerLock=async opts=>{requests.push(opts);lock();};
  const mouse=new MouseLook(canvas,(dx,dy)=>moves.push([dx,dy]),()=>lost++,()=>denied++);
  function move(dx,dy,x=325,y=171,type='mousemove'){
    doc.dispatchEvent(Object.assign(new Event(type),{movementX:dx,movementY:dy,clientX:x,clientY:y,buttons:0}));
  }
  return {doc,canvas,mouse,lock,move,moves,requests,lost:()=>lost,denied:()=>denied};
}

test('only relative motion while locked is consumed, with no mouse button',async()=>{
  const w=setup();w.move(12,-22);
  await w.mouse.capture();
  assert.equal(w.mouse.locked,true);
  assert.deepEqual(w.requests,[{unadjustedMovement:true}]);
  w.move(13,-4,310,75,'pointermove');w.move(13,-4);
  w.move(0,0,4621,2518);w.move(-41,22,-1920,0);
  assert.deepEqual(w.moves,[[13,-4],[-41,22]]);
  w.mouse.release();w.move(15,0);
  assert.equal(w.lost(),0);assert.equal(w.moves.length,2);
});

test('moving in one direction indefinitely never runs out of screen',async()=>{
  const w=setup();await w.mouse.capture();
  for(let i=0;i<8192;i++)w.move(7,0,1919,1079);
  const sum=w.moves.reduce((t,[x])=>t+x,0);
  assert.equal(sum,8192*7);assert.ok(sum*.00217/Math.PI/2>19);
  w.move(-7,0,1919,1079);assert.equal(w.moves.at(-1)[0],-7);
});

test('when raw input is unavailable standard relative lock still works',async()=>{
  const w=setup();
  w.canvas.requestPointerLock=async opts=>{
    w.requests.push(opts);
    if(opts)throw new DOMException('No raw movement','NotSupportedError');
    w.doc.dispatchEvent(new Event('pointerlockerror'));
    w.lock();
  };
  await w.mouse.capture();w.move(4,2);
  assert.deepEqual(w.requests,[{unadjustedMovement:true},undefined]);
  assert.deepEqual(w.moves,[[4,2]]);assert.equal(w.denied(),0);
});

test('denied or missing lock cannot silently turn the camera with screen coordinates',async()=>{
  const w=setup();
  w.canvas.requestPointerLock=undefined;
  await w.mouse.capture();assert.equal(w.denied(),1);
  w.move(32,0);w.move(21,0,1723,887);assert.deepEqual(w.moves,[]);
  w.canvas.requestPointerLock=async()=>{throw new DOMException('Denied','SecurityError');};
  await w.mouse.capture();assert.equal(w.denied(),2);
  w.canvas.requestPointerLock=async()=>w.lock();
  await w.mouse.capture();w.move(1,-3);
  assert.deepEqual(w.moves,[[1,-3]]);assert.equal(w.mouse.failed,false);
});

test('losing lock pauses once, explicit release stays quiet, resume starts cleanly',async()=>{
  const w=setup();
  await w.mouse.capture();w.doc.exitPointerLock();w.doc.exitPointerLock();
  w.move(12,5);assert.equal(w.lost(),1);assert.equal(w.moves.length,0);
  await w.mouse.capture();w.move(-4,0);
  w.mouse.release();w.mouse.release();assert.equal(w.lost(),1);
  assert.deepEqual(w.moves,[[-4,0]]);
});

test('a late capture after pause immediately gives the pointer back',async()=>{
  const w=setup();let finish;
  w.canvas.requestPointerLock=()=>new Promise(resolve=>{finish=()=>{w.lock();resolve();};});
  const pending=w.mouse.capture();
  w.mouse.release();finish();await pending;
  assert.equal(w.mouse.locked,false);assert.equal(w.lost(),0);assert.equal(w.denied(),0);
  w.move(94,0);assert.equal(w.moves.length,0);
});

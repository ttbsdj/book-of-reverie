import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {filmResponse} from '../desktop/film.cjs';

const fixture=fileURLToPath(new URL('../desktop/package.json',import.meta.url));
const bytes=await readFile(fixture);
const request=(range,method='GET')=>new Request('reverie://game/media/last-show.mp4',{
  method,headers:range===undefined?{}:{range}
});
test('cinema responds with file type and size and supports a metadata probe',async()=>{
  const head=await filmResponse(request(undefined,'HEAD'),fixture);
  assert.equal(head.status,200);
  assert.equal(head.headers.get('Content-Type'),'video/mp4');
  assert.equal(head.headers.get('Content-Length'),String(bytes.length));
  assert.equal(head.headers.get('Accept-Ranges'),'bytes');
  assert.equal(head.body,null);
  const full=await filmResponse(request(),fixture);
  assert.equal(full.status,200);
  assert.deepEqual(Buffer.from(await full.arrayBuffer()),bytes);
});
test('cinema supports random seeks, suffixes and an open last range',async()=>{
  for(const [range,a,b] of [['bytes=0-0',0,0],['bytes=3-15',3,15],['bytes=27-',27,bytes.length-1],
    ['bytes=-8',bytes.length-8,bytes.length-1],['bytes=20-999999',20,bytes.length-1]]){
    const response=await filmResponse(request(range),fixture);
    assert.equal(response.status,206);
    assert.equal(response.headers.get('Content-Length'),String(b-a+1));
    assert.equal(response.headers.get('Content-Range'),'bytes '+a+'-'+b+'/'+bytes.length);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes.subarray(a,b+1));
  }
});
test('missing video, invalid range and unsupported methods fail cleanly',async()=>{
  for(const range of ['bytes=-','bytes=-0','bytes=9-4','bytes=3-7,9-11','bytes=99999-','not-a-range']){
    const response=await filmResponse(request(range),fixture);
    assert.equal(response.status,416);
    assert.equal(response.headers.get('Content-Range'),'bytes */'+bytes.length);
    assert.equal(response.body,null);
  }
  assert.equal((await filmResponse(request(),fixture+'.missing')).status,404);
  assert.equal((await filmResponse(request(undefined,'POST'),fixture)).status,405);
});

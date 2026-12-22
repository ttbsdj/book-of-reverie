import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cases,correct,depths,interact,knownDigits,plates,vaultCode} from '../src/dossiers.js';
import {picture} from '../src/memory-art.js';

test('old punched tickets remain legible in their original slots',()=>{
  assert.equal(cases.length,6);
  assert.equal(plates.length,cases.length);
  assert.deepEqual(depths,[8,18,28,38,48,58]);
  assert.equal(knownDigits({memories:63}).join(''),'425769');
  assert.equal(vaultCode,'745629');
  assert.equal(knownDigits({memories:21}).join(''),'4·5·6·');
});

for(const [i,f] of cases.entries()){
  test(f.name+' can be completed using only scene objects and the book',()=>{
    const history=[];
    assert.ok(f.steps.length>=2);
    for(const [id,caption,hint] of f.steps){
      assert.equal(correct(i,history),false);
      const stage=picture(i,history.length,false);
      const objects=[...stage.matchAll(/data-object="([^"]+)"/g)].map(m=>m[1]);
      if(i===5&&history.length<4)objects.push('stop'); // a word in the narration
      assert.ok(objects.includes(id));
      assert.ok(hint&&caption);
      for(const object of objects){
        const cue=interact(i,history,object);
        assert.equal(cue?.advance,object===id,object);
        assert.ok(cue.message.length>0);
      }
      assert.equal(interact(i,history,'unknown'),null);
      history.push(id);
    }
    assert.equal(correct(i,history),true);
    assert.equal(correct(i,history.slice().reverse()),false);
    assert.equal(correct(i,history.concat('cat')),false);
    assert.equal(interact(i,history,history[0]),null);
    assert.doesNotMatch(picture(i,history.length,true),/data-object=/);
  });
}

test('arbitrary numbers, legacy charts and incomplete actions cannot grant a stamp',()=>{
  for(const i of [-1,0,1,2,3,4,5,6,'1',null,2.5]){
    for(const a of [null,{},[],[0,0,4,2],[4,2,0,3],'425769',Array(4),['stop']]){
      assert.equal(correct(i,a),false);
    }
  }
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,forestTrial,fresh,step,restore,passageOpen,bookClue} from '../src/story.js';
import {sale,crystalsInOrder,forge} from './routes.mjs';

const play=(s,...moves)=>moves.reduce(step,s);
const travel=['garden','return'];
const returnTrip=['enter','woods'];
const home=forestTrial();
const openTree=['keeper',...crystalsInOrder,forge,{type:'unlock',answer:'八'},'inside'];
const ending=[...openTree,'read','outside'];
const reload=s=>restore(JSON.stringify(s));

test('no collectible, no new door; reading the treehouse book preserves free exploration',()=>{
  const done=play(home,...ending);
  assert.equal(done.complete,true);
  assert.equal(done.bloom,'wild');
  const room=play(done,...travel);
  for(const m of ['pluck','offer','passage','ticket','home'])assert.equal(step(room,m),room);
  assert.deepEqual(play(room,...returnTrip),done);
  assert.equal(play(fresh(),'offer','passage').area,'room');
  assert.equal(passageOpen(room),false);
});

test('the flower can be found before or after the last page and is never a HUD objective',()=>{
  for(const early of [true,false]){
    let s=early?home:play(home,...ending);
    const objective=AREAS.forest.goal(s);
    s=play(s,'pluck');
    assert.equal(s.bloom,'held');
    assert.equal(step(s,'pluck'),s);
    assert.deepEqual(AREAS.forest.goal(s),objective);
    assert.deepEqual(reload(s),s);
    if(early)s=play(s,...ending);
    for(const move of travel){
      s=reload(step(s,move));
      assert.equal(s.bloom,'held');
      assert.equal(AREAS[s.area].goal(s)[0],null);
      assert.doesNotMatch(AREAS[s.area].goal(s)[1]+bookClue(s),/花|车站|衣柜|隐藏|第二关/);
    }
    assert.equal(step(s,'passage'),s);
    s=step(s,'offer');
    assert.equal(passageOpen(s),true);
    assert.equal(step(s,'offer'),s);
    assert.deepEqual(reload(s),s);
    const station=step(s,'passage');
    assert.equal(station.area,'station');
    assert.equal(station.ticket,false);
    const ticket=reload(play(station,...sale));
    assert.equal(ticket.ticket,true);
    assert.equal(step(ticket,'ticket'),ticket);
    assert.deepEqual(play(ticket,'home','passage'),ticket);
    assert.equal(play(ticket,'home',...returnTrip,'pluck').bloom,'placed');
  }
});

test('an early offering is retained but cannot bypass the treehouse',()=>{
  const room=reload(play(home,'pluck',...travel,'offer'));
  assert.equal(room.bloom,'placed');
  assert.equal(passageOpen(room),false);
  assert.equal(step(room,'passage'),room);
  const housed=play(room,...returnTrip,...openTree);
  const unread=play(housed,'outside',...travel);
  assert.equal(unread.unlocked,true);
  assert.equal(step(unread,'passage'),unread);
  assert.equal(play(housed,'read','outside',...travel,'passage').area,'station');
});

test('preserves 1.2 saves at the ending and rejects inconsistent new progress',()=>{
  const {bloom,ticket,grove,...previous}=play(home,...openTree,'read');
  assert.deepEqual(reload(previous),{...previous,bloom:'wild',ticket:false});
  for(const bad of [{...home,bloom:'lost'},{...home,bloom:null},{...previous,area:'station'},
    {...previous,ticket:1},{...previous,ticket:true},{...fresh(),bloom:'held'},
    {...home,area:'station',bloom:'placed'},{...home,ticket:true,bloom:'placed'}])assert.equal(reload(bad),null);
  const states=[reload(previous)];
  const seen=new Set();
  const actions=['outside','inside','read','pluck','garden','woods','enter','return','offer','passage','ticket','home'];
  while(states.length){
    const s=states.pop(),k=JSON.stringify(s);
    if(seen.has(k))continue;
    seen.add(k);
    assert.deepEqual(reload(s),s);
    if(s.area==='station'||s.ticket)assert.ok(passageOpen(s));
    for(const a of actions)states.push(a==='ticket'?play(s,...sale):step(s,a));
  }
  assert.equal(seen.size,18);
});

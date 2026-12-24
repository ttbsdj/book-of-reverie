import assert from 'node:assert/strict';
export async function row(page,shot,solo=false){
  const inspect=()=>page.evaluate(()=>{const r=window.game?.activity||window.river;
    const {q,state}=r;return {s:q.s,x:q.x,v:q.v,speed:q.speed,paused:state.paused,passed:q.passed,age:q.age,phase:q.phase,bumps:q.bumps,at:q.question,answers:q.answers,marks:q.marks,order:q.choices,seen:q.seen,arrived:q.arrived};});
  const run=(sec,show=true)=>page.evaluate(([t,flag])=>runFor(t,flag),[sec,show]);
  const cmd=id=>page.click('.rv-root [data-cmd="'+id+'"]');
  const key=name=>page.keyboard.press(name);
  await shot('flow-start');
  await page.keyboard.down('a');await run(1.075);await page.keyboard.up('a');
  let s=await inspect();assert.ok(s.x<-3);assert.ok(s.s>0);
  await key('Escape');s=await inspect();assert.ok(s.paused);await run(1.17);assert.deepEqual(s,await inspect());
  await shot('flow-pause');
  await cmd('resume');await run(.8);
  await page.keyboard.down('Space');await run(1.33);await page.keyboard.up('Space');
  assert.ok((await inspect()).speed<2.8);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.ok((await inspect()).paused);
  await key('Escape');await run(.21);
  const marks=(await inspect()).marks;
  const vantage=[18,58,102,144,200,236,271,318,361,405,441,473,491,520,542,547];
  for(const at of vantage){
    const step=await page.evaluate(at=>{
      const target=[5.1,-1.15,5.2,-1.08,5.8,-5.4,0,6.3,-5.4];
      const r=window.game?.activity||window.river,q=r.q;
      let last='';
      const send=(type,code)=>document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
      let ticks=0;
      for(;q.s<at&&q.phase==='sail'&&ticks<1800;ticks++){
        const desired=target[q.passed]??0;
        const error=desired-q.x-q.v*.115;
        const code=Math.abs(error)<.262?'':error>0?'KeyD':'KeyA';
        if(code!==last){
          if(last)send('keyup',last);
          if(code)send('keydown',code);last=code;
        }
        runFor(.067,false);
      }
      if(last)send('keyup',last);
      r.draw();return [q.phase,q.s,q.passed,q.bumps,ticks];
    },at);
    if(step[0]!=='sail'&&step[0]!=='dock')throw Error('failed at '+JSON.stringify(step));
    if(step[3])throw Error('unexpected auto journey collision '+step);
    if(at>=80&&at<530){
      assert.ok(Math.abs((await inspect()).speed-6.75)<.001,'changed speed at '+at);
      assert.equal(await page.locator('.rv-caption').isVisible(),false,'unexpected caption at '+at);
    }
    if(at===102||at===271||at===473||at===58||solo)await shot('flow-at-'+at);
  }
  s=await inspect();assert.equal(s.passed,9);assert.equal(s.seen,7);assert.equal(s.phase,'dock');
  if(!solo)assert.ok(!await page.evaluate(()=>(game.state.sea.seals&2)));
  await run(4.31);await shot('flow-pier');
  for(let i=0;i<3;i++){
    s=await inspect();assert.equal(s.phase,'quiz');assert.ok(s.arrived);assert.equal(s.at,i);
    if(!solo)assert.ok(!await page.evaluate(()=>(game.state.sea.seals&2)));
    if(i===0){
      await cmd('pick'+((marks[i]+2)%3));await run(.83);assert.equal((await inspect()).phase,'miss');
      await shot('flow-wrong');await cmd('review');
    }else await key('r');
    await run(2.86);s=await inspect();assert.equal(s.phase,'review');assert.equal(s.at,i);
    await shot('flow-memory-'+i);
    assert.deepEqual(s.marks,marks);
    if(i===2)await key('Escape');else await cmd('return');
    await run(.4);assert.equal((await inspect()).phase,'quiz');
    assert.equal((await inspect()).at,i);
    if(i===1)await key(String(s.order[i].indexOf(marks[i])+1));
    else await cmd('pick'+marks[i]);
    await run(.468);assert.equal((await inspect()).at,i+1);
  }
  await shot('flow-end');assert.equal((await inspect()).phase,'ending');
  if(!solo){await cmd('leave');await run(.24);}
  console.log('crossed all 9 rapids, replayed the three views and answered at the dock');
}
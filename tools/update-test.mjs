// UI integration against the existing debug build. No real GitHub, local
// credentials, downloaded file, installer or external browser is involved.
import {chromium} from 'playwright-core';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const url=pathToFileURL('tmp/debug.html').href+'?manual';
const viewports=[{width:1366,height:768},{width:854,height:490}];
const browser=await chromium.launch({
  channel:process.env.BROWSER||'chrome',headless:true,
  args:['--disable-background-networking','--disable-component-update','--enable-unsafe-swiftshader']
});

async function exercise(desktop){
  const context=await browser.newContext({viewport:viewports[0],serviceWorkers:'block',offline:true});
  const errors=[],network=[];
  await context.route(/^https?:/i,route=>{
    network.push(route.request().url().split('?')[0]);return route.abort();
  });
  const p=await context.newPage();p.setDefaultTimeout(7000);
  // Allow the embedded scene art to load on a busy machine. UI actions
  // retain their separate short time limit.
  p.setDefaultNavigationTimeout(90000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(isDesktop=>{
    const log=window.testUpdates={open:[],calls:[],pending:[]};
    // Browser release links are observed without navigating to them.
    window.open=(url,...args)=>{log.open.push([url,...args]);return null;};
    if(!isDesktop)return;
    const request=kind=>new Promise((resolve,reject)=>{
      log.calls.push(kind);log.pending.push({kind,resolve,reject});
    });
    window.reverieDesktop={
      fullscreen:async()=>false,listen(){},whenInactive(){},ready(){},
      checkVersion:()=>request('check'),
      installVersion:()=>request('install'),
      cancelUpdate:()=>log.calls.push('cancel'),
      releases:()=>log.calls.push('releases'),
      onDownload:fn=>{log.progress=fn;}
    };
  },desktop);
  const click=id=>p.locator('#'+id).click();
  const calls=()=>p.evaluate(()=>testUpdates.calls);
  const states=()=>p.evaluate(()=>[game.phase,game.modal]);
  const ask=async()=>{
    const before=(await calls()).length;
    await click('checkVersion');
    await p.waitForSelector('#updates[open]');
    // During the entrance fade, the sheet is a separate stacking context.
    await p.locator('#updates').evaluate(dialog=>Promise.all(
      dialog.getAnimations({subtree:true}).filter(a=>a.animationName==='appear').map(a=>a.finished)
    ));
    if(desktop)assert.deepEqual((await calls()).slice(before),['check']);
  };
  const payload=async (kind,data)=>{
    assert.equal(await p.evaluate(([kind,data])=>{
      const item=testUpdates.pending.shift();
      if(!item||item.kind!==kind)return false;
      if(data===null)item.reject(new Error('mock failure'));else item.resolve(data);
      return true;
    },[kind,data]),true,'unexpected mock call for '+kind);
  };
  const progress=n=>p.evaluate(n=>testUpdates.progress(n),n);
  const text=id=>p.locator('#'+id).textContent();
  const closed=async origin=>{
    await p.waitForSelector('#updates',{state:'hidden'});
    assert.deepEqual(await states(),origin,'closing updates changed the underlying page');
    assert.ok(await p.isVisible('#checkVersion'));
  };
  const checkBox=async (heading,action)=>{
    assert.equal(await text('updateHeading'),heading);
    assert.ok(await p.isVisible('#updateHeading'),'update content hidden under a different menu');
    assert.equal(await p.isVisible('#updateAction'),!!action);
    if(action)assert.equal(await text('updateAction'),action);
    assert.match(await text('buildInfo'),/v\d+\.\d+\.\d+/);
    const clipped=await p.evaluate(()=>{
      const problem=[];
      for(const el of document.querySelectorAll('#updates article,#updates :is(h2,p,button,progress,#buildInfo)')){
        if(el.hidden)continue;
        const r=el.getBoundingClientRect();
        if(!r.width||!r.height||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)
          problem.push(el.id||el.tagName);
        if(el.tagName==='BUTTON'&&!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))
          problem.push(el.id+' covered by '+(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.outerHTML.slice(0,100)));
      }
      return problem;
    });
    assert.deepEqual(clipped,[],'clipped or obscured dialog at '+p.viewportSize().width+' px');
  };
  const sampleOffer={state:'available',version:'9.9.1',size:113246208,portable:false};
  const browserCheck=async origin=>{
    const links=()=>p.evaluate(()=>testUpdates.open);
    const count=(await links()).length;
    await ask();await checkBox('窗口试玩版','返回游戏');
    assert.deepEqual(await calls(),[]);assert.equal((await links()).length,count);
    assert.match(await text('updateNote'),/GitHub/);
    await click('releasePage');const found=await links();
    assert.equal(found.length,count+1);
    assert.match(found[count][0],/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/latest$/);
    assert.deepEqual(found[count].slice(1),['_blank','noopener,noreferrer']);
    await p.keyboard.press('Escape');await closed(origin);
    await ask();await click('updateAction');await closed(origin);
  };
  const desktopCheck=async origin=>{
    await ask();await checkBox('检查更新','取消');
    assert.equal(await p.isVisible('#releasePage'),false);
    await payload('check',{state:'current'});await checkBox('已是最新版本','返回游戏');
    await click('releasePage');assert.equal((await calls()).at(-1),'releases');
    await click('updateAction');await closed(origin);
    // Cancelling a prompt through the desktop bridge closes only the dialog.
    await ask();await payload('check',{state:'cancelled'});await closed(origin);
    // An outstanding result may be delivered after a cancellation and retry.
    await ask();await p.keyboard.press('Escape');await closed(origin);
    assert.equal((await calls()).at(-1),'cancel');
    await ask();await payload('check',sampleOffer);await checkBox('检查更新','取消');
    await payload('check',{state:'error',message:'无法读取公开发布页，请稍后重试，或在浏览器中查看。'});
    await checkBox('暂时无法更新','重新检查');assert.match(await text('updateNote'),/公开发布页/);
    await click('updateAction');await payload('check',null);
    await checkBox('暂时无法更新','重新检查');
    await click('updateAction');await payload('check',{...sampleOffer,portable:true});
    await checkBox('发现新版本','下载并安装');assert.match(await text('updateNote'),/免安装版/);
    const before=(await calls()).length;
    await click('updateAction');await checkBox('下载中','取消');
    assert.deepEqual((await calls()).slice(before),['install']);
    await progress(42);assert.match(await text('updateNote'),/42%/);
    assert.equal(await p.locator('#downloadBar').evaluate(el=>el.value),42);
    await click('closeUpdate');assert.equal((await calls()).at(-1),'cancel');
    await closed(origin);await progress(100);await payload('install',{state:'cancelled'});
    await ask();await payload('check',sampleOffer);
    await checkBox('发现新版本','下载并安装');
    assert.match(await text('updateNote'),/9\.9\.1.*108\.0 MB/);
    assert.match(await text('updateNote'),/存档/);
    await click('updateAction');await progress(100);
    assert.match(await text('updateNote'),/校验/);
    await payload('install',{state:'error',message:'安装包未通过完整性校验，下载已丢弃。'});
    await checkBox('暂时无法更新','重新检查');
    assert.equal(await p.isVisible('#downloadBar'),false);
    await click('updateAction');await payload('check',sampleOffer);
    await click('updateAction');await progress(10);await progress(100);
    await payload('install',{state:'opening'});await checkBox('校验通过','');
    await click('closeUpdate');await closed(origin);
    assert.deepEqual(await p.evaluate(()=>[testUpdates.pending.length,testUpdates.open.length]),[0,0]);
  };
  try{
    await p.goto(url);
    await p.waitForSelector('#play',{timeout:65000});
    assert.deepEqual(await calls(),[]);
    for(const [i,viewport] of viewports.entries()){
      await p.setViewportSize(viewport);
      await p.waitForSelector('#checkVersion');
      const check=desktop?desktopCheck:browserCheck;
      await check(['title',null]);
      await click('play');
      if(!i)await p.keyboard.press('Space');
      await p.waitForSelector('#hud');
      assert.equal(await p.isVisible('#checkVersion'),false);
      await p.keyboard.press('Escape');await p.waitForSelector('#pause');
      await check(['play','pause']);
      await p.locator('#pause [data-do=menu]').click();
      assert.deepEqual(await states(),['title',null]);
      assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
      console.log('PASS',desktop?'mock desktop':'browser',viewport.width+'x'+viewport.height,'title and pause, offline');
    }
  }finally{await context.close();}
}
try{await exercise(false);await exercise(true);}finally{await browser.close();}

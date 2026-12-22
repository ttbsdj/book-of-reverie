import {sheet} from './folio-world.js';
import {draft,pencil} from './worktable.js';
import {testimony,edits,recordError,pageError,scraps} from './reconstruction.js';

const chronology=['义演那天','第二天','撤离当晚','十八年后'];
export function editVoices(g){
  const d=draft(g.state,()=>({order:[0,3,2,1],joins:[null,null,null]}));
  const {order,joins}=d;
  let picked=-1,decided=false;
  sheet(g,'雪中的放映室　 /　四次转述',`
    <h2>哪一句，才出自我的口？</h2>
    <div class="tape-box">
      ${order.map((_,i)=>`<button class="tape" data-tape="${i}"><small></small><span></span><b></b></button>
      ${i<3?`<div class="join-tapes"><select data-change="${i}" aria-label="第${i+1}处改动"><option value="">两句之间，改了什么？</option>${[0,2,1].map(n=>`<option value="${n}">${edits[n]}</option>`).join('')}</select></div>`:''}`).join('')}
    </div>
    <p data-note aria-live="polite">点两条记录调换位置。从最早的证词排到我的新画稿，再给三处接缝各选一个改动。</p>
    <footer><button data-pencil>提示　H</button><button id="inkCheck" class="golden">把四层字迹叠起来</button></footer>`,(find,root)=>{
    const {say,key}=pencil(g,find,[
      '有人只看到了等待的开头。转述到最后，竟然成了她本人的台词。',
      '邻居先接受采访，晚报刊出后，学校才把那晚的事编成戏。我的新画稿又引用了那出戏。',
      '先删去目击者离开的时间，再把没有哭写成不怕，最后把第三人称的判断写成她的原话。'
    ]);
    const tape=[...root.querySelectorAll('.tape')],choices=[...root.querySelectorAll('[data-change]')];
    function draw(){
      for(const [i,button] of tape.entries()){
        const index=order[i], [source,text]=testimony[index];
        button.querySelector('small').textContent=chronology[index];
        button.querySelector('span').textContent=source;
        button.querySelector('b').textContent=text;
        button.setAttribute('aria-pressed',String(i===picked));
      }
    }
    for(const [i,button] of tape.entries())button.onclick=()=>{
      if(decided)return;
      if(picked===-1){picked=i;say('把这段录音换到哪一格？再点一次原处可以放回。');}
      else{
        [order[i],order[picked]]=[order[picked],order[i]];picked=-1;
        say('三处标注留在原位。按时间读下来，确认每次转述都改了什么。');
      }
      g.audio.play('page');draw();
    };
    for(const [i,select] of choices.entries()){
      select.value=joins[i]??'';
      select.onchange=()=>{
        joins[i]=select.value?Number(select.value):null;g.audio.play('place');
        say('把每一次删去和加上的话都标出来。等四稿对齐，就可以看见最后一笔的笔迹。');
      };
    }
    find('#inkCheck').onclick=()=>{
      if(joins.includes(null))return say('还有一处接缝没标。先看清上一句，再选出下一句改了什么。',true);
      const error=recordError(order,joins);
      if(error)return say(error,true);
      if(!g.change({type:'redInk',order,edits:joins}))return;
      decided=true;g.audio.play('unfold');g.display.shadows();
      root.classList.add('revealed');picked=-1;draw();
      tape.forEach(t=>t.disabled=true);choices.forEach(t=>t.disabled=true);
      find('h2').textContent='原来是我把「她」写成了「我」。';
      find('.tape:last-child b').innerHTML='爸爸，你去吧。<em>我不怕。</em>';
      say('红铅笔的尾巴向上翘，是我的笔迹。邻居只说走时没看见我哭。没有人听过我说「我不怕」，连我自己也没有。');
      find('footer').innerHTML='<span>那本绘本马上就要付印了。</span><button id="nextLine" class="golden">去拦下印刷机</button>';
      find('#nextLine').onclick=()=>g.closeActivity();find('#nextLine').focus({preventScroll:true});
    };
    draw();return {key(e){if(!decided)key(e);}};
  },'desk-puzzle cutting-room');
}

const drawers=[['print','付印'],['keep','夹在右页'],['return','退稿']];
export function finalLayout(g,artwork,after){
  const {bins}=draft(g.state,()=>({bins:scraps.map(()=>'')}));
  let proof=false;
  sheet(g,'排版桌　 /　最后的六张纸条',`
    <h2>这本书，要留给谁看？</h2>
    <section class="scraps">
      ${scraps.map(([text],i)=>`<div><span>${text}</span>${drawers.map(([id,label])=>`<button data-bin="${id}" data-scrap="${i}" aria-label="${text} ${label}">${label}</button>`).join('')}</div>`).join('')}
    </section>
    <div class="signature-proof" hidden>${artwork}
      <p>小满点亮了塔灯。蓝帆船绕着灯塔转。末班车开动以前，她等到了爸爸。</p>
      <span>画　＿＿＿＿　　＿＿＿＿</span>
    </div>
    <div class="proof-reasons" hidden>
      ${scraps.map(([text,reason,bin])=>`<div><b>${drawers.find(([id])=>id===bin)[1]}</b><div><strong>${text}</strong><br>${reason}</div></div>`).join('')}
    </div>
    <p id="privateChoice" data-note aria-live="polite">亲历的事、获准画的画可以付印。答应保密的夹在右页。替她猜的，退稿。</p>
    <footer><button data-pencil>提示　H</button><span id="layoutProgress"></span><button class="golden" id="previewPage">试印这一页</button></footer>`,
    (find,root)=>{
      const {say,key}=pencil(g,find,[
        '观察到的事和想象中的感受，要分开看。她只答应我们公开一幅画。',
        '对她是否害怕的两种写法都找不到原话。画可以给人看，画的原因得替她收好。',
        '灯塔、蓝帆船的画和重逢可以印。把小船绕圈的理由夹进右页。退回两种揣测。'
      ]);
      const choices=[...root.querySelectorAll('[data-bin]')];
      function draw(){
        for(const b of choices)b.setAttribute('aria-pressed',String(bins[+b.dataset.scrap]===b.dataset.bin));
        find('#layoutProgress').textContent='已归放　'+bins.filter(Boolean).length+' / 6';
      }
      for(const button of choices)button.onclick=()=>{
        const {scrap,bin}=button.dataset;
        bins[+scrap]=bins[+scrap]===bin?'':bin;
        g.audio.play('place');draw();
        say('选择可以反复改动。试印时，我要能分清哪些是发生过的事，哪些是别人的猜想。');
      };
      function preview(){
        const message=pageError(bins);if(message)return say(message,true);
        proof=true;g.audio.play('unfold');
        find('.scraps').hidden=true;find('.signature-proof').hidden=false;
        find('footer').innerHTML='<button id="againLayout">再校一遍</button><button id="reviewProof">看校对记录</button><button class="golden" id="signPage">在新画稿上签名</button>';
        function compare(notes){
          find('.signature-proof').hidden=notes;
          find('.proof-reasons').hidden=!notes;
          find('h2').textContent=notes?'这六张纸，为什么这样分？':'小船可以画。秘密替她留着。';
          find('#reviewProof').textContent=notes?'看新画稿':'看校对记录';
          find('#reviewProof').setAttribute('aria-pressed',String(notes));
          say(notes?'能证明她做过什么，不代表我就知道她在想什么。':'这一次，我只画了她愿意给人看的那一面。右边的书页留给九岁的我，谁也不能替她说话。');
          root.scrollTop=0;
        }
        compare(false);
        find('#reviewProof').onclick=()=>{g.audio.play('page');compare(find('.proof-reasons').hidden);};
        find('#againLayout').onclick=()=>{
          proof=false;find('.scraps').hidden=false;find('.signature-proof').hidden=find('.proof-reasons').hidden=true;
          find('h2').textContent='这本书，要留给谁看？';
          find('footer').replaceChildren(...original);draw();say('左页给读者，右页替她保密。别让猜想冒充她说过的话。');
        };
        find('#signPage').onclick=()=>{
          if(!g.change({type:'sign',bins}))return;
          g.closeActivity();g.audio.play('punch');after();
        };
        find('#signPage').focus({preventScroll:true});
      }
      const original=[...find('footer').children];
      find('#previewPage').onclick=preview;draw();
      return {key(e){if(!proof)key(e);}};
    },'desk-puzzle printing-room');
}

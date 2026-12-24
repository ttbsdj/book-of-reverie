import {playTape,stopTape} from './reel-sound.js';
import {sheet} from './folio-world.js';
import {draft,pencil} from './worktable.js';
import {testimony,edits,recordError,pageError,scraps} from './reconstruction.js';


export function editVoices(g){
  const d=draft(g.state,()=>({order:[0,3,2,1],joins:[null,null,null]}));
  const {order,joins}=d;
  let picked=-1,decided=false;
  sheet(g,'雪中的放映室　 /　一盘旧磁带',`
    <h2>接回散场后的九秒</h2>
    <div class="tape-box">
      ${order.map((_,i)=>`<div class="tape-strip"><button class="hear" data-hear="${i}">▶ 试听</button><button class="tape" data-tape="${i}"><span></span><b></b></button></div>
      ${i<3?`<div class="join-tapes"><select data-change="${i}" aria-label="第${i+1}处声音"><option value="">接缝处有什么声音？</option>${[0,2,1].map(n=>`<option value="${n}">${edits[n]}</option>`).join('')}</select></div>`:''}`).join('')}
    </div>
    <p data-note aria-live="polite">点两段录音互换位置，再选出每处接缝被切开的声音。对白见字幕，关掉声音也能拼。</p>
    <footer><button data-pencil>提示　H</button><button id="hearAll">▶ 连播音效</button><button id="inkCheck" class="golden">接好磁带</button></footer>`,(find,root)=>{
    const {say,key}=pencil(g,find,[
      '有人撕开一张票。我小时候最爱抢着替检票员撕这一下。',
      '先售票，再落座，等叫完开车才会响汽笛。听听哪里传来了脚步声。',
      '售票、过道、海浪、脚步。三道接口分别是撕票、椅子和汽笛。'
    ]);
    const tape=[...root.querySelectorAll('.tape')],choices=[...root.querySelectorAll('[data-change]')];
    const hear=[...root.querySelectorAll('[data-hear]')];
    function listen(button,indices){
      const playing=button.dataset.playing;
      stopTape(g.audio);
      if(playing)return;
      const label=button.textContent;
      button.dataset.playing='yes';button.textContent='■ 停止';
      playTape(g.audio,indices,()=>{delete button.dataset.playing;button.textContent=label;});
    }
    for(const [i,b] of hear.entries())b.onclick=()=>listen(b,[order[i]]);
    find('#hearAll').onclick=e=>listen(e.currentTarget,order);
    function draw(){
      for(const [i,button] of tape.entries()){
        const index=order[i], [source,text]=testimony[index];
        hear[i].setAttribute('aria-label','试听'+source+'的音效');
        button.querySelector('span').textContent=source;
        button.querySelector('b').textContent=text;
        button.setAttribute('aria-pressed',String(i===picked));
      }
    }
    for(const [i,button] of tape.entries())button.onclick=()=>{
      if(decided)return;
      stopTape(g.audio);
      if(picked===-1){picked=i;say('把这段录音换到哪一格？再点一次原处可以放回。');}
      else{
        [order[i],order[picked]]=[order[picked],order[i]];picked=-1;
        say('标注会留在原处。听一遍连播，前后接得上吗？');
      }
      g.audio.play('page');draw();
    };
    for(const [i,select] of choices.entries()){
      select.value=joins[i]??'';
      select.onchange=()=>{
        joins[i]=select.value?Number(select.value):null;g.audio.play('place');
        say('从两边的声音里，认出被剪开的那一声。');
      };
    }
    find('#inkCheck').onclick=()=>{
      if(joins.includes(null))return say('还有接缝没标。听听前一段的结尾和后一段的开头。',true);
      const error=recordError(order,joins);
      if(error)return say(error,true);
      if(!g.change({type:'redInk',order,edits:joins}))return;
      decided=true;g.audio.play('unfold');g.display.shadows();
      root.classList.add('revealed');picked=-1;draw();
      tape.forEach(t=>t.disabled=true);choices.forEach(t=>t.disabled=true);
      stopTape(g.audio);
      find('h2').textContent='他往我这边走过来了。';
      find('.tape-strip:last-child b').insertAdjacentHTML('beforeend',' <em>×</em>');
      say('鞋底一下一下，越来越响。再往后，有人用红蜡笔在报幕簿上打了个大叉。');
      find('footer').innerHTML='<button id="relisten">▶ 连播音效</button><button id="nextLine" class="golden">去找剪辑台</button>';
      find('#relisten').onclick=e=>listen(e.currentTarget,order);
      find('#nextLine').onclick=()=>g.closeActivity();find('#nextLine').focus({preventScroll:true});
    };
    draw();return {key(e){if(!decided)key(e);},dispose(){stopTape(g.audio);}};
  },'desk-puzzle cutting-room');
}

const drawers=[['print','画面'],['keep','原声'],['return','广告']];
export function finalLayout(g,artwork,after){
  const {bins}=draft(g.state,()=>({bins:scraps.map(()=>'')}));
  let proof=false;
  sheet(g,'剪辑台　 /　画面和声音',`
    <h2>放映前，去掉场间广告</h2>
    <section class="scraps">
      ${scraps.map(([text],i)=>`<div><button class="sample-track" data-preview="${i}" aria-label="检查${text}">${text}<small> ‹ 查看</small></button>${drawers.map(([id,label])=>`<button data-bin="${id}" data-scrap="${i}" aria-label="${text} ${label}">${label}</button>`).join('')}</div>`).join('')}
    </section>
    <div class="signature-proof" hidden>${artwork}
      <p>《开往海底的火车》</p>
      <span>画片　＿＿＿＿　　报幕　＿＿＿＿</span>
    </div>
    <div class="proof-reasons" hidden>
      ${scraps.map(([text,reason,bin])=>`<div><b>${drawers.find(([id])=>id===bin)[1]}</b><div><strong>${text}</strong><br>${reason}</div></div>`).join('')}
    </div>
    <p id="privateChoice" data-note aria-live="polite">逐条点开左边的片段检查内容。把正片的画和原声分开，夹在里面的广告另放。</p>
    <footer><button data-pencil>提示　H</button><span id="layoutProgress"></span><button class="golden" id="previewPage">放一遍看看</button></footer>`,
    (find,root)=>{
      const {say,key}=pencil(g,find,[
        '找找每条里留下的小细节。广告也有一段画和一段声音。',
        '放映前卖的零食在电影里露了两回。那两段都是广告。',
        '车窗、水母是画面。脚步和笑声是原声。罐头车、开罐声是广告。'
      ]);
      const choices=[...root.querySelectorAll('[data-bin]')];
      for(const b of root.querySelectorAll('[data-preview]'))b.onclick=()=>{
        g.audio.play('page');say(scraps[+b.dataset.preview][1]);
        for(const p of root.querySelectorAll('[data-preview]'))p.classList.toggle('sampling',p===b);
      };
      function draw(){
        for(const b of choices)b.setAttribute('aria-pressed',String(bins[+b.dataset.scrap]===b.dataset.bin));
        find('#layoutProgress').textContent='已归放　'+bins.filter(Boolean).length+' / 6';
      }
      for(const button of choices)button.onclick=()=>{
        const {scrap,bin}=button.dataset;
        bins[+scrap]=bins[+scrap]===bin?'':bin;
        g.audio.play('place');draw();
        say('选择随时可以改。点左侧的片段名可以再看细节。');
      };
      function preview(){
        const message=pageError(bins);if(message)return say(message,true);
        proof=true;g.audio.play('unfold');
        find('.scraps').hidden=true;find('.signature-proof').hidden=false;
        find('footer').innerHTML='<button id="againLayout">重新剪辑</button><button id="reviewProof">看剪辑记录</button><button class="golden" id="signPage">给片尾签字</button>';
        function compare(notes){
          find('.signature-proof').hidden=notes;
          find('.proof-reasons').hidden=!notes;
          find('h2').textContent=notes?'剪辑记录':'这次让它演完。';
          find('#reviewProof').textContent=notes?'回到片尾':'看剪辑记录';
          find('#reviewProof').setAttribute('aria-pressed',String(notes));
          say(notes?'两张画有同一扇车窗。脚步和笑声来自同一间空放映厅。':'画面在这里停了一会儿。那阵笑声还在，先是我，后来是我们俩。');
          root.scrollTop=0;
        }
        compare(false);
        find('#reviewProof').onclick=()=>{g.audio.play('page');compare(find('.proof-reasons').hidden);};
        find('#againLayout').onclick=()=>{
          proof=false;find('.scraps').hidden=false;find('.signature-proof').hidden=find('.proof-reasons').hidden=true;
          find('h2').textContent='放映前，去掉场间广告';
          find('footer').replaceChildren(...original);draw();say('点左侧片段查看细节。把正片的画跟原声分开，广告另放。');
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

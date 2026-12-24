import {tex} from './geometry.js';
import {sheet} from './folio-world.js';
import {gameLine} from './scenery.js';
import {slides,restoredPhoto,punches,reverseHole,ticketError} from './reconstruction.js';

// An unfinished layout survives closing the sheet to inspect the scene.
// A fresh chapter or a replay owns its own state object.
const drafts=new WeakMap();
export function draft(state,make){
  if(!drafts.has(state))drafts.set(state,make());
  return drafts.get(state);
}
export function pencil(g,find,clues){
  const button=find('[data-pencil]'),text=find('[data-note]');
  let i=0;
  const say=(line,bad=false)=>{
    text.textContent=line;text.classList.toggle('wrong',bad);
    if(bad)g.audio.play('lock');
  };
  button.onclick=()=>{
    say(clues[i]);g.audio.play('page');
    i=(i+1)%clues.length;
    button.textContent=i?'再看一条　H':'重读提示　H';
  };
  return {say,key(e){if(!e.repeat&&e.code==='KeyH'){e.preventDefault();button.click();}}};
}

export function crystalFrame(g){
  const {order}=draft(g.state,()=>({order:slides.slice()}));
  let selected=-1;
  const names=['暮霞','流萤','晨露','月影','新叶'];
  const gems=['#ff8eac','#ffc65e','#47efff','#c596ff','#70ffac'];
  sheet(g,'树屋星台　 /　水晶里的底片',`
    <h2>爸爸在看谁？</h2>
    <div class="lightbox" aria-label="五块可以调换和转动的水晶">${slides.map((_,i)=>`
      <div><button class="photo-pane" data-pane="${i}"><span></span></button>
      <button class="turn-pane" data-turn="${i}"><i>◆</i><b></b> ↻</button></div>`).join('')}</div>
    <p data-note aria-live="polite">水晶里各藏着一条底片。点两块调换位置，点下方的水晶名把画面转正。</p>
    <footer><button data-pencil>看一条提示　H</button><button id="photoReset">重新摆放</button><button class="golden" id="photoCheck">合拢相框</button></footer>`,(find,root)=>{
    const {say,key}=pencil(g,find,[
      '星台的凹槽全都一样。把目光放在画里，先找同一片天空。',
      '远处的海岸在右，爸爸的肩章在左。把天际线和两张脸都接起来。',
      '从左到右是暮霞、流萤、晨露、月影、新叶。别忘了把每一片转正。'
    ]);
    const panes=[...root.querySelectorAll('[data-pane]')],turns=[...root.querySelectorAll('[data-turn]')];
    function draw(){
      for(const [i,b] of panes.entries()){
        const piece=Math.abs(order[i])-1;
        const el=b.firstElementChild;
        el.style.backgroundPosition=(piece*25)+'% 50%';
        el.style.transform=order[i]<0?'rotate(180deg)':'none';
        b.setAttribute('aria-pressed',String(i===selected));
        b.setAttribute('aria-label','第'+(i+1)+'块 '+names[piece]);
        turns[i].querySelector('b').textContent=names[piece];
        turns[i].querySelector('i').style.color=gems[piece];
        turns[i].setAttribute('aria-label','转动'+names[piece]);
      }
    }
    for(const [i,b] of panes.entries()){
      b.firstElementChild.style.backgroundImage='url("'+tex.proofphoto.image.src+'")';
      b.onclick=()=>{
        if(selected<0){selected=i;say('再点另一片交换位置。重复点选可放回。');}
        else{
          [order[i],order[selected]]=[order[selected],order[i]];
          selected=-1;say('爸爸说过，照相要看前面。这一张，他自己倒忘了。');
        }
        g.audio.play('take');draw();
      };
      turns[i].onclick=()=>{order[i]*=-1;selected=-1;g.audio.play('page');draw();say('水晶转了半圈。看看相邻两片的轮廓是否接得上。');};
    }
    find('#photoReset').onclick=()=>{order.splice(0,5,...slides);selected=-1;draw();say('相框回到了最初的样子。');};
    find('#photoCheck').onclick=()=>{
      if(!restoredPhoto(order)){say(order.some(i=>i<0)?'看看衣领和天空的位置。还有底片倒着。':'光线被裂缝截断了。沿着两个人的肩膀，找一找接错的地方。',true);return;}
      if(!g.change({type:'forge',order}))return;
      selected=-1;draw();root.classList.add('developed');g.audio.play('unfold');
      for(const b of [...panes,...turns])b.disabled=true;
      find('h2').textContent='我看着镜头，爸爸看着我。';
      say('昨天拍采访也这样。我坐到机器左边，他就看左边。我换到右边，他跟着转头。星台上的钥匙合好了。');
      find('footer').innerHTML='<span>九月一日　·　星汐港照相馆</span><button class="golden" id="takeKey">取下水晶钥匙</button>';
      find('#takeKey').onclick=()=>g.closeActivity();find('#takeKey').focus({preventScroll:true});
    };
    draw();
    return {key(e){if(!g.state.key)key(e);},dispose(){
      if(g.state.key){
        g.w.craft(g.time);g.audio.play('forge');
        gameLine(g,'五块水晶合成了钥匙','去树屋找原画。我要看看九岁的我写下了什么。',7);
      }
    }};
  },'desk-puzzle photo-desk');
}

export function stampTicket(g,after){
  const d=draft(g.state,()=>({holes:[],back:false,lit:false})),holes=d.holes;
  sheet(g,'潮汐车站　 /　值班员的打孔钳',`
    <h2>一张票，两趟车</h2>
    <div class="booking"><div><b>去程</b>「今晚去海底。我想挨着窗子坐。」</div><div><b>回程</b>「天一亮就回家。我要带个朋友。」</div></div>
    <div class="both-sides">
     <div class="pass-top"><span id="ticketFace"></span><span id="ticketCount"></span></div>
     <div class="punch-grid">${punches.map((_,i)=>`<button data-hole="${i}" aria-pressed="false"><b></b><small></small></button>`).join('')}</div>
    </div>
    <p data-note aria-live="polite">只准打三个孔，孔会穿透正反面。每一面都得兑现那一趟的三个约定。再点可以撤销。</p>
    <footer><button data-pencil>提示　H</button><button id="passTurn">翻看背面</button><button id="passLight">对着灯看</button><button class="golden" id="passCheck">验票盖章</button></footer>`,(find,root)=>{
    const cells=[...root.querySelectorAll('[data-hole]')];
    const {say,key}=pencil(g,find,[
      '你从哪一面下钳，另一面都会留下同一枚孔。把票朝着灯，能同时看见两行字。',
      '回程只收清晨、回家和同行。两处「同行」中，哪处正面印着小满想去的地方？',
      '透光看三对字。夜班配清晨，海底配同行，靠窗配回家。'
    ]);
    function draw(){
      const side=Number(d.back);
      find('.both-sides').classList.toggle('reverse',d.back);
      find('#ticketFace').textContent=d.back?'回 程　·　旅 客 联':'去 程　·　车 站 联';
      find('#passTurn').textContent=d.back?'翻回正面':'翻看背面';
      find('#passLight').textContent=d.lit?'离开灯光':'对着灯看';
      find('#passLight').setAttribute('aria-pressed',String(d.lit));
      find('#ticketCount').textContent='已打孔　'+holes.length+' / 3';
      for(const [i,b] of cells.entries()){
        const k=d.back?reverseHole(i):i,p=punches[k];
        b.setAttribute('aria-pressed',String(holes.includes(k)));
        b.querySelector('b').textContent=p[side];
        b.querySelector('small').textContent=d.lit?'背 · '+p[1-side]:'';
      }
    }
    for(const [i,b] of cells.entries())b.onclick=()=>{
      const k=d.back?reverseHole(i):i;
      if(holes.includes(k))holes.splice(holes.indexOf(k),1);
      else if(holes.length<3)holes.push(k);
      else return say('三孔都打过了。再点一个已有的孔，就能把纸屑补回去。',true);
      g.audio.play('punch');draw();
      const stamps=n=>holes.map(k=>punches[k][n]).join('、')||'空白';
      say('去程　'+stamps(0)+'　　　　回程　'+(d.lit||d.back?stamps(1):'翻到背面查看'));
    };
    find('#passTurn').onclick=()=>{d.back=!d.back;g.audio.play('page');draw();say('绕着票的短边翻过来，孔的位置也跟着左右颠倒了。');};
    find('#passLight').onclick=()=>{d.lit=!d.lit;g.audio.play('page');draw();say(d.lit?'小字是另一面的墨迹。一枚孔可以同时打中两个不同的图案。':'从窗口透进来的灯光暗了下去。');};
    find('#passCheck').onclick=()=>{
      const error=ticketError(holes);
      if(error)return say(error,true);
      if(!g.change({type:'stampPass',holes}))return;
      g.closeActivity();g.audio.play('punch');after();
    };
    draw();return {key};
  },'desk-puzzle booking-desk');
}

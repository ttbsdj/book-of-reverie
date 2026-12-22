import {tex} from './geometry.js';
import {thread} from './thread.js';
import {sheet} from './folio-world.js';
import {lateAreas,versions} from './folio-progress.js';
import {sea} from './sea-progress.js';

// The journal is derived from real checkpoints. Replays see no later
// revelations, even on a machine that has already finished the story.
export function entries(s){
  const pages=[
    ['交稿前夜','灯亮的那一夜','我叫林小满。十八年前，大潮淹掉了星汐港半座老城。爸爸是守灯人。我九岁，替他点过一次灯。最后一班火车上，我和爸爸都在。','明早八点，海事馆等我交绘本。爸爸看了半小时，用铅笔圈住了「我不怕」。他说，「小满，这句是你说过的，还是我那时候特别想听的？」','我想找出九岁那年画的原稿。那天，我究竟说了什么？'],
    ['扉页','一份合同','左页画给人家看。右页讲给你听。','你替我保密，我带你去坐火车。','林小满　九岁']
  ];
  const add=(...page)=>pages.push(page);
  if(s.apple==='plated')add('晨光卧室','早餐','书替我写下「小满吃过早饭了」。可那只苹果还是完整的。','我把画纸举到窗前。红字下有几个很浅的铅笔印。','我在等人。');
  if(s.bells===7)add('云上花庭','灯灭的时候','水幕里的灯塔熄了。我听见一个小姑娘高兴地喊，「灭啦！爸爸下班啦！」','我们每天分一只苹果。谁先挑，都得给另一个人留一口。爸爸把我画的第一座灯塔，夹在了树屋的旧画夹里。');
  if(s.key)add('星汐港照相馆','爸爸在看谁？','九月一日，爸爸说拍照时要看镜头。洗出来一看，只有我记得照做。爸爸的目光落在我身上。');
  if(s.unlocked)add('萤光秘林','我们走远路吧','数完最后一朵蘑菇，爸爸就得去值班。小时候，我到第七朵就装作数乱了。','他只好牵着我，走回林口。今天我数对了，右手在空中停了一下。');
  if(s.complete)add('树心阁','书签','魔法书说，故事写到这里就结束了。它合得太快，夹住了自己的书签。','原画上确实有我写的一句。「爸爸，你去吧。」');
  if(s.ticket)add('潮汐车站','靠窗席','这本书总说谎。可它还记得我想看海。','九岁时我答应过，带它一起坐火车。');
  if(s.rift)add('二号站台','两名乘客','检票机坚持说我们有两名乘客。收行李的时候，书还在问我，一定会来取它的吧。','站台对面有人朝我挥手。隔着玻璃，我只看清那人食指上一块蓝墨水。');
  if(s.memories&8)add('时空隧道','一双小手','女孩关窗、擦亮火柴、转动铜镜。她的袖口是反着缝的，怕线头硌到烫伤的手。','那是我的手。');
  if(s.vault)add('末班车','一直等到的人','那声假汽笛，是魔法书提前装进瓶子里的。列车真正开动时，爸爸已经坐在了我身边。他给我剥了一个橘子。','最后一段记忆里，我护着火，嘴里却在说，「快点灭吧。」我为什么会这样想？');
  if(s.sea&&sea(s).rang)add('沉星王庭','站在另一边','我一边擦掉雾，一边看见掌心的蓝墨水。隔着车窗给自己招手的，原来一直是我。','小蓝船的帆上也有歪歪扭扭的白线。港口就在旁边。它为什么只肯绕着灯塔转？');
  const n=lateAreas.indexOf(s.area);
  if(n>=0)add('单程 04','未署名的站台','黑猫替我们买的票，终点是印刷厂。机器里卡着两张画，一张往下滴雨，一张往下掉纸雪。','掀开第一张画，旧港在眼前立了起来。');
  if(n>0||n===0&&s.leaf.map)add('晴雨长街','一座借来的桥','那晚桥升了起来。爸爸背着一个受伤的人，绕了整条外堤。刚才走过的那座桥，是我从晴天借来的。','我问书，他那天没有伞吗？它说，「有。黄色的。你拿着呢。」');
  if(n>1||n===1&&s.leaf.girl==='seat')add('极光剧院','第十八场','穿黄雨衣的我终于当上了一回观众。','台上的纸板没有嘴。可它说，「爸爸，你去吧。我不怕。」');
  if(n===2&&s.leaf.records||n>2){
    const quotes=versions.filter((_,i)=>n>2||s.leaf.records&(1<<i)).reverse().map(([who,text])=>who+'　'+text);
    add('散场以后的雪','每一份原稿',...quotes,...(n>2||s.leaf.lit?['谁把「她」改成了「我」？最后那一笔往上翘，和我新画稿里的字一样。']:[]));
  }
  if(n>3||n===3&&s.leaf.heard)add('右页','只借你的耳朵用一下','我答应过她。帆要画得漂亮一点。','至于她悄悄告诉我的那句话，这一页留空。');
  if(n>3||n===3&&s.leaf.signed)add('最后的校样','灯亮的那一夜','新画里，灯亮了，小船还绕着塔转。我在这个故事里留下了她同意画的东西。');
  if(n>3||n===3&&s.leaf.authors)add('返程票','第二位乘客','画　林小满、林小页。魔法书有了名字。','检票机从头到尾都数对了。');
  if(n===4&&s.leaf.shared)add('早上七点四十','一人一半','爸爸把外套挂回去了。','今天的苹果，我们可以慢慢吃。');
  if(n===4&&s.leaf.finished)add('全书完','为什么数错了一朵','小时候我故意数错了，爸爸只好再陪我走一遍。今天他也学会了。','我小时候点了灯，救了一船人。我也盼着他能先来抱抱我。两件事，都是真的。');
  return pages;
}

const pictures={
  '星汐港照相馆':['proofphoto','小满看着镜头，爸爸看着她。'],
  '末班车':['lasttrain','父女重逢，爸爸给小满剥了一个橘子。'],
  '最后的校样':['sailbook','缀着白线的蓝帆船从灯塔前经过。'],
  '早上七点四十':['breakfast','长大后的小满与爸爸分一个苹果。']
};

export function reunion(g){
  sheet(g,'十八年前　 /　最后一班潮汐号',
    '<img class="reunion-drawing" alt="爸爸上了车，坐在我身边剥了个橘子。">'+
    '<h2>爸爸赶上了。我们都平安回了家。</h2>'+
    '<p>我坐在他身边，把烫伤的手藏在袖子里。他给我剥了一个橘子。我们谁也没提在车站等他的那段时间。</p>'+
    '<p>我把淹没的老港画成了海底王宫。那页纸上还有一艘小蓝船。它为什么只绕着灯塔转？</p>'+
    '<footer><i>这一页已经夹进了手记　J</i><button class="golden" id="afterTrain">去看海底的画</button></footer>',find=>{
      find('img').src=tex.lasttrain.image.src;
      find('#afterTrain').onclick=()=>g.closeActivity();
      return {key(e){if(!e.repeat&&['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();g.closeActivity();}}};
    },'story-still');
}
export function journal(g){
  const s=g.state,pages=entries(s);
  const [question,answer,nextStep]=thread(s);
  const finished=s.area==='dawn'&&s.leaf.finished;
  const tab=finished?'全书回顾':'主线回顾';
  let at=pages.length-1,summary=true;
  g.audio.play('page');
  sheet(g,'林小满　 /　旅途手记',`
    <div class="bookmarks"><button id="jStory" aria-pressed="true">${tab}</button>
      <button id="jNotes">逐页翻看</button><button id="jFirst">回到开头</button></div>
    <div class="memory-paper"><small></small><h2></h2><img class="j-picture" hidden alt=""><div class="j-words" aria-live="polite"></div></div>
    <footer><button id="jPrevious">‹　上一页</button><span id="jIndex"></span><button id="jNext">下一页　›</button></footer>`,find=>{
    const article=find('article');
    function draw(index,brief=false){
      summary=brief;
      at=Math.max(0,Math.min(index,pages.length-1));
      const [part,title,...paragraphs]=pages[at];
      find('#jStory').setAttribute('aria-pressed',String(summary));
      find('#jNotes').setAttribute('aria-pressed',String(!summary));
      article.classList.toggle('summary',summary);
      find('small').textContent=summary?(s.area==='dawn'?'今天清晨　·　交稿日':'林小满，二十七岁　/　交稿前夜'):part;
      find('h2').textContent=summary?(finished?'我点亮了灯，也想有人来接我。':question):title;
      const pic=summary?null:pictures[part],el=find('.j-picture');
      el.hidden=!pic;
      if(pic){el.src=tex[pic[0]].image.src;el.alt=pic[1];}
      const now=s.area==='dawn';
      const story=finished?[
        ['十八年前','我九岁，点亮灯塔救了一船人，烫伤了手。爸爸背着伤员绕了远路。我们赶上了同一班车，却都没提那场漫长的等待。'],
        ['那句台词','邻居说「我走的时候，没见她哭」。晚报写成「守灯人的女儿没有哭」，戏里变成「她不怕」。写绘本时，我竟把它当成了自己的原话。'],
        ['第二位乘客','我答应带魔法书坐火车。它替我画了蓝帆船，也答应替我保密。它在树屋骗我故事结束了，是怕我把悄悄话印进书里。'],
        ['交稿','我拿掉了「我不怕」，留下小船，给画船的朋友也留了署名的位置。它一笔一画写下了「林小页」。'],
        ['今天早晨','爸爸怕我怪他。我只是想让他陪陪我。小时候我故意数漏一朵蘑菇，好牵着他的手再走一遍。今天，换他数错了。']
      ]:[
        ['十八年前','九岁的我替爸爸点亮了灯塔。大潮淹了老港，我们都赶上了末班车。'],
        [now?'昨晚':'今夜','海事馆要印我的绘本。爸爸圈出「我不怕」，问我当时真的说过这句话吗？'],
        ['我查到的',answer],
        ['接下来',nextStep]
      ];
      find('.j-words').replaceChildren(...(summary?story:paragraphs.map(p=>['',p])).map(([label,words])=>{
        const p=document.createElement('p');
        if(label){const b=document.createElement('b');b.textContent=label;p.append(b);}
        const span=document.createElement('span');span.textContent=words;p.append(span);return p;
      }));
      find('#jPrevious').disabled=!summary&&at===0;
      find('#jPrevious').textContent=summary?'‹　看最新一页':'‹　上一页';
      find('#jFirst').textContent=!summary&&at===0?'翻到最新':'回到开头';
      find('#jNext').textContent=summary?'合上　J':at===pages.length-1?tab+'　›':'下一页　›';
      find('#jIndex').textContent=summary?'已收录 '+pages.length+' 页':(at+1)+'　/　'+pages.length;
      article.parentElement.scrollTop=0;
    }
    const open=(i,brief)=>{g.audio.play('page');draw(i,brief);};
    const next=()=>summary?g.closeActivity():open(at+1,at===pages.length-1);
    const prev=()=>{if(summary||at)open(summary?pages.length-1:at-1);};
    find('#jStory').onclick=()=>open(at,true);find('#jNotes').onclick=()=>open(at);
    find('#jFirst').onclick=()=>open(!summary&&at===0?pages.length-1:0);
    find('#jNext').onclick=next;find('#jPrevious').onclick=prev;draw(at,true);
    return {key(e){
      if(e.repeat)return;
      if(e.code==='KeyJ'){e.preventDefault();g.closeActivity();}
      else if(e.code==='ArrowLeft'){e.preventDefault();prev();}
      else if(e.code==='ArrowRight'){e.preventDefault();if(summary)open(0);else next();}
    }};
  },'memories');
}

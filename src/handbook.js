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
  if(s.unlocked)add('萤光秘林','我们走远路吧','数完最后一朵蘑菇，爸爸就得去值班。小时候，我到第七朵就装作数乱了。','他只好牵着我，走回林口。今天我数对了，右手在空中停了一下。');
  if(s.complete)add('树心阁','书签','魔法书说，故事写到这里就结束了。它合得太快，夹住了自己的书签。','原画上确实有我写的一句。「爸爸，你去吧。」');
  if(s.ticket)add('潮汐车站','靠窗席','这本书总说谎。可它还记得我想看海。','九岁时我答应过，带它一起坐火车。');
  if(s.rift)add('二号站台','两名乘客','检票机坚持说我们有两名乘客。收行李的时候，书还在问我，一定会来取它的吧。','站台对面有人朝我挥手。隔着玻璃，我只看清那人食指上一块蓝墨水。');
  if(s.memories&8)add('时空隧道','一双小手','女孩关窗、擦亮火柴、转动铜镜。她的袖口是反着缝的，怕线头硌到烫伤的手。','那是我的手。');
  if(s.vault)add('末班车','一直等到的人','我等到了爸爸。列车真的开了。只有那句汽笛是书装进瓶子里的。','最后一段记忆里，我护着火，嘴里却在说，「快点灭吧。」我为什么会这样想？');
  if(s.sea&&sea(s).rang)add('沉星王庭','站在另一边','我一边擦掉雾，一边看见掌心的蓝墨水。隔着车窗给自己招手的，原来一直是我。','小蓝船的帆上也有歪歪扭扭的白线。港口就在旁边。它为什么只肯绕着灯塔转？');
  const n=lateAreas.indexOf(s.area);
  if(n>=0)add('单程 04','未署名的站台','黑猫替我们买的票，终点是印刷厂。机器里卡着两张画，一张往下滴雨，一张往下掉纸雪。','掀开第一张画，旧港在眼前立了起来。');
  if(n>0||n===0&&s.leaf.map)add('晴雨长街','一座借来的桥','那晚桥升了起来。爸爸背着一个受伤的人，绕了整条外堤。刚才走过的那座桥，是我从晴天借来的。','我问书，他那天没有伞吗？它说，「有。黄色的。你拿着呢。」');
  if(n>1||n===1&&s.leaf.girl==='seat')add('极光剧院','第十八场','穿黄雨衣的我终于当上了一回观众。','台上的纸板没有嘴。可它说，「爸爸，你去吧。我不怕。」');
  if(n===2&&s.leaf.records||n>2){
    const quotes=versions.filter((_,i)=>n>2||s.leaf.records&(1<<i)).reverse().map(([who,text])=>who+'　'+text);
    add('散场以后的雪','每一份原稿',...quotes,...(n>2||s.leaf.lit?['谁把「她」改成了「我」？最后那一笔往上翘，和我昨晚的字一样。']:[]));
  }
  if(n>3||n===3&&s.leaf.heard)add('右页','只借你的耳朵用一下','我答应过她。帆要画得漂亮一点。','至于她悄悄告诉我的那句话，这一页留空。');
  if(n>3||n===3&&s.leaf.authors)add('返程票','第二位乘客','画　林小满、林小页。','检票机从头到尾都数对了。');
  if(n===4&&s.leaf.shared)add('早上七点四十','一人一半','爸爸把外套挂回去了。','今天的苹果，我们可以慢慢吃。');
  return pages;
}

export function journal(g){
  const pages=entries(g.state);
  let at=pages.length-1;
  g.audio.play('page');
  sheet(g,'林小满　 /　随身手记',`
    <div class="memory-paper"><small></small><h2></h2><div class="j-words" aria-live="polite"></div></div>
    <footer><button id="jPrevious">‹　上一页</button><button id="jFirst">回到扉页</button><span id="jIndex"></span><button id="jNext">下一页　›</button></footer>`,find=>{
    function draw(index){
      at=Math.max(0,Math.min(index,pages.length-1));
      const [part,title,...paragraphs]=pages[at];
      find('small').textContent=part;find('h2').textContent=title;
      find('.j-words').replaceChildren(...paragraphs.map(s=>{const p=document.createElement('p');p.textContent=s;return p;}));
      find('#jPrevious').disabled=at===0;
      find('#jFirst').textContent=at?'回到开头':'翻到最新';
      find('#jNext').textContent=at===pages.length-1?'合上　J':'下一页　›';
      find('#jIndex').textContent=(at+1)+'　/　'+pages.length;
    }
    const next=()=>{if(at===pages.length-1){g.closeActivity();return;}g.audio.play('page');draw(at+1);};
    const prev=()=>{if(at){g.audio.play('page');draw(at-1);}};
    find('#jFirst').onclick=()=>{g.audio.play('page');draw(at===0?pages.length-1:0);};
    find('#jNext').onclick=next;find('#jPrevious').onclick=prev;
    draw(at);
    return {key(e){
      if(e.repeat)return;
      if(e.code==='KeyJ'){e.preventDefault();g.closeActivity();}
      else if(e.code==='ArrowLeft'){e.preventDefault();prev();}
      else if(e.code==='ArrowRight'){e.preventDefault();next();}
    }};
  },'memories');
}

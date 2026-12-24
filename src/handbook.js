import {tex} from './geometry.js';
import {thread} from './thread.js';
import {sheet} from './folio-world.js';
import {lateAreas,versions} from './folio-progress.js';
import {sea} from './sea-progress.js';

// The journal is derived from real checkpoints. Replays see no later
// revelations, even on a machine that has already finished the story.
export function entries(s){
  const pages=[
    ['闭馆当晚','留两个座','我叫林小满，在外地做剪辑。明早九点，星汐电影院就要交钥匙了。爸在这里放了三十二年电影。','我给他剪了一部告别短片。他却从柜子里翻出个鞋盒，问我最后一场能不能放我九岁那年画的《开往海底的火车》。'],
    ['剪辑台','一部纸电影','两支铅笔，一长条描图纸。摇动铅笔，画就从鞋盒的小窗里一格一格过去。','我摇到树屋就没了。盒子里还剩一盘磁带、一个纸筒和我用来报幕的蓝皮本。等磁带转录的时候睡着了，再醒过来，就在画里了。']
  ];
  const add=(...page)=>pages.push(page);
  if(s.apple==='plated')add('晨光卧室','扉页','画片　林小满。报幕　小页。观众　爸。','我拿铅笔给「爸」字描了好几圈，把纸都描薄了。');
  if(s.bells===7)add('云上花庭','开场铃','影院一暗下来，别人都看前面，我回头看放映室的小方窗。','有时候，爸也正伸长脖子在人堆里找我。我就这么挥一下手，免得人家嫌我挡着。');
  if(s.key)add('星汐港照相馆','看前面','照相师傅喊了三遍「看前面」。爸爸每次都点头。洗出来只有我在看镜头。','昨天拍采访也是。我坐哪儿，他就往哪儿看。');
  if(s.unlocked)add('萤光秘林','第一卷的接头','树屋的门开了。门缝里露出一点毛边，正好和昨晚走到头的那卷纸对得上。');
  if(s.complete)add('树心阁','提前散场','小页写了个比车头还大的「完」。它合上书，连书签都夹在了外头。','奇怪，纸边上有胶带印。以前还往下接过东西。');
  if(s.ticket)add('潮汐车站','第二卷','原来报幕簿上「第二卷」旁边有个红叉。小页以为我不要这段了。','我给自己打了张夜车票，想看看当年究竟画了什么。');
  if(s.rift)add('二号站台','两名乘客','检票机坚持说有两名乘客。我把小页当行李托运了。领回来的时候，它一直在掸灰。','真该给它也留个座。');
  if(s.memories&8)add('时空隧道','开机','一支铅笔卷走看过的画，另一支送来新的。纸松了，画就慢下来。','后来我剪电影，遇见好看的镜头，手也忍不住想往回倒一点。');
  if(s.vault)add('潮汐号','橘子','小时候我没和爸爸坐过这么远的车。车厢和海都是我瞎画的。','但剥橘子是真的。他能一口气剥出一条长长的皮，挂在我耳朵上。');
  if(s.sea&&sea(s).rang)add('沉星王庭','背面','我在每一扇车窗里都画了个脑袋，连猫都有位子。','我自己却得在鞋盒后面摇铅笔。隔着薄纸，车站的字是反的。');
  const n=lateAreas.indexOf(s.area);
  if(n>=0)add('深海车站','最后一个星期天','暑假快过完了，纸电影也画好了。那天我要赶在晚场散场前去电影院。','车站外面好大的雨。我坐在长椅上，抱紧了鞋盒。');
  if(n>0||n===0&&s.leaf.map)add('晴雨长街','油纸','鱼市的阿婆帮我包好了鞋盒。我沿着骑楼和画廊跑，赶上了散场。','那天我挑了一整排空座，给唯一的观众写了一张票。');
  if(n>1||n===1&&s.leaf.girl==='seat')add('极光剧院','换班','纸片小满终于坐到了观众席。她问我，水母好看吗？她画了两个礼拜，还没从正面看过呢。','舞台上的替身没有嘴，可车站那句报幕又响了。');
  if(n===2&&s.leaf.records||n>2){
    const pieces=versions.filter((_,i)=>n>2||s.leaf.records&(1<<i)).reverse().map(([who,words])=>who+'　'+words);
    add('散场以后的雪','磁带上的声音',...pieces,...(n>2||s.leaf.lit?['汽笛还没响完，椅子弹了回去。爸怎么站起来了？']:[]));
  }
  if(n>3||n===3&&s.leaf.heard)add('红蜡笔','笑场','爸从过道绕过来，说要替我摇两站，让我也坐到底下看一会儿。他一本正经地报站，「号汐潮。」','我一笑，车厢就跟着抖。那会儿觉得演砸了，还特地写上「跳过」。');
  if(n>3||n===3&&s.leaf.signed)add('片尾','开往海底的火车','画卷接好了。尾巴上多了好长一截笑声。','磁带里还有一句很小声的「嘘」。两个人都没忍住。');
  if(n>3||n===3&&s.leaf.authors)add('返程票','靠窗席','画片　林小满。报幕　小页。','我把第二张票夹进蓝皮本。它挑了个靠窗的座。');
  if(n===4&&s.leaf.shared){
    if('screening' in s.leaf||s.leaf.finished)add('早上七点四十','衬纸','原来那卷白纸里头就是海。爸怕画蹭花了，把有颜色的一面卷在里面。','我把纸卷在镜头前重新摇了一遍，配上那天的录音。');
    else add('早上七点四十','一人一半','爸把苹果切开，问我他的电影找着没有。','他说他带了两卷来。我拿出来的是一卷画，还有一卷白纸。');
  }
  if(n===4&&s.leaf.finished)add('最后一场','留两个座','放映室的小方窗里没有人。爸坐在我左边。',s.leaf.interview===false?'我给片尾留了四秒安静。他只忍了两秒。':'银幕上一个爸，身旁一个爸，都在等我告诉他几点的车。');
  return pages;
}

const pictures={
  '闭馆当晚':['shoebox','桌上一只旧鞋盒，两支铅笔和一盘磁带。'],
  '云上花庭':['porthole','一开场，我就回头朝放映室的小方窗挥手。'],
  '星汐港照相馆':['proofphoto','小满看着镜头，爸爸看着她。'],
  '潮汐号':['lasttrain','画里的爸爸给小满剥了个橘子。'],
  '深海车站':['rainbench','小满在车站檐下，抱着一只鞋盒。'],
  '散场以后的雪':['interval','空座上，录音机的红灯还亮着。'],
  '红蜡笔':['backstage','两个人挤在鞋盒背后，笑得停不下来。'],
  '片尾':['tidefilm','小火车驶过水母的触须。'],
  '早上七点四十':['breakfast','长大后的小满与爸爸分一个苹果。'],
  '最后一场':['curtain','父女并肩坐在空荡荡的星汐电影院里。']
};

export function reunion(g){
  sheet(g,'第二卷　 /　潮汐号',
    '<img class="reunion-drawing" alt="画里的爸爸坐在我身边剥了个橘子。">'+
    '<h2>「小满，你把你爸也画上车啦？」</h2>'+
    '<p>「嗯。他天天给别人放电影，自己哪儿也没去过。我就画了一趟特别远的车。」</p>'+
    '<p>他低头剥橘子的工夫，窗外游过一条鱼。又一条。车顶上传来淅淅沥沥的水声。</p>'+
    '<footer><i>手记已收录　J</i><button class="golden" id="afterTrain">去看窗外的海</button></footer>',find=>{
      find('img').src=tex.lasttrain.image.src;
      find('#afterTrain').onclick=()=>g.closeActivity();
      return {key(e){if(!e.repeat&&['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();g.closeActivity();}}};
    },'story-still');
}
export function journal(g){
  const s=g.state,pages=entries(s);
  const [question,answer,nextStep]=thread(s);
  const finished=s.area==='dawn'&&s.leaf.finished;
  const tab=finished?'全片回顾':'主线回顾';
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
      find('small').textContent=summary?(s.area==='dawn'?'交钥匙的早晨':'林小满，二十七岁　/　闭馆当晚'):part;
      find('h2').textContent=summary?question:title;
      const pic=summary?null:pictures[part],el=find('.j-picture');
      el.hidden=!pic;
      if(pic){el.src=tex[pic[0]].image.src;el.alt=pic[1];}
      const now=s.area==='dawn';
      const story=finished?[
        ['当年','我九岁，用鞋盒和两支铅笔做了部纸电影，想让天天放电影的爸爸坐在底下看一场。'],
        ['笑场','他想替我摇一会儿，让我也坐到台下。可他隔着纸倒着念站名，我笑得车都摇不动了。那时我在报幕簿上画了个大红叉。'],
        ['昨夜','影院就要关门了。爸爸偏偏点了这一部。我在梦里顺着画卷，找到那段当年想剪掉的录音。'],
        ['今早','我录下整部纸电影，接回了那阵笑声。最后一场，两个人都坐在了银幕前。']
      ]:[
        ['缘起','爸在星汐影院放了三十二年电影。交钥匙前，他想再看一遍我九岁时做的纸电影。'],
        [now?'昨夜':'今夜','我只找着《开往海底的火车》的前半卷。等磁带转录的时候睡着了，和报幕簿小页一起掉进了画里。'],
        ['此刻',answer],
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

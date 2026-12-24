// Compiled only into the local, non-saving story edition.
import {tex} from './geometry.js';
import {sheet} from './folio-world.js';
import {step} from './story.js';
import {chapterStart} from './chapters.js';
import {gameLine} from './scenery.js';
import {lastCut} from './last-cut.js';

export const reels=[
  ['shoebox','闭馆那晚','爸点了一部片子','从卧室醒来',
    '我叫林小满，在外地做剪辑。星汐电影院明早九点交钥匙。爸在这里放了三十二年电影，我给他剪了部告别短片。',
    '他翻出一个鞋盒。「小满，最后一场，能点这部吗？」',
    '两支铅笔，一长条描图纸，一盘磁带。我九岁那年做的《开往海底的火车》。我摇到树屋，纸就走完了。'],
  ['porthole','开场铃','我总往后看','去云上花庭',
    '趴在桌上打了个盹，再睁眼，我已经躺在自己画的小床上。报幕簿小页飞到我面前，叫我起来找下半卷。',
    '花庭的风铃响了。像小时候，电影院的灯一暗，四周的脸都朝前，我偏把身子拧过去，看后墙上那扇小方窗。',
    '有时候，爸也正伸着脖子找我。'],
  ['proofphoto','第一卷','看前面','拼起旧合照',
    '在树屋门口，我拼出一张合照。照相师傅喊了三遍看前面，爸答应了三遍。洗出来还是这样。',
    '昨天拍采访也一样。我从镜头左边换到右边，他的视线就跟着挪过去。开口第一句还问我几点的车。全让我剪了。',
    '小页在树屋里写了个大大的「完」。可这趟火车，才露出个车头啊。'],
  ['lasttrain','第二卷','车窗外的鱼','修好鞋盒放映机',
    '衣柜里藏着一座车站。小页这才承认，报幕簿上「第二卷」那一行有个红叉。它以为我不想放了。',
    '我把散开的画片接起来，爸就到了车上。他低头剥橘子，鱼一条接一条从车窗外游过去。',
    '小时候我没跟爸坐过这么远的车。我就画了一趟，哪里都能去。'],
  ['tidefilm','纸的背面','灰色的水母','游进海底',
    '海底这段画了整整两个礼拜。邻居给了我一支快用完的粉铅笔，最后那只水母的触须，只好拿橘红色补。',
    '从前放给别人看，我得蹲在鞋盒后面摇铅笔。隔着纸，水母全是灰的。连站名都是反的。',
    '到了深海车站，我捡到一张旧票。头一回给爸爸放电影的日子就写在上头。'],
  ['rainbench','第一次放映','等一等，还有一场','去长椅旁撑伞',
    '暑假的最后一个星期天。我抱着鞋盒，在车站躲雨。眼看晚场就要散了，鱼市的阿婆给了我一张油纸。',
    '我贴着骑楼的墙根一路跑到影院。爸已经把一扇门关上了。',
    '「等一等！还有一场！」在梦里的剧院，我给台上的自己裁了个纸替身。她终于能坐到第一排，看见那只长着两条橘红色触须的水母。'],
  ['interval','散场以后的雪','没人按停','接回四段录音',
    '我把剩下的空白票根撕成雪花，朝座位上撒。爸说，等会儿谁扫啊。说完又伸手跟我要了一把。',
    '我想开学时把这场电影的声音放给同学听，特意把录音机搁在了第一排。后来，我俩谁都没想起来按停。',
    '先是撕票，然后椅子吱一声落下去。汽笛刚响，椅子又弹回去了。他怎么站起来了？'],
  ['backstage','红蜡笔','借过，借过','听完整的那段',
    '「爸，你去哪儿？还没到海底呢。」「借过，借过。」',
    '「底下又没人，你跟谁借过呀？」「……习惯了。往里挪挪，给我腾个地方。」',
    '他想替我摇一会儿，让我也坐到台下看看。结果他隔着纸倒着报站。我笑得连车都摇不动，觉得演砸了，在报幕簿上画了个大叉，写着「笑场，跳过」。'],
  ['breakfast','七点四十','白的那一卷','在家里吃早饭',
    '爸叫我吃早饭，问起那部电影。我说后半卷没找着。',
    '「你再看看，白的那个呢？」',
    '我迎着窗光展开那卷差点被丢掉的衬纸。爸怕颜色蹭花，把整片海卷在里头了。我们拿手机录下这趟火车。我把笑声接回去，又点开了昨天剪掉的采访。'],
  ['curtain','交钥匙之前','第四排，六座和七座','走进电影院',
    '我爸说，这一排中间两个座位，坐哪一个都好。',
    '「你怎么知道？」「每天早上调机器，我挨个儿坐过来的。」',
    '他先在六座坐下。我去后排按放映键。']
];

const pivot=i=>({type:'pivot',i}),pins=[1,2].map(bit=>({type:'unquote',bit}));
const start=(id,...ops)=>ops.reduce(step,chapterStart(id));
export function storyStart(n){
  switch(n){
    case 0:return chapterStart('room');
    case 1:return start('garden','bell0','bell2','bell1');
    case 2:return {...chapterStart('forest'),feather:true,unsealed:31,shards:31};
    case 3:return {...start('tunnel','bless'),depth:38};
    case 4:return chapterStart('ocean');
    case 5:return start('harbour','ringWeather','yellow','lock','ringWeather','rollCart','yellow','left','ringWeather','yellow');
    case 6:return start('snow','listenRow',pivot(2),'listenRow',pivot(1),'listenRow',pivot(0),'listenRow','blockLight');
    case 7:return start('press','lookProof',...pins,'connect');
    case 8:return chapterStart('dawn');
    case 9:return start('dawn','slice',{type:'splice',interview:true},'cinema');
  }
}
const poses={
  2:['forge',-2.42,-10.77,'按 E 把五块水晶拼起来。'],
  5:['bench',-.217,-5.472,'小满抱着鞋盒。按 E 到她身边坐一会儿。'],
  6:['written',3.16,.72,'按 E 取下纸门，接好背面的四段录音。'],
  7:['phone',3.4,3.13,'耳机接好了。按 E，听听那几秒到底录了什么。'],
  8:['plate',.65,.81,'爸从楼下买了早饭回来。按 E，把盘子往两把椅子中间推一推。']
};
let bookmark=0;
export function storyMenu(){
  const $=id=>document.getElementById(id);
  $('playCaption').textContent=bookmark?'继续读故事':'读故事，玩片段';
  $('trial').hidden=false;$('trial').textContent='直达电影院';$('trial').title='直接体验最后一场放映';
  $('replayHint').textContent='P　返回故事册';
  $('saveLabel').textContent='留两个座　·　含剧透　·　不存档';
}
export function previewScene(g,index,edit=false){
  const at=bookmark=index===-1?reels.length-1:index;
  g.openModal(null);g.trial=true;
  document.getElementById('replayHint').hidden=false;
  if(at===0){g.begin();return;}
  g.state=edit?start('dawn','slice'):storyStart(at);g.setWorld(g.state.area);
  g.enterWorld(!poses[at],false);g.audio.play('page');
  if(edit){lastCut(g);return;}
  if(at===3){g.archive.open(3);return;}
  if(poses[at]){
    const [id,x,z,description]=poses[at],{cam,pilot,w}=g;
    pilot.pos.set(x,pilot.pos.y,z);
    cam.position.copy(pilot.pos);if(w.name==='forest')cam.position.y+=w.terrain(x,z);
    cam.lookAt(w.items.find(v=>v.id===id).pos);
    pilot.yaw=cam.rotation.y;pilot.pitch=cam.rotation.x;
    pilot.tick(g,.0001);
    gameLine(g,reels[at][2],description,7);
  }
}
export function previewBook(g){
  sheet(g,'梦隙之书　 /　留两个座',`
    <div class="screening-slot"><img alt=""><span id="reelPart"></span></div>
    <section class="story-chapter" aria-live="polite"><h2></h2><div id="storyWords"></div></section>
    <div class="frame-numbers" aria-label="选择片段">${reels.map((r,i)=>`<button data-reel="${i}" title="${r[2]}" aria-label="${r[1]} · ${r[2]}">${String(i+1).padStart(2,'0')}</button>`).join('')}</div>
    <footer><button id="storyPrev">‹　上一页</button><button id="tryScene"></button><button id="storyNext" class="golden">下一页　›</button></footer>
    <div class="preview-help">←　→　翻页　　·　　进入实机后，按 P 回到这一页</div>`,(find,root)=>{
    const draw=i=>{
      bookmark=i;
      const [art,section,title,label,...words]=reels[bookmark];
      find('img').src=tex[art].image.src;find('img').alt=title;
      find('h2').textContent=title;
      find('#reelPart').textContent=String(i+1).padStart(2,'0')+'　/　'+section;
      find('#storyWords').replaceChildren(...words.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
      find('#storyPrev').disabled=i===0;
      find('#storyNext').textContent=i===reels.length-1?'直接放映　›':'下一页　›';
      find('#tryScene').textContent=i===reels.length-1?'实机　·　先剪片尾':'实机　·　'+label;
      for(const b of root.querySelectorAll('[data-reel]'))b.setAttribute('aria-current',String(+b.dataset.reel===i));
      root.scrollTop=0;
    };
    const turn=i=>{g.audio.play('page');draw(i);};
    for(const b of root.querySelectorAll('[data-reel]'))b.onclick=()=>turn(+b.dataset.reel);
    find('#tryScene').onclick=()=>previewScene(g,bookmark,bookmark===reels.length-1);
    find('#storyPrev').onclick=()=>turn(Math.max(0,bookmark-1));
    find('#storyNext').onclick=()=>bookmark+1<reels.length?turn(bookmark+1):previewScene(g,bookmark);
    draw(bookmark);
    return {key(e){
      if(e.repeat)return;
      if(e.code==='ArrowRight'||e.code==='Space'){e.preventDefault();find('#storyNext').click();}
      if(e.code==='ArrowLeft'){e.preventDefault();find('#storyPrev').click();}
    }};
  },'reel-review');
}

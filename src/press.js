import {finalLayout} from './editing-desk.js';
import {workshop} from './artisan.js';
import {zone,batch,group,box,tex} from './geometry.js';
import {hand,click} from './quest.js';
import {gameLine,note,inscription} from './scenery.js';
import {sheet,lines,chapter} from './folio-world.js';
import {printHall} from './press-hall.js';
import {printingPress,telephone,counter,trainCar} from './press-props.js';

const inkHints={
  typecase:['每次放到红叉，喇叭就把声音切掉了。看看铜线接在哪儿。','把整段声音从广播上摘下来。左右两枚黄铜引号都能拿走。'],
  phone:['听筒两头各缺了一小块铜。','把两枚引号扣到听筒上，再拿起听筒，听一遍原声。'],
  signature:['剪辑台背面摆着画卷和磁带。','点开每一段，看清细节。场间广告也有画面和声音。'],
  pen:['片尾还空着报幕员的名字。','拿起画卷旁边的红铅笔。'],
  signboard:['上一趟列车，你是怎么把票递到玻璃另一边的？','把笔夹到售票亭的值班牌上，转过去，让报幕员签上名。'],
  seatWord:['检票门开了。去车厢里看看小页替你留着的位子。','你还带着图书馆的薄荷书签。一个字也能留下一份影子。'],
  blankWall:['空白的地方可以贴一个刚刚借来的字。','另一把椅子上方还没有窗。按 E，把「窗」留在那边。再靠近这扇窗。']
};

function proofTray(g){
  g.change('lookProof');g.audio.play('page');
  sheet(g,'剪辑台　 /　报幕簿的背面',`
    <div class="proof-sheet"><div class="proof-label">星汐电影院　·　放映时照这句做</div>
      <div class="quote-row">
        <button id="quoteL" aria-label="左引号">「</button><span>笑场，</span><button id="notBlock" aria-label="切换跳过或重放">跳过</button><span>这一段</span><button id="quoteR" aria-label="右引号">」</button>
      </div>
      <div class="copper-wire"><span>左 喇 叭</span><em>接 入 广 播</em><span>右 喇 叭</span></div>
    </div>
    <p id="proofNotice" aria-live="polite"></p><footer><b id="holdQuote"></b><button id="leaveProof" class="golden">离开剪辑台</button></footer>`,
    find=>{
      const update=()=>{
        const a=g.state.leaf;
        for(const [i,id] of ['#quoteL','#quoteR'].entries()){
          const el=find(id),out=!!(a.picked&(1<<i));
          el.disabled=out;el.classList.toggle('taken',out);
          find('.copper-wire span:'+(i?'last':'first')+'-child').classList.toggle('off',out);
        }
        find('.copper-wire em').textContent=a.picked===3?'私 人 线 路':a.picked?'单 侧 广 播':'接 入 广 播';
        find('#notBlock').textContent=a.negative?'跳过':'重放';
        find('#notBlock').setAttribute('aria-pressed',String(!a.negative));
        find('#notBlock').disabled=!!a.picked;
        find('.quote-row').classList.toggle('no-voice',a.picked===3);
        find('#holdQuote').textContent=a.picked===3?'广播已断开':a.picked?'一枚黄铜引号':'小满的红蜡笔字';
        find('#proofNotice').textContent=a.picked===3?'磁带还在转。两枚引号带着铜线，形状正好一左一右。':a.picked?'一边的喇叭哑了，另一边还在重复那行字。':a.negative?'「我说怎么听不见呢。到这儿就自动跳过去了。」':'喇叭又念了一遍「笑场，重放这一段」。小页叹了口气。「它只会念你写给它的指令啊。」';
      };
      for(const [i,id] of ['#quoteL','#quoteR'].entries())find(id).onclick=()=>{
        if(g.change({type:'unquote',bit:1<<i})){g.audio.play('take');update();}
      };
      find('#notBlock').onclick=()=>{if(g.change('not')){g.audio.play('place');update();}};
      find('#leaveProof').onclick=()=>g.closeActivity();
      update();
    },'print-tray');
}

// The recording begins where the footsteps on the fourth strip end.
// Show the two faces only after the direction of those steps is clear.
const privateStory=[
  ['磁带里，椅子砰地弹了回去','哒，哒，哒。'],
  ['九岁的我','爸，你去哪儿？还没到海底呢。'],
  ['爸爸的声音近了','借过，借过。'],
  ['九岁的我','底下又没人，你跟谁借过呀？'],
  ['爸爸','……习惯了。往里挪挪，给我腾个地方。'],
  ['九岁的我','你坐我这边干吗？这边看，字都是反的。'],
  ['爸爸','你老从这儿探头，能看见什么呀？去，找个座儿，我替你摇两站。'],
  ['九岁的我','那你还得报站。会吗？'],
  ['爸爸清了清嗓子','各位旅客，欢迎乘坐……号汐潮。'],
  ['九岁的我','潮汐号！哎呀你别逗我，车都抖了。'],
  ['爸爸','嘘。下一站，底海。'],
  ['磁带里','先是我笑。然后是他。两个人一起扶住铅笔，车还在抖。'],
  ['小页','你拿红蜡笔写「笑场，跳过」。我还以为后面一大段都不要了。'],
  ['林小满','想起来了。那天我还让他出去，再买一回票。'],
  ['小页','他去了吗？'],
  ['林小满','去了。换了顶帽子才进来的。']
];

function signProof(g){
  finalLayout(g,'<img class="book-print" alt="纸上的火车开进一群粉色水母中间。" src="'+tex.tidefilm.image.src+'">',()=>{
    gameLine(g,'闸机响了　·　画片　林小满','检测到两名乘客。有效车票一张。魔法书悄悄把自己折薄了一点。',7);
  });
}

export function makePress(){
  const w=zone('press',[7.173,8.356]);
  const q=chapter(w,{typecase:'剪辑台',phone:'旧听筒',signature:'影片',pen:'红铅笔',signboard:'值班牌',seatWord:'靠窗席',blankWall:'另一把椅子'},
    ['小页　·　未署名的站台','红叉底下还有一段。这里的大喇叭只管报幕。想听当时录下来的声音，得接到那只旧听筒上。'],
    (a,id)=>[id,...inkHints[id]]);
  printHall(w);
  const update=[printingPress(w),telephone(w),counter(w),trainCar(w)];
  const badge=group(w.scene,0,0,0);
  box(badge,'#64b693',0,0,0,.113,.185,.007);
  inscription(badge,'窗',0,.017,.008,.094,.111,0,{paper:'#fff0bb',ink:'#2d6557',border:false});
  q.bind('typecase',[-1.05,1.621,2.442],[3.521,1.956,1.445,2.529],click('检查剪辑台'),proofTray);
  q.bind('phone',[3.394,1.584,1.475],[1.861,1.86,1.416,2.576],s=>{
    const a=s.leaf;
    return a.picked!==a.quotes?hand('扣上引号'):a.quotes===3?hand(a.heard?'重听那一段':'拿起监听听筒'):click('查看旧听筒');
  },g=>{
    const a=g.state.leaf;
    if(g.change('connect')){
      g.audio.play('place');gameLine(g,'电话线轻轻一颤',a.picked===3?'听筒里传来一阵细小的沙沙声。':'还差一枚。铜线的另一头，一直伸进剪辑台里。');return;
    }
    if(a.quotes===3){
      g.audio.play('page');
      lines(g,'原声　 /　被划掉的几秒',privateStory,()=>{
        if(g.change('confidence')){g.audio.play('unfold');gameLine(g,'影片','剪辑台后面露出了画纸和磁带，中间还混着两截广告。');}
      },'放下听筒',i=>i<5?tex.interval.image.src:tex.backstage.image.src);
    }else gameLine(g,'旧听筒','两端各空着一小片铜。左边像一个「，右边像一个」。');
  });
  q.bind('signature',[-.232,1.182,-1.991],[1.638,.436,.985,2.617],s=>click(s.leaf.signed?'核对署名':'查看影片'),g=>{
    const a=g.state.leaf;
    if(!a.heard){gameLine(g,'空白片尾','带子还没听完，这里只写着片名。');return;}
    if(!a.signed)signProof(g);
    else gameLine(g,'片尾',a.authors?'画片　林小满。报幕　小页。':'画片　林小满。报幕那一行还空着。');
  });
  q.bind('pen',[.956,1.438,-1.868],[.587,.835,.653,2.486],hand('拿起红铅笔'),g=>{
    if(g.change('offerPen')){g.audio.play('take');gameLine(g,'林小满','报幕员呢？过来签个字。');}
    else gameLine(g,'红铅笔','画卷还没接好。');
  },s=>s.leaf.heard&&!s.leaf.pen);
  q.bind('signboard',[-4.948,1.859,-.818],[2.318,1.971,.68,2.791],s=>s.leaf.pen&&!s.leaf.authors?hand('夹上笔，转动值班牌'):click('和魔法书说话'),g=>{
    const a=g.state.leaf;
    if(a.pen&&!a.authors){
      lines(g,'第二位乘客',[['小页','我自己去行李柜吧。这回知道怎么躺，才不会压到角了。'],['林小满','报幕员也有票。喏，签这儿。'],['书签卷起了笔杆','小　页'],['小页','能把票给我自己拿吗？'],['林小满','行，别夹在最后一页。你一合上书就找不着了。']],()=>{
        if(g.change('turnSign')){g.audio.play('punch');g.display.shadows();note(g,'两张回程票并排打了孔　·　车门打开了',5);}
      },'一起上车');
    }else gameLine(g,a.authors?'小页':'魔法书',a.authors?'我买了两张。咱俩得商量一下谁坐窗边。':a.signed?'「免费行李柜，好像在那边……」':'「你听，磁带还在转。」');
  });
  q.bind('fareGate',[0,1.56,-4.735],[2.163,2.891,.396],click('检票'),g=>gameLine(g,'检票闸机',g.state.leaf.signed?'两名乘客，一张票。书角试探着伸进了行李架。':'本车凭片尾署名领票。'),s=>!s.leaf.authors);
  q.bind('seatWord',[-1.455,1.347,-6.984],[1.993,2.134,1.362,2.379],s=>s.leaf.bookmark?click('望向窗外'):hand('坐到靠窗的位子'),g=>{
    if(g.state.leaf.bookmark){gameLine(g,'靠窗席','「窗」字还在。薄荷书签上，也有一个。');return;}
    sheet(g,'回程列车　 /　两张票，一扇窗',`
      <h2>小页也想坐在窗边。</h2>
      <div class="seat-sign"><span>靠</span><button id="copyWindow" aria-label="用书签拓下窗字">窗</button><span>席</span></div>
      <p id="sitText">小页说完这句话，把薄荷书签夹在了座位牌上。</p>
      <footer><button id="giveSeat">起身让给小页</button><button id="remainSeated">让它坐我旁边</button></footer>`,find=>{
        find('#giveSeat').onclick=()=>{find('#sitText').textContent='书签拉住了我的袖口。「奇怪。怎么我一说我想坐，你就得起来呀？」';};
        find('#remainSeated').onclick=()=>{find('#sitText').textContent='「旁边的景色不错。木头，木头，还是木头。」薄荷书签正压在「窗」字上。';};
        find('#copyWindow').onclick=()=>{g.change('keepView');g.closeActivity();g.audio.play('take');gameLine(g,'薄荷书签','「窗」字还在原位。书签上也印出了一个。');};
    });
  },s=>s.leaf.authors);
  q.bind('blankWall',[1.455,1.633,-7.325],[2.285,2.593,1.502,2.748],s=>hand(s.leaf.window?'一起回到早晨':'看一看另一把椅子'),g=>{
    if(g.change('secondWindow')){
      g.audio.play('unfold');g.display.shadows();gameLine(g,'小页','「原来我也有一扇。」我们一人一扇窗。谁都没挪地方。',6);
    }else if(g.state.leaf.window)g.transfer('morning');
    else gameLine(g,'空白的座位牌','「靠　　席」。中间少了一个字。');
  },s=>s.leaf.authors);
  for(const id of ['typecase','phone','signature','pen','signboard','seatWord','blankWall'])q.both(id);
  q.resets.push(s=>{for(const f of update)f(s.leaf,0,0,true);badge.visible=false;});
  q.beforeAim=(g,dt)=>{
    const a=g.state.leaf;
    for(const f of update)f(a,g.time,dt,false);
    badge.visible=a.bookmark&&!a.window;
    if(badge.visible){
      badge.position.set(.344,-.206,-.512).applyQuaternion(g.cam.quaternion).add(g.cam.position);
      badge.quaternion.copy(g.cam.quaternion);badge.rotateZ(.178);
    }
  };
  q.spawn=(cam,s)=>{
    cam.position.set(.074,1.624,s.leaf.authors?-5.291:7.84);
    cam.lookAt(-.177,s.leaf.authors?1.405:2.613,s.leaf.authors?-7.316:1.448);
  };
  workshop(w.statics);batch(w.statics);
  return w;
}

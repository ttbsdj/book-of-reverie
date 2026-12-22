import {workshop} from './artisan.js';
import {zone,batch,group,box} from './geometry.js';
import {hand,click} from './quest.js';
import {gameLine,note,inscription} from './scenery.js';
import {sheet,lines,chapter} from './folio-world.js';
import {printHall} from './press-hall.js';
import {printingPress,telephone,counter,trainCar} from './press-props.js';

const inkHints={
  typecase:['校样的字，每一个都能拆吗？看看两边的铜线。','只改一个字，仍然是别人替她说的。取下排版盘左右两枚引号。'],
  phone:['听筒的两端缺了什么？手里的东西，左右正好一对。','把引号扣到听筒上，再拿起听筒。听她把自己的话说完。'],
  signature:['版面已经清空。去印刷机后边看看新画稿。','小满愿意让大家看见帆，但她有一句话只想留给你。'],
  pen:['画了小船的人，也应该有一张车票。','拿起新画稿旁边的红铅笔。'],
  signboard:['上一趟列车，你是怎么把票递到玻璃另一边的？','把笔夹到售票亭的值班牌上，转过去，让画小船的那个人也签上名。'],
  seatWord:['检票门开了。去车厢里看看小页替你留着的位子。','你还带着图书馆的薄荷书签。一个字也能留下一份影子。'],
  blankWall:['空白的地方可以贴一个刚刚借来的字。','另一把椅子上方还没有窗。按 E，把「窗」留在那边。再靠近这扇窗。']
};

function proofTray(g){
  g.change('lookProof');g.audio.play('page');
  sheet(g,'印刷厂　 /　交稿前的最后一张校样',`
    <div class="proof-sheet"><div class="proof-label">旧港灯塔纪念馆　·　付印前校对</div>
      <div class="quote-row">
        <button id="quoteL" aria-label="左引号">「</button><span>爸爸，你去吧。我</span><button id="notBlock" aria-label="不字">不</button><span>怕。</span><button id="quoteR" aria-label="右引号">」</button>
      </div>
      <div class="copper-wire"><span>左 喇 叭</span><em>接 入 广 播</em><span>右 喇 叭</span></div>
    </div>
    <p id="proofNotice" aria-live="polite"></p><footer><b id="holdQuote"></b><button id="leaveProof" class="golden">离开铅字盘</button></footer>`,
    find=>{
      const update=()=>{
        const a=g.state.leaf;
        for(const [i,id] of ['#quoteL','#quoteR'].entries()){
          const el=find(id),out=!!(a.picked&(1<<i));
          el.disabled=out;el.classList.toggle('taken',out);
          find('.copper-wire span:'+(i?'last':'first')+'-child').classList.toggle('off',out);
        }
        find('.copper-wire em').textContent=a.picked===3?'私 人 线 路':a.picked?'单 侧 广 播':'接 入 广 播';
        find('#notBlock').classList.toggle('taken',!a.negative);
        find('#notBlock').disabled=!!a.picked;
        find('.quote-row').classList.toggle('no-voice',a.picked===3);
        find('#holdQuote').textContent=a.picked===3?'左右喇叭都安静了':a.picked?'一枚黄铜引号':'校对笔　·　林小满';
        find('#proofNotice').textContent=a.picked===3?'整句台词退出了版面。还在走的纸上，只剩一盏灯，一双沾灰的手，和一块烧焦的袖口。':a.picked?'铜线随着引号被拔了出来。另一边的喇叭还在念。':a.negative?'魔法书　「这张画的右边，她要我保证，绝对不能给大人看。」\n我　「可我就是她呀。」　魔法书　「你今年几岁了，林小满？」':'喇叭　「爸爸，你去吧。我怕。」\n魔法书　「这回，你听见她说了吗？」';
      };
      for(const [i,id] of ['#quoteL','#quoteR'].entries())find(id).onclick=()=>{
        if(g.change({type:'unquote',bit:1<<i})){g.audio.play('take');update();}
      };
      find('#notBlock').onclick=()=>{if(g.change('not')){g.audio.play('place');update();}};
      find('#leaveProof').onclick=()=>g.closeActivity();
      update();
    },'print-tray');
}

const privateStory=[
  ['魔法书','我答应过不让大人看。她愿不愿意说给你听，得问她。'],
  ['林小满　·　二十七岁','明天要给一屋子小孩讲故事，我有点怕。万一他们问我，为什么灯亮了，我还在等它灭呢？'],
  ['听筒里，铅笔停了下来','「你一个人听吗？」\n「嗯。」'],
  ['小满　·　九岁','那我知道为什么。灯还亮着，他就还得上班呀。'],
  ['小满','船上的人跟我挥手。我好高兴！我跑下楼，想让爸爸看看我的手。虎口上烫起一个透明的小泡。'],
  ['小满','他正背着一个走不了路的老爷爷，叫我先跟邻居去车站。他说马上就来。'],
  ['小满','我知道那个爷爷不能走。我就是想，背完这个，可不可以轮到我了？'],
  ['长椅很高。两只雨靴，始终碰不到地','一本很新的书在她膝头翻开了。\n「那你想让我替你做点什么？」'],
  ['小满','你能不能把我画成一条小船？'],
  ['魔法书','你想去哪儿？'],
  ['小满','我哪儿都不去。我要是条船，爸爸就会一直看着我了。'],
  ['林小满','那条船，能画在给大家看的书里吗？'],
  ['小满','能呀。帆要画得漂亮一点。\n它为什么一直绕着灯塔转，你别写哦。']
];

function signProof(g){
  sheet(g,'末页校样　 /　画给大家看的那一面',`
  <div class="signature-proof"><svg viewBox="0 0 560 170" role="img" aria-label="缝着白线的蓝帆船驶过灯塔">
  <defs><linearGradient id="morningInPort" x2="0" y2="1"><stop stop-color="#6eabae"/><stop offset="1" stop-color="#fff1bd"/></linearGradient></defs>
  <rect width="560" height="170" fill="url(#morningInPort)"/><circle cx="141" cy="71" r="37" fill="#ffe4aa"/>
  <path fill="#52646c" d="M0 145L103 115L124 71L142 92L184 144Z"/>
  <path fill="#fff7dc" d="M77 111L85 42H100L109 108Z"/><path d="M80 80H105M81 56H103" stroke="#c64d37" stroke-width="9"/>
  <path d="M76 44H110L93 23Z" fill="#8a4131"/>
  <path fill="#397886" d="M0 121Q49 104 99 122T199 122T299 122T399 122T499 122T599 122V170H0Z"/>
  <path d="M300 22V130" stroke="#59412e" stroke-width="5"/>
  <path d="M306 27Q370 61 366 100L304 109Z" fill="#267899"/><path d="M312 40Q358 66 357 94L311 101Z" stroke="white" fill="none" stroke-width="2" stroke-dasharray="6 4"/>
  <path d="M294 46L245 101L294 107Z" fill="#fff7cd"/><path d="M226 113H391L365 138H248Z" fill="#223f67"/>
  <path d="M0 141Q33 133 66 141T132 141T198 141T264 141T330 141T396 141T462 141T528 141T594 141" stroke="#ffedc2" stroke-width="3.5" fill="none"/></svg>
  <p>那晚，小满关上窗，擦亮火柴，把铜镜转向海面。最后一条船进了港。她在车站等爸爸。</p>
  <span>画　＿＿＿＿　　＿＿＿＿</span></div>
  <p id="privateChoice" aria-live="polite">右页还夹着一张便条。「小船为什么一直绕着灯塔转」</p>
  <footer><button id="tell">连同便条一起印</button><button class="golden" id="signPage">收好便条，在画上签名</button></footer>`,find=>{
    find('#tell').onclick=()=>{
      find('#privateChoice').textContent='魔法书用书签轻轻拦住了便条。耳机的另一头，她问过你一句话。「你一个人听吗？」';
      g.audio.play('page');
    };
    find('#signPage').onclick=()=>{
      g.closeActivity();
      if(g.change('sign')){
        g.audio.play('punch');gameLine(g,'闸机响了　·　画　林小满','检测到两名乘客。有效车票一张。魔法书悄悄把自己折薄了一点。',7);
      }
    };
  });
}

export function makePress(){
  const w=zone('press',[7.173,8.356]);
  const q=chapter(w,{typecase:'铅字盘',phone:'旧听筒',signature:'新画稿',pen:'校稿笔',signboard:'值班牌',seatWord:'靠窗席',blankWall:'另一把椅子'},
    ['未署名的站台　·　单程 04','广播用我的声音一遍遍地念。「爸爸，你去吧。我不怕。」手里有支红铅笔。今年，我二十七岁。'],
    (a,id)=>[id,...inkHints[id]]);
  printHall(w);
  const update=[printingPress(w),telephone(w),counter(w),trainCar(w)];
  const badge=group(w.scene,0,0,0);
  box(badge,'#64b693',0,0,0,.113,.185,.007);
  inscription(badge,'窗',0,.017,.008,.094,.111,0,{paper:'#fff0bb',ink:'#2d6557',border:false});
  q.bind('typecase',[-1.05,1.621,2.442],[3.521,1.956,1.445,2.529],click('检查铅字盘'),proofTray);
  q.bind('phone',[3.394,1.584,1.475],[1.861,1.86,1.416,2.576],s=>{
    const a=s.leaf;
    return a.picked!==a.quotes?hand('扣上引号'):a.quotes===3?hand(a.heard?'重听那一夜':'拿起私人听筒'):click('查看旧听筒');
  },g=>{
    const a=g.state.leaf;
    if(g.change('connect')){
      g.audio.play('place');gameLine(g,'电话线轻轻一颤',a.picked===3?'喇叭停了。只有这只听筒里传来铅笔沙沙响。':'还差一枚。铜线的另一头，一直伸进那台印刷机里。');return;
    }
    if(a.quotes===3){
      g.audio.play('page');
      lines(g,'不付印的右页　 /　私人听筒',privateStory,()=>{
        if(g.change('confidence')){g.audio.play('unfold');gameLine(g,'新画稿','印刷机吐出最后一张画。小蓝船的帆沿，缝着歪歪扭扭的白线。');}
      },'答应她，放下听筒');
    }else gameLine(g,'旧听筒','两端各空着一小片铜。左边像一个「，右边像一个」。');
  });
  q.bind('signature',[-.232,1.182,-1.991],[1.638,.436,.985,2.617],s=>click(s.leaf.signed?'核对署名':'查看新画稿'),g=>{
    const a=g.state.leaf;
    if(!a.heard){gameLine(g,'空白画稿','两行署名，等着这本书的作者。');return;}
    if(!a.signed)signProof(g);
    else gameLine(g,'扉页',a.authors?'画　林小满、林小页。':'画　林小满、＿＿＿。还有一行没填。');
  });
  q.bind('pen',[.956,1.438,-1.868],[.587,.835,.653,2.486],hand('拿起校稿笔'),g=>{
    if(g.change('offerPen')){g.audio.play('take');gameLine(g,'林小满','小船是谁画的？我们还少了一个名字。');}
    else gameLine(g,'校稿笔','新画稿上，第一行还是空白的。');
  },s=>s.leaf.heard&&!s.leaf.pen);
  q.bind('signboard',[-4.948,1.859,-.818],[2.318,1.971,.68,2.791],s=>s.leaf.pen&&!s.leaf.authors?hand('夹上笔，转动值班牌'):click('和魔法书说话'),g=>{
    const a=g.state.leaf;
    if(a.pen&&!a.authors){
      lines(g,'第二位乘客',[['魔法书','我可以自己钻进行李柜。这回我知道怎么躺，才不会压到角了。'],['林小满','小船是你画的。这里还缺一个名字。'],['书签卷起了笔杆','林　小　页'],['小页','姓也能跟你用同一个吗？'],['小满','当然。都印出来了。现在改很贵的。']],()=>{
        if(g.change('turnSign')){g.audio.play('punch');g.display.shadows();note(g,'两张回程票并排打了孔　·　车门打开了',5);}
      },'一起上车');
    }else gameLine(g,a.authors?'林小页':'魔法书',a.authors?'你去看。我替你留了靠窗的位子。':a.signed?'「免费行李柜，好像在那边……」':'「她愿不愿意说给你听，得问她。」');
  });
  q.bind('fareGate',[0,1.56,-4.735],[2.163,2.891,.396],click('检票'),g=>gameLine(g,'检票闸机',g.state.leaf.signed?'两名乘客，一张票。书角试探着伸进了行李架。':'本车凭作者署名领票。'),s=>!s.leaf.authors);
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
      g.audio.play('unfold');g.display.shadows();gameLine(g,'林小页','「原来我也有一扇。」我们一人一扇窗。谁都没挪地方。',6);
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

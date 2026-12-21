import {Quest,click} from './quest.js';
import {stationArchitecture} from './station-architecture.js';
import {ticketOffice} from './ticket-office.js';
import {luggage} from './luggage.js';
import {lostSounds} from './lost-sounds.js';
import {stationDoor} from './sticker.js';
import {reflectedTrain} from './reflected-train.js';
import {clues,district} from './clues.js';
import {nightHint} from './night-progress.js';
import {platform,receivers,owners,sounds,platformGoal,duty,onDuty,hitched} from './platform-progress.js';
import {gameLine,note} from './scenery.js';

const milestones=['窗口挂了牌子。等售票员回来，要等到什么时候？','亭子右侧有扇员工门。这班好像没人值。','进到售票亭，取下帽子。','转身看柜台，先用左键盖章。','沿着纸票的虚线按 E 撕下票根。','走到柜台内侧，把票递给窗口的人。','从侧门出来，那个人留了一样东西在窗台上。','一张票，一位乘客。去检票吧。','除了你之外，有谁一直在跟着你？看看检票口左边。','检票口一侧有个空柜子。陪同物品可免费托运。','魔法书还在柜子里。趁现在再检一次票。','走过检票口，在传送带上领回你的行李。','','这行字有个角没贴好。靠近站台门试试。','对着门按 E。','走到月台边，看看轨道上有什么。','','在圆形星纹上朝铁轨下方看。左键点开倒影中间那扇金边车门。','走进站台中央的裂口。'];
const observations=[
  ['车站似乎少了一个人。','柜台上挂了一块木牌。'],
  ['岗亭亮着灯，里面却没有值班员。','临时离岗时，员工从哪里进出？'],
  ['里边有一顶留下来的帽子。','制服也许能让你顶一会儿班。'],
  ['窗外的客人好眼熟。','抬头看看售票处写的手续。'],
  ['纸角多了一条虚线。','这条虚线隔开了车票和存根。'],
  ['窗子里外，各有一道手印。','玻璃是密封的，有样东西却能翻到另一侧。'],
  ['那个旅客，像不像刚才的自己？','走回你刚才排队的位置。'],
  ['看看票上的席位。','票上只有一位乘客。'],
  ['有人抢在你前面抗议了。','检票机把会说话的东西都算成了人。'],
  ['柜台旁的行李柜空着。','物品也可以单独过闸。'],
  ['随身的声音不见了。','现在只剩你一个人。'],
  ['对面响起了传送带声。','无论它有多生气，都记得领回来。'],
  [],['魔法书喜欢替人做决定。','看一眼纸条的右下角。'],
  ['里面露出另一行字。','照第二行写的做一次。'],
  ['月台只有一张候车牌。','走到铁轨边，听听广播。'],[],[],
  ['钟声从地底传来。','破开的星纹里有光。']
];
function whisper(g){
  const p=platform(g.state),i=p.stage;
  if(i===5)return p.clipped?
    ['turn','票夹得很稳。','外面的人要看见「营业中」。','对准木牌上方按左键，翻给窗外的人。','dutySign']:
    ['clip',...observations[5],'把票夹在岗亭内木牌背面的铜夹上，再翻转木牌。','ticketClip'];
  if(i===12){
    if(onDuty(p))return nightHint(duty(p));
    if(p.hand>=0){
      const n=p.hand;
      return ['return'+n,'手里装着「'+sounds[n]+'」。','有的失主一直就在身边。','按 E 还给'+owners[n]+'。'+(n===1?'向下看你自己的鞋子。':'声音放错了也可以取回。'),receivers[n]];
    }
    const n=p.sounds.findIndex((v,i)=>v!==i&&(i!==2||p.freed)),host=p.sounds.indexOf(n);
    return ['bottle'+n,'检票员说这里丢了七样东西。','交错的声音可以拿回。第七瓶由站长保管。',host<0?'去失物招领处试听，按 E 拿走一瓶声音。':'到'+owners[host]+'那里，按 E 取回放错的声音。',host<0?'bottle'+n:receivers[host]];
  }
  if(i===16){
    if(p.channel!==3)return ['water'+p.channel,'车窗的倒影是一截截的。','水洼还没有连起来。','分别清理月台两头水沟里的落叶。',p.channel&1?'spout':'grate'];
    return ['light','倒影连上了，有些地方还太暗。','光束的方向可以改变。','转动铜灯，直到它照亮整列火车。','searchlight'];
  }
  if(i===17){
    if(!hitched(p))return ['trolley','车窗之间有四个空着的金角。','岸上的东西也会投下倒影。','按 E 握住检票车，沿铁轨向车厢中央走，铜框会吸上去。','trolley'];
    if(!p.verb)return ['word','有了门，缺少一个能做的动作。','站台门牌上有几层纸？','回到二号站台门边，揭走「开门」。','verbSign'];
    if(!p.doorway)return ['give','门框留在倒影里。','纸上的字能让门动起来。','站在星纹上，对水中金框按 E。','boarding'];
    return ['ride','有人替你拉开了门。','火车在水里。','对准倒影按左键登车。','trainDoor'];
  }
  return ['station'+i,...observations[i],milestones[i],platformGoal(g.state)[0]];
}

export function stationQuests(w,tools){
  const q=new Quest(w);
  stationArchitecture(q,tools.lamp);
  ticketOffice(q,tools);luggage(q);lostSounds(q);stationDoor(q);reflectedTrain(q);
  q.on('tower',click('听钟'),g=>{
    if(platform(g.state).stage<11)g.audio.play('chime',0);
    gameLine(g,'夜班钟楼','铜钟小得只够叫醒一只猫。塔上那行字写着，真正的报时钟随城沉入了海底。');
  });
  q.spawn=(c,s)=>{
    const i=platform(s).stage;
    if(onDuty(platform(s))){c.position.set(-9.633,1.62,.466);c.lookAt(-9.921,1.19,4.71);}
    else if(i===18){c.position.set(.133,1.62,3.74);c.lookAt(0,.6,.53);}
    else if(i>=16){c.position.set(.292,1.62,-1.531);c.lookAt(2.825,.116,-1.12);}
    else if(i>=15){c.position.set(-2.31,1.62,.1);c.lookAt(4.6,1.3,0);}
    else if(i>=13){c.position.set(-7.47,1.62,0);c.lookAt(-4.612,1.493,0);}
    else if(i>=11){c.position.set(-13.017,1.62,1.551);c.lookAt(...(i===11?[-13.456,1.136,3.705]:[-9.751,1.442,-4.815]));}
    else if(i>=7){c.position.set(-18.664,1.62,1.612);c.lookAt(...(i===9?[-16.797,1.11,5.019]:[-15,1.539,1.732]));}
    else if(i>=3&&i<=5){c.position.set(-20.625,1.62,-4.073);c.lookAt(-20.76,1.4,-2.388);}
    else{c.position.set(-20.568,1.62,4.006);c.lookAt(-20.229,1.657,-3.769);}
  };
  clues(q,'乘车券背面',whisper);
  Object.assign(q.names,{stamp:'值班印章',perforation:'票根',sideDoor:'员工通道',cap:'制服帽',locker:'寄存柜',grate:'铜水沟',spout:'铜水沟',searchlight:'探照灯',runaway:'第二位乘客'});
  for(const [i,id] of receivers.entries())q.names[id]=s=>platform(s).hand>=0?owners[i]+'　·　交换声音':null;
  q.guide=(id,g)=>{
    const a=platform(g.state);
    if(a.stage===12){
      if(onDuty(a))return district(g,'nightWindow',7.636);
      return a.hand>=0?'':district(g,'lost',5.532);
    }
    if(a.stage===17&&(g.cam.position.x>=2.33||Math.abs(g.cam.position.z+.81)>=3.63))return 'boarding';
    if([1,2,3,4,5,8,9,16,17].includes(a.stage))return district(g,id,4.526);
    return id;
  };
  w.item('boarding',.292,.056,-1.531,.011,.013,.016,0);
  q.on('boarding',null,()=>{},()=>false);
  const labels={ticket:'售票窗',sideDoor:'售票亭',cap:'制服帽',stamp:'印章',perforation:'票根',serve:'旅客',
    gate:'检票口',runaway:'同行者',locker:'寄存处',conveyor:'传送带',lost:'失物招领',exitSign:'站台门',puddle:'水洼',
    ticketClip:'铜夹',dutySign:'木牌',nightWindow:'夜窗',nightCat:'站长',earHorn:'听筒',verbSign:'门牌',trolley:'检票车',trainDoor:'车厢',boarding:'星纹',grate:'水沟',spout:'水沟',searchlight:'探照灯'};
  q.label=id=>labels[id]??(id.startsWith('bottle')?'声音瓶':owners[receivers.indexOf(id)]);
  return q;
}

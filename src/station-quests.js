import {Quest,click} from './quest.js';
import {stationArchitecture} from './station-architecture.js';
import {ticketOffice} from './ticket-office.js';
import {luggage} from './luggage.js';
import {lostSounds} from './lost-sounds.js';
import {stationDoor} from './sticker.js';
import {reflectedTrain} from './reflected-train.js';
import {platform,receivers,owners,sounds,platformGoal} from './platform-progress.js';
import {gameLine,note} from './scenery.js';

const milestones=['窗口挂了牌子。等售票员回来，要等到什么时候？','亭子右侧有扇员工门。这班好像没人值。','进到售票亭，取下帽子。','转身看柜台，先用左键盖章。','沿着纸票的虚线按 E 撕下票根。','走到柜台内侧，把票递给窗口的人。','从侧门出来，那个人留了一样东西在窗台上。','一张票，一位乘客。去检票吧。','除了你之外，有谁一直在跟着你？看看检票口左边。','检票口一侧有个空柜子。陪同物品可免费托运。','魔法书还在柜子里。趁现在再检一次票。','走过检票口，在传送带上领回你的行李。','','这行字有个角没贴好。靠近站台门试试。','对着门按 E。','走到月台边，看看轨道上有什么。','','在圆形星纹上朝铁轨下方看。左键点开倒影中间那扇金边车门。','走进站台中央的裂口。'];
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
    if(i===18){c.position.set(.133,1.62,3.74);c.lookAt(0,.6,.53);}
    else if(i>=16){c.position.set(.292,1.62,-1.531);c.lookAt(2.825,.116,-1.12);}
    else if(i>=15){c.position.set(-2.31,1.62,.1);c.lookAt(4.6,1.3,0);}
    else if(i>=13){c.position.set(-7.47,1.62,0);c.lookAt(-4.612,1.493,0);}
    else if(i>=11){c.position.set(-13.017,1.62,1.551);c.lookAt(...(i===11?[-13.456,1.136,3.705]:[-9.751,1.442,-4.815]));}
    else if(i>=7){c.position.set(-18.664,1.62,1.612);c.lookAt(...(i===9?[-16.797,1.11,5.019]:[-15,1.539,1.732]));}
    else if(i>=3&&i<=5){c.position.set(-20.625,1.62,-4.073);c.lookAt(-20.76,1.4,-2.388);}
    else{c.position.set(-20.568,1.62,4.006);c.lookAt(-20.229,1.657,-3.769);}
  };
  let assistUntil=0;
  q.resets.push(()=>{assistUntil=0;});
  q.hint=g=>{
    const a=platform(g.state);
    let words=milestones[a.stage];
    if(a.stage===12){
      const v=a.hand;
      if(v>=0)words='「'+sounds[v]+'」的失主在'+owners[v]+'。'+(v===1?'低头看自己的鞋子。':'对准它按 E，放错的声音也能换回来。');
      else words='对准瓶子按左键试听，按 E 带走声音。再对着失主按 E。没贴对的声音，随时可以取回。';
    }else if(a.stage===16){
      words=a.channel!==3?'月台两头都有水沟，落叶使倒影断开了。':'将探照灯转向水洼。站到地上的小星纹处，朝铁轨看。';
    }
    assistUntil=g.time+13;g.audio.play('hello');gameLine(g,'乘车券背面',words,6.327);
  };
  q.guide=(id,g)=>{
    const a=platform(g.state);
    if(a.stage===12){
      if(a.hand>=0)return g.time<assistUntil?receivers[a.hand]:'';
      if(g.time<assistUntil){
        const i=a.sounds.findIndex((v,i)=>v!==i);
        const now=a.sounds.indexOf(i);return now===-1?'bottle'+i:receivers[now];
      }
    }
    if(a.stage===16&&g.time<assistUntil)return !(a.channel&1)?'grate':!(a.channel&2)?'spout':'searchlight';
    if(a.stage===17&&(g.cam.position.x>=2.33||Math.abs(g.cam.position.z+.81)>=3.63))return 'boarding';
    return id;
  };
  w.item('boarding',.292,.056,-1.531,.011,.013,.016,0);
  q.on('boarding',null,()=>{},()=>false);
  const labels={ticket:'售票窗',sideDoor:'售票亭',cap:'制服帽',stamp:'印章',perforation:'票根',serve:'旅客',
    gate:'检票口',runaway:'同行者',locker:'寄存处',conveyor:'传送带',lost:'失物招领',exitSign:'站台门',puddle:'水洼',
    trainDoor:'车门',boarding:'星纹',grate:'水沟',spout:'水沟',searchlight:'探照灯'};
  q.label=id=>labels[id]??(id.startsWith('bottle')?'声音瓶':owners[receivers.indexOf(id)]);
  return q;
}

// Each district has a permanent solution and a separate set of reversible
// world changes. Water is restored on travel, the conch goes with the player.
export const districts={
  court:'沉星王庭',garden:'水母花园',library:'珊瑚图书馆',ship:'沉船遗迹',mirror:'镜海长廊',palace:'王宫正殿',depth:'深海车站'
};
export const shrines=['garden','library','ship','mirror'];
export const sigils=['浮光','远帆','归港','回声'];
export const dictionary=['森林','天空','卧室','火焰','彼岸'];
const initial=Object.freeze({
  zone:'court',shell:false,air:'',seals:0,
  carried:-1,jellies:0,raised:false,
  word:-1,ink:-1,story:0,bookmark:false,
  diary:false,free:false,flooded:false,plate:false,
  pearl:0,warned:false,rang:false,finished:false
});
export const sea=s=>s.sea??initial;
export const cleared=(a,key=a.zone)=>!!(a.seals&(1<<shrines.indexOf(key)));
export const countLights=a=>shrines.filter(k=>cleared(a,k)).length;
export const route=(from,to)=>({type:'sail',from,to});
export const unlockedWord=(a,i)=>i===0||i===1||i===2&&!!(a.story&2)||i===3&&!!(a.story&1)||i===4&&!!(a.story&8);
export const looseWord=(a,i)=>i!==2||!!(a.story&4)||a.air==='stacks'&&a.ink===1;
const intact=(v,low,hi)=>Number.isInteger(v)&&v>=low&&v<=hi;
const valves={court:[],garden:['nursery'],library:['stacks'],ship:['bow','stern','cabin'],mirror:[],palace:[],depth:[]};
export function validSea(s){
  const a=s.sea;
  if(!a||!s.vault||!['ocean','tunnel'].includes(s.area)||!Object.hasOwn(districts,a.zone))return false;
  if(Object.keys(initial).some(k=>typeof a[k]!==typeof initial[k]))return false;
  if(!a.shell||!intact(a.seals,0,15)||!intact(a.jellies,0,7)||!intact(a.carried,-1,2)||
    !intact(a.word,-1,4)||!intact(a.ink,-1,4)||!intact(a.story,0,15)||!intact(a.pearl,0,3))return false;
  if(a.air&&!valves[a.zone].includes(a.air)||a.air==='cabin'&&!a.plate)return false;
  if(a.carried!==-1&&(a.jellies&(1<<a.carried)))return false;
  if(a.raised&&a.jellies!==7||cleared(a,'garden')&&!a.raised)return false;
  if(a.word!==-1&&(!unlockedWord(a,a.word)||a.word===a.ink))return false;
  if(a.ink!==-1&&!unlockedWord(a,a.ink))return false;
  if((a.story&4)&&!(a.story&2)||(a.story&8)&&!(a.story&1)||a.bookmark&&!(a.story&4))return false;
  if(cleared(a,'library')&&(!a.bookmark||a.story!==15||a.ink!==4))return false;
  if(a.plate&&!(a.flooded&&a.free)||cleared(a,'ship')&&!(a.plate&&a.diary))return false;
  if(cleared(a,'mirror')!==(a.pearl===3))return false;
  if((a.zone==='palace'||a.warned)&&a.seals!==15||a.rang&&!a.warned||
    (a.zone==='depth'||a.finished)&&!a.rang||s.area==='tunnel'&&a.zone!=='court')return false;
  return true;
}
function canSail(a,b){
  if(!a.shell||!Object.hasOwn(districts,b))return false;
  if(a.zone==='court')return shrines.includes(b)||b==='palace'&&a.seals===15;
  if(a.zone==='depth')return b==='palace'||b==='court';
  if(a.zone==='palace'&&b==='depth')return a.rang;
  return b==='court';
}
export function seaStep(s,op){
  const a=sea(s),zone=a.zone;
  const next=patch=>({...s,sea:{...a,...patch}});
  const win=(more={})=>next({...more,seals:a.seals|1<<shrines.indexOf(zone)});
  if(op==='takeShell'&&!a.shell&&zone==='court')return next({shell:true});
  if(!a.shell)return s;
  if(op?.type==='sail'&&op.from===zone&&canSail(a,op.to))return next({zone:op.to,air:'',
    story:zone==='library'&&a.ink===3?a.story|8:a.story});
  if(op?.type==='air'&&valves[zone].includes(op.id)){
    const id=op.id;
    if(id==='cabin'&&!a.plate||zone==='garden'&&a.raised)return s;
    if(id==='stern'&&!a.flooded)return next({flooded:true});
    const air=a.air===id?'':id;
    // The submerged library only releases ink when the flame touches water.
    return next({air,story:zone==='library'&&!air&&a.ink===3?a.story|8:a.story,
      flooded:a.flooded||id==='stern'&&!a.flooded});
  }
  if(zone==='garden'&&!cleared(a)){
    if(op?.type==='jelly'&&intact(op.i,0,2)&&a.air==='nursery'&&a.carried===-1&&!(a.jellies&1<<op.i))return next({carried:op.i});
    if(op==='moor'&&a.carried>=0)return next({carried:-1,jellies:a.jellies|1<<a.carried});
    if(op==='lift'&&a.jellies===7&&!a.air&&!a.raised)return next({raised:true});
    if(op==='wakeTower'&&a.raised)return win();
  }
  if(zone==='library'&&!cleared(a)){
    if(op?.type==='fishWord'&&intact(op.i,0,4)&&op.i!==a.ink&&op.i!==a.word&&unlockedWord(a,op.i)&&looseWord(a,op.i))return next({word:op.i});
    if(op==='write'&&a.word!==-1){
      const n=a.word,changed=n===4||n===3&&a.air?0:1<<n;
      return next({ink:n,word:-1,story:a.story|changed});
    }
    if(op==='bookmark'&&a.ink===2&&!a.bookmark)return next({bookmark:true});
    if(op==='farShore'&&a.ink===4&&a.bookmark&&a.story===15)return win();
  }
  if(zone==='ship'&&!cleared(a)){
    if(op==='readLog'&&!a.diary)return next({diary:true});
    if(op==='freeBall'&&!a.free)return next({free:true});
    if(op==='weigh'&&a.air==='bow'&&a.flooded&&a.free&&!a.plate)return next({plate:true});
    if(op==='captain'&&a.diary&&a.plate&&a.air==='cabin')return win();
  }
  if(zone==='mirror'&&!cleared(a)){
    if(op==='takePearl'&&a.pearl===0)return next({pearl:1});
    if(op==='throughGlass'&&a.pearl===1)return next({pearl:2});
    if(op==='together'&&a.pearl===2)return win({pearl:3});
  }
  if(zone==='palace'&&a.seals===15){
    if(op==='warn'&&!a.warned)return next({warned:true});
    if(op==='greatBell'&&a.warned&&!a.rang)return next({rang:true});
  }
  if(zone==='depth'&&op==='depart'&&a.rang&&!a.finished)return next({finished:true});
  return s;
}
export function seaGoal(s){
  const a=sea(s);
  if(!a.shell)return ['shell','靠近戴着海螺的小水母'];
  if(a.zone==='court'){
    if(a.seals===15)return ['to_palace',a.rang?'前往深海车站':'进入王宫正殿'];
    return ['shrines','点亮王庭的四盏灯　'+countLights(a)+' / 4'];
  }
  if(a.zone==='depth')return a.finished?[null,'自由探索　·　潮汐号已靠岸']:['nextDoor','登上深海车站的末班车'];
  if(a.zone==='palace')return a.rang?['to_depth','穿过敞开的宫门']:['greatBell','听听大钟里的回声'];
  if(cleared(a))return ['to_court',sigils[shrines.indexOf(a.zone)]+'之灯已亮　·　返回王庭'];
  if(a.zone==='garden'){
    if(a.raised)return ['upBell','登上倒悬的钟楼'];
    const n=[1,2,4].filter(b=>a.jellies&b).length;
    if(n===3)return [a.air?'nursery':'lift','让水母托起石梯'];
    if(a.carried>=0)return ['lift','将小水母安置在石梯的灯罩里'];
    return [a.air?'jellies':'nursery','为石梯找回浮力　'+n+' / 3'];
  }
  if(a.zone==='library'){
    if(a.ink===4&&a.bookmark)return ['storybook','走进书页之间'];
    if(a.word>=0)return ['folio','手里的词是「'+dictionary[a.word]+'」'];
    if(a.ink===2&&!a.bookmark)return ['bedmark','哪一页还留在卧室？'];
    if(a.ink===3&&a.air)return ['stacks','让火焰遇见海水'];
    if(a.ink===1&&!(a.story&4))return a.air?['word2','趁重力变轻，跃起捉住高处的词']:['words','让书箱里的气泡破掉'];
    return ['words','替小船写下它的目的地'];
  }
  if(a.zone==='ship'){
    if(!a.diary)return ['logbook','翻开船长的日记'];
    if(a.plate)return [a.air==='cabin'?'chest':'cabin','找回船长珍藏的航海记录'];
    return ['shipPuzzle','让铁球落在船尾的铜盘上'];
  }
  if(a.zone==='mirror')return [['pearl','走近镜中的人'],['glass','将珍珠交给另一个自己'],['leverA','和倒影一起拉动两支把手']][a.pearl];
  return [null,'自由探索'];
}

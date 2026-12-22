import {initialShift,stamped,validShift,perform} from './night-progress.js';
import {ticketError} from './reconstruction.js';

// Station state is small enough to validate in its entirety. A misplaced
// sound is still a real object; picking another one never duplicates it.
export const sounds=['海浪','脚步','汽笛','雨声','门铃','猫叫','翻页'];
export const receivers=['seaWindow','boots','whistle','umbrella','serviceBell','stationCat','guidePages'];
export const owners=['临海长窗','脚下','汽笛管','雨伞','值班室的门','黑猫','魔法书'];
export const bottleOrder=[4,0,6,3,5,1,2];
const quiet=Object.freeze(Array(7).fill(-1));
const restored=Object.freeze([0,1,2,3,4,5,6]);
const initial=Object.freeze({stage:0,hand:-1,sounds:quiet,channel:0,beam:0});
const punched=Object.freeze({...initial,stage:7});
const opened=Object.freeze({...initial,stage:18,sounds:restored,channel:3,beam:2});
export function platform(s){
  const p=s.platform??(s.rift?opened:s.ticket?punched:initial);
  // Keep a whistle already borrowed in the previous build. Older station
  // saves also have no night shift if they have already passed the door.
  return p.freed===undefined&&(p.hand===2||p.sounds.includes(2))?{...p,freed:true}:p;
}
export const soundProgress=p=>p.sounds.filter((v,i)=>v===i).length;
export const onDuty=p=>p.stage===12&&!p.freed&&p.hand<0&&soundProgress(p)===6&&!p.sounds.includes(2);
export const duty=p=>p.night??initialShift();
export const dock=-.81;
export const hitched=p=>p.frame===dock;
export const linked=p=>!!p.verb&&hitched(p);
export const arrivalReady=p=>p.channel===3&&p.beam===2;
export const isStill=p=>p.stage>=11&&p.stage<13;
const advance=['callClerk','openOffice','wearHat',null,'tearPass',null,'ticket',
  'countPair','catchBook','storeBook','validatePass','returnBook',null,'peel','openPlatform','waitTrain'];
const index=n=>Number.isInteger(n)&&n>=0&&n<7;
export function validPlatform(s){
  const p=s.platform;
  if(!p||!s.complete||s.bloom!=='placed'||!Number.isInteger(p.stage)||p.stage<0||p.stage>18)return false;
  const {stage:i,sounds:m,hand}=p;
  if(s.ticket!==(i>=7)||s.rift!==(i===18)||!Array.isArray(m)||m.length!==7)return false;
  if(!Number.isInteger(p.beam)||p.beam<0||p.beam>3||!Number.isInteger(p.channel)||p.channel<0||p.channel>3)return false;
  if(i<16&&(p.channel||p.beam)||i>=17!==arrivalReady(p))return false;
  if(['clipped','freed','verb','doorway','quietTicket'].some(k=>p[k]!==undefined&&typeof p[k]!=='boolean'))return false;
  if(p.clipped&&i!==5||p.freed&&i<12||p.verb&&i<15||p.doorway&&(i<17||!linked(p)))return false;
  if(p.frame!==undefined&&(i<15||!Number.isFinite(p.frame)||p.frame< -3.65||p.frame>3.65))return false;
  if(p.night!==undefined&&(!validShift(p.night)||!onDuty(p)))return false;
  if(p.quietTicket&&!p.freed||p.freed===false&&(m.includes(2)||hand===2))return false;
  const assigned=[...m,hand].filter(v=>v!==-1);
  if(!assigned.every(index)||assigned.length!==new Set(assigned).size)return false;
  return i<12?!assigned.length:i===12?soundProgress(p)<7:soundProgress(p)===7&&hand===-1;
}
export function platformStep(s,a){
  const p=platform(s),stage=p.stage;
  const update=(delta,stageNext=stage)=>({...s,platform:{...p,...delta,stage:stageNext},ticket:stageNext>=7,rift:stageNext===18});
  if(stage<advance.length&&a&&a===advance[stage])return update({},stage+1);
  if(stage===3&&a?.type==='stampPass'&&!ticketError(a.holes))return update({},4);
  if(stage===5){
    if(a==='clipPass'&&!p.clipped)return update({clipped:true});
    if(a==='servePass'&&p.clipped)return update({clipped:false},6);
  }
  if(stage===12){
    if(onDuty(p)){
      const n=duty(p);
      if(a==='claimWhistle'&&stamped(n)){
        const final=update({freed:true,hand:2,quietTicket:!n.chimed});
        delete final.platform.night;
        return final;
      }
      const action=perform(n,a);
      return action?update({night:action.next}):s;
    }
    if(a?.type==='bottle'&&a.i===2&&!p.freed)return s;
    if(a?.type==='bottle'&&index(a.i)&&!p.sounds.includes(a.i)){
      return update({hand:p.hand===a.i?-1:a.i});
    }
    if(a==='putBack'&&p.hand!==-1)return update({hand:-1});
    if(a?.type==='giveSound'&&index(a.i)){
      const hand=p.sounds[a.i];
      if(hand===-1&&p.hand===-1)return s;
      const sounds=p.sounds.slice();sounds[a.i]=p.hand;
      return update({sounds,hand},sounds.every((v,i)=>v===i)?13:12);
    }
  }
  if(stage===16&&['focusLamp','clearGrate','clearSpout'].includes(a)){
    const delta=a==='focusLamp'?{beam:(p.beam+1)%4}:{channel:p.channel|(a==='clearGrate'?1:2)};
    if(delta.channel===p.channel)return s;
    return update(delta,arrivalReady({...p,...delta})?17:16);
  }
  if(stage>=15&&stage<18&&!p.doorway){
    if(a==='liftVerb'&&!p.verb)return update({verb:true});
    if(a?.type==='shunt'&&!hitched(p)&&Number.isFinite(a.z)&&Math.abs(a.z)<=3.65){
      return update({frame:Math.abs(a.z-dock)<=.386?dock:a.z});
    }
    if(a==='fitVerb'&&stage===17&&linked(p))return update({doorway:true});
  }
  if(a==='rail'&&stage===17&&p.doorway)return update({},18);
  return s;
}
const tasks=[
  ['ticket','去售票窗问问下一班车'],
  ['sideDoor','找到临时离岗的售票员'],
  ['cap','设法临时顶班'],
  ['stamp','替窗前的旅客办一张票'],
  ['perforation','办妥乘车券'],
  ['serve','把票送到窗外'],
  ['ticket','回到售票窗前取票'],
  ['gate','在检票口出示乘车券'],
  ['runaway','找出第二位乘客'],
  ['locker','一张票，怎样一起过闸？'],
  ['gate','再试一次检票'],
  ['conveyor','领回行李'],
  ['lost','寻找消失的声音'],
  ['exitSign','前往二号站台'],
  ['exitSign','打开通往站台的门'],
  ['rail','到轨道旁等候列车'],
  ['puddle','找到进站的潮汐号'],
  ['trainDoor','试着登车'],
  ['rift','进入站台中央的裂口']
];
export function platformGoal(s){
  const p=platform(s);
  if(p.stage===12){
    if(onDuty(p))return ['nightWindow',stamped(duty(p))?'取回最后一瓶失物':'夜班窗口　·　领取汽笛声'];
    const count=soundProgress(p);
    const detail=p.hand<0?'让候车室重新有声音':'手中有「'+sounds[p.hand]+'」';
    return [p.hand<0?'lost':'matching',detail+'　'+count+' / 7'];
  }
  if(p.stage===17&&p.doorway)return ['trainDoor','登上潮汐号'];
  if(p.verb&&!p.doorway&&p.stage<18)return [tasks[p.stage][0],tasks[p.stage][1]+'　·　「开门」'];
  return tasks[p.stage];
}

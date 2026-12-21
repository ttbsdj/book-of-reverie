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
export const platform=s=>s.platform??(s.rift?opened:s.ticket?punched:initial);
export const soundProgress=p=>p.sounds.filter((v,i)=>v===i).length;
export const arrivalReady=p=>p.channel===3&&p.beam===2;
export const isStill=p=>p.stage>=11&&p.stage<13;
const advance=['callClerk','openOffice','wearHat','stampPass','tearPass','servePass','ticket',
  'countPair','catchBook','storeBook','validatePass','returnBook',null,'peel','openPlatform','waitTrain'];
const index=n=>Number.isInteger(n)&&n>=0&&n<7;
export function validPlatform(s){
  const p=s.platform;
  if(!p||!s.complete||s.bloom!=='placed'||!Number.isInteger(p.stage)||p.stage<0||p.stage>18)return false;
  const {stage:i,sounds:m,hand}=p;
  if(s.ticket!==(i>=7)||s.rift!==(i===18)||!Array.isArray(m)||m.length!==7)return false;
  if(!Number.isInteger(p.beam)||p.beam<0||p.beam>3||!Number.isInteger(p.channel)||p.channel<0||p.channel>3)return false;
  if(i<16&&(p.channel||p.beam)||i>=17!==arrivalReady(p))return false;
  const assigned=[...m,hand].filter(v=>v!==-1);
  if(!assigned.every(index)||assigned.length!==new Set(assigned).size)return false;
  return i<12?!assigned.length:i===12?soundProgress(p)<7:soundProgress(p)===7&&hand===-1;
}
export function platformStep(s,a){
  const p=platform(s),stage=p.stage;
  const update=(delta,stageNext=stage)=>({...s,platform:{...p,...delta,stage:stageNext},ticket:stageNext>=7,rift:stageNext===18});
  if(stage<advance.length&&a&&a===advance[stage])return update({},stage+1);
  if(stage===12){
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
  if(a==='rail'&&stage===17)return update({},18);
  return s;
}
const tasks=[
  ['ticket','去售票窗问问下一班车'],
  ['sideDoor','找到临时离岗的售票员'],
  ['cap','查看售票亭里的制服'],
  ['stamp','替窗前的旅客办一张票'],
  ['perforation','沿虚线撕下票根'],
  ['serve','把车票递给窗外的人'],
  ['ticket','回到售票窗前取票'],
  ['gate','在检票口出示乘车券'],
  ['runaway','找出第二位乘客'],
  ['locker','想办法让一个人通过检票口'],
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
    const count=soundProgress(p);
    const detail=p.hand<0?'让候车室重新有声音':'手中有「'+sounds[p.hand]+'」';
    return [p.hand<0?'lost':'matching',detail+'　'+count+' / 7'];
  }
  return tasks[p.stage];
}

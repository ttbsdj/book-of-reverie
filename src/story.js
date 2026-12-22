import {groveStep,validGrove} from './grove-progress.js';
import {restoredPhoto} from './reconstruction.js';
import {platformGoal,platformStep,validPlatform} from './platform-progress.js';
import {sea,seaStep,seaGoal,validSea} from './sea-progress.js';
import {paperAreas,lateAreas,validLeaf,leafStep,enterPage} from './folio-progress.js';
import {correct,countMemories,vaultCode,paired,proofStep,validProof} from './dossiers.js';
// Give ordinary objects a matching impression, never a quest flag. The
// player is free to enter the garden without examining any of them.
export const score=[
  {item:'note',label:'一封未寄出的信',verb:'查看信封',bell:0,color:'#e4a0ff',name:'藤紫',
    text:'信纸里夹着一小串紫藤。花瓣早就干透了，香气却还在。'},
  {item:'globe',label:'黄铜星仪',verb:'转动星仪',bell:2,color:'#ff9e57',name:'蜜橙',
    text:'轻轻一拨，蜜橙色的小太阳就从星环后面升起来了。'},
  {item:'chair',label:'阅读角',verb:'查看扶手椅',bell:1,color:'#65ffcc',name:'薄荷绿',
    text:'靠垫下面藏着一枚薄荷绿的书签。上次那本书，我读到哪儿了？'}
];
const bellParts=score.reduce((a,v)=>[...a,a.at(-1)|(1<<v.bell)],[0]);
export const isMushroomAnswer=value=>value===8 || (typeof value==='string' && /^0*(?:8|八)\s*[个朵]?$/.test(value.normalize('NFKC').trim()));

// 每个区域的出口只读自己的条件。任务进度与镜头、模型和按键无关。
export const AREAS = {
  room: {
    name: '晨光卧室', number: '序 · Ⅰ',chapter:'序 章　上',
    complete: s => s.apple === 'plated',
    goal(s) {
      if (s.apple === 'desk') return ['apple', '拾取窗边书桌上的苹果', 'E', '拾取'];
      if (s.apple === 'held') return ['plate', '把苹果放进圆桌上的盘子', 'E', '放下'];
      if (s.complete) return [null,'自由探索'];
      if (!s.door) return ['door', '打开亮起的房门', '左键', '开门'];
      return ['door', '穿过门后的光幕', 'W', '前进'];
    }
  },
  garden: {
    name: '云上花庭', number: '序 · Ⅱ',chapter:'序 章　下',
    complete: s => s.bells === 7,
    goal(s) {
      if (s.complete) return [null,'自由探索'];
      if (s.bells !== 7) {
        return ['bells', '唤醒庭中的风铃', '左键', '轻敲'];
      }
      return ['journal',s.ended?'翻开魔法书，前往森林':'回到魔法书身旁', '左键', '交谈'];
    }
  },
  forest:{
    name:'萤光秘林',number:'01',chapter:'第 一 关',
    complete:s=>s.shards===31 && s.key && s.unlocked,
    goal(s){
      if(s.complete)return [null,'自由探索'];
      if(!s.feather)return ['keeper','与林间的守林鸮栗羽交谈'];
      if(s.shards!==31){
        const free=crystals.findIndex((_,i)=>(s.unsealed&~s.shards)&(1<<i));
        return free<0 ? ['shards','解开封印，收集水晶　'+countShards(s)+' / 5']
          : ['gem'+free,'拾取已解封的'+crystals[free]+'水晶'];
      }
      if(!s.key)return ['forge','在树屋前的星台拼合钥匙'];
      return ['oak',s.unlocked?'穿过门槛，进入树屋':'带上水晶钥匙，听听树屋的提问'];
    }
  },
  house:{
    name:'树心阁',number:'01',chapter:'第 一 关　树 屋',
    complete:s=>s.complete,
    goal:s=>s.complete?[null,'自由探索']:['journal','翻开树屋里的魔法书']
  },
  station:{
    name:'潮汐车站',number:'02',chapter:'第 二 关　月 台',
    complete:s=>s.rift,
    goal:platformGoal
  },
  tunnel:{
    name:'时空隧道',number:'02',chapter:'第 二 关',
    complete:s=>s.vault,
    goal:s=>s.vault?['vault','穿过潮门']:s.memories===63?['vault','下潜至底部，开启六位密码锁']:['memories','还原记忆碎片　'+countMemories(s)+' / 6']
  },
  ocean:{
    name:'沉星王庭',number:'03',chapter:'第 三 关',
    complete:s=>sea(s).finished,
    goal:seaGoal
  },
  ...paperAreas
};

export const crystals=['晨露','暮霞','新叶','流萤','月影'];
export const colors=['#47efff','#ff8eac','#70ffac','#ffc65e','#c596ff'];
export const countShards=s=>crystals.filter((_,i)=>s.shards&(1<<i)).length;
const beyond={rift:false,blessed:false,memories:0,vault:false,depth:0};
export const fresh = () => ({ area: 'room', apple: 'desk', door: false, heard:false, bells: 0, ended: false,feather:false,unsealed:0,shards:0,key:false,unlocked:false,complete:false,bloom:'wild',ticket:false,...beyond });
export const passageOpen=s=>s.complete && s.bloom==='placed';
export const forestTrial=()=>({...fresh(),area:'forest',apple:'plated',door:true,heard:true,bells:7,ended:true});
export function restore(raw) {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (!s || !Object.hasOwn(AREAS, s.area) || !['desk','held','plated'].includes(s.apple)) return null;
    if (typeof s.door !== 'boolean' || typeof s.ended !== 'boolean' ||
        !Number.isInteger(s.bells) || s.bells < 0 || s.bells > 7) return null;
    if ((s.bells || s.area === 'garden' || s.door) && !(s.door && AREAS.room.complete(s))) return null;
    // Old saves tracked unordered bells. Reset only incomplete tunes, never
    // the player's location, the open door, or progress past the garden.
    if (!Object.hasOwn(s,'heard')) {
      s.heard=s.bells===7;
      if (!s.heard)s.bells=0;
    }
    if(typeof s.heard!=='boolean'||(s.heard&&!s.door)||(s.bells&&!s.heard)||!bellParts.includes(s.bells))return null;
    if (s.ended && !AREAS.garden.complete(s)) return null;
    // The original prologue save ended at the garden book.
    const {shards=0,key=false,unlocked=false,complete=false}=s;
    if(!Number.isInteger(shards)||shards<0||shards>31||[key,unlocked,complete].some(b=>typeof b!=='boolean'))return null;
    if((s.area==='forest'||s.area==='house'||shards)&&!s.ended)return null;
    if(key&&shards!==31 || unlocked&&!key || (s.area==='house'||complete)&&!unlocked)return null;
    // In 1.0 picked crystals had no seals. Keep those picks and make all
    // remaining crystals playable without forcing a return to the entrance.
    const legacy=!Object.hasOwn(s,'feather')&&!Object.hasOwn(s,'unsealed');
    const feather=legacy?!!shards:s.feather,unsealed=legacy?shards:s.unsealed;
    if(typeof feather!=='boolean'||!Number.isInteger(unsealed)||unsealed<0||unsealed>31)return null;
    if((feather&&!s.ended)||(unsealed&&!feather)||(shards&~unsealed))return null;
    // An old ending is still playable. No need to replay the forest to
    // collect the flower, and its location survives every return journey.
    const {bloom='wild',ticket=false}=s;
    if(!['wild','held','placed'].includes(bloom)||typeof ticket!=='boolean')return null;
    if(bloom!=='wild'&&!s.ended)return null;
    if((s.area==='station'||ticket)&&!passageOpen({complete,bloom}))return null;
    const {rift,blessed,memories,vault,depth}={...beyond,...s};
    const late=lateAreas.includes(s.area);
    const deep=late||s.area==='tunnel'||s.area==='ocean';
    if([rift,blessed,vault].some(x=>typeof x!=='boolean')||!Number.isInteger(memories)||memories<0||memories>63)return null;
    if(!Number.isFinite(depth)||depth<0||depth>72)return null;
    if((rift&&!ticket)||(deep&&!rift)||(blessed&&!deep)||((memories||depth)&&!blessed))return null;
    if((vault&&memories!==63)||(s.area==='ocean'&&!vault))return null;
    const extra={};
    if(s.proof!==undefined){if(!validProof(s,s.proof))return null;extra.proof={...s.proof};}
    if(s.grove!==undefined){if(!validGrove(s))return null;extra.grove={...s.grove};}
    if(s.platform!==undefined){if(!validPlatform(s))return null;extra.platform={...s.platform};}
    if(!validLeaf(s))return null;
    if(late)extra.leaf={...s.leaf};
    if(s.sea!==undefined){if(!validSea(late?{...s,area:'ocean'}:s))return null;extra.sea={...s.sea};}
    return { ...extra,area: s.area, apple: s.apple, door: s.door, heard:s.heard, bells: s.bells, ended: s.ended,feather,unsealed,shards,key,unlocked,complete,bloom,ticket,rift,blessed,memories,vault,depth };
  } catch { return null; }
}

export function step(s, action) {
  if(lateAreas.includes(s.area))return leafStep(s,action);
  if (s.area === 'room') {
    if (action==='offer' && s.bloom==='held') return {...s,bloom:'placed'};
    if (action==='passage' && passageOpen(s)) return {...s,area:'station'};
    if (action === 'take' && s.apple === 'desk') return { ...s, apple: 'held' };
    if (action === 'place' && s.apple === 'held') return { ...s, apple: 'plated' };
    if (action === 'open' && AREAS.room.complete(s) && !s.door) return { ...s, door: true };
    if (action === 'enter' && AREAS.room.complete(s) && s.door) return { ...s, area: 'garden' };
  }
  if (s.area === 'garden') {
    if (s.bells!==7 && ['bell0', 'bell1', 'bell2'].includes(action)) {
      const n=bellParts.indexOf(s.bells);
      const bells=action==='bell'+score[n].bell?bellParts[n+1]:0;
      if(!s.heard||bells!==s.bells)return {...s,heard:true,bells};
    }
    if (action === 'finish' && !s.ended && AREAS.garden.complete(s)) return { ...s, ended: true };
    if (action === 'woods' && s.ended && AREAS.garden.complete(s))return {...s,area:'forest'};
    if (action === 'return') return { ...s, area: 'room' };
  }
  if(s.area==='forest'){
    const discovery=groveStep(s,action);if(discovery!==s)return discovery;
    if(action==='pluck'&&s.bloom==='wild')return {...s,bloom:'held'};
    if(action==='keeper'&&!s.feather)return {...s,feather:true};
    if(/^gem[0-4]$/.test(action)){
      const bit=1<<Number(action[3]);
      if((s.unsealed&bit)&&!(s.shards&bit))return {...s,shards:s.shards|bit};
    }
    if(action?.type==='forge'&&s.shards===31&&!s.key&&restoredPhoto(action.order))return {...s,key:true};
    if(action?.type==='unlock'&&s.key&&!s.unlocked&&isMushroomAnswer(action.answer))return {...s,unlocked:true};
    if(action==='inside'&&AREAS.forest.complete(s))return {...s,area:'house'};
    if(action==='garden')return {...s,area:'garden'};
  }
  if(s.area==='house'){
    if(action==='read'&&!s.complete)return {...s,complete:true};
    if(action==='outside')return {...s,area:'forest'};
  }
  if(s.area==='station'){
    if(action==='descend'&&s.rift)return {...s,area:'tunnel'};
    if(action==='home')return {...s,area:'room'};
    return platformStep(s,action);
  }
  if(s.area==='tunnel'){
    if(action==='bless'&&!s.blessed)return {...s,blessed:true,depth:4};
    if(!s.blessed)return s;
    if(s.proof){
      const changed=proofStep(s,action);if(changed!==s)return changed;
    }
    if(action?.type==='recall'&&Number.isInteger(action.i)&&action.i>=0&&action.i<6){
      const bit=1<<action.i;
      if(!(s.memories&bit)&&correct(action.i,action.answer)){
        if(paired(s,action.i))return s.proof?s:{...s,proof:{i:action.i,step:0}};
        return {...s,memories:s.memories|bit};
      }
    }
    if(action?.type==='dial'&&!s.vault&&s.memories===63&&s.depth>=68&&action.code===vaultCode)return {...s,vault:true};
    if(action==='cross'&&s.vault)return {...s,area:'ocean',depth:72};
  }
  if(s.area==='ocean'){
    if(action==='toHarbour'&&sea(s).zone==='depth'&&sea(s).finished)return enterPage(s,'harbour');
    if(action==='backtime'&&sea(s).zone==='court')return {...s,area:'tunnel',depth:72};
    return seaStep(s,action);
  }
  return s;
}

export const lines = [
  // speaker, line, seconds. Read at leisure or advance with a click.
  ['林小满', '这是我九岁时的卧室？十八年前发大水，老房子就沉进海里了。', 4.8],
  ['魔法书', '早安，小满。你在画稿上睡着了。现在，你被困在自己小时候画的这本书里啦。', 5.9],
  ['林小满', '我记得这本书。爸爸给我缝的。我画了那场大潮，还画了他赶上末班车的样子。', 5.7],
  ['魔法书', '你们两个都平安到家了。你还想回去找什么？', 3.9],
  ['林小满', '明早八点，海事馆就要印我的绘本。爸爸刚问我，等他那晚，我真的说过「我不怕」吗？', 6.3],
  ['魔法书', '你想找当年的原稿？解开画里的谜，就能翻到下一页。左页给人看，右页……我们约好要保密的。', 7],
  ['魔法书', '先从那天的早餐画起。拿起窗边的苹果，放进圆桌上的盘子里。', 5.5]
];

export function bookClue(s) {
  if(s.complete)return s.ticket?'嘘。那张票，替我好好保管。':'故事已经讲完了。难得这么安静，陪我再坐一会儿吧。';
  if (s.area === 'garden') return s.bells === 7
    ? '听，泉水又流起来了。我们在这儿歇一会儿吧。'
    : '你听，连风都静下来了。它好像在等什么。';
  if (s.apple === 'desk') return '看见窗下那枚红苹果了吗？走近它，对准后按 E 拾起。';
  if (s.apple === 'held') return '现在，找到圆桌上的白瓷盘。对准盘子，再按一次 E。';
  return s.door ? '穿过这道光，去看看另一片梦吧。' : '封印已经解开。走到星纹门前，按鼠标左键开门。';
}

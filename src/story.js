// 每个区域的出口只读自己的条件。任务进度与镜头、模型和按键无关。
export const AREAS = {
  room: {
    name: '晨光卧室', number: '序 · Ⅰ',chapter:'序 章　上',
    complete: s => s.apple === 'plated',
    goal(s) {
      if (s.apple === 'desk') return ['apple', '拾取窗边书桌上的苹果', 'E', '拾取'];
      if (s.apple === 'held') return ['plate', '把苹果放进圆桌上的盘子', 'E', '放下'];
      if (!s.door) return ['door', '打开亮起的房门', '左键', '开门'];
      return ['door', '穿过门后的光幕', 'W', '前进'];
    }
  },
  garden: {
    name: '云上花庭', number: '序 · Ⅱ',chapter:'序 章　下',
    complete: s => s.bells === 7,
    goal(s) {
      if (s.bells !== 7) {
        const n = [1, 2, 4].filter(a => s.bells & a).length;
        return ['bells', '唤醒庭中的风铃  ' + n + ' / 3', '左键', '轻敲'];
      }
      return ['journal',s.ended?'翻开魔法书，前往森林':'回到魔法书身旁', '左键', '交谈'];
    }
  },
  forest:{
    name:'萤光秘林',number:'01',chapter:'第 一 关',
    complete:s=>s.shards===31 && s.key && s.unlocked,
    goal(s){
      if(!s.feather)return ['keeper','与林间的守林鸮栗羽交谈'];
      if(s.shards!==31){
        const free=crystals.findIndex((_,i)=>(s.unsealed&~s.shards)&(1<<i));
        return free<0 ? ['shards','解开封印，收集水晶　'+countShards(s)+' / 5']
          : ['gem'+free,'拾取已解封的'+crystals[free]+'水晶'];
      }
      if(!s.key)return ['forge','在树屋前的星台拼合钥匙'];
      return ['oak',s.unlocked?'穿过门槛，进入树屋':'用水晶钥匙打开树屋'];
    }
  },
  house:{
    name:'树心阁',number:'01',chapter:'第 一 关　树 屋',
    complete:s=>s.complete,
    goal:s=>s.complete?[null,'第一关已完成 · 自由探索']:['journal','翻开树屋里的魔法书']
  }
};

export const crystals=['晨露','暮霞','新叶','流萤','月影'];
export const colors=['#47efff','#ff8eac','#70ffac','#ffc65e','#c596ff'];
export const countShards=s=>crystals.filter((_,i)=>s.shards&(1<<i)).length;
export const fresh = () => ({ area: 'room', apple: 'desk', door: false, bells: 0, ended: false,feather:false,unsealed:0,shards:0,key:false,unlocked:false,complete:false });
export const forestTrial=()=>({...fresh(),area:'forest',apple:'plated',door:true,bells:7,ended:true});
export function restore(raw) {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (!s || !Object.hasOwn(AREAS, s.area) || !['desk','held','plated'].includes(s.apple)) return null;
    if (typeof s.door !== 'boolean' || typeof s.ended !== 'boolean' ||
        !Number.isInteger(s.bells) || s.bells < 0 || s.bells > 7) return null;
    if ((s.bells || s.area === 'garden' || s.door) && !(s.door && AREAS.room.complete(s))) return null;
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
    return { area: s.area, apple: s.apple, door: s.door, bells: s.bells, ended: s.ended,feather,unsealed,shards,key,unlocked,complete };
  } catch { return null; }
}

export function step(s, action) {
  if (s.area === 'room') {
    if (action === 'take' && s.apple === 'desk') return { ...s, apple: 'held' };
    if (action === 'place' && s.apple === 'held') return { ...s, apple: 'plated' };
    if (action === 'open' && AREAS.room.complete(s) && !s.door) return { ...s, door: true };
    if (action === 'enter' && AREAS.room.complete(s) && s.door) return { ...s, area: 'garden' };
  }
  if (s.area === 'garden') {
    if (['bell0', 'bell1', 'bell2'].includes(action)) {
      const bit = 1 << Number(action[4]);
      if (!(s.bells & bit)) return { ...s, bells: s.bells | bit };
    }
    if (action === 'finish' && !s.ended && AREAS.garden.complete(s)) return { ...s, ended: true };
    if (action === 'woods' && s.ended && AREAS.garden.complete(s))return {...s,area:'forest'};
    if (action === 'return') return { ...s, area: 'room' };
  }
  if(s.area==='forest'){
    if(action==='keeper'&&!s.feather)return {...s,feather:true};
    if(s.feather&&/^seal[0-4]$/.test(action)){
      const bit=1<<Number(action[4]);
      if(!(s.unsealed&bit))return {...s,unsealed:s.unsealed|bit};
    }
    if(/^gem[0-4]$/.test(action)){
      const bit=1<<Number(action[3]);
      if((s.unsealed&bit)&&!(s.shards&bit))return {...s,shards:s.shards|bit};
    }
    if(action==='forge'&&s.shards===31&&!s.key)return {...s,key:true};
    if(action==='unlock'&&s.key&&!s.unlocked)return {...s,unlocked:true};
    if(action==='inside'&&AREAS.forest.complete(s))return {...s,area:'house'};
    if(action==='garden')return {...s,area:'garden'};
  }
  if(s.area==='house'){
    if(action==='read'&&!s.complete)return {...s,complete:true};
    if(action==='outside')return {...s,area:'forest'};
  }
  return s;
}

export const lines = [
  // speaker, line, seconds. Read at leisure or advance with a click.
  ['我', '……天亮了？我的房间里，怎么会有星星？', 4.1],
  ['魔法书', '早安。你总算醒了，我都快把自己翻完了。', 4.4],
  ['我', '一本会说话的书？等等，门上那是什么？', 4.0],
  ['魔法书', '一道封印。你被困在梦里了，这间卧室只是序章的开始。', 5.2],
  ['魔法书', '解开这里所有的谜，门才会打开。每扇门后，都有一片新的梦境。', 6.2],
  ['我', '那我该从哪里开始？', 2.8],
  ['魔法书', '从早餐开始吧。拿起窗边的苹果，把它放进圆桌上的盘子里。', 5.8]
];

export function bookClue(s) {
  if (s.area === 'garden') return s.bells === 7
    ? '听，泉水又流起来了。我们在这儿歇一会儿吧。'
    : '花庭里有三枚风铃。走近发光的水晶，轻敲它们，泉水就会醒来。';
  if (s.apple === 'desk') return '看见窗下那枚红苹果了吗？走近它，对准后按 E 拾起。';
  if (s.apple === 'held') return '现在，找到圆桌上的白瓷盘。对准盘子，再按一次 E。';
  return s.door ? '穿过这道光，去看看另一片梦吧。' : '封印已经解开。走到星纹门前，按鼠标左键开门。';
}

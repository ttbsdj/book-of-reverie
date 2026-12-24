// These puzzles check a complete proposal. Trying a piece never certifies it
// or advances a save. The diagrams and the game state use the same rules.
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>a[i]===v);
export const slides=[4,-1,5,-3,2];
export const restoredPhoto=order=>same(order,[1,2,3,4,5]);

// Slots are identified from the conductor's side. Turning a physical ticket
// over its short edge mirrors the columns, not the perforations themselves.
export const punches=[
  ['夜班','午后'],['海底','回家'],['过道','清晨'],['靠窗','回家'],
  ['城区','同行'],['靠窗','清晨'],['夜班','独行'],['海底','午后'],
  ['海底','同行'],['夜班','清晨'],['靠窗','独行'],['早班','回家']
];
export const reverseHole=i=>i-i%4+3-i%4;
export function ticketError(holes){
  if(!Array.isArray(holes)||holes.length!==3||new Set(holes).size!==3||
    !Array.from(holes).every(i=>Number.isInteger(i)&&i>=0&&i<punches.length))return '一张票只能打三个孔。再点一次能补回纸屑。';
  const marks=holes.map(i=>punches[i]);
  for(const [face,set] of [['去程',['夜班','海底','靠窗']],['回程',['清晨','回家','同行']]].entries()){
    const side=marks.map(p=>p[face]);
    if(new Set(side).size!==3)return set[0]+'有重复的印记。每种约定只要一枚孔。';
    if(!set[1].every(label=>side.includes(label)))return face?'小满把票翻过来。「回程呢？天一亮，我想带上一个朋友回家。」':'小满指着票面。「我想坐夜车去海底，挨着窗，好看水母。」';
  }
  return '';
}

// A covered route for fragile paper. A borrowed bridge works in the
// dream, but was raised on the day printed on the handbill.
export const stops=[
  ['车站',56,250],['鱼市',142,123],['栈桥',243,243],['石阶',307,157],
  ['骑楼',370,62],['钟楼',473,151],['画廊',588,116],['渡口',526,280],['影院',678,246]
];
export const lanes=[[0,1],[0,2],[0,3],[1,3],[1,4],[1,2],[2,8],[3,5],[3,4],[4,5],[4,6],[5,6],[5,7],[5,8],[6,8],[7,8]];
export const joins=(a,b)=>lanes.some(([x,y])=>a===x&&b===y||a===y&&b===x);
export function pathError(path){
  if(!Array.isArray(path)||path[0]!==0||path.at(-1)!==8||path.length>stops.length||new Set(path).size!==path.length||
    !Array.from(path).every((k,i)=>i===0||joins(k,path[i-1])))return '顺着伞上的缝线，从车站走到影院。点走过的地方可以回退。';
  if(path.includes(2)||path.includes(7))return '那天栈桥升了起来，渡口也停了船。我可没学会从晴天借桥。';
  if(!path.includes(1))return '鞋盒包着一张防水的油纸。记得纸上盖着哪家的印章吗？';
  if(path.includes(3))return '石阶刚刷了绿漆。到影院时，两只鞋底都没有绿脚印。';
  if(path.includes(5))return '钟楼的水槽坏了，檐下是一道水帘。可鞋盒上的蓝墨水一点没洇开。';
  return '';
}

// The four pieces are heard out of order. A cut lies in the middle of
// a sound. Listen for the same sound on both sides, or read its caption.
export const testimony=[
  ['拷贝 · 海浪','椅子吱呀落到底。我喊「潮汐号，开车！」一声长汽笛刚响起来……'],
  ['拷贝 · 过道','半截票根撕了下来。「您请，靠过道的。」有人把折椅往下压，吱——'],
  ['拷贝 · 售票','散场铃停了。爸清清嗓子，「给我来一张。」我把票撕开一半……'],
  ['拷贝 · 脚步','汽笛的尾音里，椅子砰地弹了回去。有人站了起来，脚步越来越近。']
];
export const edits=['汽笛的长音','折椅的吱呀声','撕票的脆响'];
export function recordError(order,joins){
  if(!same(order,[2,1,0,3]))return '散场铃响完，我的小影院才开门。哪一段录音里，唯一的观众刚买了票？';
  if(!same(joins,[2,1,0]))return '有一处接缝听着不连贯。前一段没响完的声音，得接在下一段的开头。';
  return '';
}

// The cue sheet gives a production rule, not a test of moral intuition.
// The player separates picture and sound, leaving out the intermission reel.
export const scraps=[
  ['一连串歪歪扭扭的车窗','透过纸能看见红蜡笔的边线。小猫在每一格都往前挪了一点。','print'],
  ['一辆罐头车开过大海','右下角印着「星汐食品厂」，和开场前卖的橘子罐头是同一块商标。','return'],
  ['从右边绕过来的脚步','细沙声里有两声「借过」，第二声比第一声近得多。','keep'],
  ['水母游过了车顶','背面是一片蓝铅笔屑。接缝处有半扇车窗，胶带已经发黄。','print'],
  ['几声清脆的开罐声','紧接着一个男中音唱起来，「星汐橘子甜又甜……」','return'],
  ['两个人一起笑了','笑声录得太近，震得喇叭沙沙响。好一会儿才有人想起按停。','keep']
];
export function pageError(bins){
  if(!Array.isArray(bins)||bins.length!==scraps.length||!scraps.every((_,i)=>['print','return','keep'].includes(bins[i])))return '桌上还有没分好的片段。';
  if(bins[1]!=='return'||bins[4]!=='return')return '场间广告也有一段画和一段声音。认认商标，再听听唱的是什么。';
  if(!scraps.every((s,i)=>bins[i]===s[2]))return '先把两段能透光的画纸接起来，再听听哪两段声音来自同一间放映厅。';
  return '';
}

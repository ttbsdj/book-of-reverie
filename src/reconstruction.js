// These puzzles check a complete proposal. Trying a piece never certifies it
// or advances a save. The diagrams and the game state use the same rules.
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>a[i]===v);
export const slides=[4,-1,5,-3,2];
export const restoredPhoto=order=>same(order,[1,2,3,4,5]);

// Slots are identified from the conductor's side. Turning a physical ticket
// over its short edge mirrors the columns, not the perforations themselves.
export const punches=[
  ['夜班','午后'],['灯塔','回家'],['过道','清晨'],['靠窗','回家'],
  ['城区','同行'],['靠窗','清晨'],['夜班','独行'],['灯塔','午后'],
  ['灯塔','同行'],['夜班','清晨'],['靠窗','独行'],['早班','回家']
];
export const reverseHole=i=>i-i%4+3-i%4;
export function ticketError(holes){
  if(!Array.isArray(holes)||holes.length!==3||new Set(holes).size!==3||
    !Array.from(holes).every(i=>Number.isInteger(i)&&i>=0&&i<punches.length))return '一张票只能打三个孔。再点一次能补回纸屑。';
  const marks=holes.map(i=>punches[i]);
  for(const [face,set] of [['去程',['夜班','灯塔','靠窗']],['回程',['清晨','回家','同行']]].entries()){
    const side=marks.map(p=>p[face]);
    if(new Set(side).size!==3)return set[0]+'有重复的印记。每种约定只要一枚孔。';
    if(!set[1].every(label=>side.includes(label)))return face?'小满把票翻过来。「回程呢？天一亮，我想带上一个朋友回家。」':'小满指着票面。「我想坐在窗边，看夜里亮着的那座塔。」';
  }
  return '';
}

// A spoken account and the physical traces each rule out different paths.
export const stops=[
  ['灯塔',56,250],['鱼市',142,123],['栈桥',243,243],['石阶',307,157],
  ['外堤',370,62],['钟楼',473,151],['缓坡',588,116],['渡口',526,280],['车站',678,246]
];
export const lanes=[[0,1],[0,2],[0,3],[1,3],[1,4],[1,2],[2,8],[3,5],[3,4],[4,5],[4,6],[5,6],[5,7],[5,8],[6,8],[7,8]];
export const joins=(a,b)=>lanes.some(([x,y])=>a===x&&b===y||a===y&&b===x);
export function pathError(path){
  if(!Array.isArray(path)||path[0]!==0||path.at(-1)!==8||path.length>stops.length||new Set(path).size!==path.length||
    !Array.from(path).every((k,i)=>i===0||joins(k,path[i-1])))return '顺着伞上的缝线，从灯塔画到车站。点走过的地方可以回退。';
  if(path.includes(2)||path.includes(7))return '那晚栈桥升起，渡口停船。你能借来晴天的桥，十八年前的爸爸却不能。';
  if(!path.includes(1))return '爸爸的湿外套里有一张鱼市的救护单。他得先去接那位走不了路的老人。';
  if(path.includes(3))return '石阶上的青苔完好无损。背着一个人，很难从那里经过。';
  if(path.includes(5))return '钟楼那段路已经没在水里。爸爸到站时，膝盖以上的裤子还是干的。';
  return '';
}

export const testimony=[
  ['学校的节目单','她不怕。'],
  ['星汐港晚报','守灯人的女儿没有哭。'],
  ['邻居的采访','我走的时候，没见她哭。'],
  ['我的新画稿','爸爸，你去吧。我不怕。']
];
export const edits=['把别人的判断，写成了她的原话','把「没哭」，当成了「不怕」','删掉了目击者离开的时间'];
export function recordError(order,joins){
  if(!same(order,[2,1,0,3]))return '把亲眼看见这件事的人放在开头，最后才是我的新画稿。谁在转述谁？';
  if(!same(joins,[2,1,0]))return '把上下两句连起来读。先少了什么？哪一次开始替她猜心事？哪一次才有了引号里的「我」？';
  return '';
}

// Keep the book's promise. Pictures can be printed with permission, imagined
// dialogue has to go, and her reason belongs to the private side of the book.
export const scraps=[
  ['九岁的小满点亮了塔灯。','灯室里，窗扣、火柴和铜镜上都有同一双小手的痕迹。','print'],
  ['「爸爸，你去吧。我不怕。」','第一张画只到「你去吧」。最后三个字，是我睡着前补上的。','return'],
  ['蓝帆船为什么绕着灯塔。','她准许我画船。她说过，理由只讲给我一个人听。','keep'],
  ['一艘蓝帆船，帆边缝着白线。','「能呀。帆要画得漂亮一点。」这是她允许放进书里的画。','print'],
  ['女孩承认自己很害怕。','拿掉一个「不」字，也不能代替她说话。她从没这样回答过。','return'],
  ['父女在末班车上重逢。','火车开动之前，我等到了他。','print']
];
export function pageError(bins){
  if(!Array.isArray(bins)||bins.length!==scraps.length||!scraps.every((_,i)=>['print','return','keep'].includes(bins[i])))return '有纸条还留在桌上。每一张都要有个去处。';
  if(bins[2]!=='keep')return '小船的画和她告诉你的理由是两件事。想想私人听筒里，你答应替她保管什么。';
  if(bins[1]!=='return'||bins[4]!=='return')return '「我怕」和「我不怕」，哪一句有她本人的证词？别用另一句猜测去修补原来那句。';
  if(!scraps.every((s,i)=>bins[i]===s[2]))return '重看画上的灯、船和末班车。她同意画出来的，和你亲历的事，都能留给读者。';
  return '';
}

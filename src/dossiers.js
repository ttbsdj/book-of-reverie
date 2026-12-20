// The six archive plates are numbered by depth. Their stamped digits
// stay in that order even if a player reconstructs the events out of order.
export const plates=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ'];
export const depths=[8,18,28,38,48,58];
export const clocks=['23:48','00:12'];
export const cases=[
  {
    name:'被偷走的分针',type:'证词比对',digit:4,
    lead:'站钟停摆，有两个人合力取走了分针。五份证词中恰好三份为真，且两名动手的人中只有一人说了真话。',
    clues:['甲　乙和丙中，恰好一人动了手。','乙　丁是清白的。','丙　甲和戊要么一起动手，要么都没动手。','丁　乙没有碰过分针。','戊　丙和丁都是清白的。'],
    task:'分别勾选两位动手的人和三位说真话的人。',
    help:['先假设甲和乙动手，逐句算出真假。即使总数吻合，也要检查两人的证词是否一真一假。','丙确实动了手。把丙分别和其他四人配对，注意戊的证词。'],
    end:'甲和丙拆走了分针。甲、乙、丁说了真话。分针背面刻着第一枚数字。'
  },
  {
    name:'午夜的两只钟',type:'时差推演',digit:2,
    lead:'潮汐号驶离灯塔站的瞬间，值班员拍下两只钟。两只钟各自的误差都不到半小时。',
    clues:['慢钟比准确时间慢，快钟快出的分钟数恰好是慢钟慢掉的两倍。','列车行驶了 17 分钟，在盐港停靠了 4 分钟。','第二段行程比第一段的两倍少 9 分钟，随后列车立即进入隧道。'],
    task:'列车进入隧道时，准确时间是几点几分？用 24 小时制。',
    help:['留意跨过午夜的部分。两只钟相差 24 分钟，按一比二分给两边。','发车时的准确时间是 23 时 56 分。再加两段行程和停站的时间。'],
    end:'发车时是 23 时 56 分。46 分钟后，列车在次日 0 时 42 分驶入隧道，尾灯闪了两下。'
  },
  {
    name:'倒放的行李架',type:'空间还原',digit:5,
    lead:'乘务员背对行李架，在镜子里记下了五件失物的位置。记录里的左右是镜中所见，和面对实物时恰好相反。',
    clues:['羽毛和贝壳之间正好隔着一件。','罗盘紧挨着铃铛，在它右边。铃铛不在最左端。','沙漏在贝壳左边，羽毛在罗盘左边。'],
    task:'面对真实行李架，从左到右依次摆放五件失物。',
    help:['先排出镜中的顺序，最后再整体翻转。把铃铛和罗盘看作相连的一组。','镜中羽毛在最左端，铃铛与罗盘占据最右边两格。'],
    end:'镜里从羽毛开始，现实中从罗盘开始。第五件失物下压着一张褪色的存根。'
  },
  {
    name:'雾港的信号塔',type:'视线推理',digit:7,
    lead:'每行、每列的四座塔高度分别为 1 至 4，不能重复。外圈数字是从这一侧看过去能看见的塔数。',
    clues:['高塔会挡住后面所有比它矮的塔。','例如从左看 2、1、4、3，只能看见 2 和 4，记录为 2。','没有标记的方向没有观测记录。'],
    task:'点击格子切换塔高，填满整座港口。',
    help:['只看见一座塔时，面前一定是最高塔。先落下两座这样的塔。','左侧第二行以 4 开头，最右一列以 4 开头。最下行从左看见三座，最右一列从下看也有三座。'],
    end:'四束灯光在海面交汇。地图对角线上的塔高依次为 3、1、2、1，合起来正好是七。'
  },
  {
    name:'消失的四名乘客',type:'档案交叉核对',digit:6,
    lead:'从车头到车尾依次为一至四号车厢。每节车厢只有一名乘客，每人带一件不同的物品。',
    clues:['乐谱在林舟所在车厢的紧后一节。','钥匙在温宁所在车厢的紧前一节。','顾时在夏澄后面，两人中间至少隔着一节车厢。','顾时没带乐谱。怀表所在的车厢比珍珠更靠近车头。'],
    task:'还原乘客名单和物品清单。点击格子切换。',
    help:['夏澄只可能在第一或第二节。试着把她放在第二节，看看其余三人能否就座。','若顾时坐在第三节，林舟和温宁只能占用第二和第四节。但乐谱必须紧跟林舟，顾时又没带乐谱。'],
    end:'夏澄、林舟、温宁、顾时依次入座。钥匙在二号车，珍珠在四号车，两枚行李牌合成一个数字。'
  },
  {
    name:'逆流的呼号',type:'信号译读',digit:9,
    lead:'最后一段电报由四个不同的符号组成。值班员试发了四组信号，接收器留下了每组的准确反馈。',
    clues:['金点表示符号和位置都正确。','银点表示符号正确、位置不对。','点的排列与符号的位置无关。未计入的符号不在呼号中。'],
    task:'按照发送顺序，复原四个符号。',
    help:['比较第二行与第四行。去掉它们共有的三个符号，剩下两个符号的命运就不同了。','第四行比第二行多命中一个，说明有羽、无火。第三行余下的三个符号都在呼号中，再用两行全是银点的记录排除位置。'],
    end:'潮、星、日、羽。海底终于传回一声长鸣。原来消失的列车一直在海的另一边等你。'
  }
];
export const luggage=['羽毛','罗盘','贝壳','沙漏','铃铛'];
export const passengers=['林舟','夏澄','温宁','顾时'];
export const cargo=['珍珠','乐谱','怀表','钥匙'];
export const signals=['日','月','星','羽','潮','火'];
export const logbook=[['1502',1,1],['5142',0,2],['4520',1,2],['1342',0,3]];
// Views from the top, right, bottom and left. Rows read top to bottom,
// columns left to right. A zero is a missing sighting.
export const skyline=[[0,2,0,1],[0,3,2,0],[2,0,0,3],[0,1,0,3]];
export const vaultCode=cases.map(c=>c.digit).join('');
export const knownDigits=s=>cases.map((c,i)=>s.memories&(1<<i)?c.digit:'·');
export const countMemories=s=>cases.filter((_,i)=>s.memories&(1<<i)).length;

export function blank(i){
  return [()=>Array(10).fill(0),()=>[0,0,0,0],()=>[],()=>Array(16).fill(0),()=>Array(8).fill(-1),()=>[]][i]();
}
export function statements([a,b,c,d,e]){
  return [b!==c,!d,a===e,!b,!c&&!d].map(Number);
}
const all=(a,n)=>a.length===n&&new Set(a).size===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n);
const sight=arr=>{
  let top=0,n=0;
  for(const x of arr)if(x>top){top=x;n++;}
  return n;
};
export function validTowers(a){
  if(a.length!==16)return false;
  for(let i=0;i<4;i++){
    const row=a.slice(4*i,4*i+4),col=[a[i],a[i+4],a[i+8],a[i+12]];
    if(![row,col].every(r=>all(r.map(n=>n-1),4)))return false;
    const views=[sight(col),sight([...row].reverse()),sight([...col].reverse()),sight(row)];
    if(views.some((n,j)=>skyline[j][i]&&n!==skyline[j][i]))return false;
  }
  return true;
}
export function correct(i,a){
  if(!Array.isArray(a)||![...a].every(Number.isInteger))return false;
  switch(i){
    case 0:{
      if(a.length!==10||a.some(v=>v!==0&&v!==1))return false;
      const pair=a.slice(0,5),truth=statements(pair);
      return pair.reduce((v,b)=>v+b,0)===2&&truth.filter(Boolean).length===3&&
        truth.every((v,j)=>v===a[j+5])&&truth.filter((v,j)=>v&&pair[j]).length===1;
    }
    case 1:return a.length===4&&a.join(',')==='0,0,4,2';
    case 2:{
      if(!all(a,5))return false;
      const mirror=[...a].reverse(),[f,r,s,h,b]=luggage.map((_,j)=>mirror.indexOf(j));
      return Math.abs(f-s)===2&&r===b+1&&b!==0&&h<s&&f<r;
    }
    case 3:return validTowers(a);
    case 4:{
      const names=a.slice(0,4),bags=a.slice(4);
      if(!all(names,4)||!all(bags,4))return false;
      const [lin,xia,wen,gu]=passengers.map((_,j)=>names.indexOf(j));
      const [pearl,music,clock,key]=cargo.map((_,j)=>bags.indexOf(j));
      return music===lin+1&&key===wen-1&&gu>=xia+2&&gu!==music&&clock<pearl;
    }
    case 5:
      return a.length===4&&a.every(v=>v>=0&&v<6)&&new Set(a).size===4&&
        logbook.every(([seq,exact,other])=>{
          const row=Array.from(seq,Number);
          return row.filter((v,j)=>v===a[j]).length===exact&&row.filter(v=>a.includes(v)).length===exact+other;
        });
    default:return false;
  }
}

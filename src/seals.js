// Puzzle rules are independent of the renderer and of the player's inventory.
// A board stores only the current, reversible attempt. Breaking a seal is
// a separate story event and survives a save / load, even before pickup.
export const titles=['树桩引泉','菌伞回声','石门叶脉','倒木萤阵','月岩天仪'];
export const directions=[
  '转动木片，让左上方的泉水流过每一段水渠，从右下方流出。',
  '按菌伞亮起的顺序回应。唱完两段，暮霞就会苏醒。',
  '从左下角的芽出发，每步只走上下左右。绕开石块，走遍所有叶片，最后抵达花朵。',
  '点一盏灯，它和上下左右的灯都会明暗互换。让九盏萤灯同时亮起。',
  '栗羽说，东边那轮月亮只亮右半边。天顶是满月，西边的月亮只亮左半边。'
];
export const echoNames=['露珠','叶片','星辰','月牙'];
export const songs=[[0,2,1],[3,1,2,2,0]];
export const moonNames=['新月','右半月','满月','左半月'];
export const moonGoals=[1,2,3];
export const leafRoute=[15,10,5,0,1,2,7,6,11,16,17,18,19,14,13,8,9,4];
export const stones=[3,12];
export const waterRoute=[0,1,5,4,8,9,10,6,2,3,7,11];
const N=1,E=2,S=4,W=8;
const waterSolution=[W|E,W|S,S|E,W|S,S|E,N|W,N|S,N|S,N|E,E|W,W|N,N|E];
const spin=pipe=>((pipe<<1)&15)|(pipe>>3);
const waterStart=[5,3,12,9,9,12,10,5,6,5,12,9];
const moonStart=[3,1,2];
const firstLamps=[0,2,4,5,7];
const lampMask=idx=>[idx,idx-1,idx+1,idx-3,idx+3].reduce((m,j)=>
  j>=0&&j<9&&Math.abs(j%3-idx%3)<=1?m|(1<<j):m,0);
const lampsStart=firstLamps.reduce((s,i)=>s^lampMask(i),511);

export function makeBoard(index) {
  switch(index){
    case 0:return {index,pipes:[...waterStart]};
    case 1:return {index,round:0,heard:0};
    case 2:return {index,leaves:[leafRoute[0]]};
    case 3:return {index,lamps:lampsStart,moves:0};
    case 4:return {index,moons:[...moonStart]};
    default:throw Error('Unknown forest seal');
  }
}

// Follow open, connected edges rather than requiring one preset solution.
export function traceWater(pipes) {
  let i=0,inlet=W;
  const wet=[];
  while(i>=0&&i<12&&!wet.includes(i)&&(pipes[i]&inlet)){
    wet.push(i);
    const out=pipes[i]^inlet;
    if(i===11&&out===E)return {wet,flows:wet.length===12};
    if((out===W&&i%4===0)||(out===E&&i%4===3))break;
    i+=out===N?-4:out===E?1:out===S?4:-1;
    inlet=out===N?S:out===E?W:out===S?N:E;
  }
  return {wet,flows:false};
}

export function solved(b) {
  switch(b.index){
    case 0:return traceWater(b.pipes).flows;
    case 1:return b.round===songs.length;
    case 2:return b.leaves.length===leafRoute.length && b.leaves.at(-1)===leafRoute.at(-1);
    case 3:return b.lamps===511;
    case 4:return b.moons.every((v,i)=>v===moonGoals[i]);
    default:return false;
  }
}

export function adjacentLeaf(i,j){
  return Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1;
}

// A turn mutates this attempt only. The return value drives immediate feedback.
export function turn(b,i) {
  if(solved(b)||!Number.isInteger(i)||i<0||i>=[12,4,20,9,3][b.index])return 'ignore';
  switch(b.index){
    case 0:b.pipes[i]=spin(b.pipes[i]);break;
    case 1:
      if(songs[b.round][b.heard]!==i){b.heard=0;return 'miss';}
      if(++b.heard===songs[b.round].length){
        b.round++;b.heard=0;
        if(!solved(b))return 'encore';
      }
      break;
    case 2:
      if(i===b.leaves.at(-2)){b.leaves.pop();return 'undo';}
      if(stones.includes(i)||i===b.leaves.at(-1))return 'ignore';
      if(!adjacentLeaf(i,b.leaves.at(-1)))return 'jump';
      if(b.leaves.includes(i))return 'cross';
      if(i===leafRoute.at(-1)&&b.leaves.length<leafRoute.length-1)return 'early';
      b.leaves.push(i);break;
    case 3:b.lamps^=lampMask(i);b.moves++;break;
    case 4:
      // The east dial drives the centre, the centre drives the west.
      b.moons[i]=(b.moons[i]+1)%4;
      if(i<2)b.moons[i+1]=(b.moons[i+1]+1)%4;
      break;
  }
  return solved(b)?'solved':'move';
}

export const strategies=[
  '从进水口一路顺着蓝光找，出口和下一片木片的开口得正对。直渠也可以转动。',
  '先记住每朵伞上的图案。相邻两声可能落在同一朵伞上，重复的也要敲两次。',
  '左上角是条窄路。先往上，再沿着最上排往右。点刚刚走过的前一片可以退一步。',
  '亮着的灯也能按。先从上排看起，点下一排同列的灯，就能单独翻转它上方那一盏。',
  '从东向西依次校准。转动东轮会带着中轮走，中轮带西轮走，西轮可以单独转动。'
];

// Lamp moves commute and cancel in pairs. Each board is nine bits, so a
// bounded exhaustive search can always suggest the next useful move.
function lampHint(lamps) {
  for(let mask=1;mask<512;mask++){
    let n=lamps,first=-1;
    for(let i=0;i<9;i++)if(mask&(1<<i)){
      n^=lampMask(i);if(first<0)first=i;
    }
    if(n===511)return first;
  }
}

const coord=(i,width)=>'第 '+(Math.floor(i/width)+1)+' 行第 '+(i%width+1)+' 列';
export function hint(b,stage) {
  if(solved(b))return '封印已经解开。';
  if(stage<2)return strategies[b.index];
  switch(b.index){
    case 0:{
      const i=waterRoute.find(j=>waterSolution[j]!==b.pipes[j]);
      let n=0,v=b.pipes[i];
      while(v!==waterSolution[i]&&n<4){v=spin(v);n++;}
      return '把'+coord(i,4)+'的木片再转 '+n+' 次。';
    }
    case 1:return '这一段的节奏是 '+songs[b.round].map(i=>echoNames[i]).join('、')+'。';
    case 2:{
      const j=b.leaves.findIndex((v,i)=>leafRoute[i]!==v);
      if(j!==-1)return '在第 '+(j+1)+' 步走岔了。退回'+coord(b.leaves[j-1],5)+'，再试试另一条路。';
      return '下一步走到'+coord(leafRoute[b.leaves.length],5)+'。';
    }
    case 3:return '试着点亮或熄灭'+coord(lampHint(b.lamps),3)+'的灯。';
    case 4:{
      const i=b.moons.findIndex((v,j)=>v!==moonGoals[j]);
      return '让'+['东边','中间','西边'][i]+'的月轮再转 '+((moonGoals[i]-b.moons[i]+4)%4)+' 次。';
    }
  }
}

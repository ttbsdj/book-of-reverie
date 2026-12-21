// Each host determines when and where it plays, independently of its
// sound. Position 0 is the horn on the left, 3 the ink pad on the right.
export const hosts=['海潮','拉绳','鞋底','手记'];
export const tones=['海浪','铃声','脚步','翻页'];
export const bottleIds=[0,4,1,6];
export const zones=['听筒边','第一盏灯下','第二盏灯下','印台前'];
export const initialShift=()=>({cat:0,sleep:true,slots:[0,1,2,3],scared:false,chimed:false});
const slot=n=>Number.isInteger(n)&&n>=0&&n<4;
export const paws=s=>s.cat===3&&s.sleep;
export const passage=s=>s.slots[0]===2;
export const stamped=s=>paws(s)&&passage(s);
export function validShift(s){
  return s&&slot(s.cat)&&['sleep','scared','chimed'].every(k=>typeof s[k]==='boolean')
    &&Array.isArray(s.slots)&&s.slots.length===4&&s.slots.every(slot)&&new Set(s.slots).size===4
    &&(!s.sleep||!s.scared)&&(s.chimed||s.slots[2]!==1);
}
function react(s,n,loc,constant){
  const distance=Math.abs(s.cat-loc);
  let result='';
  if(n===2){
    if(distance<=1){
      const before=s.cat;
      s.cat=Math.max(0,s.cat-1);s.sleep=false;s.scared=true;
      result=before!==s.cat?'听到近处的脚步，站长退回去了一步。':'脚步太近，站长缩在原地发抖。';
    }
    if(loc===0&&!constant)result='窗口的脚印灯亮了一下，声音停时又暗了。';
  }
  if(n===1){
    if(s.slots[0]===2&&s.cat<=1&&loc<=2){
      s.sleep=false;s.scared=true;
      result='耳边的脚步声一直不停，它根本不敢迈出这一步。';
    }else if(distance===1){
      s.cat=loc;s.sleep=false;s.scared=false;
      result=s.cat===3?'站长跟来了。它蹲在印台边，爪子还悬着。':'它追着铃声挪到了'+zones[loc]+'，还在等下一响。';
    }else if(distance===0){
      s.sleep=false;s.scared=false;result='它竖起双耳，伸出小爪子，往声响处扑了一下。';
    }else result='站长扭头望向远处的铃声，离得太远，它没跟来。';
  }
  if(n===0&&distance===0){
     s.sleep=true;s.scared=false;
     result=loc===3?'它听着海浪趴了下去，爪子刚好按在印台上。':'它听着海浪睡着了，伸出软软的前爪。';
  }
  if(n===3&&distance===0)result='站长的耳朵抖了一下，身体却没有动。';
  if(s.slots[0]===2&&s.cat<=1){
    s.cat=0;s.scared=true;s.sleep=false;
  }else if(s.slots[0]===0&&s.cat===0){
    s.sleep=true;s.scared=false;
    if(n===1||n===2&&loc!==0)result='它睁开一只眼，又听着海浪打起了呼噜。';
  }else if(s.slots[0]===1&&s.cat===1){
    s.cat=0;s.scared=false;s.sleep=false;
    result='它刚要往前走，又被海边一直响的铃声引回去了。';
  }
  return result;
}
function swapTwo(s,i,j){
  [s.slots[i],s.slots[j]]=[s.slots[j],s.slots[i]];
  const result=i===0||j===0?react(s,s.slots[0],0,true):'';
  return result;
}

export function perform(s,a){
  const next={...s,slots:s.slots.slice()};
  let result,n,loc;
  if(a?.type==='swapTones'&&slot(a.i)&&slot(a.j)&&a.i!==a.j){
    result=swapTwo(next,a.i,a.j);
    if(next.slots[2]===1)next.chimed=true;
    if(a.i===0||a.j===0){n=next.slots[0];loc=0;}
  }else if(a?.type==='playTone'&&slot(a.i)&&a.i>0&&slot(a.at)){
    loc=a.i===1?0:a.at;
    n=next.slots[a.i];
    result=react(next,n,loc,false);
  }else return null;
  return {next,result,n,loc};
}

export function nightHint(s){
  const goal='nightWindow';
  if(stamped(s))return ['take','窗板已经升起来了。','鞋底的声音可能惊动它。','让鞋底发出翻页声或海浪声，走到印台前按 E。',goal];
  if(s.cat===3)return !s.sleep?
    ['stamp','站长到了，可爪子还悬在半空。','回想它在海边睡觉时听到了什么。','脚步声交给海潮，海浪声交给手记。站在印台前按 B 翻开。',goal]:
    ['listen','一条铜线从脚印灯连到了海边。','脚步必须在听筒旁一直响，不能停。','把脚步声换进海潮，别让靴子再惊动站长。',goal];
  if(s.cat<=1&&[1,2].includes(s.slots[0]))return ['noise','站长总回头看海。','海边的声音一直在重复。铃声会吸引它，脚步会把它吓退。','先把海浪或翻页声留给海潮，再把铃声放进鞋底。','earHorn'];
  return ['cat','听听铜铃，再试着走到猫身边。它的反应一样吗？','站长只追离自己一步远的铃声。有两件东西会跟你一起走。','把铃声放到鞋底。先站到猫所在的星纹，再往印台走，每走一格等它跟上。','nightCat'];
}

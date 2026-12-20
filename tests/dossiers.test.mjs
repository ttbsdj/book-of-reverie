import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blank,cases,clocks,correct,luggage,passengers,cargo,signals,logbook,skyline} from '../src/dossiers.js';

// Include repeated selections, even on boards whose solution must be a
// permutation. The tower board is the exception: only try legal rows.
function* tuples(base,length){
  for(let n=0;n<base**length;n++){
    const a=[];
    for(let v=n;a.length<length;v=Math.floor(v/base))a.push(v%base);
    yield a;
  }
}
const distinct=a=>new Set(a).size===a.length;

function unique(i,boards,satisfies){
  const solutions=[];
  for(const a of boards){
    const expected=satisfies(a);
    if(correct(i,a)!==expected)assert.fail(cases[i].name+' disagreement on '+a);
    if(expected)solutions.push(a);
  }
  assert.equal(solutions.length,1,cases[i].name);
  const [answer]=solutions;
  for(const bad of [null,[],blank(i),answer.slice(1),[...answer,0],answer.join('')]){
    assert.equal(correct(i,bad),false);
  }
  for(let j=0;j<answer.length;j++){
    const incomplete=answer.slice();
    delete incomplete[j];
    assert.equal(correct(i,incomplete),false,'empty slot '+j);
    for(const invalid of [-1,NaN,.5,String(answer[j])]){
      incomplete[j]=invalid;
      assert.equal(correct(i,incomplete),false);
    }
  }
  return answer;
}

test('I: exactly two culprits, three true statements and one truthful culprit',()=>{
  const answer=unique(0,tuples(2,10),a=>{
    const [A,B,C,D,E]=a;
    const trueClaims=[B+C===1,D===0,A+E!==1,B===0,C+D===0];
    const culprits=[A,B,C,D,E].flatMap((v,j)=>v?[j]:[]);
    return culprits.length===2&&trueClaims.filter(Boolean).length===3&&
      trueClaims[culprits[0]]!==trueClaims[culprits[1]]&&
      trueClaims.every((v,j)=>v===Boolean(a[j+5]));
  });
  const marked=offset=>[...'甲乙丙丁戊'].filter((_,j)=>answer[offset+j]).join('');
  assert.equal(marked(0),'甲丙');
  assert.equal(marked(5),'甲乙丁');
});

test('II: recover departure from both 24-hour dials and include the stop across midnight',()=>{
  const day=24*60;
  const [slow,fast]=clocks.map(str=>{
    assert.match(str,/^([01]\d|2[0-3]):[0-5]\d$/);
    const [h,m]=str.split(':').map(Number);
    return h*60+m;
  });
  const departures=[];
  for(let t=0;t<day;t++){
    const lost=(t-slow+day)%day,gained=(fast-t+day)%day;
    if(lost>0&&gained<30&&gained===2*lost)departures.push(t);
  }
  assert.deepEqual(departures,[23*60+56]);
  const arrival=(departures[0]+17+4+(2*17-9))%day;
  const answer=unique(1,tuples(10,4),([a,b,c,d])=>{
    const h=10*a+b,m=10*c+d;
    return h<24&&m<60&&60*h+m===arrival;
  });
  assert.equal(answer.join(''),'0042');
});

test('III: read mirrored clues directly as constraints on the real shelf',()=>{
  const answer=unique(2,tuples(5,5),board=>{
    if(!distinct(board))return false;
    const pos=item=>board.indexOf(luggage.indexOf(item));
    return Math.abs(pos('羽毛')-pos('贝壳'))===2&&pos('罗盘')+1===pos('铃铛')&&
      pos('铃铛')<4&&pos('沙漏')>pos('贝壳')&&pos('羽毛')>pos('罗盘');
  });
  assert.deepEqual(answer.map(i=>luggage[i]),['罗盘','铃铛','贝壳','沙漏','羽毛']);
});

test('IV: all 24^4 legal row combinations give a single skyline',()=>{
  const rows=[...tuples(4,4)].filter(distinct).map(row=>row.map(n=>n+1));
  assert.equal(rows.length,24);
  function* towers(){
    for(const a of rows)for(const b of rows)for(const c of rows)for(const d of rows)
      yield [...a,...b,...c,...d];
  }
  const answer=unique(3,towers(),grid=>{
    const cols=[];
    for(let j=0;j<4;j++){
      const col=[grid[j],grid[j+4],grid[j+8],grid[j+12]];
      if(!distinct(col))return false;
      cols.push(col);
    }
    const lines=cols.map((_,j)=>grid.slice(4*j,4*j+4));
    const reversed=a=>[...a].reverse();
    const edges=[cols,lines.map(reversed),cols.map(reversed),lines];
    return edges.every((edge,j)=>edge.every((line,k)=>{
      const count=line.filter((n,i)=>line.slice(0,i).every(v=>v<n)).length;
      return !skyline[j][k]||skyline[j][k]===count;
    }));
  });
  assert.deepEqual(answer,[3,2,1,4, 4,1,3,2, 1,4,2,3, 2,3,4,1]);
  assert.equal(answer[0]+answer[5]+answer[10]+answer[15],cases[3].digit);
});

test('V: each passenger and each piece of cargo occupies exactly one carriage',()=>{
  const names=a=>a.slice(0,4).map(v=>passengers[v]);
  const bags=a=>a.slice(4).map(v=>cargo[v]);
  const answer=unique(4,tuples(4,8),a=>{
    if(!distinct(a.slice(0,4))||!distinct(a.slice(4)))return false;
    const n=names(a),b=bags(a);
    return b[n.indexOf('林舟')+1]==='乐谱'&&b[n.indexOf('温宁')-1]==='钥匙'&&
      n.indexOf('顾时')-n.indexOf('夏澄')>1&&b[n.indexOf('顾时')]!=='乐谱'&&
      b.indexOf('怀表')<b.indexOf('珍珠');
  });
  assert.deepEqual(names(answer),['夏澄','林舟','温宁','顾时']);
  assert.deepEqual(bags(answer),['怀表','钥匙','乐谱','珍珠']);
});

test('VI: count gold and silver matches separately for all four transmissions',()=>{
  const answer=unique(5,tuples(6,4),a=>distinct(a)&&logbook.every(([seq,gold,silver])=>{
    const positions=a.map(v=>seq.indexOf(String(v)));
    return positions.filter((p,i)=>p===i).length===gold&&
      positions.filter((p,i)=>p>=0&&p!==i).length===silver;
  }));
  assert.equal(answer.map(i=>signals[i]).join(''),'潮星日羽');
});

// Units are metres. Positive station runs downriver, negative world Z.
// The current follows the centreline; steering changes the boat's offset.
export const END=546, LIMIT=8.15, BOW=2.68, CRUISE=6.75;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function ease(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u);}
export const mix=(a,b,k)=>a+(b-a)*k;
export const axis=s=>9.4*Math.sin(s*.0205-.77)+5.1*Math.sin(s*.034+1.16)+2.7*Math.cos(s*.012);
export const bank=s=>12.9+1.18*Math.sin(s*.061)+.68*Math.cos(s*.095)+ease(474,514,s)*3.8;
export const daylight=s=>ease(321,491,s);
export const memories=[
  {at:123, name:'拱桥',question:'桥洞里挂着一只风筝。风一吹，什么在半空里晃？',items:['一条金鱼','一只燕子','一只蝴蝶']},
  {at:291, name:'水车',question:'水车旁边，谁系着一条红围巾，坐在船头等我们？',items:['小白兔','小橘猫','小花狗']},
  {at:494, name:'暮色',question:'天快黑的时候，水面上那些小灯，折成了什么模样？',items:['盛开的荷花','五角星','弯弯的月牙']}
];
// Generous sight lines and a stretch of still water before each story beat.
// Obstacles are measured at their waterline, not at their decorative spray.
const groups=[
  [35, [['rock',0,2.36]]],
  [75, [['rock',-7.15,2.28],['whirl',3.95,4.35]]],
  [167,[['log',-5.45,4.85],['rock',-.36,1.60]]],
  [207,[['whirl',-6.74,4.08],['rock',3.43,2.45],['rock',7.82,2.69]]],
  [246,[['rock',-6.38,3.21],['whirl',.22,4.56]]],
  [339,[['log',5.7,4.91],['rock',-.48,1.73]]],
  [378,[['whirl',-5.46,4.5],['whirl',6.12,4.75]]],
  [416,[['rock',-6.52,3.05],['log',.16,3.38]]],
  [453,[['rock',6.88,3.11],['whirl',.6,4.72]]]
];
export const hazards=groups.flatMap(([s,row],i)=>row.map(([kind,x,r])=>({
  kind,s,x,r,id:i,worldX:axis(s)+x,
  dx:kind==='whirl'?r*.66:kind==='log'?r*.96+.49:r*.91+.46,
  ds:kind==='whirl'?r*.64:kind==='log'?1.01:r*.64+.32
})));
export const reaches=groups.map(([s])=>s);
export function nearby(s){return hazards.filter(h=>h.s>=s-8&&h.s<=s+57);}
export function context(s){
  if(s>=516)return '渡口';
  if(s>=469)return '河灯湾';
  if(s>=308)return '回声峡';
  if(s>=258)return '水车镇';
  if(s>=136)return '千叠瀑';
  return '桃溪';
}
export function shuffle(source,rng){
  const out=[...source];
  for(let i=out.length-1;i>0;--i){
    const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
export function newTrip(random=Math.random){
  const order=memories.map(()=>shuffle([0,1,2],random));
  return {s:0,x:0,v:0,speed:0,started:0,bumps:0,time:0,
    phase:'ready',age:0,passed:0,seen:0,hit:null,arrived:false,review:-1,
    question:0,choices:order,marks:memories.map(()=>Math.floor(random()*3)),answers:[],mistakes:0};
}
export function stage(q,phase){q.phase=phase;q.age=0;}
export function depart(q){if(q.phase==='ready'){q.started=0;stage(q,'sail');}}
export function answer(q,id){
  if(q.phase!=='quiz'||!q.arrived||q.seen!==7||q.passed!==reaches.length||!Number.isInteger(id)||id<0||id>2)return false;
  if(id!==q.marks[q.question]){
    ++q.mistakes;stage(q,'miss');return false;
  }
  q.answers.push(id);
  if(++q.question===memories.length)stage(q,'ending');
  else stage(q,'quiz');
  return true;
}
export function startReview(q,frame=q.question){
  if(q.phase!=='quiz'&&q.phase!=='miss'&&q.phase!=='ending')return;
  if(!Number.isInteger(frame)||!memories[frame]||q.phase!=='ending'&&frame!==q.question)return;
  q.review=frame;stage(q,'review');
}
export function reviewS(q){
  return memories[q.review].at-mix(25.5,10.4,ease(0,7.5,q.age));
}
export function returnToDock(q){
  if(q.phase!=='review')return;
  q.review=-1;stage(q,q.question===3?'ending':'quiz');
}
export function crossing(q){
  if(q.phase!=='ending'||!q.arrived||q.question!==3||q.answers.length!==3)return null;
  return {type:'farShore',gates:q.passed,seen:q.seen,marks:q.marks.slice(),answers:q.answers.slice()};
}
export function isCrossing(a){
  if(a?.type!=='farShore'||a.seen!==7||a.gates!==reaches.length||
     !Array.isArray(a.marks)||a.marks.length!==3||!Array.isArray(a.answers)||a.answers.length!==3)return false;
  return memories.every((m,i)=>Number.isInteger(a.marks[i])&&a.marks[i]>=0&&a.marks[i]<m.items.length&&a.marks[i]===a.answers[i]);
}
function simulate(q,dt,steer,slow){
  q.time+=dt;q.age+=dt;
  if(q.phase==='hit'){
    if(q.age>=1.36){
      // Bring the boat to the quiet water BEFORE this rapid. Resetting to
      // the centre never puts the bow on an earlier obstacle.
      q.s=q.hit.s-28;q.x=q.v=q.speed=q.started=0;
      q.hit=null;stage(q,'sail');
    }
    return;
  }
  if(q.phase==='dock'){
    if(q.age>=3.6){q.arrived=true;stage(q,'quiz');}
    return;
  }
  if(q.phase!=='sail')return;
  q.started+=dt;
  const before=q.s;
  // Only departing, braking by hand and the last approach to the pier
  // affect cruising speed. Landmarks never drive navigation or timing.
  const berth=ease(END-36,END-3,before);
  const speed=mix(CRUISE,2.65,ease(END-16,END-1,before))*mix(.28,1,ease(0,q.bumps?1.8:4.5,q.started));
  q.speed=mix(q.speed,speed*(slow?.36:1),1-Math.exp(-dt*3.75));
  q.s=Math.min(END,before+q.speed*dt);
  let pull=0;
  for(const h of hazards){
    if(h.kind!=='whirl'||Math.abs(q.s+BOW-h.s)>10)continue;
    const dist=Math.hypot(q.s+BOW-h.s,q.x-h.x);
    pull+=clamp((h.r*1.86-dist)/(h.r*1.14))*clamp((h.x-q.x)*.55,-1,1)*2.85;
  }
  const desired=(clamp(steer,-1,1)*(slow?3.95:6.72)+pull)*(1-berth);
  q.v=mix(q.v,desired,1-Math.exp(-dt*7.65));
  q.x=clamp(q.x+dt*q.v,-LIMIT,LIMIT)*Math.exp(-berth*dt*.98);
  if(q.x===-LIMIT||q.x===LIMIT)q.v=0;
  for(const h of hazards){
    const along=h.s-q.s;
    if(along>BOW+h.ds||along<-.25-h.ds)continue;
    const ahead=clamp(along,0,BOW);
    const lateral=q.x+axis(q.s+ahead)-h.worldX+q.v*.041*ahead;
    const dist=(lateral/h.dx)**2+((along-ahead)/h.ds)**2;
    if(dist<1){
      q.hit=h;q.bumps++;q.speed=0;stage(q,'hit');return;
    }
  }
  while(q.passed<reaches.length&&q.s>reaches[q.passed]+4.3)q.passed++;
  memories.forEach(({at},i)=>{if(before<at&&at<=q.s)q.seen|=1<<i;});
  if(q.s>=END){q.speed=q.v=q.x=0;stage(q,'dock');}
}
export function advance(q,dt,steer=0,slow=false){
  if(!Number.isFinite(dt)||dt<=0)return;
  for(let t=0;t<dt-1e-9;t+=1/90)simulate(q,Math.min(dt-t,1/90),steer,slow);
}
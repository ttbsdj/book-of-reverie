import * as T from 'three';
import {box,group,bar,ball,cyl,shade,glow,mat,mesh,ring,star,curve,batch,PI,TAU,grid,lathe,point,tex} from './geometry.js';
import {inscription} from './scenery.js';
import {bird,brassWheel} from './folio-world.js';
import {workshop,inlay} from './artisan.js';
import {geraniums} from './quayside.js';
import {seeded} from './motion.js';

export const umbrellaPins={hook:[-1.947,.939,10.03],left:[-2.082,1.93,3.451],right:[2.082,1.93,3.451],lock:[3.25,1.85,9.624]};
export function umbrella(scene){
  const a=group(scene);
  cyl(a,'gold',0,-.512,0,.018,1.154,.021);
  curve(a,'walnut',[[0,-.91,0],[0,-1.087,0],[.031,-1.163,0],[.105,-1.166,0],[.172,-1.114,0],[.176,-1.029,0]],.028);
  for(let i=0;i<10;i++){
    const point=(u,v)=>{
      const b=(i+u)*TAU/10,r=.794*v*(1-.045*Math.sin(u*PI));
      return [Math.cos(b)*r,-v*v*(.369-.062*Math.sin(u*PI)),Math.sin(b)*r];
    };
    mesh(a,grid(9,9,point),mat(i%2?'#ffb315':'#ffcc2b',{side:T.DoubleSide,roughness:.55,emissive:'#603500'}));
    curve(a,'#ffe194',Array.from({length:9},(_,v)=>point(0,v/8)),.008,9);
    curve(a,'#ffe194',Array.from({length:7},(_,u)=>point(u/6,1)),.013,8);
    const edge=point(0,1);ball(a,'gold',...edge,.018,.026,.018,7);
    bar(a,'antique',[0,-.428,0],point(0,.625),.008);
  }
  ball(a,'gold',0,.064,0,.045,.069,.045);batch(a);return a;
}
export function bellPost(w){
  const p=group(w.statics,-2.756,0,9.43);
  shade(p,0,.009,0,1.44,1.71);
  lathe(p,'marine',0,0,0,[[.308,0],[.308,.171],[.239,.2],[.189,.239],[.174,.711],[.093,.82],[.078,2.128],[.143,2.264],[.119,2.576],[.052,2.653],[.012,2.71]]);
  for(const [y,r] of [[.194,.261],[.736,.16],[.824,.131],[1.954,.101],[2.144,.117],[2.471,.143]])cyl(p,'gold',0,y,0,r,.043,r+.008);
  ball(p,'polished',0,2.728,0,.117);
  for(const y of [2.43,2.5])bar(p,'marine',[0,y,0],[1.05,y,0],.047);
  curve(p,'gold',[[0,2.007,0],[.135,2.286,0],[.432,2.422,0],[.89,2.47,0]],.026);
  ring(p,'gold',.192,2.297,0,.131,.022);
  for(let i=0;i<8;i++){
    const f=group(p,0,0,0,i*PI/4);
    star(f,'gold',0,.368,.201,.099,.262,4);
    curve(f,'gold',[[0,.706,.167],[.051,.575,.184],[.067,.411,.192],[0,.261,.207]],.009,13);
  }
  const emblem=group(p,.036,1.48,.119,.384);
  cyl(emblem,'gold',0,0,0,.169,.044,.169,36).rotation.x=PI/2;
  cyl(emblem,'sheet',0,0,.023,.144,.029,.144,36).rotation.x=PI/2;
  star(emblem,'antique',0,.026,.041,.11,.574,10);
  ball(emblem,'gold',0,.026,.068,.059,.059,.024);
  for(let n=-1;n<=1;n++)ball(emblem,'#0066ab',n*.058,-.084,.047,.014,.028,.018,10);
  curve(p,'gold',[[.12,2.542,0],[.511,2.616,0],[.84,2.643,0],[.947,2.536,0],[.837,2.481,0],[.802,2.563,0]],.026);
  inlay(p,.237,2.187,.023,.48,.32);
  const anchor=group(w.scene,-1.98,2.399,9.43);
  ring(anchor,'antique',0,-.06,0,.075,.026);
  lathe(anchor,mat('#ffcb68',{map:tex.bronze,metalness:.46,side:T.DoubleSide,roughness:.223}),0,0,0,[[.322,-.623],[.339,-.574],[.289,-.528],[.227,-.437],[.189,-.219],[.127,-.171],[.058,-.131],[.008,-.13]]);
  for(const y of [-.594,-.535,-.226])ring(anchor,'polished',0,y,0,y<-.3?-.712*y-.093:.19,.013,PI/2);
  ball(anchor,'antique',0,-.617,0,.086);
  star(anchor,'polished',0,-.38,.232,.086);
  for(let n=0;n<3;n++)curve(anchor,n===1?'antique':'polished',Array.from({length:43},(_,j)=>[.017*Math.sin(TAU*(j/11+n/3)),-.653-j*.009,.017*Math.cos(TAU*(j/11+n/3))]),.012,45);
  ring(anchor,'polished',0,-1.124,0,.105,.023);
  workshop(anchor);batch(anchor);w.circle(-2.756,9.43,.294);
  return anchor;
}

export function movingCart(w){
  const g=group(w.scene,3.268,0,8.218),body=group(g);
  shade(body,0,.012,0,2.64,3.22);
  const wheels=[];
  for(let s of [-1,1]){
    box(body,'cherry',s*.649,.812,0,.117,.382,1.775);
    for(const d of [-1,1]){
      const a=group(g,s*.711,.338,d*.582,PI/2),b=group(a);
      ring(b,'darkMetal',0,0,0,.291,.054);
      ring(b,'gold',0,0,0,.234,.018);
      for(let i=0;i<8;i++)bar(b,'cherry',[0,0,0],[.272*Math.cos(i*PI/4),.272*Math.sin(i*PI/4),0],.016);
      cyl(b,'antique',0,0,0,.083,.195).rotation.x=PI/2;
      workshop(b);batch(b);wheels.push(b);
      cyl(body,'oak',s*.626,1.504,d*.763,.041,2.064,.047);
      for(const y of [.561,1.029,2.445])cyl(body,'gold',s*.628,y,d*.763,.063,.079);
    }
    box(body,'cherry',0,.814,s*.838,1.416,.387,.109);
    box(body,'gold',0,.935,s*.904,1.422,.047,.033);
  }
  box(body,'oak',0,.617,0,1.353,.193,1.756);
  for(let i=-2;i<=2;i++)box(body,'maple',0,.879,i*.398,1.299,.254,.052);
  for(const s of [-1,1])bar(body,'cherry',[s*.664,.65,.716],[s*.664,.743,1.329],.043);
  bar(body,'gold',[-.705,.743,1.329],[.705,.743,1.329],.046);
  for(let i=0;i<11;i++){
    const m=mat(i%2?'#287785':'#fff7df',{side:T.DoubleSide,map:tex.plaster}),x=(i-5)*.237-.325;
    mesh(body,grid(1,18,(u,v)=>[x+(u-.5)*.238,2.276+.457*Math.sin(v*PI),v*2.548-1.365]),m);
    for(const s of [-1,1]){
      box(body,m,x,2.206,s*1.267-.086,.237,.151,.037);
      ball(body,m,x,2.13,s*1.267-.086,.118,.094,.026,8);
    }
  }
  const rand=seeded(888);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)for(let u=0;u<2;u++){
    const x=(j-2.5)*.192+(rand()-.5)*.024,z=(i-1.5)*.393+(u-.5)*.178,y=1+rand()*.03;
    ball(body,mat(['#c9211a','#ffa02a','#9fa83d','#c9231a'][i],{roughness:.35}),x,y,z,.096,.103,.097,9);
    bar(body,'dark',[x,y+.083,z],[x+.021,y+.141,z],.011);
    ball(body,'#46793a',x-.024,y+.119,z,.05,.017,.021,7).rotation.z=.18;
  }
  geraniums(body,-.65,.936,.37,.668,-1.454);
  for(let i=0;i<4;i++){
    for(let j=0;j<4;j++){
      const x=-.25+.17*j;
      const fruit=mat(['#ce2a10','#ff9c19','#b0bf42','#ec3a15'][i],{roughness:.24});
      ball(body,fruit,x,1.19+rand()*.025,(i-1.5)*.385,.106,.107,.11,12);
    }
  }
  for(let n=0;n<3;n++)box(body,'walnut',0,.687+n*.106,.894,1.37,.009,.026);
  for(let s of [-1,1])for(let n=0;n<3;n++){
    box(body,'walnut',s*.708,.687+n*.106,0,.013,.009,1.761);
    for(let k of [-1,1])ball(body,'gold',s*.718,.738+n*.106,k*.781,.016,.021,.021,6);
  }
  workshop(body);batch(body);
  for(let i=-1;i<=1;i+=2){
    const x=3.268+.71*i;
    box(w.statics,'darkMetal',x,.018,6.384,.087,.032,5.401);
    box(w.statics,'gold',x,.038,6.384,.038,.01,5.401);
    box(w.statics,'marine',x,.093,3.87,.188,.187,.148);
  }
  for(const s of [-1,1]){
    for(const [color,offset,r] of [['darkMetal',.024,.039],['gold',.05,.014]]){
      curve(w.statics,color,[[3.268+s*.71,offset,9.061],[3.475+s*.694,offset,10.373],[4.403+s*.644,offset,11.739],[5.478+s*.464,offset,12.343]],r,32);
    }
  }
  w.solid(3.268,8.218,1.515,1.857);
  const hit=w.blocks.at(-1);
  return {g,hit,set(v){
    g.position.z=hit.z=8.218-v*3.456;
    for(const r of wheels)r.rotation.z=v*10.25;
    hit.disabled=!g.visible;
  }};
}

export function hitch(w){
  const a=group(w.statics,3.25,0,9.624);
  shade(a,0,.013,0,1.732,1.46);
  cyl(a,'marine',0,.37,0,.127,.737,.222,12);
  for(const y of [.164,.558,.713])cyl(a,'gold',0,y,0,.205,.051,.219,12);
  box(a,'antique',0,.75,0,.478,.369,.346,.038);
  box(a,'teal',0,.763,.191,.392,.281,.044);
  star(a,'polished',0,.776,.222,.107,.57,9);
  for(let i=0;i<9;i++)ring(a,'darkMetal',0,.757,-.177-i*.069,.049,.017,0,i%2?PI/2:0,TAU,12).rotation.x=i%2?0:PI/2;
  const hook=group(w.scene,3.093,.898,9.624);
  curve(hook,'polished',[[0,0,0],[0,.154,0],[.05,.244,0],[.16,.275,0],[.265,.241,0],[.307,.137,0],[.307,.024,0]],.047);
  w.circle(3.25,9.624,.246);
  return hook;
}

export function bridges(w){
  const gears=[],decks=[];
  for(const s of [-1,1]){
    const p=group(w.statics,s*2.082,0,3.451);
    box(p,'teal',0,.359,0,.694,.734,.581,.057);
    for(const y of [.102,.712])box(p,'gold',0,y,0,.745,.063,.626);
    const gear=brassWheel(w.scene,s*2.082,.762,3.792,.469);
    gears.push(gear);w.solid(s*2.082,3.55,.866,.798);
    const hinge=group(w.scene,s*1.534,0,0),d=group(hinge);
    // Each half pivots on its own longitudinal bearing. Both wheel crowns
    // are reachable from the street even when the two leaves stand open.
    for(let i=0;i<33;i++)box(d,i%3?'oak':'wood',-s*.764,-.076,-2.957+i*.185,1.521,.143,.177);
    for(let k=0;k<3;k++){
      const x=-s*(.094+k*.664);
      box(d,'walnut',x,-.188,0,.125,.173,6.124);
      if(k!==1)box(d,'gold',x,.011,0,.083,.029,6.118);
      for(let j=0;j<13;j++)ball(d,'antique',x,.027,-2.901+j*.483,.027,.011,.027,7);
    }
    // The rail stays rooted while the deck folds inward above the water.
    for(let n=0;n<5;n++){
      const z=-2.986+n*1.493;
      box(w.statics,'teal',s*1.637,.217,z,.179,1.458,.155);
      ball(w.statics,'gold',s*1.637,.992,z,.079);
      if(n===4)break;
      box(w.statics,'oak',s*1.637,.891,z+.746,.12,.113,1.5);
      for(const f of [0,1])bar(w.statics,'maple',[s*1.638,f?.238:.831,z],[s*1.638,f?.831:.238,z+1.493],.035);
    }
    for(let j=0;j<8;j++){
      const θ=j*PI/4;
      ball(gear,'polished',.334*Math.cos(θ),.334*Math.sin(θ),.066,.016,.016,.022,8);
    }
    const motor=group(w.statics,2.102*s,0,3.37);
    box(motor,'marine',0,.827,0,.397,1.693,.339,.06);
    for(const v of [.242,1.438,1.585])box(motor,'gold',0,v,0,.44,.065,.398);
    for(const z of [-.132,.146])bar(motor,'antique',[0,1.401,z],[-s*.926,2.028,z],.093,.058);
    for(let n=0;n<2;n++){
      const x=-s*.851*n,y=1.448+n*.535;
      cyl(motor,'marine',x,y,.105,.162,.315,.162,20).rotation.x=PI/2;
      cyl(motor,'gold',x,y,.271,.088,.037,.088,20).rotation.x=PI/2;
    }
    batch(gear);
    const cable=group(w.scene);
    for(const dz of [-.132,.15]){
      bar(cable,'darkMetal',[0,0,dz],[0,1,dz+.376],.014);
      for(let k=0;k<6;k++)ball(cable,'antique',0,.1+.143*k,dz+.376*(.1+.143*k),.022,.025,.022,7);
    }
    batch(cable);
    workshop(d);batch(d);decks.push({hinge,cable,s});
  }
  for(const s of [-1,1])w.solid(s*4.23,0,5.54,6.08);
  w.solid(0,0,3.064,6.062);
  const stop=w.blocks.at(-1);
  return (l,r)=>{
    for(let i=0;i<2;i++){
      const u=i?r:l,{hinge,cable,s}=decks[i],θ=u*1.075;
      hinge.rotation.z=-s*θ;
      gears[i].rotation.z=u*(i?1:-1)*2.571;
      const x=(1.534-.394*Math.cos(θ))*s,y=.394*Math.sin(θ);
      const top=1.251*s;
      cable.position.set(x,y,2.932);
      cable.rotation.z=-Math.atan2(top-x,1.951-y);
      cable.scale.y=Math.hypot(top-x,1.951-y);
    }
    stop.disabled=l<.023&&r<.023;
  };
}

export function waitingBench(w){
  const p=group(w.statics,-.217,0,-7.668);
  for(const s of [-1,1]){
    for(const k of [-1,1])bar(p,'marine',[s*1.219,0,k*.272],[s*1.219,.62,k*.192],.061);
    curve(p,'teal',[[s*1.219,.539,.282],[s*1.219,.84,.201],[s*1.219,.831,-.193],[s*1.219,.633,-.258]],.044);
    box(p,'marine',s*1.221,.859,-.263,.082,.874,.118);
  }
  for(let i=0;i<5;i++){
    box(p,'oak',0,.549,.317-i*.146,2.733,.095,.132,.016);
    box(p,'cherry',0,.744+i*.132,-.201,2.724,.113,.101,.016);
    for(const s of [-1,1])ball(p,'gold',s*1.219,.737+i*.132,-.138,.023,.023,.01,6);
  }
  shade(p,0,.015,0,4.149,2.52);
  inscription(p,'末 班 车　·　候 车 处',0,1.58,-.238,2.391,.316);
  w.solid(-.217,-7.668,2.754,.779);
  const boots=group(w.scene,-.217,0,-7.668),photo=group(w.scene,-.217,0,-7.668),letter=group(w.scene,-.217,0,-7.668);
  for(const s of [-1,1]){
    const foot=group(boots,s*.126,.519,.339);
    cyl(foot,'#1b6085',0,-.089,0,.067,.244,.069,12);
    cyl(foot,'#f3b91f',0,-.244,0,.099,.235,.082,12);
    cyl(foot,'#e48120',0,-.138,0,.109,.046,.112,12);
    ball(foot,'#ffbe2c',0,-.341,.058,.091,.089,.166);
    ball(foot,'#9f522d',0,-.394,.061,.098,.038,.168);
  }
  ball(boots,'#f9ab1a',0,.64,.137,.325,.166,.267);
  box(photo,'sheet',.135,.61,.145,.576,.022,.362).rotation.y=.166;
  box(photo,'teal',.135,.626,.145,.493,.007,.287).rotation.y=.166;
  bird(letter,.151,.712,.172,1.23,.853);glow(letter,.182,.849,.257,1.529,'#ffdc74',.46);
  return {boots,letter,photo};
}

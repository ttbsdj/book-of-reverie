import * as T from 'three';
import {group,box,bar,curve,ring,cyl,ball,mat,lit,mesh,grid,star,glow,PI,TAU,batch} from './geometry.js';
import {range} from './motion.js';

// The seaside theatre has an actual hand-cranked model of Xiaoman's train.
// Keep the diorama between the rear breakers and the downstage flats.
const ink='#142c46',scarlet='#c63327',brass='#ffc06b',blue='#146580';
function rollingStock(parent){
  const train=group(parent,1.02,2.16,-9.26);
  const frame=group(train);
  const wheels=[];
  const pane=lit('#ffe4a0',1.4);
  function wheel(x,r){
    const a=group(train,x,r,.212);
    cyl(a,ink,0,0,0,r,.042,r,32).rotation.x=PI*.5;
    ring(a,brass,0,0,.034,r*.86,.014);
    for(let i=0;i<4;i++){
      const dx=Math.cos(i*PI/4)*r*.78,dy=Math.sin(i*PI/4)*r*.78;
      bar(a,'polished',[-dx,-dy,.025],[dx,dy,.025],.012,.012,6);
    }
    ball(a,scarlet,0,0,.047,r*.32,r*.32,.029);
    ball(a,'gold',0,0,.074,r*.166,r*.166,.015);
    batch(a);wheels.push([a,r]);
  }
  for(let i=1;i<=2;i++){
    const x=.32-1.819*i;
    box(frame,ink,x,.662,0,1.676,.756,.271,.04);
    box(frame,blue,x,.653,.142,1.622,.64,.04);
    for(let k=-2;k<=2;k++){
      const xx=x+.303*k;
      box(frame,'gold',xx,.727,.176,.264,.383,.038,.022);
      box(frame,pane,xx,.726,.199,.227,.333,.031,.025);
      if(k===1||k===-2||i===1&&k===0){
        ball(frame,ink,xx,.7,.227,.068,.073,.015);
        ball(frame,ink,xx,.587,.228,.095,.047,.019);
        if(i===2&&k===1)for(const u of [-1,1]){
          const ear=cyl(frame,ink,xx+u*.052,.768,.225,.002,.079,.033,3);
          ear.rotation.z=-u*.333;
        }
      }
    }
    for(const dy of [.393,.963])box(frame,brass,x,dy,.166,1.613,.026,.039);
    box(frame,scarlet,x,1.048,0,1.791,.111,.346,.039);
    box(frame,'gold',x,.271,0,1.866,.058,.322);
    for(const j of [-1,1])wheel(x+j*.544,.174);
  }
  box(frame,scarlet,0,.444,0,1.966,.199,.42,.036);
  box(frame,brass,0,.52,.221,2.06,.047,.028);
  box(frame,scarlet,-.552,.889,0,.713,.81,.329,.055);
  box(frame,ink,-.552,1.348,0,.872,.128,.438,.053);
  box(frame,brass,-.552,1.417,0,.844,.028,.352);
  box(frame,ink,-.555,1.009,.174,.52,.456,.035,.052);
  box(frame,pane,-.555,1.009,.201,.42,.369,.037,.039);
  box(frame,'cherry',-.555,1.009,.243,.034,.381,.028);
  box(frame,blue,.344,.718,0,1.062,.507,.338,.093);
  for(const x of [-.098,.243,.671,.787])box(frame,'gold',x,.727,.165,.043,.422,.062);
  cyl(frame,ink,.464,1.127,0,.144,.397,.095,24);
  cyl(frame,scarlet,.464,1.339,0,.19,.104,.19);
  cyl(frame,'polished',.464,1.397,0,.191,.026);
  bar(frame,scarlet,[.797,.467,.144],[1.19,.044,.144],.043);
  box(frame,'gold',1.05,.073,.144,.338,.051,.062);
  ball(frame,'gold',.882,.788,.063,.132,.159,.172);
  ball(frame,pane,.954,.79,.126,.098,.132,.108);
  glow(frame,.995,.793,.35,.992,'#ffbe50',.72);
  for(let j=-1;j<=1;j++)wheel(j*.56,.215);
  for(let j=0;j<2;j++)star(frame,'polished',-.543+j*.865,.645,.235,.094,.47,5);
  batch(frame);
  const rod=group(train);
  box(rod,'gold',0,0,.287,1.172,.045,.035);
  for(const x of [-.56,0,.56])ball(rod,'polished',x,0,.32,.042,.043,.024);
  batch(rod);
  const steam=Array.from({length:6},()=>ring(train,lit('#ffe6b3',1.26),0,0,0,.079,.008,0,0,TAU,22));
  return (t,wind)=>{
    const progress=.72*Math.sin(t*.43)+wind*1.412;
    const travel=t*.583+progress;
    train.position.x=.774+progress;train.position.y=2.292+.012*Math.sin(travel*15);
    for(const [wheel,r] of wheels)wheel.rotation.z=-travel/r;
    const theta=-travel/.215;
    rod.position.set(.126*Math.cos(theta),.215+.126*Math.sin(theta),0);
    for(const [j,p] of steam.entries()){
      const u=(t*.526+j/6)%1;
      p.position.set(.46-u*.876+u*.147*Math.sin(t*1.875+j),1.414+1.064*u,.02);
      p.scale.setScalar((.35+1.3*u)*Math.sin(PI*u));
    }
  };
}

function medusa(w,x,y,z,size,orange){
  const h=group(w.scene,x,y,z);
  h.scale.setScalar(size);
  // Pleated silk shade on eight thin ribs, edged with paper braid.
  const cap=group(h),body=group(h);
  const contour=(u,v)=>{
    const a=u*TAU,s=v*PI/2,fold=Math.cos(a*12),r=Math.sin(s)*(.591+.016*fold+.022*Math.sin(4*s));
    return [Math.sin(a)*r,.505*Math.cos(s)+.045*fold*v**4,r*Math.cos(a)];
  };
  const paper=mat('#ffffff',{vertexColors:true,roughness:.8,emissive:'#812639',emissiveIntensity:.59,side:T.DoubleSide});
  mesh(cap,grid(120,17,(u,v)=>{
    const col=new T.Color('#ffc8ba').lerp(new T.Color('#f04477'),.72*v+.068*Math.cos(TAU*u*12));
    return [...contour(u,v),u,v,col.toArray()];
  }),paper);
  const trim=lit('#ffedb2',1.2);
  curve(cap,trim,Array.from({length:120},(_,j)=>contour(j/120,1)),.012,132,true);
  for(let i=0;i<12;i++){
    curve(cap,trim,Array.from({length:12},(_,j)=>contour(i/12,j/11)),.0061,18);
    ball(cap,trim,...contour((i+.5)/12,.77),.027);
    ball(cap,trim,...contour(i/12,.621),.023);
  }
  ball(cap,trim,-.153,.365,.37,.063,.032,.029);
  star(cap,trim,0,.226,.562,.072,.31,5);
  cyl(cap,'polished',0,.512,0,.059,.118,.061,14);
  bar(cap,'gold',[0,.512,0],[0,5,0],.006);
  glow(cap,0,.19,0,2.25,'#ff7276',.4);
  for(let i=-3;i<=3;i++){
    const odd=orange&&(i===2||i===3);
    const r=odd?.027:i%2?.019:.012;
    const col=lit(odd?'#ff5519':i%2?'#ffb7ae':'#fff3c2',1.26);
    const pts=Array.from({length:23},(_,j)=>{
      const v=j/22;
      return [i*(.126+v*.037)+Math.sin(9*v+i*1.028)*v*.098,.098-v*(1.38+.213*Math.sin(i*1.84)),.237*Math.cos(i*1.3)+v*.147];
    });
    curve(body,col,pts,r,26);
    ball(body,col,...pts.at(-1),r*1.75,r*2.5,r*1.75,8);
  }
  batch(cap);batch(body);
  return t=>{
    const a=x*8+t*1.012;
    h.position.y=y+.084*Math.sin(a);
    body.rotation.z=.106*Math.sin(a-.5);body.rotation.y=.145*Math.cos(a);
    cap.scale.y=1+.033*Math.sin(a*2);
  };
}
export function theSeaTrain(w){
  const bridge=group(w.statics,0,2.203,-9.221);
  box(bridge,ink,0,0,0,10.6,.129,.49);
  box(bridge,'gold',0,.068,.247,10.67,.04,.043);
  box(bridge,scarlet,0,-.055,.256,10.71,.045,.05);
  for(let j=-4;j<=4;j++){
    const x=j*1.212;
    box(bridge,'marine',x,-.932,0,.162,1.834,.27);
    for(const dir of [-1,1])bar(bridge,'gold',[x,-.568,.133],[x+.409*dir,-.065,.133],.029);
    star(bridge,'gold',x,0,.272,.086,.42,5);
  }
  const drive=rollingStock(w.scene);
  const jelly=[[-3.37,4.032,-8.672,.984],[-1.71,4.72,-8.463,.733],[.271,4.455,-9.03,.63],[2.514,4.681,-8.718,.913]].map((a,i)=>medusa(w,...a,i===3));
  let raisedAt=null;
  w.updates.push((t,dt,s)=>{
    const seated=w.name==='snow'||s.leaf.girl==='seat';
    if(seated)raisedAt??=t;else raisedAt=null;
    drive(t,seated?range(t-raisedAt,0,3.7):0);
    for(const update of jelly)update(t);
  });
}

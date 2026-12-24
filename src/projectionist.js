import * as T from 'three';
import {group,mesh,ball,bar,curve,grid,mat,batch,PI,TAU,V} from './geometry.js';
import {seeded} from './motion.js';

// Back of the pleasant, well-worn sailor sweater is what we mostly see.
// Local forward is +Z. Build sleeves along a bent centreline so that the
// knitted bands continue over the shoulders and down both arms.
export function projectionist(parent){
  const wool=mat('#f3dfbe',{roughness:.96}),blue=mat('#244066',{roughness:.9});
  const skin='#dfa178',salt='#c0af9e',brow='#423344',shoe='#40262a',jeans='#293448';
  const stripes=['#f8e4c0','#f8e4c0','#f8e4c0','#f8e4c0','#f8e4c0','#244066','#244066','#fce2be','#fce2be','#fce2be','#244066','#244066','#f1d8b5','#f1d8b5','#f1d8b5','#f1d8b5'];
  const body=group(parent);
  function sweater(points,widths,depths){
    const path=new T.CatmullRomCurve3(points.map(a=>V(...a)));
    const at=(a,t)=>{const k=t*(a.length-1),i=Math.min(a.length-2,Math.floor(k));return a[i]+(k-i)*(a[i+1]-a[i]);};
    // Tube basis is parallel transported down the curve.
    const frames=path.computeFrenetFrames(64,false);
    const geo=grid(36,64,(u,v)=>{
      const pos=path.getPointAt(v),j=Math.round(v*64);
      const angle=u*TAU,r=1+.008*Math.cos(26*angle);
      const p=pos.addScaledVector(frames.normals[j],Math.cos(angle)*r*at(widths,v))
        .addScaledVector(frames.binormals[j],-Math.sin(angle)*r*at(depths,v));
      const col=new T.Color(stripes[Math.min(15,Math.floor(v*16))]);
      return [p.x,p.y,p.z,u,v,col.toArray()];
    });
    mesh(body,geo,mat('#ffffff',{roughness:.92,vertexColors:true,side:T.DoubleSide}));
  }
  // Torso with a slight lean towards the screen.
  const torso=grid(48,64,(u,v)=>{
    const a=TAU*u,y=.49+v*.537;
    const r=.98+.038*Math.cos(v*16+.65*Math.cos(3*a))+.007*Math.sin(40*a);
    const hem=1-.23*Math.max(0,1-8*v)-.68*Math.pow(v,10);
    const col=new T.Color(stripes[Math.min(15,Math.floor((1-v)*16))]);
    return [.231*Math.sin(a)*r*hem,y+.012*Math.cos(a*2)*v,.018-.08*v+.15*Math.cos(a)*r*hem,u,v,col.toArray()];
  });
  mesh(body,torso,mat('#ffffff',{roughness:.92,vertexColors:true,side:T.DoubleSide}));
  ball(body,wool,0,.56,.012,.216,.09,.153);
  ball(body,wool,0,.952,-.049,.237,.082,.146);
  ball(body,skin,0,1.025,-.04,.082,.106,.075);
  ball(body,wool,0,1.001,-.045,.116,.05,.104);
  for(let i=0;i<32;i++){
    const x=.11*Math.cos(i*TAU/32),z=.093*Math.sin(i*TAU/32);
    bar(body,wool,[x,.991,z-.041],[x*.9,1.031,z*.94-.04],.007);
  }
  for(const s of [-1,1]){
    const x=s*.126;
    bar(body,jeans,[x,.508,.02],[1.3*x,.49,.444],.105,.091,18);
    ball(body,jeans,x*1.3,.49,.444,.092,.092,.097);
    bar(body,jeans,[1.3*x,.49,.44],[1.44*x,.106,.423],.09,.065,16);
    ball(body,shoe,1.45*x,.075,.49,.078,.068,.143);
    ball(body,'#211d2b',1.45*x,.035,.49,.083,.024,.148);
    sweater([[.163*s,.965,-.06],[.256*s,.884,-.049],[.276*s,.67,.038],[.239*s,.64,.197],[.161*s,.615,.296]],
      [.046,.094,.086,.078,.067],[.045,.089,.081,.075,.059]);
    ball(body,wool,.166*s,.62,.299,.066,.065,.071);
    ball(body,skin,.129*s,.608,.354,.061,.033,.073);
    for(let j=0;j<4;j++)ball(body,skin,(.111+j*.015)*s,.59,.39-j*.008,.012,.016,.051-j*.003);
    bar(body,skin,[s*.094,.62,.337],[s*.074,.611,.389],.017,.014);
    const cuff=group(body,s*.184,.63,.286);
    cuff.rotation.y=-s*.68;
    for(let i=0;i<3;i++)ball(cuff,i===1?blue:wool,0,0,-i*.008,.068,.065,.022);
  }
  batch(body);
  const head=group(parent,0,1.17,-.019);
  // A continuous face avoids raised seams on the cheeks at the distance
  // of the next chair. Colour the temples, beard and cheeks on the skin.
  const soft=mat('#ffffff',{vertexColors:true,roughness:.81,side:T.DoubleSide});
  const tint=new T.Color('#edac81'),rose=new T.Color('#ee7653'),beard=new T.Color('#5c4840');
  const ramp=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
  const cheek=(x,y)=>Math.exp(-((x-.073)**2/.00081+(y+.043)**2/.0004));
  function outline(y){
    const r=Math.sqrt(Math.max(0,1-(y/.17)**2)),lower=ramp(-y,.007,.17);
    return [.132*r*(1-.059*lower),.133*r*(1-.084*lower),.042*lower+.007];
  }
  function surface(x,y){
    const [w,d,z]=outline(y);
    return z+Math.sqrt(Math.max(0,1-(x/w)**2))*d+.0046*cheek(Math.abs(x),y);
  }
  mesh(head,grid(140,80,(u,v)=>{
    const a=(u-.5)*TAU,y=.17*Math.sin((v-.5)*PI),[w,d,m]=outline(y);
    const x=w*Math.sin(a),r=Math.abs(x),blush=cheek(r,y)*Math.max(0,Math.cos(a));
    const edge=-.115+.061*ramp(r,.051,.124)+.093*ramp(Math.abs(a),1.1,1.65);
    const col=tint.clone().lerp(rose,.38*blush).lerp(beard,.89*ramp(edge-y,-.017,.018));
    return [x,y,m+d*Math.cos(a)+.0046*blush,u,v,col.toArray()];
  }),soft);
  const traced=(s,dots,lift=.0016)=>dots.map(([x,y])=>[s*x,y,surface(x,y)+lift]);
  for(const s of [-1,1]){
    ball(head,skin,.13*s,-.015,0,.027,.039,.024,22);
    ball(head,'#b97559',.145*s,-.014,.009,.009,.023,.014,17);
    curve(head,brow,traced(s,[[.019,.026],[.038,.035],[.063,.034],[.091,.022]]),.0043,20);
    curve(head,brow,traced(s,[[.029,-.004],[.047,.002],[.066,.001],[.079,-.005]]),.0027,18);
    curve(head,'#b77959',traced(s,[[.077,-.006],[.089,-.007],[.095,-.009]]),.0012,10);
    curve(head,'#bb7d5b',traced(s,[[.044,-.017],[.063,-.017],[.078,-.013]]),.00115,12);
    const x=s*.048-.004;
    ball(head,'#392839',x,-.004,surface(x,-.004)+.001,.0057,.007,.0042,13);
    ball(head,'#ffeaca',x-.001,-.003,surface(x,-.003)+.005,.0015,.0014,.0015,9);
    mesh(head,grid(26,8,(u,v)=>{
      const x=s*(.002+u*.048),y=-.055-.021*u*u-.017*Math.sin(PI*(.17+u*.83))*v;
      const col=new T.Color('#483531').lerp(new T.Color('#a49385'),.073+.18*u+.079*Math.sin(u*54));
      return [x,y,surface(x,y)+.002+.0048*Math.sin(PI*v),u,v,col.toArray()];
    }),soft);
  }
  ball(head,'#e9a078',0,-.024,.139,.012,.026,.011,19);
  ball(head,'#e59973',0,-.038,.148,.017,.016,.016,21);
  curve(head,'#824939',traced(1,[[-.04,-.074],[-.017,-.084],[0,-.085],[.022,-.083],[.04,-.073]]),.0027,27);
  const rand=seeded(75);
  // A single wavy hair cap, with a receding hairline and grayer temples.
  // Tapered arcs follow the crown, instead of separate clumps at the fringe.
  function scalp(u,v,lift=0){
    const a=u*TAU-PI,theta=.012+v*(1.796-.58*Math.cos(a)+.094*Math.sin(3*a)+.052*Math.sin(7*a)+.034*Math.cos(11*a));
    const phi=a+.66*(1-v)+.193*Math.sin(6.83*v+.7*Math.sin(a*4));
    const wave=.0048*Math.sin(16*a+9*v)+.002*Math.cos(33*a-7*v);
    const r=Math.sin(theta)*(.154+wave+lift),t=Math.cos(theta);
    const silver=Math.max(0,.12+.21*Math.sin(a)**2+.095*Math.sin(22*a)+.064*Math.cos(11*a+v*6)+.26*v**3);
    const col=new T.Color('#363038').lerp(new T.Color('#b2a196'),silver);
    return [r*Math.sin(phi),.022+(.178+lift)*t+.009*Math.sin(3*a)*v,r*Math.cos(phi)-.009,u,v,col.toArray()];
  }
  mesh(head,grid(128,44,scalp),mat('#ffffff',{roughness:.72,vertexColors:true,side:T.DoubleSide}));
  for(let j=0;j<52;j++){
    const u=j/52,top=.08+rand()*.35,color=j%5===1?salt:j%3?'#514a49':'#8f8380';
    const points=Array.from({length:13},(_,k)=>scalp(u+.003*Math.sin(k*.6+j),top+(1-top)*k/12,.0014).slice(0,3));
    curve(head,color,points,j%5===1?.001:.0018,16,false,4);
  }
  for(const s of [-1,1]){
    const gold='#875a35';
    bar(head,gold,[s*.096,.006,.116],[s*.137,.004,.016],.0024);
    const points=Array.from({length:25},(_,k)=>{
      const a=k*PI/12,x=.052+.041*Math.cos(a);
      return [x*s,-.002+.032*Math.sin(a),.153-.48*(x-.037)];
    });
    curve(head,gold,points,.00245,24,true,6);
  }
  bar(head,'#805839',[-.013,.001,.163],[.013,.001,.163],.0037);
  batch(head);
  return (time,turned)=>{
    const breathe=.0021*Math.sin(time*1.78);
    head.rotation.set(-.028+.008*Math.sin(.95*time),-.058-.62*turned+.015*Math.cos(time*.78),.018+.12*turned,'YXZ');
    head.position.y=1.17+breathe;head.position.x=-turned*.051;
    body.scale.y=1+breathe;
  };
}

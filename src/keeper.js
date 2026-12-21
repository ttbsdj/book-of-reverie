import {PI,TAU,group,mat,lit,ball,bar,curve,ring,star,glow,batch,noCast,cyl} from './geometry.js';
import {damp,clamp} from './motion.js';

// 栗羽 · a tawny owl with a teal field scarf, one golden monocle and a
// leaf-shaped pen. Its two eyes blink independently of the head swivel.
export function keeper(w){
  const x=.92,z=11.67,y=w.terrain(x,z),base=group(w.statics,x,y,z);
  const perch=group(w.scene,x,y+1.063,z,-.34);
  const body=group(perch),head=group(perch,0,.611,.005),face=group(head);
  const down='#fff0c7',tawny='#a3502a',wing='#64372b',rust='#c57639',cheek='#efbc73';
  const teal='#246c6d',quill='#53bda7',feet='#e79c44',eyes=[],wings=[];
  const eyeGold=mat('#ffb239',{roughness:.3,emissive:'#ffb732',emissiveIntensity:.23});
  const ink=mat('#181726',{roughness:.17});
  const white=lit('#fff5ca',1.7);
  bar(base,w.bark,[-.114,-.1,-.074],[.038,.91,.015],.151,.113);
  bar(base,w.bark,[-.083,.41,-.045],[.373,.965,0],.071,.046);
  bar(base,'walnut',[-.517,.93,-.083],[.556,.93,.045],.092,.068,14);
  for(const i of [-1,1])cyl(base,'antique',i*.419,.926,i*.052,.084,.063,.084).rotation.z=PI/2;
  ball(body,tawny,0,.312,0,.328,.361,.264,24);
  ball(body,down,0,.259,.075,.249,.246,.223,24);
  for(let j=0;j<3;j++){
    for(let i=-1;i<=1;i++){
      const u=i*.087+(j%2?.025:0);
      const v=.237-j*.066;
      const depth=.075+.224*Math.sqrt(1-(u/.25)**2-((v-.26)/.248)**2);
      for(const s of [-1,1])ball(body,cheek,u+.011*s,v,depth,.01,.023,.006,8).rotation.z=.72*s;
    }
  }
  for(const side of [-1,1]){
    const spread=group(perch,.274*side,.28,.012,side*.26);
    wings.push({spread,side});
    ball(spread,wing,0,0,0,.103,.243,.164,16).rotation.x=.41;
    for(let i=0;i<4;i++){
      const vane=ball(spread,i%2?rust:tawny,.033*side,.008+.02*i,.114-i*.045,.062,.193,.045,12);
      vane.rotation.x=.314;vane.rotation.z=.147*side;
    }
    for(let i=-1;i<=1;i++){
      ball(body,feet,.124*side+.038*i,-.031,.033,.029,.048,.092,10).rotation.x=-.18;
      ball(body,wing,.124*side+.038*i,-.061,.097,.017,.023,.036,8).rotation.x=.29;
    }
  }
  const s=ring(body,teal,0,.42,0,.266,.087,PI/2);s.scale.set(1,.88,1);
  const fold=ring(body,quill,0,.378,0,.299,.019,PI/2);fold.scale.set(1,.935,1);
  for(const i of [0,1]){
    const tail=ball(body,i?teal:quill,-.19-.076*i,.232+.041*i,.196,.06,.179,.027);
    tail.rotation.z=-.296-.22*i;
  }
  ring(body,'polished',-.082,.354,.323,.061,.009);
  star(body,'gold',-.082,.354,.336,.057,.375,4,.012);
  ball(face,tawny,0,0,0,.394,.296,.318,32);
  for(const side of [-1,1]){
    const u=side*.156;
    for(let j=0;j<3;j++){
      const tuft=ball(face,j===0?wing:j===1?rust:cheek,(.284-j*.042)*side,.171+j*.013, .018+j*.021,.071,.157,.049);
      tuft.rotation.z=-side*(.699+j*.099);
    }
    ball(face,cheek,u,-.039,.202,.221,.213,.143,24);
    ball(face,down,u,-.03,.222,.203,.187,.144,24);
    const eye=group(head,u,-.013,.339);
    eyes.push(eye);
    ball(eye,wing,0,0,0,.121,.131,.059,22);
    ball(eye,eyeGold,0,.002,.011,.111,.118,.061,22);
    ball(eye,ink,0,.009,.033,.079,.091,.061,22);
    ball(eye,white,-.026,.054,.082,.023,.026,.012,12);
    ball(eye,white,.041,-.027,.082,.009,.009,.005,10);
    for(let i=0;i<3;i++){
      const line=ball(face,cheek,(.229+i*.026)*side,-.129+i*.009,.34-.012*i,.013,.034,.01,8);
      line.rotation.z=-side*.67;
    }
    ball(face,down,side*.108,.136,.277,.138,.035,.056,16).rotation.z=side*.23;
  }
  const bill=ball(face,feet,0,-.086,.358,.048,.083,.052,18);
  bill.rotation.x=.38;
  ball(face,wing,0,-.131,.361,.027,.052,.024,14).rotation.x=.31;
  ring(face,'gold',.156,-.013,.408,.138,.009);
  curve(face,'antique',[[.291,-.014,.408],[.349,-.061,.36],[.354,-.228,.212],[.301,-.316,.121]],.005,13);
  const plume=group(face,-.239,.183,.051);
  plume.rotation.z=.653;
  bar(plume,'antique',[0,0,0],[0,.334,0],.011,.003);
  for(let i=0;i<7;i++)for(const side of [-1,1]){
    const a=(1-.092*i);
    const f=ball(plume,i>4?cheek:i%2?quill:teal,.029*side*a,.106+i*.035,0,.023*a,.066*a,.008,10);
    f.rotation.z=-side*.51;
  }
  for(const o of [body,face,...eyes,...wings.map(o=>o.spread)]){batch(o);noCast(o);}
  const beacon=glow(perch,-.41,1.004,.07,.62,'#ffcb74',.57,'twinkle');
  w.circle(x,z,.351);
  w.item('keeper',x,y+1.533,z,.94,1.266,.898,2.77);
  let yaw=perch.rotation.y,travel=0,cover=0;
  const ox=8.12,oz=-3.5,oy=w.terrain(ox,oz)+.93;
  const outpost=group(w.statics,ox,oy,oz);
  bar(outpost,w.bark,[.99,-1.152,-.35],[.56,-.073,-.094],.151,.079);
  bar(outpost,w.bark,[.56,-.073,-.094],[-.63,-.119,.128],.091,.04);
  bar(outpost,w.bark,[.675,-.36,-.129],[.963,.204,-.12],.085,.021);
  for(let i=0;i<7;i++){
    ball(outpost,i%2?'#8eb65b':'#528f57',.97+.19*Math.cos(i*2.5),.228+i*.029,-.1+.145*Math.sin(i*2.5),.147,.049,.103).rotation.z=Math.cos(i)*.64;
  }
  w.returnKeeper=()=>{travel=cover=0;perch.position.set(x,y+1.063,z);};
  w.keeperHome=()=>travel<.05;
  w.watch=cam=>{yaw=Math.atan2(cam.position.x-x,cam.position.z-z);};
  w.tickKeeper=(t,dt,state)=>{
    const guest=w.guest;
    const aim=guest?.watch;
    travel=clamp(travel+dt*(aim?.55:-.684),0,1);
    const f=travel*travel*(3-2*travel),fly=Math.sin(Math.PI*travel);
    perch.position.set(x+(ox-x)*f+2.07*fly,y+1.063+(oy-y-1.063)*f+3.02*fly,z+(oz-z)*f);
    const d=(aim?f>.87?.112:2.76:yaw)-perch.rotation.y;
    const sleepy=f>.89?guest?.yawn||0:0;
    cover=damp(cover,f>.946&&guest?.blocked?1:0,4.77,dt);
    for(const {spread,side} of wings){
      spread.position.set(side*(.274-.141*cover+.237*fly),.28+.31*cover+.092*fly,.012+.409*cover);
      spread.rotation.set(-.277*cover,side*(.26-.358*cover),side*(fly*(1.62+.965*Math.sin(17*t))+.479*cover));
      spread.scale.y=1+fly*.85;
    }
    perch.rotation.y+=damp(0,Math.atan2(Math.sin(d),Math.cos(d)),3.2,dt);
    const swivel=Math.atan2(Math.sin(d),Math.cos(d));
    head.rotation.y=clamp(swivel,-.86,.86)+.059*Math.sin(t*1.28);
    head.rotation.z=.487*cover+.184*sleepy+(w.earTilt||0)+.052*Math.sin(t*1.6)+.172*Math.pow(Math.max(0,Math.cos(.941*t)),11);
    head.rotation.x=.06+.066*f-.317*sleepy+.074*Math.sin(t*2.022);
    const rise=.013*Math.sin(t*2.9);
    head.position.y=.61+rise;body.scale.y=1+rise*1.64;
    const blink=Math.max(.064,1-Math.max(0,Math.cos(t*1.73))**173);
    eyes.forEach(e=>e.scale.y=f>.9?Math.max(.055,1-Math.max(cover,sleepy)):blink);
    beacon.visible=!state.feather;beacon.material.opacity=.46+.36*Math.sin(3.11*t);
  };
  w.updates.push(w.tickKeeper);
}

export function crystalSeal(anchor,index){
  const seal=group(anchor);
  for(const side of [-1,1]){
    const g=group(seal,0,0,0,side*.667);
    ring(g,'antique',0,0,0,.422,.013);
    for(let j=0;j<4;j++){
      const a=j*TAU/4;
      star(g,'gold',Math.sin(a)*.419,Math.cos(a)*.419,0,.059,.41,4,.015);
    }
  }
  ring(seal,'polished',0,0,0,.39,.012,PI/2);
  noCast(seal);
  let released=false,progress=0;
  return {
    sync(s){released=!!(s.unsealed&(1<<index));progress=released?1:0;},
    tick(t,dt,s){
      if(s.unsealed&(1<<index))released=true;
      progress=released?Math.min(1,progress+dt*1.74):0;
      seal.visible=progress<1;
      seal.rotation.set(.265*Math.sin(t),.411*t+index+progress*3.73,.124*Math.cos(t*1.16));
      seal.scale.setScalar(progress<.42?1+.65*progress:1.27*(1-progress)/.58);
      return progress;
    }
  };
}

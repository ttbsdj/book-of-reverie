import {createBook} from './magic.js';
import {PI,TAU,V,group,mat,lit,bar,ball,box,cyl,ring,star,curve,batch,noCast,tex} from './geometry.js';
import {damp,range} from './motion.js';
import {inscription,gameLine} from './scenery.js';
import {click,hand,forSeal,needFeather,sealed} from './quest.js';
import {grove} from './grove-progress.js';

const {sin,cos,hypot}=Math;
export function waterMill(q){
  const w=q.w,p=w.statics;
  const book=createBook(w.scene);book.root.visible=false;
  const jewel=w.pieces[0],home=jewel.anchor.position.clone(),spring=V(-4.478,1.941,8.566);
  let running=0,grab=-50,pour=-50,nextSplash=0,landing=false;
  const oak=mat('#d8ad76',{map:tex.bark});
  const wheel=group(w.scene,-4.94,1.22,8.23);
  for(const side of [-1,1]){
    const z=.266*side;
    for(const r of [.194,.76,.875]){
      ring(wheel,'walnut',0,0,z,r,r<.3?.063:.051);
      ring(wheel,'antique',0,0,z+.043*side,r,.015);
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      bar(wheel,'oak',[0,0,z],[sin(a)*.93,cos(a)*.93,z],.05,.061);
      ball(wheel,'polished',sin(a)*.76,cos(a)*.76,z+.056*side,.031);
      if(side===1)box(wheel,'oak',sin(a)*.845,cos(a)*.845,0,.066,.234,.61,.013).rotation.z=-a;
    }
    const at=8.23+side*.42;
    for(const arm of [-1,1])bar(p,oak,[-4.94,1.29,at],[-4.94+arm*.59,.05,at],.082,.094);
    ring(p,'antique',-4.94,1.22,at,.117,.032);
  }
  cyl(wheel,'gold',0,0,0,.093,1.15,.093).rotation.x=PI/2;
  star(wheel,'gold',0,0,.33,.171,.46,8);
  batch(wheel);noCast(wheel);
  w.solid(-4.94,8.23,1.97,.88);

  const ledge=2.065;
  for(const x of [-3.91,-2.1,-1.06]){
    for(const side of [-1,1]){
      const z=8.23+side*.265;
      box(p,'walnut',x,1.02,z,.105,2.11,.107);
      box(p,'antique',x,1.71,z,.14,.136,.14);
      bar(p,'oak',[x,1.53,z],[x+(x<-2?.32:-.32),ledge-.04,z],.056);
    }
  }
  for(const [x,l] of [[-3.98,.7],[-1.55,1.42]]){
    box(p,oak,x,ledge-.06,8.23,l,.117,.597);
    for(const sign of [-1,1])box(p,'oak',x,ledge+.079,8.23+sign*.252,l,.164,.063);
  }
  w.solid(-2.56,8.23,3.36,.59);
  const flow=lit('#82eafa',1.27,{transparent:true,opacity:.68});
  const froth=lit('#ccfffe',1.54);
  box(p,flow,-1.54,ledge+.055,8.23,1.4,.064,.413);
  for(let i=0;i<4;i++)cyl(p,i&1?'antique':'oak',-.935,2.064+i*.095,8.23,.246,.104,.228);
  const spill=group(w.scene),fixed=group(w.scene);
  box(fixed,flow,-3.279,ledge+.05,8.23,2.075,.064,.419);
  for(let i=0;i<7;i++){
    const z=8.063+i*.056;
    curve(fixed,flow,[[-4.2,2.12,z],[-4.39,2.099,z],[-4.52,1.993,z],[-4.59,1.7,z]],.038);
    curve(spill,flow,[[-2.201,2.125,z],[-2.375,2.076,z],[-2.5,1.75,z],[-2.537,.037,z]],.029);
  }
  ball(p,mat('#4ea8a5',{roughness:.19,metalness:.36}),-2.54,.04,8.21,.547,.102,.485);
  const drops=Array.from({length:40},(_,i)=>ball(w.scene,i%4?flow:froth,0,0,0,.016+i%4*.004,.05,.023,6));

  const gate=group(w.scene,-1.568,1.36,8.657);
  ring(gate,'antique',0,0,0,.345,.035);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    bar(gate,'gold',[0,0,0],[sin(a)*.413,cos(a)*.413,0],.018);
    ball(gate,'oak',sin(a)*.403,cos(a)*.403,0,.061);
  }
  cyl(gate,'walnut',0,0,-.111,.09,.34).rotation.x=PI/2;
  ring(gate,'polished',0,0,.059,.153,.026,0,0,PI*1.48);
  inscription(p,'月 泉 水 闸',-1.568,.746,8.68,.94,.25);
  const balance=group(w.scene,-1.216,1.681,8.721);
  bar(p,'gold',[-1.206,1.986,8.422],[-1.216,1.984,8.721],.018);
  bar(balance,'antique',[0,.64,0],[0,.09,0],.008);
  ring(balance,'polished',0,0,0,.111,.031,0,0,PI*1.37).rotation.z=.644;
  star(balance,lit('#bdf7ff',1.65),.048,.017,.017,.046);
  const shutter=box(w.scene,'marine',-1.562,2.37,8.23,.11,.38,.564);
  const wood=group(w.scene),post=group(p,-1.365,.04,10.345,.31);
  for(const i of [-1,1])box(post,oak,i*.456,.603,0,.092,1.34,.092);
  box(wood,'oak',0,0,0,1.36,.598,.089,.018);
  for(const i of [-1,1])box(wood,'walnut',0,.257*i,-.089,1.36,.058,.135,.012);
  inscription(wood,['水车维修中　请勿触碰任何设施','尤其禁止拆卸本告示牌！'],0,0,.046,1.301,.536,0,{ink:'#fff2be',paper:'#66321c',trim:'#ffcc77'});
  for(const side of [-1,1])for(let j=0;j<3;j++){
    box(wood,'walnut',.104*j-.086,side*(.161-.032*j),-.046,.97-.184*j,.012,.004);
  }
  for(const i of [-1,1])bar(wood,'gold',[i*.62,-.202,-.051],[i*.62,.202,-.051],.016);
  const followUp=group(w.scene,-1.365,.95,10.36,.31);
  box(followUp,'walnut',0,0,0,1.07,.28,.075,.014);
  inscription(followUp,'请归还上一块告示牌',0,0,.041,1.032,.241);
  w.solid(-1.365,10.345,1.12,.18);
  const warn=g=>gameLine(g,'水车维修中','请勿触碰任何设施。尤其禁止拆卸本告示牌！');
  q.bind('plank',[-1.365,1.047,10.36],[1.387,.66,.459,2.56],s=>!sealed(s,0)?click('看小告示'):hand('取下告示牌'),(g,key)=>{
    if(!sealed(g.state,0))return gameLine(g,'追加告示','请归还上一块告示牌。落款处画了一张气鼓鼓的脸。');
    if(key==='click')return warn(g);
    if(!needFeather(g)&&g.change('plank')){
      grab=g.time;g.audio.play('take');gameLine(g,'一块有凹槽的木板','背面钉着两根木条，好像刚从什么地方拆下来。');
    }
  },s=>!grove(s).plank);
  q.both('plank');
  const look=g=>gameLine(g,'断开的水槽','断口边上有两道深色的水痕。原来的槽板好像是被人拆走的。');
  q.on('gem0',forSeal(0,click('查看停转的水车')),g=>gameLine(g,'晨露','树桩上的星环是空的，水车里面倒有一点蓝光。木槽里的水却全洒在地上了。'),()=>!landing);
  q.bind('trough',[-2.941,2.066,8.23],[1.412,.609,.708,3.21],s=>grove(s).plank?hand('嵌入有凹槽的木板'):click('检查水槽'),g=>{
    if(!sealed(g.state,0))return gameLine(g,'水槽','朝下的字被水汽泡得有点发皱。');
    if(g.change('mend')){
      pour=g.time;landing=true;book.turn(pour+.624);
      g.audio.play('splash');g.audio.play('end');gameLine(g,'魔法书','……我就知道他们不该把告示写在木板上。');
    }else look(g);
  });
  q.bind('sluice',[-1.568,1.36,8.657],[1.01,1.08,.328,2.72],s=>click(sealed(s,0)?'转动水闸':grove(s).quiet?'打开月泉水闸':'关闭月泉水闸'),g=>{
    if(!g.change('sluice'))return gameLine(g,'月泉水闸','闸轮锈住了。要是能先让水车转起来，或许能把它带松。');
    g.audio.play('door');gameLine(g,'月泉水闸',grove(g.state).quiet?'水车渐渐停了。远处的水声也消失了。':'水轮带着林子深处的泉眼重新转动起来。');
  });
  q.resets.push(s=>{
    running=+(!sealed(s,0)&&!grove(s).quiet);grab=pour=-50;nextSplash=0;landing=false;
    jewel.anchor.position.copy(home);book.root.visible=false;
  });
  q.frames.push(({state:s,cam,time:t,audio,opts},dt)=>{
    const v=grove(s),repaired=!sealed(s,0);
    const age=t-pour,fly=range(age,.14,.99);
    // The empty armillary cage is visible from the trail. The crystal itself
    // rides the water over the lip of the wheel before landing in the cage.
    landing=age<.85;
    jewel.gem.visible=repaired;
    jewel.anchor.position.lerpVectors(spring,home,fly);
    jewel.anchor.position.y+=sin(fly*PI)*.518;
    jewel.anchor.scale.setScalar(repaired?(.47+.53*fly):1);
    if(!repaired)jewel.anchor.position.copy(home);
    book.root.visible=age<3.874&&!(s.shards&1);
    if(book.root.visible){
      const enter=range(age,.018,.472),exit=range(age,3.27,3.85);
      const half=.341*Math.tan(cam.fov*PI/360);
      book.root.position.set(.753*half*cam.aspect,-half*(.265+(1-enter+exit)*.95),-.341)
        .applyQuaternion(cam.quaternion).add(cam.position);
      book.root.quaternion.copy(cam.quaternion);book.root.rotateY(-.411);book.root.rotateX(-.166);book.root.rotateZ(-.087);
      book.root.scale.setScalar(half*.625*enter*(1-exit)*Math.min(1,cam.aspect*.79));
      book.tick(t,{open:enter,talk:.942,magic:.529,bob:+opts.motion});
    }
    // A pulse at each paddle carries all the way to the second spring.
    const nearWheel=1-range(hypot(cam.position.x+4.13,cam.position.z-8.36),2.9,8.665);
    const nearPool=1-range(hypot(cam.position.x+6.68,cam.position.z+14.02),2.8,7.51);
    if(!v.quiet&&(nearWheel||nearPool)&&audio.ctx&&audio.ctx.currentTime>nextSplash){
      nextSplash=audio.ctx.currentTime+(repaired?.367:.461);
      const power=Math.max(nearWheel,nearPool*.576);
      audio.noise(1481,1.52,.046*power);audio.noise(3431,.76,.041*power,.14);
      if(repaired)audio.tone(138,.06,.172,.026*power,'sine',.014,.64);
    }
    running=damp(running,+(repaired&&!v.quiet),2.18,dt);
    wheel.rotation.z+=dt*running*1.46;
    balance.position.y=1.659+.097*sin(4*wheel.rotation.z);
    shutter.position.y=damp(shutter.position.y,v.quiet?2.17:2.47,5,dt);
    gate.rotation.z=damp(gate.rotation.z,v.quiet?3.92:0,3.5,dt);
    fixed.visible=repaired&&!v.quiet;spill.visible=!repaired;
    followUp.visible=repaired;
    if(repaired){
      wood.scale.setScalar(1);wood.position.set(-2.948,ledge-.041,8.23);
      wood.rotation.set(PI/2,0,0);
    }else if(v.plank){
      const half=.234*Math.tan(cam.fov*PI/360);
      wood.position.set(-half*Math.min(1.17,cam.aspect*.68),-half*.82,-.234).applyQuaternion(cam.quaternion).add(cam.position);
      wood.scale.setScalar(half*.813*Math.min(1,cam.aspect));
      const flip=opts.motion?range(t-grab,.087,.627):1;
      wood.quaternion.copy(cam.quaternion);wood.rotateX(-.398);wood.rotateY(PI*flip+.15);wood.rotateZ(-.14);
    }else{
      wood.position.set(-1.365,1.047,10.425);wood.rotation.set(0,.31,0);wood.scale.setScalar(1);
    }
    drops.forEach((d,i)=>{
      d.visible=!v.quiet;
      const u=(t*(repaired?1.79:1.16)+i*.842)%1;
      d.position.set((repaired?-4.51:-2.55)+sin(124*i)*(.08+u*.21),repaired?1.96-u*u*1.64:2.05-u*u*2,8.23+.25*cos(i*5.26));
    });
  });
}

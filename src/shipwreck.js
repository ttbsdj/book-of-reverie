import * as T from 'three';
import {V,PI,TAU,tex,lit,mat,mesh,group,box,grid,bar,curve,cyl,ring,lathe,star,ball,plane,glow,batch,noCast} from './geometry.js';
import {range,damp,clamp,seeded,mix} from './motion.js';
import {sea,cleared} from './sea-progress.js';
import {airVolume,conchPort,passage,fire,aqua,lagoon,indigo} from './sea-world.js';
import {note,inscription,gameLine,track} from './scenery.js';
import {hand,click} from './quest.js';

const {sin,cos,abs,atan2,hypot}=Math;
const beam=z=>2.635-.391*range(z,3.51,5.85)-2.516*(1-range(z,-6.539,-3.06));
const high=5.77,low=-6.42;
const hull=m=>mat(m,{map:tex.wood,roughness:.733,side:T.DoubleSide});
function sailingShip(parent){
  const g=group(parent),R=seeded(3718);
  const deck=[hull('#bd8454'),hull('#99653b'),hull('#7e5235')];
  for(let j=0;j<37;j++){
    const z=low+(j+.5)*.33,r=beam(z);
    box(g,deck[Math.floor(R()*3)],0,-.074,z,2*r,.139,.324,.009);
    for(const sign of [-1,1])cyl(g,'antique',sign*r*.821,0,z,.014,.008,.014,5);
  }
  for(const sign of [-1,1]){
    mesh(g,grid(56,10,(u,v)=>{
      const z=mix(low,high,u),x=beam(z)*(1-.726*v*v);
      return [sign*x,.15-1.976*v,z,8*u,1.186*v];
    }),hull('#644331'));
    for(let j=0;j<8;j++){
      const pts=Array.from({length:21},(_,i)=>{
        const z=mix(low,high,i/20),v=j/8;
        return [sign*beam(z)*(1.003-.726*v*v),.149-1.976*v,z];
      });
      curve(g,j%3?'walnut':'antique',pts,j%3?.021:.039,38);
    }
    for(let i=0;i<13;i++){
      const z=low+1.004*i;
      if(sign<0&&i>5&&i<9)continue;
      const x=sign*beam(z);
      bar(g,'walnut',[x,-.061,z],[x,.67,z],.046,.052,9);
      ball(g,'gold',x,.706,z,.066);
      if(i!==12&&(i!==5||sign>0)){
        for(const h of [.318,.629])bar(g,'oak',[x,h,z],[sign*beam(z+1.004),h,z+1.004],.038);
      }
      if(i%2===0&&i>2){
        cyl(g,'marine',x*.954,-.529,z,.158,.111).rotation.z=PI/2;
        ring(g,'antique',x*.978,-.529,z,.175,.028,0,PI/2);
      }
    }
  }
  box(g,'walnut',0,-.686,5.764,4.409,1.45,.189);
  for(let i=0;i<9;i++)box(g,'oak',0,.035+i*.034,5.547+i*.061,4.397,.068,.092);
  for(const sign of [-1,1]){
    const x=sign*1.884;
    for(let j=0;j<4;j++)box(g,'oak',x,.108*j,.368+j*.239,.436,.103,.264);
  }
  const mast=group(g,1.491,0,-1.369);
  bar(mast,'walnut',[0,0,0],[.473,7.396,-.379],.153,.086,14);
  for(let i=0;i<4;i++)cyl(mast,'gold',.048*i,.761*i,0,.184,.08,.183,13);
  bar(mast,'oak',[-2.613,6.486,.117],[2.864,6.18,-.669],.073,.082);
  for(const side of [-1,1]){
    curve(mast,'antique',[[.41,6.984,-.387],[side*1.733,4.216,-.423],[side*2.323-1.493,.635,-1.683]],.027,24);
    curve(mast,'walnut',[[.468,7.199,-.331],[-.545,3.876,side*3.148],[-1.39,.569,side*5.058]],.023,24);
  }
  for(let i=0;i<10;i++){
    const torn=R()*.775+(i===1||i===7?1.14:0);
    mesh(mast,grid(5,15,(u,v)=>{
      const a=(i+u)*.1;
      const drop=v*(3.945-torn+.167*sin(u*PI*2)+.131*sin(u*PI*4));
      return [-2.613+5.47*a+.166*sin(v*PI),6.447-.263*a-drop,.101-.772*a-.562*sin(v*2.421)-.192*v*cos(a*13)];
    }),mat(i%3?'#ddc590':'#276172',{map:tex.cloth,roughness:.93,side:T.DoubleSide}));
  }
  star(mast,fire,.47,7.49,-.396,.232,.48,7);
  const cabin=group(g,1.182,.048,4.336);
  box(cabin,'walnut',0,1.156,.976,2.322,2.36,.102);
  for(const side of [-1,1]){
    for(const k of [-1,1]){
      const b=group(cabin,side*1.052,0,k*.963);
      cyl(b,'cherry',0,1.136,0,.092,2.239,.105,12);
      for(const h of [.074,.772,2.098])cyl(b,'gold',0,h,0,.118,.054);
    }
    box(cabin,'walnut',side*1.052,.458,0,.109,.914,1.987);
    box(cabin,mat('#67c1bd',{transparent:true,opacity:.278,depthWrite:false}),side*1.052,1.527,0,.049,1.357,1.881);
    for(let j=-2;j<=2;j++)box(cabin,'gold',side*1.052,1.621,j*.327,.063,1.35,.035);
  }
  // A real aperture, not an opaque roof over the moving treasure.
  for(const side of [-1,1]){
    box(cabin,'marine',side*1.151,2.325,0,.361,.209,2.322,.038);
    box(cabin,'marine',0,2.325,side*.948,2.078,.209,.457,.037);
    for(const y of [2.232,2.422]){
      box(cabin,'gold',side*1.308,y,0,.063,.04,2.369);
      box(cabin,'gold',0,y,side*1.155,2.659,.04,.06,.014);
    }
  }
  inscription(cabin,'船 长 室',0,2.124,-1.168,1.386,.376,PI);
  for(let i=0;i<3;i++)ring(cabin,'antique',.582*i-.582,1.457,.827,.204,.026);
  for(let i=0;i<3;i++){
    const p=group(g,-1.346+1.206*i,.072,-4.165);
    cyl(p,'walnut',0,.472,0,.344,.942,.403,12);
    for(const y of [.112,.782])ring(p,'antique',0,y,0,.398,.034,PI/2);
  }
  // A varnished brass runnel and a positive stop at both ends.
  for(const s of [-1,1])box(g,'gold',-.708+s*.237,.061,.133,.064,.104,7.446);
  for(const z of [-3.531,3.809])box(g,'antique',-.708,.19,z,.619,.312,.13,.014);
  return noCast(batch(g));
}

// A hinged gangway follows the deck, so the first visit needs no jump
// or instant change in eye height when the player approaches from below.
const land=-6.375,rail=-2.628,gangZ=.147;
function gangway(w){
  const root=group(w.scene,land,.017,gangZ);
  const length=rail-land;
  for(const d of [-1,1]){
    box(root,'walnut',length/2,-.064,d*.619,length,.188,.118);
    box(root,'antique',length/2,.047,d*.691,length,.079,.055);
  }
  for(let i=0;i<17;i++){
    const u=(i+.5)/17;
    box(root,i%2?'cherry':'oak',length*u,-.034,0,length/17-.011,.097,1.351);
    for(const d of [-1,1])ball(root,'polished',u*length,.017,.562*d,.027,.01,.023,6);
  }
  noCast(batch(root));
  return h=>{
    root.rotation.z=Math.atan2(h,length);root.scale.x=Math.hypot(h,length)/length;
  };
}

function shipName(boat){
  const badge=group(boat,0,-.581,5.882);
  const base=group(badge);
  box(base,'antique',0,0,0,3.667,.894,.172,.05);
  inscription(base,'潮　汐　号',0,0,.094,3.524,.781,0,{paper:'#102d3c',ink:'#ffe7a4',trim:'#efbd71'});
  for(const s of [-1,1]){
    ball(base,fire,s*1.523,.001,.123,.068,.07,.025);
    glow(base,s*1.478,.013,.177,1.12,'#ffbc57',.725);
    const side=group(boat,2.501*s,-.669,-.416,s*PI/2);
    side.rotation.order='YXZ';
    side.rotation.x=-.342;
    box(side,'antique',0,0,0,2.36,.554,.193,.035);
    inscription(side,'潮　汐　号',0,0,.117,2.268,.498,0,{paper:'#102d3c',ink:'#ffe7a4'});
    badge.attach(side);
  }
  noCast(batch(badge));
  return badge;
}

// Flooding first lifts the cork runners, then the chest slides past
// the open skylight. All transforms are local to the tilting ship.
function salvage(q,craft,chest,cabinAir,cabinChest){
  const rope=group(chest),cork=mat('#ce9254',{map:tex.wood});
  for(const i of [-1,1]){
    box(chest,cork,0,-.031,.339*i,1.561,.167,.212,.062);
    for(const k of [-1,1])box(chest,'antique',k*.493,-.026,.339*i,.098,.185,.225,.032);
    curve(rope,'#dfae62',[[.441+i*.025,.007,-.466],[.441+i*.025,.991,-.468],[.441+i*.025,1.071,-.269],
      [.441+i*.025,1.088,.287],[.441+i*.025,1.029,.478],[.441+i*.025,.021,.472]],.026,22);
    ring(rope,'#f1b365',.439+.094*i,.608,.518,.087,.027).rotation.y=.445*i;
    bar(rope,'#f3c665',[.439,.602,.502],[.439+.114*i,.408,.525],.023);
  }
  ball(rope,'cherry',.436,.608,.53,.074);
  const line=cyl(craft,'#c39155',.653,.216,4.764,.033,1,.032,7);
  const anchor=group(craft,1.156,0,4.345);
  // A polished track runs at an angle along the back wall.
  bar(anchor,'oak',[-1,.684,.682],[.801,2.304,.682],.165,.148,7);
  bar(anchor,'gold',[-.947,.667,.542],[.824,2.221,.542],.019);
  for(let j=0;j<7;j++)ball(anchor,'polished',-.94+.281*j,.687+.251*j,.542,.032);
  const hatch=group(craft,2.098,2.389,4.317);
  box(hatch,'#126777',-.944,0,0,1.902,.127,1.404,.035);
  for(let j=-2;j<=2;j++)box(hatch,'oak',-.944,-.064,.257*j,1.894,.033,.221,.016);
  for(const i of [-1,1])box(hatch,'gold',-.944+.74*i,-.09,0,.051,.243,1.409);
  ring(hatch,'antique',-.994,-.094,0,.436,.023,PI/2);
  const lever=group(hatch,-.943,-.116,-.579);
  box(lever,'antique',0,-.128,0,.138,.316,.116,.027);
  ring(lever,'polished',0,-.286,-.046,.138,.023);
  ball(lever,fire,0,-.286,-.046,.054);
  const cup=group(craft,1.941,.271,3.709);
  lathe(cup,cork,0,0,0,[[0,.009],[.139,.01],[.157,.246],[.128,.249],[.117,.063],[0,.064]]);
  ring(cup,'gold',0,.201,0,.156,.014,PI/2);
  ring(cup,'oak',.15,.132,0,.093,.022);
  for(const g of [rope,hatch,cup,anchor]){batch(g);noCast(g);}
  const knot=q.bind('knot',[.717,2.3,3.809],[.461,.498,.297,2.959],hand('浸湿的绳结'),g=>{
    if(cabinAir.water>.216||sea(g.state).air!=='cabin')return gameLine(g,'打结的绳子','大木箱一直向上扯着，绳子绷得太紧了。');
    if(g.change('untie')){g.audio.play('take');note(g,'绳圈松开，滑进了地板缝里。');}
  },s=>sea(s).plate&&!sea(s).rope);
  const catchId=q.bind('skylight',[1.157,3.523,3.772],[.883,.605,.757,3.171],hand('天窗的锁扣'),g=>{
    if(cabinAir.water>.216||sea(g.state).air!=='cabin')return gameLine(g,'卡扣','外面的水压紧紧顶着窗扇。');
    if(g.change('unlatch')){g.audio.play('door');note(g,'天窗向上翻开了。');}
  },s=>sea(s).plate&&!sea(s).hatch);
  q.labels.set('skylight','天窗');q.labels.set('knot','绳结');
  let float=0,wet=0;
  q.resets.push(s=>{float=+sea(s).drift;wet=1;hatch.rotation.z=sea(s).hatch?-1.723:0;});
  q.frames.push((g,dt)=>{
    const a=sea(g.state),t=g.time;
    const water=range(cabinAir.water,.206,.824);
    hatch.rotation.z=damp(hatch.rotation.z,a.hatch?-1.723:0,4.778,dt);
    rope.visible=line.visible=!a.rope;
    const h=range(water,.026,.616);
    cup.position.y=.16+h*1.679+.08*h*sin(t*2.574);
    cup.rotation.z=.273*h*cos(t*3.25);
    const slack=(a.rope?.93:.267)*water;
    // Once the current has lifted the crate past the catch, quick
    // valve changes must not leave it stranded inside the skylight.
    if(a.drift&&(float>0||water>.36||a.air==='cabin'))float=clamp(float+dt/(g.opts.motion?4.37:1.59),0,1);
    const up=range(float,0,.429),across=range(float,.429,.713),settle=range(float,.717,1);
    const bounce=water*(.045*sin(t*3.871)+.017*sin(t*7.742));
    const loose=a.drift?slack*(1-up)+up*3.104-2.714*settle:slack;
    chest.position.set(across*2.031,.123+loose+bounce*(1-settle),-.241*across);
    chest.rotation.z=.042*sin(t*2.34)*water*(1-settle)+.115*sin(across*PI);
    line.position.y=chest.position.y*.5;line.scale.y=chest.position.y+.05;
    if(a.plate&&!a.drift&&water>.933&&wet<=.933&&g.time>1){
      if(a.rope)g.audio.play('lock');
      else if(!a.hatch)g.audio.play('punch');
    }
    wet=water;
    for(const [item,o,v] of [[knot,rope,[.437,.604,.519]],[catchId,hatch,[-.943,-.366,-.621]],[cabinChest,chest,[0,.549,.21]]])
      track(item,...o.localToWorld(V(...v)).toArray());
  });
  return ()=>float>=.986;
}

export function shipwreck(q){
  const w=q.w,p=w.statics;
  passage(q,'court',0,0,10.471,PI);
  q.spawn=c=>{c.position.set(-5.107,2.873,7.459);c.lookAt(-.862,2.314,.228);};
  const diary=group(p,-4.893,0,3.416,-.184);
  lathe(diary,'marine',0,0,0,[[.614,0],[.619,.163],[.378,.29],[.341,1.026],[.659,1.182],[0,1.21]],12);
  const journal=group(diary,0,1.449,0);
  journal.rotation.x=-.891;
  for(const s of [-1,1]){
    const leaf=group(journal,.313*s,0,0,-s*.184);
    box(leaf,'cherry',0,0,0,.646,.816,.093,.024);
    box(leaf,'sheet',0,0,.048,.61,.765,.076,.01);
    for(let i=-3;i<=3;i++)box(leaf,'walnut',0,i*.074,.095,.423+.045*cos(i),.012,.004);
  }
  inscription(diary,'航 海 日 志',0,1.009,.489,1.074,.317);
  w.circle(-4.893,3.416,.641);
  q.bind('logbook',[-4.893,1.479,3.416],[1.427,1.346,1.22,3.316],click('翻阅航海日志'),g=>{
    g.change('readLog');g.audio.play('page');
    gameLine(g,'船长日记　·　最后一行','「只要这艘船上还有一滴海水，我就绝不会离开。」旁边画着一颗铁球和一只能升降的天平。',8.46);
  });

  const craft=group(w.scene);sailingShip(craft);
  const ramp=gangway(w),name=shipName(craft);
  let elev=1.566,angle=-.104,z=-3.229,speed=0,opened=-50,buoyancy=0;
  const inactive=lit('#563620');
  cyl(craft,'gold',-.708,.074,3.373,.458,.112,.454,32);
  const plate=ring(craft,inactive,-.708,.14,3.373,.369,.049,PI/2);
  const iron=ball(craft,mat('#3a4653',{roughness:.26,metalness:.628}),-.707,.394,z,.367,.367,.367,32);
  for(const a of [0,PI/2])ring(iron,'gold',0,0,0,.987,.035,0,a);
  const block=group(craft,-.708,.097,-2.808);
  box(block,'cherry',0,.159,.126,.792,.281,.297,.038).rotation.x=.33;
  for(const x of [-.294,.294])bar(block,'antique',[x,.04,.377],[x,.297,-.014],.031);
  const cabin=group(craft,1.156,.145,4.367,PI);
  const chest=group(cabin,0,.04,0);
  box(chest,'cherry',0,.356,0,1.436,.714,.868,.071);
  for(const x of [-.528,.528])box(chest,'gold',x,.373,0,.077,.766,.924,.021);
  const cover=group(chest,0,.724,-.416);
  box(cover,'teal',0,.147,.416,1.491,.359,.894,.091);
  for(const s of [-1,1])box(cover,'gold',.529*s,.156,.407,.077,.401,.965,.028);
  box(cover,'antique',0,.032,.903,.24,.233,.063);
  const pass=group(chest,0,.873,.023);
  inscription(pass,'潮　汐　号',0,0,0,1.242,.447,0,{paper:'#ffe7a1',ink:'#173a50',trim:'#ad6f32'});
  glow(pass,0,0,-.081,1.961,'#ffcf68',.652);
  const hatch=group(craft,.15,.051,3.282);
  for(let i=0;i<10;i++)bar(hatch,'walnut',[.225*i,0,0],[.225*i,2.17,0],.057);
  for(const y of [.684,1.67])box(hatch,'antique',1.018,y,0,2.019,.083,.142);
  const vents=[];
  for(const [id,xx,zz,lab] of [['bow',-1.76,-2.098,'船首'],['stern',-1.763,2.546,'船尾'],['cabin',1.86,2.706,'船长室']]){
    const port=conchPort(q,id,xx,1.56,zz,lab,(a,b)=>{
      if(id==='stern'&&!b.flooded)return '船尾困住的气泡冲出了舱底。木板在慢慢下沉。';
      if(id==='cabin'&&a.air==='cabin')return '海水退去了。木酒杯从头顶慢慢落了下来。';
      if(id==='bow'&&a.air==='bow')return '船头抬了起来。看看铜轨上的铁球会往哪里滚。';
      if(id==='cabin'&&a.drift&&!b.drift)return '酒杯轻轻浮起来。底下绑着软木的箱子也在动！';
      if(id==='cabin'&&b.air==='cabin')return a.rope?'咚。软木箱撞到了头顶的斜梁。':'绳子一下子绷直了。';
      return a.air===id?'气泡托起一头，船的重心变了。':'海水重新灌入舱底。';
    },xx<0?-1.045:1.967);
    vents.push({...port,xx,zz});
  }
  airVolume(q,'stern',-1.09,3.464,1.311,2.013,5.333);
  airVolume(q,'bow',0,-3.469,2.447,2.69,5.333);
  const cabinAir=airVolume(q,'cabin',1.172,4.351,1.647,1.763,7.431);
  const restraint=q.bind('wedge',[-.705,1.42,-2.716],[1.12,1.131,1.351,3.081],hand('拔掉铁球前的木楔'),g=>{
    if(g.change('freeBall')){
      g.audio.play('punch');gameLine(g,'铜轨','铁球松了。铜轨的另一端，是一只和它一般大的托盘。');
    }
  },s=>!sea(s).free);
  const receiver=q.bind('dish',[-.707,1.62,3.373],[1.041,.727,1.119,2.551],click('查看铜盘'),g=>gameLine(g,'铜盘',sea(g.state).plate?'铁球压住了锁栓。':'只差一点重量，船长室的栅门就会缩回甲板。'));
  const cabinChest=q.bind('chest',[1.156,2.383,4.302],[.961,1.046,.529,3.49],click('航海箱'),g=>{
    const a=sea(g.state);
    if(cleared(a))return gameLine(g,'船名铭牌','潮汐号。归港，永不离港。');
    if(!a.diary)return gameLine(g,'航海箱','锁孔边放着一支笔，笔杆的图案和船旁那本日记一样。');
    if(!a.plate)return gameLine(g,'栅门','铁栓还卡在甲板里。');
    if(!a.drift){
      if(a.air!=='cabin'||cabinAir.water>.237)return gameLine(g,'航海箱','水里有个箱子正一下一下碰着木梁。旁边漂着一只杯子。');
      return gameLine(g,'航海箱',!a.rope?'绳结松了些。绑在箱底的两条软木，和酒杯上是一样的纹理。':
        !a.hatch?'箱子太沉了。梁上有一条磨亮的斜痕，一直通到天窗。':'木箱抬不起来。那只小酒杯刚才是怎么飘到顶上的？');
    }
    if(!onDeck())return note(g,'木箱还在上浮。');
    if(g.change('captain')){
      g.audio.play('end');opened=g.time;
      gameLine(g,'归港之灯','船浮起来了。看，船身上写着「潮汐号」……和那列火车同一个名字。',7.576);
    }
  },(s,p)=>sea(s).drift||p.pos.z<3.997&&abs(p.pos.x-1.17)<1.18);
  const onDeck=salvage(q,craft,chest,cabinAir,cabinChest);
  Object.assign(q.names,{wedge:'铜轨上的木楔',dish:'铜盘',logbook:'航海日志'});
  // The low barrel row and cabin all travel with the hull.
  w.circle(1.568,-1.476,.261);
  const structure=[];
  const wall=(...args)=>{w.solid(...args);structure.push(w.blocks.at(-1));};
  wall(1.181,5.266,2.176,.234);
  for(const x of [.112,2.244])wall(x,4.211,.171,2.145);
  wall(1.155,4.235,1.511,1.094);
  wall(1.142,3.195,2.073,.118);
  const gate=structure.at(-1);
  w.solid(-.131,-4.171,3.144,.798);
  const barrels=w.blocks.at(-1);
  function updatePose(s,dt){
    const a=sea(s);
    const stern=a.air==='stern'||!a.flooded,bow=a.air==='bow';
    const f=Number(bow)-Number(stern);
    buoyancy=damp(buoyancy,cleared(a)?1:0,1.28,dt);
    angle=damp(angle,cleared(a)?.045:f*.203,1.811,dt);
    elev=damp(elev,mix(1.521+.526*(Number(bow)+Number(stern)),3.829,buoyancy),1.91,dt);
    ramp(elev-gangZ*Math.tan(angle));
    craft.position.y=elev;craft.rotation.x=angle;
    craft.updateMatrixWorld(true);
    for(const {p,item,xx,zz} of vents){
      p.position.copy(craft.localToWorld(V(xx,0,zz)));
      p.rotation.x=angle;p.rotation.order='XYZ';
      track(item,p.position.x,p.position.y+1.079,p.position.z);
    }
    for(const [item,l] of [[restraint,[-.708,.373,-2.899]],[receiver,[-.708,.187,3.373]]])
      track(item,...craft.localToWorld(V(...l)).toArray());
  }
  const deckAt=(x,z)=>z>low&&z<high&&abs(x)<beam(z)+.031;
  const rampAt=(x,z)=>x>=land&&x<=rail+.155&&abs(z-gangZ)<=.706;
  const floorAt=(x,z)=>deckAt(x,z)?elev-z*Math.tan(angle):
    rampAt(x,z)?(elev-gangZ*Math.tan(angle))*clamp((x-land)/(rail-land),0,1):0;
  q.deck=(g,dt)=>{
    const p=g.pilot.pos,old=floorAt(p.x,p.z),riding=old>0&&abs(p.y-1.62-old)<.201;
    updatePose(g.state,dt);
    let floor=floorAt(p.x,p.z);
    if(riding&&abs(g.pilot.velocity.y)<.17)p.y=floor+1.62;
    const overRoof=p.y>elev-4.19*Math.tan(angle)+3.634;
    for(const b of structure)b.disabled=overRoof;
    structure[3].disabled=overRoof||sea(g.state).drift;
    gate.disabled=overRoof||sea(g.state).plate;
    barrels.disabled=p.y>elev+4.171*Math.tan(angle)+2.322;
    if(overRoof&&abs(p.x-1.182)<1.271&&abs(p.z-4.27)<1.165)floor+=2.499;
    return floor;
  };
  w.constrain=p=>{
    if(deckAt(p.x,p.z)&&p.y-1.62<floorAt(p.x,p.z)-.391){
      // A swimmer facing the hull has to rise above its gunwale or
      // approach on the sloping gangway on the port side.
      const r=beam(p.z)+.043,edge=r-abs(p.x);
      if(p.z-low<edge)p.z=low-.008;
      else if(high-p.z<edge)p.z=high+.008;
      else p.x=(p.x<0?-1:1)*r;
    }
    if(rampAt(p.x,p.z)&&p.y-1.62<floorAt(p.x,p.z)-.383){
      p.z=gangZ+(p.z<gangZ?-.713:.713);
    }
  };
  q.resets.push(s=>{
    buoyancy=Number(cleared(sea(s)));updatePose(s,10);speed=0;opened=-50;z=sea(s).plate?3.373:-3.229;
    hatch.position.y=sea(s).plate?-2.269:.051;
    cover.rotation.x=cleared(sea(s))?-1.725:0;
  });
  q.frames.push((g,dt)=>{
    const a=sea(g.state);
    if(a.free&&!a.plate){
      // Acceleration of a rolling solid sphere, projected along the keel.
      speed+=5/7*9.81*sin(angle)*dt;
      speed*=Math.exp(-.215*dt);
      z+=speed*dt;
      if(z< -3.229){z=-3.229;speed=0;}
      if(z>=3.347){
        z=3.373;speed=0;
        if(g.change('weigh')){g.audio.play('door');note(g,'铁球压下铜盘，船长室的栅门缩回了甲板。',4.47);}
      }
    }
    iron.position.z=z;iron.rotation.x=z/.367;block.visible=!a.free;
    plate.material.color.set(a.plate?'#93ffdf':'#844f32');
    name.visible=cleared(a)&&g.time-opened>.627;
    name.scale.setScalar(.001+.999*range(g.time-opened,.572,1.831));
    hatch.position.y=damp(hatch.position.y,a.plate?-2.269:.051,3.92,dt);
    cover.rotation.x=damp(cover.rotation.x,cleared(a)?-1.725:0,4.24,dt);
    pass.visible=cleared(a);pass.position.y=.511+.801*range(g.time-opened,.167,1.213)+.056*sin(g.time*1.665);
  });
  q.labels.set('wedge','铁球');q.labels.set('dish','铜盘');

}

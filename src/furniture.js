import * as T from 'three';
import { PI,TAU,V,mat,mats,tex,lit,group,mesh,box,plane,ball,cyl,lathe,ring,bar,curve,star,grid,shade,glow,batch,noCast,point } from './geometry.js';
import { seeded, mix } from './motion.js';
import { X, Z, WX } from './architecture.js';
import { frame, knob, leg, vase, pot, vine, candle, bookStack, volumes, mug, armillary, deskLamp, plate, bouquet } from './props.js';

const R=seeded(678);
export const APPLE=[-.775,1.016,-2.642], DISH=[2.051,.852,.333];
export const BOOK_AT=[.734,1.495,-2.848];

function pillow(p,x,y,z,w,h,d,m,angle) {
  // Slightly overstuffed pillows with gathered edges and a piped seam.
  const g=group(p,x,y,z,angle);
  const pos=(u,v,s)=>{
    const a=u*2-1,b=v*2-1;
    const poof=Math.max(0,(1-a*a)*(1-b*b))**.34;
    const crease=(Math.sin(a*14)+Math.sin(b*26))*.012*(1-poof);
    return [a*w/2*(1-.1*(1-b*b)),s*(poof*h*.5+crease),-b*d/2*(1-.13*(1-a*a))];
  };
  for (const side of [-1,1]) mesh(g,grid(24,14,(u,v)=>pos(side===1?u:1-u,v,side)),m);
  const seam=[];
  for(let j=0;j<12;j++)seam.push(pos(j/12,0,1));
  for(let j=0;j<8;j++)seam.push(pos(1,j/8,1));
  for(let j=0;j<12;j++)seam.push(pos(1-j/12,1,1));
  for(let j=0;j<8;j++)seam.push(pos(0,1-j/8,1));
  curve(g,'#e5c085',seam,.008,64,true);
  return g;
}
function bed(world) {
  const p=world.statics,g=group(p,-2.31,0,2.123);
  world.solid(-2.31,2.123,2.134,2.793);
  shade(g,0,.002,0,3.92,4.41,.86);
  box(g,'walnut',0,.349,0,2.036,.28,2.691,.036);
  box(g,'cherry',0,.455,0,2.108,.113,2.731,.023);
  box(g,'sheet',0,.579,0,2.029,.262,2.682,.094);
  for (const k of [-1,1]){
    for(const j of [-1,1]){
      const h=j>0?1.42:.51, x=(j>0?1.016:.937)*k;
      lathe(g,'walnut',x,0,j*1.31,[[.079,0],[.083,.069],[.072,.102],[.067,h*.72],[.087,h*.86],[.09,h*.91],[.069,h]],16);
      cyl(g,'gold',x,h*.93,j*1.31,.087,.027);
      ball(g,'oak',x,h,j*1.31,.094);
      ball(g,'gold',x,h+.081,j*1.31,.039);
      shade(g,x,.002,j*1.31,.55,.55,.64);
    }
    box(g,'walnut',0,.436,1.316*k,2.056,.31,.092,.025);
    box(g,'maple',0,.509,1.316*k,2.093,.028,.129,.008);
  }
  box(g,'walnut',0,.957,1.324,2.034,.757,.125,.045);
  box(g,'cherry',0,1.012,1.265,1.878,.558,.08,.043);
  box(g,'teal',0,1.038,1.213,1.76,.41,.054,.03);
  for(const i of [-3,-2,-1,0,1,2,3])star(g,'gold',i*.227,1.091,1.176,i===0?.121:.052,.225,i===0?8:4,.014);
  const edge=Array.from({length:25},(_,i)=>[-1.01+i*.084,1.319+Math.sin(i*PI/24)*.146,1.323]);
  curve(g,'walnut',edge,.078,32);curve(g,'antique',edge.map(([x,y,z])=>[x,y+.058,z-.04]),.018,32);
  pillow(g,-.471,.822,.91,.98,.278,.64,'sheet',.018).rotation.x=-.165;
  pillow(g,.473,.827,.912,.98,.271,.637,'sheet',-.1).rotation.x=-.124;
  pillow(g,.678,.902,.709,.55,.21,.51,'night',.18).rotation.x=-.42;
  const duvet=(u,v)=>{
    const a=(u-.5)*2;
    const edge=Math.max(0,Math.abs(a)-.77)/.23;
    const fold=Math.max(0,.152-v)/.152;
    const x=a*1.307-Math.sign(a)*edge**1.45*.219;
    const z=.598-v*2.325+Math.cos(a*6.5)*.026+Math.sin(2*v*PI+a*12)*.017;
    const wave=.026*Math.sin(3*x+z*4.6)+.014*Math.cos(17*x+z*4.7)+.01*Math.cos(x*23+Math.cos(z*5));
    const toe=Math.max(0,(v-.873)/.127);
    const drop=Math.pow(edge,1.6)*.401;
    const y=.791+.019*Math.sin(v*17)+wave-drop-(.456-.62*drop)*Math.pow(toe,1.42)+.05*fold;
    return [x,y,z+toe*.229,u,v];
  };
  mesh(g,grid(56,55,(u,v)=>duvet(u,v)),'quilt');
  for(let k=0;k<2;k++)curve(g,'gold',Array.from({length:28},(_,i)=>duvet(k,i/27).slice(0,3)),.007,28);
  const throwMat=mat('#efe4c7',{map:tex.cloth,side:T.DoubleSide});
  mesh(g,grid(45,8,(u,v)=>{
    const [x,y,z]=duvet(u,.126*v);
    return [x,y+.019+Math.sin(v*PI)*.044,z+.011,u,v];
  }),throwMat);
  world.item('bed',-2.31,.573,2.067,2.17,1.03,2.72,2.37);
  frame(p,-2.30,2.404,Z-.069,2.037,1.073,'sky',PI);
  for(const side of [-1,1]){
    const far=side<0;
    const x=-2.31+side*1.508;
    const stand=group(p,x,0,2.954,PI);
    world.solid(x,2.954,.756,.735);
    nightstand(stand);
    if(far){ vase(stand,0,.763,.018,.81,'teal'); }
    else {
      world.toggleLamp=deskLamp(stand,.043,.758,-.088,1.02,true);
      world.lampLight=point(world.scene,0xffb95d,1.7,3.6,x,1.3,2.765);
      world.item('lamp',x,1.107,2.992,.47,.74,.51,2.34);
      bookStack(stand,-.095,.76,.165,.72,2);
    }
  }
}
function nightstand(g) {
  shade(g,0,.001,0,1.37,1.174,.66);
  for(const i of [-1,1])for(const j of [-1,1])leg(g,i*.269, j*.231,.24,.054);
  box(g,'walnut',0,.419,0,.669,.52,.61,.025);
  for(let i=0;i<2;i++){
    box(g,'cherry',0,.306+i*.238,.313,.612,.206,.036,.013);
    box(g,'wood',0,.306+i*.238,.336,.521,.145,.023,.01);
    knob(g,0,.306+i*.238,.359,.83);
  }
  box(g,'oak',0,.702,0,.774,.109,.717,.022);
  box(g,'antique',0,.652,0,.739,.019,.674,.009);
}

function desk(world) {
  const p=world.statics, g=group(p,WX,0,-2.995);
  world.solid(WX,-2.995,2.881,1.078);
  shade(g,0,.004,0,4.39,2.285,.79);
  for(const i of [-1,1])for(const j of [-1,1])leg(g,i*1.254,j*.381,.84,.073);
  for(const k of [-1,1])box(g,'walnut',k*1.25,.25,0,.086,.066,.777,.009);
  box(g,'walnut',0,.673,0,2.618,.257,.899,.021);
  box(g,'oak',0,.562,0,2.675,.029,.933,.006);
  box(g,'antique',0,.803,0,2.825,.043,1.024,.011);
  box(g,'oak',0,.862,0,2.894,.099,1.071,.021);
  for(let j=0;j<3;j++){
    const x=(j-1)*.814;
    box(g,'cherry',x,.676,.459,.774,.182,.056,.014);
    box(g,'wood',x,.676,.491,.701,.128,.026,.008);
    knob(g,x,.676,.522);
  }
  // A writing blotter, an ink bottle, quill and letters.
  box(g,'marine',-.254,.917,.125,.989,.013,.683,.007);
  for(const k of [-1,1]) {
    box(g,'gold',-.254,.925,.125+.317*k,.946,.002,.006);
    box(g,'gold',-.254+.473*k,.925,.125,.006,.002,.635);
  }
  const letter=group(g,-.237,.929,.184,.112);
  box(letter,'sheet',0,.001,0,.377,.006,.262);
  box(letter,'#e0c594',0,.005,0,.317,.001,.044);
  cyl(letter,'#ae3537',.024,.011,.009,.043,.008,.042,12);
  star(letter,'gold',.024,.016,.009,.026,.33,4,.003).rotation.x=-PI/2;
  const ink=group(g,-.624,.929,-.035);
  lathe(ink,'ink',0,0,0,[[0,0],[.076,0],[.081,.016],[.078,.089],[.041,.104],[.041,.137],[.03,.143]],10);
  cyl(ink,'gold',0,.126,0,.049,.012);
  bar(ink,'gold',[0,.108,0],[-.11,.525,-.026],.006);
  leafQuill(ink);
  const n=bookStack(g,-1.074,.916,.177,.941,3);
  candle(g,-1.084,.919+n,.171,.794);
  const globe=armillary(g,-.782,.914,-.219,1.15);
  world.item('globe',WX-.782,1.329,-3.212,.585,.752,.555,2.478);
  pot(g,1.126,.913,-.194,.886,'flowers','teal');
  bookStack(g,1.125,.913,.216,.722,2);
  // Brass-rimmed mat under the quest apple.
  cyl(g,'cherry',.495,.914,.353,.221,.008,.216,40);
  ring(g,'gold',.495,.919,.353,.20,.0038,PI/2);
  world.item('apple',APPLE[0],1.061,APPLE[2],.376,.338,.365,2.12);
  world.item('note',WX-.237,.942,-2.811,.432,.12,.297,2.032);
  world.scene.attach(globe);world.globe=globe;
  noCast(batch(globe));
  world.globeSpeed=0;
  world.updates.push((t,dt)=>{
    globe.rotation.y+=world.globeSpeed*dt;
    world.globeSpeed*=Math.exp(-1.02*dt);
  });
  const chair=group(p,-2.319,0,-1.91,.638);
  world.circle(-2.319,-1.91,.437);
  for(const i of [-1,1])for(const j of [-1,1]){
    leg(chair,i*.248,j*.228,.493,.046);
    if(j===1)bar(chair,'walnut',[i*.248,.391,.228],[i*.246,1.031,.298],.034);
  }
  box(chair,'cherry',0,.468,0,.628,.10,.579,.044);
  box(chair,'red',0,.538,0,.594,.106,.554,.051);
  for(const k of [.77,.96])box(chair,'oak',0,k,.283,.595,.114,.065,.022);
  for(const x of [-.16,0,.16])bar(chair,'cherry',[x,.538,.228],[x,.965,.291],.015);
  shade(chair,0,.002,0,1.156,1.116,.54);
}
function leafQuill(g) {
  const feather=mat('#a9dee1',{side:T.DoubleSide});
  mesh(g,grid(2,18,(u,v)=>{
    const w=Math.sin(v*PI)**.7*(.094-.012*Math.sin(v*34));
    return [-.043-.074*v+w*(u-.5),.25+v*.295+(u-.5)*.024,-.025+Math.cos(v*PI)*.015];
  }),feather);
}
function teaTable(world) {
  const g=group(world.statics,2.256,0,.286);
  world.circle(2.256,.286,.744);
  shade(g,0,.003,0,2.02,2.002,.68);
  lathe(g,'walnut',0,0,0,[[0,.021],[.383,.021],[.392,.043],[.381,.073],[.264,.107],[.231,.155],[.144,.17],[.124,.219],[.153,.264],[.133,.328],[.083,.371],[.084,.588],[.144,.641],[.167,.699],[.398,.743],[.561,.779]],36);
  for(const [h,r] of [[.161,.194],[.31,.143],[.58,.094],[.712,.264]])ring(g,'gold',0,h,0,r,.014,PI/2);
  cyl(g,'walnut',0,.774,0,.663,.085,.602,56);
  cyl(g,'gold',0,.81,0,.746,.019,.715,64);
  cyl(g,'oak',0,.835,0,.744,.031,.749,64);
  ring(g,'maple',0,.85,0,.715,.009,PI/2,0,TAU,64);
  const runner=group(g,.366,0,0,-.14);
  const runnerMat=mat('#ac4231',{map:tex.cloth,side:T.DoubleSide});
  mesh(runner,grid(14,38,(u,v)=>{
    const x=(u-.5)*.443, edge=Math.sqrt(.744**2-(x+.366)**2);
    const a=v*2-1, drape=Math.max(0,(Math.abs(a)-.71)/.29);
    return [x,.856-.377*drape**1.42,Math.sign(a)*(edge*Math.min(1,Math.abs(a)/.71)+.017*drape)];
  }),runnerMat);
  for(const k of [-1,1]) {
    box(runner,'gold',k*.188,.858,0,.008,.002,k===1?.966:1.404);
    for(let i=0;i<11;i++){
      const x=(i-5)*.039;
      const edge=Math.sqrt(.744**2-(x+.366)**2);
      bar(runner,'maple',[x,.494,edge*k],[x,.413-.036*R(),edge*k+.02*k],.005);
    }
  }
  plate(g,DISH[0]-2.256,DISH[1],DISH[2]-.286);
  mug(g,.363,.86,.228,.935);
  vase(g,.361,.86,-.25,.715,'teal',true);
  world.item('plate',DISH[0],.927,DISH[2],.696,.24,.681,2.154);
  world.item('mug',2.612,.956,.513,.292,.247,.307,2.178);
}
function lectern(world){
  const [x,,z]=BOOK_AT,g=group(world.statics,x,0,z);
  world.circle(x,z,.372);
  shade(g,0,.003,0,1.201,1.17,.71);
  lathe(g,'walnut',0,0,0,[[0,.015],[.336,.015],[.341,.048],[.285,.095],[.182,.107],[.144,.166],[.069,.25],[.072,.718],[.099,.771],[.151,.857],[.257,.921],[0,.925]],8);
  for(const h of [.112,.258,.719,.796])cyl(g,'gold',0,h,0,h===.112?.171:.098,.028,undefined,8);
  const top=group(g,0,.946,0);top.rotation.x=.228;
  box(top,'walnut',0,0,0,.734,.071,.544,.02);
  box(top,'teal',0,.039,0,.71,.024,.525,.009);
  box(top,'gold',0,.077,.239,.723,.074,.035,.01);
  star(top,'gold',0,.054,0,.179,.33,8,.009).rotation.x=-PI/2;
  world.item('journal',x,1.378,z,.829,.93,.63,2.326);
}
function bookcase(p,x,z,yaw,w=1.89) {
  const g=group(p,x,0,z,yaw);
  shade(g,0,.003,.084,w*1.84,1.44,.84);
  box(g,'dark',0,1.352,-.192,w,2.697,.079,.012);
  for(const k of [-1,1]){
    box(g,'walnut',(w/2-.063)*k,1.38,0,.126,2.68,.447,.01);
    box(g,'cherry',(w/2-.063)*k,1.38,.197,.073,2.68,.122,.012);
    for(const h of [.63,2.554])box(g,'antique',(w/2-.063)*k,h,.209,.144,.092,.115);
  }
  for(let i=0;i<2;i++){
    const cx=(i?1:-1)*(w/4-.055);
    box(g,'walnut',cx,.351,.034,w*.5-.148,.507,.41,.011);
    box(g,'cherry',cx,.351,.245,w*.5-.198,.427,.037,.012);
    box(g,'walnut',cx,.351,.269,w*.5-.271,.335,.024,.009);
    knob(g,cx*.406,.391,.303);
  }
  const shelves=[.066,.662,1.149,1.635,2.12,2.615];
  for(let i=0;i<shelves.length;i++){
    const y=shelves[i];
    box(g,'oak',0,y,0,w,.073,.503,.009);
    box(g,'cherry',0,y-.022,.241,w,.041,.043,.005);
    if(i===0 || i===5)continue;
    const available=w-.277;
    if(i===2||i===4) {
      const s=i===2?-1:1;
      volumes(g,.274*s,y+.041,0,available-.587,1.126);
      if(i===2)vase(g,s*(-w*.5+.401),y+.041,0,.865,'teal',false);
      else bookStack(g,s*(-w*.5+.408),y+.041,0,.943,4);
    }else volumes(g,0,y+.041,0,available,1.15);
  }
  box(g,'walnut',0,2.697,0,w+.162,.11,.608,.014);
  box(g,'antique',0,2.645,.009,w+.091,.031,.559,.009);
  pot(g,-w*.289,2.751,.006,.907,'leaf','teal');
  vine(g,-w*.372,2.793,.334,.886);
  bookStack(g,w*.202,2.76,0,1.266,2);
}
function readingChair(world) {
  const g=group(world.statics,-3.418,0,-.365,PI/2-.332);
  world.circle(-3.418,-.365,.685);
  shade(g,0,.004,0,2.38,1.979,.85);
  for(const x of [-.435,.435])for(const z of [-.336,.336])leg(g,x,z,.313,.064);
  box(g,'walnut',0,.286,0,1.155,.169,.918,.068);
  box(g,mat('#a24a35','cloth'),0,.707,-.337,1.13,1.131,.303,.141).rotation.x=-.125;
  box(g,mat('#dc9252','cloth'),0,.467,.014,.997,.266,.874,.127);
  for(const k of [-1,1]){
    box(g,'red',k*.519,.607,.036,.239,.672,.97,.108);
    box(g,'cherry',k*.521,.769,.087,.244,.075,.903,.027);
  }
  const s=pillow(g,.023,.819,-.048,.691,.252,.566,'night',.11);s.rotation.x=-1.318;
  const ribbon=group(g,-.102,.606,.219,-.38);
  box(ribbon,'sheet',0,0,0,.119,.006,.413,.002);
  box(ribbon,'teal',0,.004,0,.104,.003,.391);
  for(const x of [-.044,.044])box(ribbon,'gold',x,.007,0,.004,.002,.387);
  for(let i=0;i<3;i++)star(ribbon,'gold',0,.008,.019+.047*i,.021,.33,4,.002).rotation.x=-PI/2;
  bar(ribbon,'gold',[0,.009,.17],[0,.008,.267],.004);
  bar(ribbon,'gold',[0,.008,.267],[0,-.115,.281],.004,.014);
  ball(ribbon,'teal',0,-.025,.272,.017);
  world.item('chair',-3.418,.61,-.365,1.24,1.2,1.236,2.1);
}
function wardrobe(world) {
  const g=group(world.statics,3.052,0,3.135,PI);
  world.solid(3.052,3.135,1.739,.926);
  shade(g,0,.002,.012,2.963,1.89,.72);
  box(g,'walnut',0,1.266,0,1.672,2.4,.762,.046);
  for(const [h,w,d] of [[.14,1.774,.854],[.417,1.674,.821],[2.421,1.753,.84],[2.526,1.809,.892]]) {
    box(g,'cherry',0,h,0,w,.132,d,.018);
    box(g,'gold',0,h+.046,0,w+.015,.019,d+.012,.006);
  }
  for(const k of [-1,1]) {
    const x=k*.398;
    box(g,'oak',x,1.434,.397,.751,1.839,.065,.029);
    box(g,'cherry',x,1.435,.427,.614,1.689,.054,.028);
    box(g,'walnut',x,1.438,.447,.552,1.628,.043,.018);
    ring(g,'antique',x,1.686,.475,.173,.012);
    star(g,'gold',x,1.682,.482,.208,.231,4,.017);
    bar(g,'gold',[x,.736,.482],[x,1.28,.482],.009);
    knob(g,k*.099,1.21,.486,1.226);
    box(g,'oak',x,.29,.403,.742,.142,.026);
    knob(g,x,.291,.432,.757);
  }
  world.item('wardrobe',3.052,1.253,3.135,1.749,2.604,1.023,2.32);
}
export function furnish(world) {
  const p=world.statics;
  bed(world);desk(world);teaTable(world);lectern(world);
  bookcase(p,-3.922,-2.286,PI/2,1.98);
  world.solid(-3.922,-2.286,.64,2.09);
  world.item('shelf',-3.922,1.369,-2.286,.65,2.712,1.98);
  readingChair(world);
  wardrobe(world);
  bookcase(p,3.913,-1.859,-PI/2,1.928);
  world.solid(3.913,-1.859,.658,2.03);
  world.item('shelf',3.913,1.369,-1.859,.687,2.712,1.928);
  const right=group(p,X-.065,0,0,-PI/2);
  frame(right,.541,2.114,0,.876,1.266,'botany');
  frame(right,1.616,2.313,0,.908,.935,'chart',0,'cherry');
  frame(right,1.619,1.46,0,.741,.497,'sky');
  world.item('chart',X-.144,2.313,1.616,.157,.964,.958,2.335);
  frame(p,-X+.079,2.267,-.303,.941,1.324,'botany',PI/2);
  frame(p,.057,2.22,Z-.08,1.236,1.239,'chart',PI);
  world.item('chart',.057,2.22,Z-.106,1.23,1.23,.157,2.465);
  pot(p,3.677,.002,1.811,1.35,'leaf','white');world.circle(3.677,1.811,.393);
  pot(p,3.546,.002,-3.073,.937,'fern');world.circle(3.546,-3.073,.321);
  const bench=group(p,.991,0,3.096,PI);
  world.solid(.991,3.096,1.736,.755);
  shade(bench,0,.003,0,2.808,1.594,.721);
  for(const x of [-.686,.686])for(const z of [-.248,.248])leg(bench,x,z,.387,.063);
  box(bench,'walnut',0,.361,0,1.708,.121,.738,.039);
  box(bench,'ocean',0,.476,0,1.722,.186,.763,.084);
  bookStack(bench,.482,.576,.019,1.052,2);
  pillow(bench,-.471,.687,-.05,.683,.272,.573,'red',-.157);
  const shelf=group(p,1.401,1.994,Z-.295,PI);
  box(shelf,'oak',0,0,0,1.174,.085,.372,.016);
  for(const k of [-1,1])bar(shelf,'walnut',[k*.42,-.271,-.173],[k*.42,-.036,.127],.026);
  pot(shelf,-.343,.047,.002,.777,'leaf','white');
  bookStack(shelf,.142,.044,0,.82,3);
  vine(shelf,-.311,.073,.204,.717);
}

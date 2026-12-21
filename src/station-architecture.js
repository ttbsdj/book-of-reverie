import * as T from 'three';
import {PI,TAU,V,group,box,bar,ball,cyl,lathe,star,curve,ring,mesh,plane,shade,glow,point,tex,mat,lit,batch,noCast} from './geometry.js';
import {inscription,painted} from './scenery.js';
import {seeded} from './motion.js';
import {vase,pot,bouquet,bookStack} from './props.js';

const {sin,cos,abs}=Math;
const jade='#10505b',deep='#102b3b',eggshell='#f2e3bc',light=lit('#ffdfa6',1.7);
const glass=mat('#739ec5',{transparent:true,opacity:.204,depthWrite:false,metalness:.4,side:T.DoubleSide});

function pillar(p,x,z,h){
  const g=group(p,x,0,z);
  cyl(g,deep,0,h*.5,0,.102,h,.144,10);
  for(const y of [.128,.27,.81,h-.34,h-.2,h-.07])cyl(g,'gold',0,y,0,.186,.064,.182,12);
  lathe(g,jade,0,0,0,[[.249,0],[.249,.124],[.166,.321],[.141,.63],[.176,.75]],10);
  ball(g,'polished',0,h+.09,0,.156,.228,.156,9);
  for(const i of [-1,1])curve(g,'antique',[[0,h-1.2,0],[i*.128,h-.565,0],[i*.522,h-.249,0],[i*1.12,h-.153,0]],.042,11);
}

function bench(w,x,z,r=0){
  const b=group(w.statics,x,0,z,r);
  for(let i=0;i<5;i++){
    box(b,'cherry',0,.461,i*.126-.256,2.3,.073,.121,.017);
    box(b,'oak',0,.534+i*.127,-.295-.029*i,2.3,.124,.071,.014);
  }
  for(const side of [-1,1]){
    const a=side*.986;
    curve(b,'antique',[[a,.018,-.297],[a,.429,-.235],[a,.414,.246],[a,.021,.32]],.049,14);
    curve(b,'gold',[[a,.42,-.27],[a,.81,-.273],[a,.788,.204],[a,.47,.282]],.028,15);
  }
  shade(b,0,.01,0,3,1.65,.65);
  w.solid(x,z,2.312,.751);
}

function divide(w,x,z0,gap,label){
  const h=3.27,p=w.statics;
  for(const side of [-1,1]){
    const a=side*7.01,b=z0+side*gap,L=abs(a-b),mid=(a+b)/2;
    const pane=group(p,x,0,mid,PI/2);
    w.solid(x,mid,.195,L);
    box(pane,deep,0,.511,0,L,1.022,.186);
    box(pane,glass,0,1.932,0,L,1.846,.035);
    for(const y of [.09,.198,.852,1,2.183,2.894])box(pane,'antique',0,y,0,L,.058,.207);
    const n=Math.round(L/.767);
    for(let i=0;i<n;i++){
      const a=(i+.5)*L/n-L*.5;
      box(pane,jade,a,.529,0,L/n-.056,.554,.209);
      box(pane,'gold',a,2.049,0,.033,2.047,.081);
      const accent=box(pane,'antique',a,2.553,0,.352,.352,.062);accent.rotation.z=.785;
      const mark=box(pane,light,a,2.553,0,.275,.275,.073);mark.rotation.z=.785;
    }
    pillar(p,x,b,h+.18);
    box(p,deep,x,3.133,mid,.311,.462,L);
  }
  box(p,jade,x,h-.136,0,.45,.384,14.13);
  for(const s of [-1,1]){
    const board=group(p,x+.252*s,h-.236,z0,s*PI/2);
    box(board,deep,0,0,0,gap*2+.906,.862,.128,.035);
    inscription(board,label,0,0,.07,gap*2+.817,.765);
  }
}

function vaultedHall(w,lamp){
  const p=w.statics;
  const roof=group(p,-9.75,3.39,0);
  for(let i=0;i<22;i++){
    const a=i*PI/22,b=(i+1)*PI/22;
    const mid=(a+b)/2,dx=5.27*(cos(b)-cos(a)),dy=2.12*(sin(b)-sin(a));
    box(roof,glass,5.268*cos(mid),2.11*sin(mid),0,Math.hypot(dx,dy)+.009,.048,14.22).rotation.z=Math.atan2(dy,dx);
    if(i%2===0)box(roof,'antique',cos(a)*5.25,sin(a)*2.084,0,.055,.072,14.28);
  }
  for(let j=0;j<5;j++){
    const z=(j-2)*3.486;
    for(let i=0;i<2;i++){
      const r=i?.31:0;
      curve(roof,i?'antique':jade,Array.from({length:25},(_,k)=>[(5.23-r)*cos(PI*k/24),(2.1-r)*sin(PI*k/24),z]),i?.035:.105,28);
    }
    for(let i=0;i<16;i++){
      const a=(i+.5)*PI/16;
      ball(roof,light,5.096*cos(a),1.941*sin(a),z,.041,.051,.05,7);
    }
    if(j%2===0){
      bar(roof,'gold',[0,2.097,z],[0,.682,z],.023);
      const g=group(roof,0,.494,z);
      ring(g,'gold',0,0,0,.652,.027,PI/2);
      for(let n=0;n<6;n++){
        const k=n*TAU/6;
        curve(g,'gold',[[0,.442,0],[.369*cos(k),0,.369*sin(k)],[.659*cos(k),0,.659*sin(k)]],.021,8);
        lamp(g,.658*cos(k),-.046,.658*sin(k),.532);
      }
    }
  }
  point(w.scene,'#ffd39c',14,8,-9.9,3.7,0);
  for(const z of [-7.05,7.05]){
    const outer=group(p,-9.75,0,z);
    box(outer,jade,0,.374,0,10.43,.755,.16);
    box(outer,glass,0,2.07,0,10.37,2.62,.054);
    for(let j=0;j<=8;j++)box(outer,'antique',j*1.293-5.181,1.743,0,.073,3.483,.102);
    for(const y of [.161,.65,.78,2.83,3.336])box(outer,'gold',0,y,0,10.55,.063,.196);
  }
  for(const x of [-12.45,-8.11])bench(w,x,4.875,PI);
}

function tower(w,x,z,lamp){
  const p=group(w.statics,x,0,z);
  w.solid(x,z,2.032,2.032);
  for(const [y,r,h,col] of [[2.17,1.216,4.3,jade],[4.32,1.389,.27,'antique'],[5.335,1.323,1.956,deep],[6.428,1.49,.241,'gold']])
    cyl(p,col,0,y,0,r,h,r,4).rotation.y=PI/4;
  for(let j=0;j<4;j++){
    const g=group(p,0,0,0,j*PI/2);
    for(const side of [-1,1]){
      cyl(g,'gold',side*.838,2.17,.855,.05,4.31);
      box(g,light,side*.29,2.449,.882,.339,1.93,.031,.013);
      for(let k=0;k<3;k++)box(g,'walnut',side*.291,1.957+.476*k,.907,.367,.04,.066);
    }
    ring(g,'antique',0,5.309,.979,.817,.066);
    cyl(g,light,0,5.309,.953,.788,.065,.788,44).rotation.x=PI/2;
    for(let k=0;k<12;k++){
      const b=group(g,0,5.309,.999);b.rotation.z=k*PI/6;
      box(b,deep,0,.677,0,.038,k%3?.101:.181,.031);
    }
    bar(g,deep,[0,5.309,1.03],[.499,5.587,1.03],.027);
    bar(g,deep,[0,5.309,1.03],[-.301,5.511,1.03],.039);
    ball(g,'gold',0,5.309,1.04,.079);
    if(j===0){
      inscription(g,['夜 班 钟 楼','二 号 站 台　→'],0,.849,.879,1.451,.796);
      glow(g,0,5.31,1.17,3.08,'#ffb060',.236);
    }
  }
  cyl(p,jade,0,7.553,0,.158,2.116,1.725,4).rotation.y=PI/4;
  cyl(p,'antique',0,8.744,0,.022,.876,.131);
  star(p,light,0,9.227,0,.29);
  glow(p,0,9.227,0,1.871,'#fcc56d',.46);
  const bell=group(w.scene,x,0,z);
  lathe(bell,'gold',0,1.28,1.25,[[.19,0],[.16,.028],[.111,.114],[.098,.22],[0,.256]],16);
  bar(bell,'walnut',[0,1.45,.865],[0,1.604,1.25],.03);
  ball(bell,'antique',0,1.267,1.25,.047);
  w.item('tower',x,1.27,z+1.122,1.667,2.422,.66,2.64);
}

export function stationArchitecture(q,lamp){
  const w=q.w,p=w.statics,R=seeded(8642);
  const marble=mat('#778b87',{map:tex.mosaic,roughness:.47});
  for(let i=0;i<20;i++)for(let j=0;j<14;j++){
    const x=-5-i,z=j-6.5;
    const m=(i+j)%2?mat('#775a4d',{map:tex.wood}):mat('#af7e5a',{map:tex.wood});
    box(p,(i===0||i===10||i===19||j===0||j===13)?marble:m,x,-.115,z,.994,.227,.994);
  }
  for(const x of [-23.49,-15.39,-14.62,-5.48]){
    for(const i of [0,.078])box(p,'gold',x+i,.002,0,.021,.009,13.92);
  }
  for(const z of [-5.97,5.97])box(p,'antique',-14.66,.004,z,19.82,.01,.036);
  for(const [x,z,r] of [[-20.632,1.74,2.037],[-10.128,.465,2.664]]){
    const g=group(p,x,.009,z);
    cyl(g,'marine',0,0,0,r,.019,r,72);
    for(const s of [.54,.687,.956,1])ring(g,'gold',0,.014,0,s*r,.014,PI/2);
    for(let i=0;i<16;i++){
      const a=i*PI/8,d=group(g,0,.009,0,a);
      star(d,i%2?'gold':jade,0,.006,r*.793,r*.135,.33,4,.011).rotation.x=-PI/2;
    }
    star(g,'antique',0,.012,0,r*.664,.451,8,.011).rotation.x=-PI/2;
    star(g,jade,0,.03,0,r*.492,.488,8,.011).rotation.x=-PI/2;
  }
  for(let j=-5;j<=5;j++){
    const x=-19.732+.994*j;
    for(const z of [-6.991,6.991]){
      cyl(p,jade,x,.475,z,.061,.955,.091,10);
      ball(p,'gold',x,.984,z,.084,.104,.084,7);
    }
  }
  for(const y of [.314,.85]){
    for(const z of [-6.991,6.991])box(p,'antique',-19.73,y,z,10.473,.052,.042);
    box(p,'antique',-24.563,y,0,.056,.052,14.01);
  }
  for(const z of [-6.9,-3.45,0,3.45,6.9])pillar(p,-24.537,z,3.45);
  for(const z of [5.626,-5.826]){
    const pts=Array.from({length:21},(_,k)=>[-24.61+k*.477,3.739+1.31*(1-sin(PI*k/20)),z]);
    curve(p,'antique',pts,.016);
    for(const [x,y,z] of pts){
      ball(p,R()>.22?light:lit('#a3edff',1.65),x,y-.093,z,.056,.083,.052,7);
      cyl(p,'gold',x,y-.036,z,.032,.09,.032,7);
    }
  }
  for(const [x,z] of [[-23.69,-5.2],[-23.74,5.909],[-15.56,-.32],[-5.387,5.96],[-5.316,-5.62]]){
    pot(p,x,0,z,1.72,'fern','teal');
    bouquet(p,x,.439,z,1.852,19,['#ffb893','#ffdaee','#aadfff','#ac9afb']);w.circle(x,z,.398);
  }
  divide(w,-15,1.727,.948,['检 票 口','一 人 一 票']);
  divide(w,-4.55,0,1.16,['二 号 站 台','潮 汐 号']);
  vaultedHall(w,lamp);tower(w,-16.805,-5.301,lamp);
  bench(w,-23.03,1.43,PI/2);
  // The bench has its long axis along the wall.
  w.blocks.at(-1).w=.369;w.blocks.at(-1).d=1.162;
  w.constrain=v=>{v.x=Math.min(v.x,4.016);};
}

import * as T from 'three';
import {PI,TAU,V,mat,tex,lit,group,mesh,box,plane,ball,cyl,lathe,ring,bar,curve,star,grid,shade,glow,batch,noCast} from './geometry.js';
import {seeded,range,damp} from './motion.js';
import {lotus} from './wishing-spring.js';
import {createBook,particles} from './magic.js';

const {sin,cos}=Math;
const white='#fff8ea',jade='#2d8c92',peacock='#12466a',gold='gold';
const pick=seeded(928714);
const halo=lit('#ffe4a7',2.694);

// Curved clusters keep the blossom silhouettes varied from every walking angle.
function spray(p,map,x,y,z,width,h,ry,rx=0,roll=0,balance=1,bend=.11){
  const g=grid(6,4,(u,v)=>[(u-.5)*width,(v-.5)*h,bend*(sin(u*PI)+.43*sin(v*PI))]);
  const m=new T.MeshLambertMaterial({map,alphaTest:.41,side:T.DoubleSide,color:new T.Color('#fff5f3').multiplyScalar(balance),emissiveMap:map,emissive:new T.Color('#fff0ff').multiplyScalar(.396)});
  const o=mesh(p,g,m,x,y,z);o.rotation.set(rx,ry,roll,'YXZ');o.castShadow=false;
  return o;
}
export function flowers(p,x,y,z,r=.44){
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    spray(p,tex.roses,x+sin(a)*r*.38,y+.03,z+cos(a)*r*.38,r*(2.28+.3*pick()),r*1.61,a,-.31,pick()*.24-.12,.89,.101);
  }
  spray(p,tex.roses,x,y+.18,z,r*2.22,r*1.78,.64,-1.48,.04);
}
export function orchard(w,x,z){
  const g=group(w.statics,x,0,z);
  const angle=Math.atan2(-x,-z);
  const stem=group(g,0,0,0,angle);
  const bark=mat('#c3a5a3',{map:tex.bark});
  mesh(stem,grid(21,20,(u,v)=>{
    const a=u*TAU+.37*v,r=(.263-.139*v+.108*(1-v)**14)*(1+.106*sin(5*a+v*3));
    return [sin(a)*r+.118*sin(5*v),.466+1.83*v,cos(a)*r+.101*sin(4*v),u,1.33*v];
  }),bark);
  shade(g,0,.009,0,2.9,2.73,.61);
  lathe(g,peacock,0,0,0,[[0,.012],[1,.012],[1.06,.117],[1.057,.148],[.942,.238],[.918,.431],[1.045,.496],[1.04,.552],[0,.552]],32);
  for(const y of [.124,.209,.459,.539])ring(g,y===.459?white:gold,0,y,0,y<.2||y>.5?1.047:.968,.024,PI/2);
  for(let i=0;i<12;i++){
    const b=group(stem,0,0,0,i*TAU/12);
    star(b,'polished',0,.331,.945,.09,.36,4,.014);
    const height=.69+.106*pick();
    spray(b,tex.roses,0,height,.875,1.08,.771,0,-.429,(pick()-.5)*.2,.94);
  }
  for(let n=0;n<3;n++){
    const arm=group(stem,0,0,0,n*TAU/3);
    const path=[[0,1.162,0],[.082,1.379,.063],[.059,1.592,.301],[-.137,2.126,.542],[-.27,2.67,.954]];
    if(n===1)path[4][1]+=.682;
    curve(arm,bark,path,.094,15,false,9);
    spray(arm,tex.sakura,.066,1.706,.434,.542,.361,1.1,-.229,.06);
    for(const k of [-1,1]){
      const end=[k*(.602+pick()*.37),2.348+pick()*.591,.672+pick()*.328];
      curve(arm,bark,[path[2],[k*.384,2.179,.558],end],.038,8);
      const r=1.196+pick()*.648;
      for(let i=0;i<3;i++){
        spray(arm,tex.sakura,...end,r,r*(.616+pick()*.29),i*1.051,-.217+pick()*.52,pick()*.471-.238,.97,.272);
      }
    }
    for(let i=0;i<4;i++){
      const y=path[4][1]+.235+pick()*.49;
      spray(arm,tex.sakura,-.191+pick()*.43,y,.308+pick()*.666,2.31,1.76,i*PI*.25,-.422+pick()*.89,pick()*.61-.29,1,.253);
    }
  }
  w.circle(x,z,1.064);
}
export function hangingGarden(g,x,step,size,open){
  // Arch following wisteria and fluted capitals.
  for(let side of [-1,1]){
    const x0=x+step*(side<0?.175:.825);
    const span=1.768+pick()*.327,h=1.288+pick()*.633;
    spray(g,tex.wisteria,x0,3.85+pick()*.308,-size+.243,span,h,-side*.164,.055,-side*.433,.881);
    spray(g,tex.wisteria,x0,4.39,-size-.053,1.83,1.527,side*.213,.021,-side*.287,.9);
    if(!open){
      spray(g,tex.roses,x0,.678,-size+.16,1.44,.894,.034,-.462,.062*side,.971);
      spray(g,tex.roses,x0,.783,-size+.06,1.465,.836,.156,-1.144,0,.96);
    }
  }
  for(let i=0;i<12;i++){
    const flute=group(g,x,0,-size,i*TAU/12);
    cyl(flute,i%3?white:'polished',0,2.014,.153,i%3?.021:.011,2.389,i%3?.039:.017,6);
    if(i%2===0){
      const o=ball(flute,gold,0,3.331,.223,.063,.187,.044,8);
      o.rotation.x=.33;
    }
  }
  for(const y of [.77,.894,3.104,3.236])ring(g,gold,x,y,-size,y>3?.184:.203,.019,PI/2);
  const hook=group(g,x+step*.5,4.736,-size+.199);
  const d=.344+pick()*.219;
  bar(hook,'polished',[0,.317,0],[0,-d,0],.009);
  const b=group(hook,0,-d,0);
  ring(b,gold,0,0,0,.137,.013);
  star(b,'gold',0,0,0,.172,.428,6,.022);
  ball(b,halo,0,.014,.033,.065,.071,.053,10);
  cyl(b,'polished',0,-.223,0,.022,.149,.003);
  glow(b,0,0,.09,.91,'#ffd58a',.678);
}
// The book's own sanctuary is distinct from the fountain. The three stones in
// its crown light in the same colours and order as the chimes in the courtyard.
export function altar(w){
  const x=-1.263,z=-3.916;
  const p=group(w.statics,x,0,z,.133);
  const base=mesh(p,new T.CircleGeometry(.968,56),mat(white,{map:tex.mosaic}),0,.027,0);
  base.rotation.x=-PI/2;
  ring(p,'gold',0,.027,0,.97,.012,PI/2);
  lathe(p,white,0,0,0,[[0,.029],[.597,.029],[.627,.091],[.619,.132],[.532,.156],[.523,.219],[.46,.244],[.39,.376],[.222,.617],[.213,.719],[.348,.808],[.482,.888],[.507,.953],[0,.953]],40);
  for(const [r,y,c]of [[.62,.087,gold],[.563,.16,peacock],[.526,.209,gold],[.252,.619,gold],[.264,.676,peacock],[.491,.942,gold]])
    ring(p,c,0,y,0,r,.021,PI/2);
  cyl(p,peacock,0,.952,0,.488,.046,.497,44);
  lotus(p,.278,.112,.404,.406,.139,12,.191,jade);
  lotus(p,.566,.116,.565,.389,.112,14,.213,'#fff2d4');
  const lectern=group(p,0,0,-.479);
  for(const side of [-1,1])w.circle(x+side*.807-.063,z-.475-side*.108,.181);
  for(const k of [-1,1]){
    const side=group(lectern,k*.815,0,0);
    lathe(side,peacock,0,0,0,[[0,0],[.169,0],[.209,.121],[.158,.24],[.098,.682],[.072,1.627],[.133,1.812],[.143,1.847],[0,1.861]],12);
    for(const [y,r] of [[.137,.202],[.238,.166],[1.624,.093],[1.788,.145]])cyl(side,gold,0,y,0,r,.043,r,12);
    for(let i=0;i<6;i++){
      const l=group(side,0,0,0,i*TAU/6);
      bar(l,'polished',[0,.337,.126],[0,1.673,.084],.008,.006,5);
    }
    flowers(side,0,.294,0,.338);
    const c=group(p,.625*k,0,.31);
    lathe(c,gold,0,0,0,[[0,.072],[.124,.072],[.101,.159],[.056,.448],[.092,.528],[.151,.573],[.16,.603],[0,.62]],12);
    lotus(c,.595,.012,.132,.157,.064,7,.107,peacock);
    const fire=ball(c,halo,0,.749,0,.047,.142,.049,10);
    glow(c,0,.761,.057,.859,'#ffbc53',.777);
  }
  for(const [r,m,t]of [[.817,peacock,.072],[.757,gold,.016],[.892,gold,.028],[.954,'polished',.012]])
    ring(lectern,m,0,1.816,0,r,t,0,0,PI);
  for(let i=0;i<17;i++){
    const spoke=group(lectern,0,1.816,0);spoke.rotation.z=(i-8)*PI/16;
    star(spoke,'polished',0,.813,.071,i%2?.043:.064,.382,4,.017);
    cyl(spoke,gold,0,.925,0,.008,.114,.009,6);
    if(i%4===0)star(spoke,gold,0,1.017,0,.102,.371,4,.015);
  }
  const stones=[];
  for(let i=0;i<3;i++){
    const a=(i-1)*PI/4;
    const holder=group(w.scene,x,.0,z,.133);
    const jewel=group(holder,sin(a)*.69,1.82+.69*cos(a),-.451);
    const col=['#d487ed','#66f8ed','#ffbd61'][i];
    const m=mat(col,{emissive:col,emissiveIntensity:.01,roughness:.21,metalness:.09}).clone();
    ring(jewel,gold,0,0,0,.106,.014);
    mesh(jewel,new T.OctahedronGeometry(.083),m).scale.y=1.38;
    const glowGem=glow(jewel,0,0,.132,.802,col,.033);
    stones.push({m,glowGem});noCast(jewel);
  }
  w.book=createBook(w.scene);w.book.root.position.set(x,1.525,z);
  w.book.root.rotation.set(-.389,.133,.034);w.book.root.scale.setScalar(1.096);
  w.item('journal',x,1.438,z,1.13,1.08,.882,2.322);
  w.circle(x,z,.544);
  const sheen=glow(w.scene,x,1.533,z-.23,2.624,'#ffe3a1',.148);
  const glowDust=particles(w.scene,108,[1.41,2.192,1.13],1221,true);
  glowDust.mesh.position.set(x,1.657,z);
  w.updates.push((t,dt,s)=>{
    const f=Number(s.bells===7);
    sheen.material.opacity=.189+.042*sin(2.14*t)+f*.5;
    glowDust.tick(t,.38+.61*f);
    stones.forEach(({m,glowGem},i)=>{
      const lit=!!(s.bells&(1<<i));
      m.emissiveIntensity=lit?1.25:.01;glowGem.material.opacity=lit?.79:.038;
    });
  });
}
export function bellCrown(g){
  for(const k of [-1,1]){
    spray(g,tex.wisteria,k*.427,2.033,.076,.452,.54,.33*k,.052,.49*k);
    spray(g,tex.roses,k*.362,2.083,.006,.481,.313,.032,-.386,.12*k);
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      const col=group(g,k*.415,0,0,a);
      bar(col,'polished',[0,.688,.083],[0,1.714,.076],.006,.006,5);
    }
  }
}

export function petals(w){
  const rnd=seeded(17172);
  const geo=grid(6,4,(u,v)=>{
    const l=(u-.5),k=sin(PI*u)**.68;
    return [l,(v-.5)*k*.647,.57*l*l+.66*(v-.5)**2*k];
  });
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,emissive:'#512532'});
  const n=244;
  const cloud=new T.InstancedMesh(geo,material,n),pivot=new T.Object3D();
  const items=[];
  for(let i=0;i<n;i++){
    cloud.setColorAt(i,new T.Color(['#ffbed2','#fff5fc','#f68bb2','#ffd5dd','#ba9bed'][i%5]));
    items.push([rnd()*20,rnd()*10.45-5.225,rnd()*10.65-5.325,rnd()*.052+.039,.237+rnd()*.256]);
  }
  w.scene.add(cloud);cloud.frustumCulled=false;
  w.updates.push(t=>{
    items.forEach(([phase,x,z,r,v],i)=>{
      const f=(phase+t*v)%5.76,a=t*.78+phase*12;
      const y=5.74-f;
      const d=range(y,.04,.44);
      pivot.position.set(x+.581*sin(a)+.18*sin(a*3.71),y,z+.517*cos(a*.79));
      pivot.scale.setScalar(r*d*(1-range(y,4.8,5.74)));
      pivot.rotation.set(a*1.344,sin(a*.575),a*.587+sin(2*a));pivot.updateMatrix();
      cloud.setMatrixAt(i,pivot.matrix);
    });
    cloud.instanceMatrix.needsUpdate=true;
  });
  for(let j=0;j<60;j++){
    const a=TAU*rnd(),d=2.61+2.41*rnd();
    const petal=mesh(w.statics,geo,j%2?'#ffc5d6':'#f59abb',sin(a)*d,.017,cos(a)*d);
    petal.rotation.set(-PI/2,rnd()*TAU,0,'YXZ');petal.scale.setScalar(.063+.044*rnd());
  }
}
export function starsAbove(p){
  for(let i=0;i<16;i++){
    const a=group(p,0,0,0,i*TAU/16);
    curve(a,gold,[[-.39,6.412,2.863],[0,6.544,2.308],[.213,6.682,1.755],[0,6.813,1.038]],.017,12);
    const d=5.968+.298*sin(i*2.579);
    cyl(a,gold,0,(6.448+d)/2,2.807,.006,6.448-d,.007,6);
    const starry=group(a,0,d,2.807);
    star(starry,'polished',0,0,0,.115,.27,4,.017);
    ball(starry,halo,0,0,.013,.037);
    glow(starry,0,0,.041,.81,'#fff0a9',.512);
  }
  for(const r of [1.096,2.724,2.921])ring(p,gold,0,r<2?6.796:6.429,0,r,.022,PI/2,0,TAU,96);
}

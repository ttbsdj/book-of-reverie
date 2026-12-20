import * as T from 'three';
import {PI,TAU,grid,lathe,mesh,box,plane,tex,curve,cyl,group,lit,ring,star,ball,glow,batch,noCast} from './geometry.js';
import {seeded} from './motion.js';

const {sin,cos}=Math;
const gilt='#dca866',copper='#3d8a86',shadow='#103d50',bronze='#8e673e';
const ivory='#e3dec3',slate='#456a72';
const amber=lit('#ffbc73',2.23),aqua=lit('#70f6ef',1.64);

// A fluted copper dome with broad ribs, a scalloped silhouette and
// contrasting patina under each seam. The crown narrows into a lantern.
function cupola(p,r,h,flutes,quality){
  const seg=quality?flutes*8:flutes*3;
  const profile=(u,v)=>{
    const a=TAU*u,b=PI*.466*v;
    const seam=.5+.5*cos(a*flutes);
    const radius=r*(.04+.96*cos(b))*(1-.042*seam);
    const y=h*(sin(b)+.09*v**5);
    return [radius*sin(a),y,radius*cos(a),u,v,[.48+.57*v-.23*seam,.65+.46*v-.4*seam,.76+.35*v-.29*seam]];
  };
  mesh(p,grid(seg,quality?12:6,profile),copper);
  if(quality)for(let i=0;i<flutes;i++){
    const a=TAU*i/flutes;
    const rib=Array.from({length:8},(_,j)=>profile(i/flutes,j/7).slice(0,3));
    curve(p,gilt,rib,.011*r,10,false,4);
    const f=group(p,r*sin(a),0,r*cos(a),a);
    box(f,bronze,0,.002,0,r*.043,r*.157,r*.048);
    box(f,amber,0,.033,r*.03,r*.023,r*.023,r*.014).rotation.z=PI/4;
  }
  const fin=group(p,0,h*1.065,0);
  fin.scale.setScalar(r);
  lathe(fin,gilt,0,0,0,[[.145,-.064],[.175,0],[.183,.043],[.09,.086],[.073,.19],[.052,.241],[.076,.294],[0,.697]],12);
  ball(fin,amber,0,.178,0,.089,.109,.089,10);
}

// Narrow watchtowers on the two wings. Lower-cost skyline towers share
// the same rhythm, but sit at different levels in the outer districts.
function belfry(g,x,y,z,r,h,quality=false){
  const p=group(g,x,y,z);
  const n=quality?12:8;
  cyl(p,shadow,0,-4.1,0,r*.95,8.53,r*1.22,n);
  cyl(p,slate,0,h*.39,0,r*.71,h*1.18,r*.92,n);
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    const d=group(p,0,0,0,a);
    cyl(d,ivory,0,h*.54,r*.98,r*.067,.897*h,r*.11,quality?8:5);
    if(quality){
      for(const j of [.11,.909])cyl(d,gilt,0,h*j,r*.983,r*.14,.048*h,r*.112,8);
      cyl(d,gilt,0,h*1.078,r*1.019,.004,r*.89,.132*r,7);
      const f=group(d,0,0,0,PI/n);
      box(f,shadow,0,h*.5,r*.772,r*.39,h*.707,.07);
      for(const k of [-1,1])box(f,i%3?amber:aqua,k*.058*r,h*.52,r*.823,r*.075,h*.508,.08);
      star(f,amber,0,h*.823,r*.823,r*.072,.54,4,.028);
    }else if(i%3)box(d,i%2?'#e0a261':'#69d1ca',.275*r,h*.53,r*.787,.118*r,h*.54,.119*r);
  }
  for(const [yy,rr,m,fh] of [[.018,1.29,ivory,.073],[.071,1.152,gilt,.036],[.949,1.14,ivory,.073],[1,1.249,gilt,.035]]){
    cyl(p,m,0,h*yy,0,rr*r,h*fh,rr*r*.95,n);
  }
  cupola(group(p,0,h*1.014,0),r*1.095,r*(quality?1.49:.97),n,quality);
}

function rotunda(p,stone){
  const drum=group(p,0,7.25,-1);
  cyl(p,shadow,0,3.24,-1,4.78,8.49,5.13,36);
  cyl(drum,slate,0,.72,0,4.62,1.615,4.68,36);
  cupola(group(drum,0,1.72,0),4.99,4.057,24,true);
  for(const [y,r,m,h] of [[-.27,5.23,ivory,.43],[-.032,5.39,gilt,.116],[.137,5.132,stone,.211],
    [.254,4.973,bronze,.094],[1.417,5.05,stone,.215],[1.576,5.192,gilt,.102],[1.685,5.066,bronze,.117]]){
    cyl(drum,m,0,y,0,r,h,r-.042,48);
  }
  for(let i=0;i<32;i++){
    const d=group(drum,0,0,0,TAU*i/32);
    box(d,shadow,0,.814,4.622,.72,1.088,.103);
    for(const k of [-1,1])box(d,i%6&&i%7?amber:aqua,k*.113,.761,4.68,.135,.763,.075);
    ball(d,amber,0,1.153,4.68,.187,.152,.044,7);
    const post=group(d,0,0,0,PI/32);
    cyl(post,ivory,0,.812,4.865,.086,1.224,.107,7);
    cyl(post,gilt,0,1.229,4.865,.192,.158,.112,7);
    cyl(post,gilt,0,1.847,5.011,.009,.646,.101,7);
    box(post,bronze,0,-.292,5.221,.234,.278,.177);
    if(i>=11&&i<=21)continue;
    cyl(post,stone,0,-2.563,5.048,.144,4.308,.195,9);
    cyl(post,gilt,0,-.68,5.048,.266,.278,.142,9);
    box(post,amber,0,-2.34,4.943,.039,2.631,.04);
  }
}

function gate(p,trident,stone){
  const portal=group(p,0,4.812,4.684);
  box(portal,shadow,0,-.244,-.53,7.383,4.807,1.167);
  cyl(portal,stone,0,0,-.271,3.081,1.141,3.081,56).rotation.x=PI/2;
  cyl(portal,'#062439',0,0,.263,2.671,.172,2.671,64).rotation.x=PI/2;
  for(const [r,m,t] of [[2.942,bronze,.126],[2.786,gilt,.088],[2.641,ivory,.059],[2.469,gilt,.041],
    [2.397,amber,.025],[1.866,gilt,.048],[1.772,aqua,.015],[1.685,bronze,.043]]){
    ring(portal,m,0,0,.404,r,t,0,0,TAU,64);
  }
  for(let i=0;i<48;i++){
    const d=group(portal,0,0,.451);
    d.rotation.z=TAU*i/48;
    box(d,i%3?gilt:amber,0,2.542,0,.092,.113,.086).rotation.z=PI/4;
    box(d,gilt,0,2.111,0,.04,.458,.08);
    star(d,i%2?aqua:amber,.139,2.123,0,.128,.3,4,.04).scale.x=.724;
    if(i%2===0){
      const h=3.038+.71*cos(i*TAU/48)**4;
      box(d,stone,0,2.927,-.23,.238,.359,.46);
      if(cos(i*TAU/48)>.05)cyl(d,gilt,0,(h+3)*.5,-.207,.01,h-2.881,.163,5);
    }
  }
  trident(portal,aqua,0,-.093,.58,1.421);
  // Place the halo in the gate plane so it cannot cut through the dial
  // when viewed from below or from either end of the landing.
  plane(portal,lit('#31f4fc',.72,{map:tex.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
    0,0,.445,5.391,5.391);
  star(portal,amber,0,2.821,.565,.451,.422,8,.075);
  glow(portal,0,2.821,.727,2.48,'#ffbe54',.76);
  // A line of fluted columns supports each half of the arcade.
  for(const k of [-1,1]){
    const side=group(p,k*5.616,2.307,3.466,k*.379);
    box(side,shadow,0,1.515,-.714,5.236,3.265,2.147);
    for(let i=-2;i<=2;i++){
      const x=i*1.128;
      cyl(side,stone,x,1.745,.628,.146,3.618,.188,14);
      for(const j of [.288,3.182]){
        cyl(side,ivory,x,j,.628,.276,.29,.224,9);
        cyl(side,gilt,x,j+.15,.628,.299,.097,.318,9);
      }
      if(i!==2){
        ring(side,gilt,x+.561,2.467,.519,.55,.063,0,0,PI,14);
        box(side,amber,x+.56,1.638,.41,.14,1.944,.093);
      }
    }
    for(const [y,m,h] of [[3.477,stone,.253],[3.673,gilt,.114],[3.883,copper,.326],[4.061,ivory,.117]]){
      box(side,m,0,y,0,5.744,h,2.092);
    }
    for(let j=0;j<19;j++)box(side,j%3?gilt:amber,(j-9)*.301,3.868,1.046,.127,.127,.147).rotation.z=PI/4;
  }
}

function stair(p,stone,frieze){
  box(p,shadow,0,-2.427,-1,18.347,9.274,9.98);
  box(p,stone,0,2.286,-.744,18.682,.181,10.464);
  box(p,stone,0,2.247,3.818,9.045,.253,4.32);
  box(p,shadow,0,-2.631,6.139,8.611,5.125,9.967);
  for(let i=0;i<15;i++){
    const y=.152*i,z=10.89-.338*i;
    box(p,i%3?stone:ivory,0,y,z,8.524,.224,.459);
    box(p,shadow,0,y-.033,z+.224,8.522,.112,.034);
    box(p,gilt,0,y+.069,z+.238,8.531,.039,.048);
    box(p,copper,0,y+.118,z,2.211,.018,.357);
    for(const k of [-1,1])box(p,gilt,k*1.16,y+.118,z,.083,.024,.356);
  }
  for(const k of [-1,1]){
    const rail=group(p,k*4.279,1.042,8.52);
    rail.rotation.x=.422;
    for(const [m,y,width,h] of [[shadow,0,.803,.731],[frieze,.394,.682,.087],[stone,.528,.93,.222],[gilt,.649,.925,.049]]){
      box(rail,m,0,y,0,width,h,5.959);
    }
    for(let i=0;i<=4;i++){
      const x=k*4.281,y=i*.562,z=10.983-1.248*i;
      box(p,stone,x,y+.396,z,1.074,1.532,1.018);
      box(p,gilt,x,y+1.157,z,1.092,.122,1.044);
      cyl(p,shadow,x,y+1.478,z,.446,.601,.293,8);
      cyl(p,gilt,x,y+1.813,z,.472,.086,.421,12);
      ball(p,amber,x,y+2.072,z,.188,.327,.188,12);
      for(let j=0;j<5;j++){
        const d=group(p,x,y+1.82,z,j*TAU/5);
        curve(d,gilt,[[0,0,.217],[0,.331,.23],[0,.566,.116],[0,.658,0]],.024,5,false,4);
      }
      cyl(p,gilt,x,y+2.512,z,0,.244,.107,7);
      glow(p,x,y+2.106,z,1.807,'#ffbb54',.7);
    }
  }
}

// Ruined tidal viaducts lead away from the palace. Missing bays and
// uneven rock shelves break the symmetry beyond the main street.
function outskirts(g,rnd){
  for(let i=0;i<29;i++){
    const a=(i+.4*rnd())*TAU/29;
    if(i<2||i>27)continue;
    const r=27+rnd()*14;
    const size=1.21+rnd()*1.97,y=-3+rnd()*6;
    const x=r*sin(a),z=-r*cos(a);
    belfry(g,x,y,z,size,2.3+rnd()*5.68);
    cyl(g,shadow,x,y-5,z,1.34*size,8.71,1.83*size,12);
  }
  for(const k of [-1,1]){
    const q=group(g,k*13.551,0,-.21,k*.163);
    for(let j=-4;j<=4;j++){
      const z=j*5.024;
      const broken=(j+k*2)%4===0;
      const h=broken?.32+rnd():4.13;
      cyl(q,slate,0,h/2-3.531,z,.517,h+7.274,.772,12);
      for(const [m,y,r] of [[bronze,h-.439,.641],[ivory,h-.193,.713],[copper,h,.806]])box(q,m,0,y,z,2*r,.268,2*r);
      if(!broken&&j<4&&(j+1+k*2)%4){
        const arc=group(q,0,h+.062,z+2.512,PI/2);
        for(const [r,t,m] of [[2.517,.42,slate],[2.126,.067,gilt],[2.891,.096,ivory]])ring(arc,m,0,0,0,r,t,0,0,PI,24);
        for(let i=0;i<15;i++){
          const a=(i+.5)*PI/15;
          const m=group(arc,2.583*cos(a),2.583*sin(a),0);
          m.rotation.z=a;
          box(m,i%2?slate:ivory,0,0,0,.682,.084,.872);
        }
        for(const side of [-1,1]){
          const wedge=new T.Shape();
          wedge.moveTo(2.518,.012);
          wedge.lineTo(2.518,2.958);
          wedge.lineTo(.125,2.958);
          wedge.quadraticCurveTo(2.37,2.629,2.518,.012);
          const m=mesh(arc,new T.ExtrudeGeometry(wedge,{depth:.58,bevelEnabled:false,curveSegments:8}),slate,0,0,-.29);
          if(side<0){m.rotation.y=PI;m.position.z=.29;}
          ring(arc,gilt,side*2.057,2.251,.305,.272,.043,0,0,TAU,10);
        }
        box(arc,copper,0,3.089,0,5.024,.458,1.257);
        box(arc,ivory,0,3.372,0,5.024,.162,1.386);
      }
    }
  }
  const rock=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<146;i++){
    const a=rnd()*TAU,r=11+rnd()*32;
    const b=mesh(g,rock,i%2?'#102d42':'#204754',sin(a)*r,-6.84,-cos(a)*r);
    b.rotation.set(.68*rnd(),6*rnd(),.87*rnd());
    b.scale.set(1.76+rnd()*3.825,2.413+rnd()**2*5.97,1.794+rnd()*3.14);
  }
  box(g,'#183e50',0,-6.42,0,95,1,95);
}

export function palace(w,textures,trident){
  const g=group(w.scene),rnd=seeded(112);
  const p=group(g,0,0,-22.36);
  const stone=textures.tile(ivory);
  stair(p,stone,textures.frieze);
  rotunda(p,stone);gate(p,trident,stone);
  for(const k of [-1,1]){
    belfry(p,k*8.203,2.171,.392,1.462,5.329,true);
    belfry(p,k*15.025,.921,-1.735,1.822,7.536,true);
    belfry(p,k*6.2,3.719,-5.114,.855,6.553,true);
  }
  outskirts(g,rnd);
  noCast(batch(g));
}

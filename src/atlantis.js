import * as T from 'three';
import {PI,TAU,box,bar,curve,star,ring,plane,mesh,ball,lathe,cyl,lit,tex,glow,group,point,shade,zone,batch,noCast} from './geometry.js';
import {surface} from './materials.js';
import {seeded} from './motion.js';
import {oceanLight} from './abyss-water.js';
import {coralGardens,seaLife} from './abyss-reef.js';

const {sin,cos}=Math;
const white='#c1d7c8',blue='#33869a',deep='#145169',dark='#0a3049',gold='gold';
const flame=lit('#ffe3a3',1.97),light=lit('#6cfff6',1.88);

// This crest recurs on the terrace mosaic, the waystone and the palace.
function trident(g,m,x,y,z,scale){
  const p=group(g,x,y,z);p.scale.setScalar(scale);
  cyl(p,m,0,-.117,0,.032,1.64,.037,8);
  for(const k of [-1,1]){
    curve(p,m,[[0,-.27,0],[k*.274,-.063,0],[k*.335,.16,0],[k*.335,.477,0]],.035,9);
    cyl(p,m,k*.335,.58,0,0,.29,.083,5);
  }
  star(p,m,0,.771,-.021,.216,.367,4,.054).scale.x=.55;
  ball(p,m,0,-.826,0,.061,.089,.061,8);
  ring(p,m,0,-.342,0,.102,.024,0,0,TAU,16);
}

function tower(g,x,y,z,s,ornate=false){
  const p=group(g,x,y,z);p.scale.setScalar(s);
  const n=ornate?12:8;
  cyl(p,deep,0,-1.45,0,1.4,5.4,1.76,n);
  cyl(p,blue,0,1.49,0,.928,2.77,1,n);
  for(let i=0;i<n;i++){
    const a=TAU*i/n,k=group(p,0,0,0,a);
    cyl(k,white,0,1.951,1.103,.105,2.079,.151,7);
    box(k,i%3?light:flame,.096,2.06,.916,.118,.952,.115);
    if(ornate){
      cyl(k,gold,0,2.9,1.103,.227,.168,.124,8);
      cyl(k,gold,0,1.284,1.103,.144,.085,.177,8);
      curve(k,gold,[[0,3.205,1.299],[0,3.756,1.157],[0,4.267,.65],[0,4.689,.26],[0,5.1,.059]],.035,9);
      for(const y of [1.612,2.597])box(k,gold,0,y,1.198,.164,.164,.041).rotation.z=.785;
      ball(k,flame,0,3.213,1.321,.047,.059,.047,6);
    }
  }
  for(const [h,r,m] of [[.86,1.565,white],[1.058,1.428,gold],[2.996,1.405,white],[3.158,1.27,gold]])cyl(p,m,0,h,0,r,.164,r+.046,n);
  lathe(p,deep,0,3.197,0,[[1.282,0],[1.14,.539],[.634,1.053],[.244,1.49],[.056,1.953]],n);
  cyl(p,gold,0,5.271,0,.013,1.33,.188,8);
  ball(p,flame,0,5.199,0,.173,.184,.173,7);
}

function palace(w){
  const g=group(w.scene),rnd=seeded(112);
  // Tiered city on the other side of a chasm. Broken colonnades sit below
  // the waterline of the upper terrace, preserving a view of the lower city.
  const p=group(g,0,0,-22.36);
  box(p,deep,0,-2.4,0,19,6.22,11.7);
  for(let i=0;i<14;i++)box(p,i%4?white:blue,0,.12+i*.15,7.554-.37*i,9.12-i*.22,.18,2.88);
  box(p,blue,0,1.433,0,10.14,1.75,7.43);
  box(p,white,0,2.283,0,10.48,.176,7.64);
  tower(p,0,5.97,-2.18,2.152,true);
  for(const k of [-1,1]){
    tower(p,k*4.166,1.1,.19,1.86,true);
    tower(p,k*7.112,-1.7,-2.813,1.425);
    tower(p,k*8.943,-1.135,2.03,1.03);
    for(let i=0;i<5;i++){
      const x=k*(4.78-i*.32),y=i*.45,z=7.919-i*1.087;
      cyl(p,blue,x,y,z,.173,1.37,.302,8);
      cyl(p,gold,x,y+.627,z,.253,.059,.26,8);
      ball(p,flame,x,y+.919,z,.136,.278,.136,10);
      glow(p,x,y+.919,z,1.37,'#ffbc62',.522);
    }
    for(let j=0;j<3;j++){
      const x=k*(1.79+1.03*j);
      cyl(p,white,x,4.13,3.43,.225,4.179,.279,14);
      for(const y of [2.56,5.96]){
        cyl(p,gold,x,y,3.43,.371,.23,.359,12);
        cyl(p,white,x,y+.163,3.43,.363,.179,.429,12);
      }
      for(let r=0;r<8;r++){
        const a=r*PI/4;
        bar(p,white,[x+.269*sin(a),2.64,3.43+.269*cos(a)],[x+.229*sin(a),5.84,3.43+.229*cos(a)],.035,.03,5);
      }
    }
    box(p,white,k*2.13,7.041,3.423,4.943,.369,.84).rotation.z=-.315*k;
    box(p,gold,k*2.13,7.294,3.46,4.943,.102,.861).rotation.z=-.315*k;
  }
  box(p,deep,0,6.163,3.213,9.07,.432,.987);
  box(p,gold,0,6.387,3.246,9.37,.091,1.031);
  for(let j=-11;j<=11;j++)box(p,j%3?gold:flame,j*.38,6.166,3.724,.133,.133,.068).rotation.z=.785;
  const shape=new T.ConeGeometry(4.36,1.596,4);
  mesh(p,shape,blue,0,7.149,3.173).scale.z=.163;
  ring(p,gold,0,7.014,3.69,.36,.033);
  star(p,flame,0,7.014,3.72,.251,.39,8,.03);
  box(p,dark,0,4.236,2.663,3.242,3.787,.327);
  ring(p,gold,0,4.245,3.105,1.317,.093);
  ring(p,gold,0,4.245,3.105,1.504,.021);
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    box(p,i%4?gold:flame,1.439*sin(a),4.245+1.439*cos(a),3.126,.054,.09,.05).rotation.z=-a;
  }
  trident(p,light,0,4.245,3.36,1.37);
  glow(p,0,4.245,3.661,4.88,'#40fff8',.74);
  for(let i=0;i<38;i++){
    const a=(i+.32*rnd())*TAU/38,r=26+rnd()*20;
    if(i<2||i>36)continue;
    const x=sin(a)*r,z=-cos(a)*r;
    const size=.74+rnd()*2.24;
    tower(g,x,-3.34+rnd()*5.5,z,size);
    cyl(g,blue,x,-5.62,z,1.57*size,10.59,2.46*size,9);
  }
  for(const k of [-1,1]){
    for(let j=0;j<9;j++){
      const x=k*12.61,z=4.65*(j-4);
      const h=j%3===0?1.76+rnd()*3.5:6.35+1.6*sin(Math.floor(j/3)*4);
      cyl(g,white,x,h/2-3.64,z,.47,h+1.65,.598,12);
      if(j%3!==0){
        box(g,blue,x,h-2.71,z,1.57,.469,1.6);
        box(g,gold,x,h-2.48,z,1.61,.089,1.61);
      }
      if(j%3===1){
        ring(g,white,x,h-2.51,z+2.325,2.325,.36,0,PI/2,PI,20);
        ring(g,gold,x,h-2.51,z+2.325,1.966,.04,0,PI/2,PI,20);
      }
    }
  }
  const rubble=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<119;i++){
    const a=rnd()*TAU,r=11+rnd()*38;
    const rock=mesh(g,rubble,i%2?dark:deep,sin(a)*r,-6.36,-cos(a)*r);
    rock.rotation.y=rnd()*6;
    rock.scale.set(2+rnd()*4,3+rnd()*5,2+rnd()*3);
  }
  box(g,'#4e8791',0,-6.42,0,93,1,93);
  noCast(batch(g));
}

function pier(w){
  const g=w.statics,rand=seeded(834);
  const stone=['#a9cfc9','#9cbeb5','#bed8c3','#add1c4'];
  box(g,deep,0,-.426,0,11.74,.789,17.82);
  for(let i=-5;i<=5;i++)for(let j=-8;j<=8;j++){
    const m=Math.abs(i)===2||Math.abs(i)===5?blue:stone[Math.floor(rand()*4)];
    box(g,m,i*1.051,-.085,j*1.032,1.042,.168,1.027,.014);
    if(Math.abs(i)===2){
      const x=i*1.051,z=j*1.032;
      box(g,gold,x,.003,z,.23,.011,.23).rotation.y=PI/4;
      box(g,deep,x,.009,z,.17,.01,.17).rotation.y=PI/4;
    }
  }
  for(const k of [-1,1])for(const x of [1.569,1.667,2.54,2.631,4.693])box(g,gold,k*x,.005,0,.027,.01,17.413);
  const glyph=group(g,0,.016,-.67);
  cyl(glyph,deep,0,0,0,1.753,.018,1.734,64);
  for(const a of [.66,1.33,1.405,1.681])ring(glyph,gold,0,.014,0,a,.018,PI/2);
  for(let i=0;i<32;i++){
    const p=group(glyph,0,0,0,i*PI/16);
    box(p,i%4?gold:flame,0,.019,1.529,.047,.013,.093).rotation.y=.785;
  }
  star(glyph,gold,0,.014,0,1.29,.346,12,.011).rotation.x=-PI/2;
  star(glyph,blue,0,.028,0,.978,.442,12,.01).rotation.x=-PI/2;
  cyl(glyph,flame,0,.052,0,.117,.015,.126,16);
  for(const k of [-1,1]){
    for(let i=0;i<=6;i++){
      const z=(i-3)*2.86;
      cyl(g,blue,k*5.71,.354,z,.123,.813,.163,9);
      ball(g,flame,k*5.71,.819,z,.101,.104,.101,9);
      if(i<6)curve(g,gold,[[k*5.71,.719,z],[k*5.71,.416,z+1.43],[k*5.71,.719,z+2.86]],.023,10);
    }
    for(const z of [7.329,1.07,-5.189]){
      const x=k*3.872;
      w.circle(x,z,.632);
      shade(g,x,.011,z,2.8,2.83,.71);
      const post=group(g,x,0,z);
      box(post,blue,0,.194,0,1.128,.376,1.118,.037);
      lathe(post,white,0,0,0,[[.64,.351],[.622,.516],[.49,.639],[.413,.88],[.331,4.37],[.39,4.66],[.603,4.856],[.639,5.043]],20);
      for(let j=0;j<14;j++){
        const a=j*PI/7;
        bar(post,white,[.414*sin(a),.79,.414*cos(a)],[.348*sin(a),4.614,.348*cos(a)],.032,.029,5);
      }
      for(const [y,r] of [[.31,.64],[.474,.614],[.648,.491],[.769,.452],[1.139,.443],[4.27,.372],[4.598,.412],[4.849,.599]]){
        cyl(post,gold,0,y,0,r,.056,r+.008,14);
      }
      for(let j=0;j<10;j++){
        const d=group(post,0,0,0,j*PI/5);
        box(d,gold,0,.94,.409,.153,.153,.024).rotation.z=.785;
        box(d,light,0,.94,.426,.083,.083,.016).rotation.z=.785;
      }
      box(post,blue,0,5.086,0,1.312,.308,1.335);
      box(post,gold,0,5.256,0,1.4,.077,1.4);
      cyl(post,white,0,5.43,0,.484,.304,.669,8);
      if(z<6){
        const outer=group(post,0,0,3.13,PI/2);
        ring(outer,white,0,5.202,0,3.13,.271,0,0,PI,32);
        ring(outer,gold,0,5.202,0,2.841,.046,0,0,PI,32);
        bar(outer,gold,[0,8.1,0],[0,6.53,0],.024);
        ball(outer,flame,0,6.41,0,.163,.269,.161,12);
      }
    }
    for(const z of [-7.39,2.715,6.973]){
      const x=(z<0?3.289:2.178)*k;
      const lamp=group(g,x,0,z);
      w.circle(x,z,.295);
      lathe(lamp,blue,0,0,0,[[.294,0],[.313,.147],[.19,.258],[.137,.839],[.29,1.143],[.27,1.21]],10);
      for(const y of [.12,1.138])cyl(lamp,gold,0,y,0,.324,.049,.299,10);
      ball(lamp,flame,0,1.381,0,.212,.23,.212,16);
      ring(lamp,gold,0,1.39,0,.269,.016,0,0,TAU,19);
      glow(lamp,0,1.41,0,1.818,'#ffbf67',.78);
      if(z===2.715)point(w.scene,'#ff9954',3.5,3.6,x,1.436,z);
    }
  }
  for(const z of [-8.557,8.557]){
    const xz=z<0?1.813:1.753;
    for(const k of [-1,1]){
      cyl(g,blue,xz*k,.31,z,.096,.656,.148,9);
      ball(g,gold,xz*k,.681,z,.146,.143,.146,9);
    }
    if(z<0)curve(g,gold,[[-xz,.564,z],[0,.269,z],[xz,.564,z]],.027,16);
    box(g,gold,0,.008,z,11.633,.041,.044);
  }
}

function relics(w){
  const p=group(w.statics,1.56,0,-3.82,-.162);
  w.item('stele',1.56,1.29,-3.82,1.28,2.18,.62,2.8);
  w.circle(1.56,-3.82,.664);
  shade(p,0,.013,0,2.74,1.72,.65);
  box(p,deep,0,.136,0,1.491,.243,.804,.042);
  box(p,gold,0,.306,0,1.333,.116,.709,.019);
  box(p,blue,0,1.172,0,1.126,1.742,.379,.054);
  cyl(p,blue,0,2.014,0,.563,.376,.563,38).rotation.x=PI/2;
  box(p,dark,0,1.254,.19,.906,1.612,.074,.032);
  cyl(p,dark,0,2.014,.187,.452,.074,.452,36).rotation.x=PI/2;
  for(const k of [-1,1])bar(p,gold,[k*.464,.447,.231],[k*.464,2.017,.231],.026);
  ring(p,gold,0,2.014,.231,.464,.026,0,0,PI);
  const plate=surface('drownedStar',384,413,(c,width,h)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#052843';c.fillRect(0,0,width,h);
    c.font='bold 103px SimSun,serif';c.fillStyle='#ffecaa';c.fillText('沉 星',width/2,93);
    c.strokeStyle='#cba762';c.lineWidth=4;
    for(let i=0;i<5;i++){
      c.beginPath();
      for(let j=0;j<193;j++)c.lineTo(38+j*1.59,226+i*22+sin(.093*j)*11);
      c.stroke();
    }
    c.font='46px serif';c.fillText('✦',192,372);
  },false);
  plane(p,lit('#ffffff',1.17,{map:plate}),0,.995,.232,.837,.994);
  trident(p,gold,0,1.951,.267,.435);
  glow(p,0,2.35,.267,.851,'#7bfaf6',.49,'twinkle');
  const door=group(w.statics,0,0,7.95,PI);
  w.item('backtime',0,1.64,7.95,2.42,3.24,.5,2.8);
  w.solid(0,7.95,3.72,.541);
  for(const [m,r,d] of [[deep,1.633,.19],[gold,1.817,.043],[light,1.462,.026],[gold,1.423,.042]])ring(door,m,0,1.606,0,r,d);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    box(door,i%3?gold:light,1.642*sin(a),1.606+1.642*cos(a),.187,.121,.121,.029).rotation.z=-a+PI/4;
  }
  box(door,deep,0,.097,0,2.641,.213,.772,.038);
  const veil=new T.MeshBasicMaterial({color:'#76bfff',map:tex.chart});
  const dial=mesh(w.scene,new T.CircleGeometry(1.421,56),veil,0,1.606,7.95);
  dial.rotation.y=PI;
  glow(door,0,1.606,.17,3.391,'#57caff',.76);
  star(door,light,0,1.606,.104,.559,.194,8,.013);
  w.updates.push(t=>{dial.rotation.z=.143*t;});
}

export function makeAtlantis(){
  const w=zone('ocean',[5.62,8.5]);
  w.scene.background=new T.Color('#085d87');
  w.scene.fog=new T.FogExp2('#086894',.0415);
  w.scene.environment=tex.skyLight;w.scene.environmentIntensity=.211;
  w.scene.add(new T.HemisphereLight('#98f4ff','#3267a7',1.53));
  const sun=new T.DirectionalLight('#ebfdeb',2.27);
  sun.position.set(-5.9,11.73,-6.12);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:14,bottom:-14,near:.2,far:42});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias=.021;sun.shadow.bias=-.00027;
  w.scene.add(sun);
  const bounce=new T.DirectionalLight('#99dcea',.62);
  bounce.position.set(2,2,6);w.scene.add(bounce);
  palace(w);pier(w);relics(w);coralGardens(w);
  batch(w.statics);oceanLight(w);seaLife(w);
  return w;
}

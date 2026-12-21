import * as T from 'three';
import {PI,TAU,box,bar,curve,star,ring,plane,mesh,ball,lathe,cyl,lit,tex,glow,group,point,shade,zone,batch} from './geometry.js';
import {stonework} from './pelagic-mosaic.js';
import {palace} from './pelagic-city.js';
import {surface} from './materials.js';
import {seeded} from './motion.js';
import {oceanLight} from './abyss-water.js';
import {coralGardens,seaLife} from './abyss-reef.js';
import {royalCourt} from './court.js';
import {seaQuest} from './sea-world.js';
import {atoll} from './sea-art.js';
import {jellyGarden} from './jelly-garden.js';
import {coralLibrary} from './coral-library.js';
import {shipwreck} from './shipwreck.js';
import {mirrorHall} from './mirror-hall.js';
import {royalHall} from './royal-bell.js';
import {deepStation} from './deep-station.js';

const {sin,cos}=Math;
const blue='#33869a',deep='#145169',dark='#0a3049',gold='gold';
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

function pier(w,textures){
  const g=w.statics,rand=seeded(834);
  const stone=['#a6cbc1','#afc6bf','#c5d4c6','#a4beb9'].map(textures.tile);
  const lapis=textures.tile('#225f6a'),limestone=textures.tile('#cad9c2');
  box(g,deep,0,-.426,0,11.74,.789,17.82);
  for(let i=-5;i<=5;i++)for(let j=-8;j<=8;j++){
    const m=Math.abs(i)===2||Math.abs(i)===5?lapis:stone[Math.floor(rand()*4)];
    const p=box(g,m,i*1.051,-.085,j*1.032,1.042,.168,1.027,.017);
    const uv=p.geometry.attributes.uv,dx=rand(),dy=rand();
    for(let h=0;h<uv.count;h++)uv.setXY(h,uv.getX(h)*.538+dx,uv.getY(h)*.538+dy);
    if(Math.abs(i)===2)plane(g,textures.frieze,i*1.051,.003,j*1.032,1.032,.26,-PI/2,PI/2);
  }
  for(const k of [-1,1])for(const x of [1.569,1.667,1.942,2.262,2.54,2.631,4.693])box(g,gold,k*x,.005,0,.024,.01,17.413);
  const glyph=group(g,0,.016,-.435);
  cyl(glyph,deep,0,0,0,1.803,.018,1.834,80);
  mesh(glyph,new T.CircleGeometry(1.806,80),textures.compass,0,.012,0).rotation.x=-PI/2;
  for(const a of [.223,.986,1.375,1.791])ring(glyph,gold,0,.014,0,a,.012,PI/2,0,TAU,80);
  ball(glyph,light,0,.027,0,.071,.024,.071,16);
  for(const k of [-1,1]){
    for(let i=0;i<=6;i++){
      const z=(i-3)*2.86;
      cyl(g,lapis,k*5.71,.354,z,.123,.813,.163,9);
      ball(g,flame,k*5.71,.819,z,.076,.084,.076,9);
      if(i<6)curve(g,gold,[[k*5.71,.719,z],[k*5.71,.416,z+1.43],[k*5.71,.719,z+2.86]],.023,10);
    }
    for(const z of [7.329,1.07,-5.189]){
      const x=k*3.872;
      w.circle(x,z,.632);
      shade(g,x,.011,z,2.8,2.83,.71);
      const post=group(g,x,0,z);
      box(post,lapis,0,.194,0,1.128,.376,1.118,.037);
      lathe(post,limestone,0,0,0,[[.64,.351],[.622,.516],[.49,.639],[.413,.88],[.331,4.37],[.39,4.66],[.603,4.856],[.639,5.043]],32);
      for(let j=0;j<16;j++){
        const a=j*PI/8;
        bar(post,limestone,[.414*sin(a),.79,.414*cos(a)],[.348*sin(a),4.614,.348*cos(a)],.035,.029,6);
        const d=group(post,0,0,0,a);
        for(const sign of [-1,1]){
          const edge=group(d,0,sign===1?.797:4.526,sign===1?.428:.388);
          const h=j%2?.46:.771;
          const leaf=ball(edge,j%2?'antique':gold,0,sign*h*.43,0,.077,.518*h,.029,7);
          leaf.rotation.x=-.067;
          ball(edge,lapis,0,sign*h*.41,.019,.052,.435*h,.029,8).rotation.x=-.067;
          if(j%2===0)ball(edge,light,0,sign*.164,.039,.039,.059,.024,7);
        }
        ball(d,gold,0,4.771,.513,.058,.216,.075,7).rotation.x=.833;
      }
      for(const [y,r] of [[.31,.64],[.474,.614],[.648,.491],[.769,.452],[1.139,.443],[4.27,.383],[4.598,.412],[4.849,.599]]){
        cyl(post,gold,0,y,0,r,.056,r+.008,32);
      }
      box(post,lapis,0,5.086,0,1.312,.308,1.335);
      box(post,gold,0,5.256,0,1.4,.077,1.4);
      cyl(post,limestone,0,5.43,0,.484,.304,.669,8);
      if(z<6){
        const outer=group(post,0,0,3.13,PI/2);
        for(const [r,t,m] of [[3.13,.271,limestone],[2.841,.045,gold],[3.382,.049,gold],[2.646,.021,gold]])ring(outer,m,0,5.202,0,r,t,0,0,PI,42);
        for(let i=0;i<23;i++){
          const a=(i+.5)*PI/23;
          const b=group(outer,2.745*cos(a),5.202+2.745*sin(a),0);
          b.rotation.z=a;
          box(b,gold,0,0,0,.125,.125,.098).rotation.z=PI/4;
          if(i%2===1)box(b,lapis,.386,0,0,.541,.093,.579);
          if(i%4===3){
            bar(outer,gold,[b.position.x,b.position.y-.09,0],[b.position.x,b.position.y-.743,0],.014);
            ball(outer,flame,b.position.x,b.position.y-.819,0,.073,.149,.073,10);
          }
        }
      }
    }
    for(const z of [-7.39,2.715,6.973]){
      const x=(z<0?3.289:2.178)*k;
      const lamp=group(g,x,0,z);
      w.circle(x,z,.295);
      shade(g,x,.01,z,1.257,1.271,.54);
      lathe(lamp,lapis,0,0,0,[[.297,0],[.313,.147],[.19,.258],[.137,.726],[.25,.849],[.29,.896],[.27,.921]],20);
      for(const [y,r] of [[.14,.317],[.232,.236],[.694,.163],[.89,.297],[.943,.231]]){
        cyl(lamp,gold,0,y,0,r,.049,r-.018,20);
      }
      ball(lamp,flame,0,1.152,0,.156,.257,.156,20);
      for(let i=0;i<8;i++){
        const d=group(lamp,0,0,0,i*PI/4);
        curve(d,gold,[[0,.923,.207],[0,1.161,.219],[0,1.329,.159],[0,1.417,.055]],.014,8);
        ball(d,gold,0,.931,.223,.037,.098,.031,7).rotation.x=.517;
        ball(d,gold,0,.41,.167,.038,.289,.018,7).rotation.x=-.139;
      }
      cyl(lamp,gold,0,1.439,0,.022,.136,.094,12);
      ball(lamp,gold,0,1.511,0,.039,.046,.039,8);
      glow(lamp,0,1.143,0,1.768,'#ffab56',.82);
      if(z===2.715)point(w.scene,'#ff9954',4.3,3.6,x,1.197,z);
    }
  }
  for(const z of [-8.557,8.557]){
    const xz=z<0?1.813:1.753;
    for(const k of [-1,1]){
      cyl(g,lapis,xz*k,.31,z,.096,.656,.148,9);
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

const settings={
  court:[[5.62,8.5],'#065576',.033],
  garden:[[7.72,9.386],'#085976',.042,jellyGarden],
  library:[[7.32,9.388],'#123956',.038,coralLibrary],
  ship:[[9.412,11.07],'#0c485c',.041,shipwreck],
  mirror:[[6.551,9.653],'#243e6f',.046,mirrorHall],
  palace:[[8.44,10.023],'#08375c',.032,royalHall],
  depth:[[8.776,10.318],'#0a2a50',.043,deepStation],
};
export function makeAtlantis(district='court'){
  const [bounds,hue,falloff,build]=settings[district];
  const w=zone('ocean',bounds);
  w.scene.background=new T.Color('#085d87');
  w.scene.fog=new T.FogExp2(hue,falloff);
  w.scene.environment=tex.skyLight;w.scene.environmentIntensity=.211;
  w.scene.add(new T.HemisphereLight('#98f4ff','#3267a7',1.13));
  const sun=new T.DirectionalLight('#ebfdeb',2.87);
  sun.position.set(-6,10.3,-9.84);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:14,bottom:-14,near:.2,far:42});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias=.021;sun.shadow.bias=-.00027;
  w.scene.add(sun);
  const bounce=new T.DirectionalLight('#99dcea',.62);
  bounce.position.set(2,2,6);w.scene.add(bounce);
  const textures=stonework();
  if(district==='court'){
    palace(w,textures,trident);pier(w,textures);relics(w);coralGardens(w);royalCourt(w);
  }else{
    const q=seaQuest(w,district);
    atoll(w,textures,{crown:!['ship','depth'].includes(district),carpet:district!=='ship'});
    coralGardens(w,bounds);
    build(q,textures);
  }
  batch(w.statics);oceanLight(w);
  if(['garden','court','ship'].includes(district))seaLife(w);
  return w;
}

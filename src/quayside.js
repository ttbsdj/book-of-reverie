import * as T from 'three';
import {group,mat,tex,box,plane,mesh,grid,cyl,curve,star,ring,lit,ball,glow,PI,TAU,lathe} from './geometry.js';
import {lantern} from './folio-world.js';
import {seeded} from './motion.js';
import {lightShaft} from './artisan.js';

export function geraniums(p,x,y,z,width=1.11,yaw=0){
  const flower=group(p,x,y,z,yaw);
  // Fold each branch over a sill. Different depths and angles preserve
  // the mass of the flowers, even when walking along the shopfront.
  const m=mat('#fff9f2',{map:tex.flowers,side:T.DoubleSide,alphaTest:.41,emissive:'#190e06'});
  flower.scale.setScalar(width);
  for(const s of [1,-1]){
    const tuft=mesh(flower,grid(9,5,(u,v)=>{
      const i=u-.5;
      return [i*(.83+.17*v),.492*(v-.236),s*(.113+.105*(1-i*i*4)-v*v*.225)];
    }),m);
    tuft.rotation.y=s===1?0:.1;
  }
  for(let s of [-1,1])plane(flower,m,s*.313,.106,.015,.57,.331,-.18,s*1.04);
  return flower;
}

function laurel(p,x,y,z,height,sweep,rng){
  const b=group(p,x,y,z);
  const to=t=>[sweep*t+.078*Math.sin(6*t),height*t,.118+.091*Math.sin(9*t)];
  curve(b,'walnut',Array.from({length:13},(_,i)=>to(i/12)),.018,26);
  const palette=['#729636','#465c17','#284929','#809632','#5f7021'];
  for(let j=0;j<45;j++){
    const s=j%2===0?1:-1;
    const branch=group(b,...to(rng()),rng()*1.97-.84);
    branch.rotation.z=s*(.31+rng()*1.097);
    const size=.129+rng()*.22;
    branch.scale.setScalar(size);
    const leaf=mesh(branch,grid(4,6,(u,v)=>[(u-.5)*Math.pow(Math.sin(v*PI),.73)*.59,v,.128*Math.abs(u-.5)+.167*Math.sin(v*PI)]),
      mat(palette[j%5],{side:T.DoubleSide,roughness:.45}));
    leaf.rotation.x=rng()*1.5-.51;
    if(rng()<.144){
      for(let i=0;i<5;i++){
        const r=i*TAU/5;
        ball(branch,'#fffde8',Math.cos(r)*.144,.635+.146*Math.sin(r),.272,.077,.17,.048,7).rotation.z=r-PI*.5;
      }
      ball(branch,'gold',0,.635,.307,.072);
    }
  }
}

export function quay(w){
  const p=w.statics,rng=seeded(971);
  const stone=mat('#e3d0b7',{map:tex.plaster,roughness:.87});
  // The little white customs house at the left frames the street corner.
  const house=group(p,-3.516,0,11.337,PI*.5);
  box(house,stone,0,2.577,-1.293,3.719,5.203,2.541);
  box(house,'cream',0,.178,0,3.745,.369,.131);
  const seaward=group(house,1.881,0,-1.267,PI/2);
  box(seaward,'cream',0,.185,0,2.608,.364,.111);
  box(seaward,'cream',0,3.466,0,2.636,.116,.125);
  for(const s of [-1,1]){
    box(seaward,'cream',s*1.203,2.621,0,.137,5.173,.143);
    const roof=group(house,0,5.514,-1.298+s*.659);
    roof.rotation.x=s*.511;
    box(roof,'walnut',0,0,0,4.091,.177,1.868);
    for(let i=-10;i<=10;i++){
      cyl(roof,i%3===1?'#a24329':'#c85c32',i*.192,.071,0,.113,1.852,.113,8).rotation.x=PI/2;
    }
  }
  const gable=grid(1,1,(u,v)=>[(u-.5)*2.574*(1-v),5.123+v*.797,0]);
  mesh(seaward,gable,stone);
  ball(seaward,'teal',0,5.241,.037,.271,.271,.083);
  ring(seaward,'gold',0,5.241,.094,.264,.026);
  star(seaward,'polished',0,5.241,.123,.197,.41,8);
  for(const y of [1.981,4.261]){
    box(seaward,'teal',0,y,.017,1.383,1.437,.113);
    plane(seaward,lit('#ffebc0',1.17,{map:tex.stacks}),0,y,.082,1.264,1.321);
    for(let i=-1;i<=1;i++){
      box(seaward,'teal',i*.309,y,.105,.035,1.316,.038);
      box(seaward,'teal',0,y+i*.337,.104,1.282,.043,.051);
    }
    box(seaward,stone,0,y-.75,.095,1.496,.123,.286);
    geraniums(seaward,0,y-.556,.24,1.482);
  }
  lantern(seaward,1.031,2.421,.221,1.014);
  box(house,'marine',0,1.984,.053,1.491,1.829,.126);
  for(let s of [-1,1]){
    const a=group(house,.387*s,1.972,.149);
    box(a,'teal',0,0,0,.709,1.694,.057);
    for(let i=-6;i<=6;i++)box(a,'marine',0,i*.115,.052,.579,.091,.034).rotation.x=.338;
    for(const k of [-1,1])box(a,'teal',k*.307,0,.041,.076,1.688,.097);
    for(const k of [-1,1])box(a,'teal',0,k*.803,.045,.694,.085,.083);
  }
  box(house,stone,0,1.014,.133,1.688,.164,.297,.037);
  box(house,'teal',0,3.532,.138,3.891,.128,.327);
  geraniums(house,0,3.524,.286,2.215);
  for(const [x,y,h,dx] of [[1.661,.185,3.245,-.36],[1.391,1.85,1.91,.512],[.907,2.888,.528,1.66],[-1.493,.124,3.038,.28]])laurel(house,x,y,.081,h,dx,rng);
  laurel(house,1.823,3.133,.18,.255,1.481,rng);
  w.solid(-4.784,11.337,2.71,3.822);
  for(let j=0;j<11;j++){
    const z=3.364+j*.536;
    box(p,stone,-5.717,.326,z,.466,.664,.518,.04);
    box(p,stone,-5.717,.682,z,.527,.118,.538,.021);
  }
  for(let i=0;i<20;i++){
    const z=3.27+i*.556;
    box(p,stone,-5.051,.037,z,1.883,.101,.551,.019);
    box(p,stone,-4.07,.063,z,.218,.157,.532,.028);
    box(p,stone,5.534,.041,z,1.01,.114,.548,.032);
  }
  for(const [x,z,r] of [[-3.065,10.477,1],[-4.669,8.842,.87],[-3.538,5.308,.81],[4.643,5.952,.711],[4.594,10.672,1.103],[-4.719,-5.49,.82],[4.771,-5.49,.95]]){
    const urn=group(p,x,0,z);urn.scale.setScalar(r);
    lathe(urn,stone,0,0,0,[[.245,0],[.259,.091],[.265,.105],[.361,.56],[.412,.573],[.403,.688],[.337,.693]],16);
    cyl(urn,'dark',0,.651,0,.349,.036);
    for(const y of [.159,.526,.691])ring(urn,'antique',0,y,0,y<.2?.284:.37,.015,PI/2);
    geraniums(urn,0,.764,0,1.135,rng()*PI);
    geraniums(urn,0,.728,0,1.057,rng()*PI);
    w.circle(x,z,r*.318);
  }
  for(const s of [-1,1]){
    for(const z of [-3.287,3.314]){
      const x=3.097*s;
      const vase=group(p,x,0,z);
      box(vase,stone,0,.481,0,.581,.963,.586,.065);
      for(const y of [.117,.946])box(vase,stone,0,y,0,.661,.183,.667,.042);
      geraniums(vase,0,1.086,0,1.279);
      geraniums(vase,0,1.08,0,1.043,1.361);
      w.solid(x,z,.579,.617);
      const lamp=group(p,s*3.896,0,z);
      lathe(lamp,'teal',0,0,0,[[.163,0],[.174,.11],[.101,.45],[.076,.52],[.039,1.77],[.071,1.829],[.057,1.931]],12);
      for(const y of [.436,1.776])cyl(lamp,'gold',0,y,0,.1,.07);
      lantern(lamp,0,2.038,0,1.15);
    }
  }
  // Laundry hanging between the eaves and the adjacent wall.
  const path=t=>[5.43-1.41*Math.sin(t*PI),5.373-.672*Math.sin(t*PI),3.258+7.473*t];
  curve(p,'darkMetal',Array.from({length:27},(_,i)=>path(i/26)),.012);
  for(let n=0;n<6;n++){
    const dx=.065+n*.145;
    const h=.466+rng()*.687;
    const cloth=grid(13,12,(u,v)=>{
      const [x,y,z]=path(dx+u*.123);
      return [x-.072*Math.cos(u*PI*8)-.16*(1-v),y-h*(1-v),z];
    });
    mesh(p,cloth,mat(n===1?'#ffb7a1':'#fff9ee',{map:tex.cloth,side:T.DoubleSide}));
    for(let t of [dx+.01,dx+.107])box(p,'oak',...path(t),.053,.128,.046);
  }
  for(let i=0;i<167;i++){
    const x=(rng()>.52?-1:1)*(2.67+rng()*2.33),z=3.16+rng()*10.21;
    const petal=ball(p,i%4?'#ee8a83':'#ffe1dc',x,Math.abs(x)>4.029&&x<0?.129:.018,z,.034,.006,.017,5);
    petal.rotation.y=rng()*PI;
  }
}

// A distant cut-paper island, with a real rotating beam, a Fresnel glint
// and skerries at different depths. Only its lamp stays warm during the rain.
export function headland(w,rain){
  const island=group(w.scene,-11.46,-1.59,-29,.32);
  const m=lit('#ffffff',1,{map:tex.island,alphaTest:.37,fog:false});
  plane(island,m,0,7.96,0,17.24,15.92);
  const fire=group(island,-.772,13.984,.17);
  ball(fire,lit('#ffed93',4),0,0,0,.211,.217,.194);
  const glint=glow(fire,0,0,.144,4.1,'#ffc164',.787);
  const beam=lightShaft(fire,.18,2.658,23,.57,'#ffa641');
  const wet=new T.Color('#385981'),dry=new T.Color('#fff3de');
  const rng=seeded(65);
  for(let i=0;i<57;i++){
    const x=(rng()-.5)*19.16;
    const rock=mesh(w.statics,new T.DodecahedronGeometry(1,1),mat('#5b5552',{map:tex.plaster}),-11.65+x,-.826,-25.91+rng()*4.57);
    rock.scale.set(.292+rng(),.19+rng()*.638,.592+rng());
    rock.rotation.y=rng()*PI;
  }
  w.updates.push(t=>{
    const r=rain.value;
    m.color.copy(dry).lerp(wet,r);
    fire.rotation.y=1.223*Math.sin(t*.347+.2);
    glint.material.opacity=.319+r*.48+.18*Math.cos(fire.rotation.y*3);
    beam.material.uniforms.power.value=.062+r*.934;
  });
}

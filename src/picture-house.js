import * as T from 'three';
import {box,mesh,group,plane,star,grid,mat,tex,cyl,bar,ball,curve,ring,point,glow,shade,batch,lit,zone,PI,TAU,V} from './geometry.js';
import {seeded} from './motion.js';
import {inscription,painted} from './scenery.js';
import {projectionist} from './projectionist.js';
import {silverScreen} from './silver-screen.js';

export const seatX=.42,seatZ=.63;
const maroon='#7c2326',edging='#c39956',gilt='#eab563',cream='#f6dba7';
const boards=()=>mat('#764032','wood');
const cloth=()=>mat('#ab2c30',{map:tex.velvet,roughness:.97});

function seatFrame(p){
  for(const x of [-.338,.338]){
    box(p,'#3d2530',x,.052,0,.117,.1,.577,.034);
    box(p,boards(),x,.348,.085,.089,.62,.298,.041);
    box(p,boards(),x,.563,.016,.085,.122,.419,.04);
    box(p,'#a86242',x,.666,.007,.101,.062,.591,.021);
    ball(p,'#ca8842',x,.651,-.272,.045,.036,.036,8);
    cyl(p,'#c58e4e',x,.402,.031,.044,.104,.044,10).rotation.z=PI/2;
  }
  const back=group(p,0,.737,.255);
  back.rotation.x=.107;
  box(back,'#512334',0,0,.042,.679,.706,.076,.036);
  box(back,cloth(),0,.007,-.034,.651,.703,.128,.06);
  box(back,maroon,0,.023,.079,.597,.603,.039,.017);
  box(back,cloth(),0,.021,-.104,.57,.562,.047,.02);
  for(const side of [-1,1])box(back,'#b55038',side*.266,.023,.1,.008,.552,.005);
  for(const y of [-.253,.299])box(back,'#b55038',0,y,.1,.536,.008,.005);
  box(back,edging,0,.219,.104,.106,.039,.005);
  for(const x of [-.21,-.07,.07,.21])ball(back,'#942330',x,.147,-.092,.016,.011,.011,7);
  shade(p,0,.004,.02,.955,1.146,.91);
}
function consoleDesk(w){
  const p=group(w.statics,-.237,0,6.311);
  box(p,boards(),0,.872,0,2.436,.11,.928,.044);
  for(const x of [-1.06,1.06])for(const z of [-.351,.351])box(p,boards(),x,.431,z,.117,.862,.096);
  box(p,'#303b46',-.33,1.099,0,1.024,.348,.637,.047);
  for(let i=0;i<12;i++)box(p,'#11172b',-.73+i*.049,1.063,.32,.028,.112,.02);
  box(p,'#192631',-.322,1.344,.009,1.02,.21,.623,.017);
  for(const x of [-.63,-.026]){
    cyl(p,'#a7864c',x,1.473,.016,.218,.044,.21,36);
    for(let i=0;i<5;i++)cyl(p,'#231f2c',x+.14*Math.sin(i*TAU/5),1.497,.016+.14*Math.cos(i*TAU/5),.046,.009,.046,11);
    cyl(p,'#302229',x,1.52,.016,.042,.113,.042);
  }
  inscription(p,'星汐　·　放映',-.626,1.206,.33,.399,.106);
  const panel=group(p,.623,1.073,.131);panel.rotation.x=-.416;
  box(panel,'#354550',0,0,0,.676,.384,.188,.044);
  inscription(panel,'开 始 放 映',-.104,.012,.103,.369,.125);
  cyl(panel,'#6c4527',.192,.006,.122,.106,.066,.108).rotation.x=PI/2;
  cyl(panel,lit('#ed7b31',1.76),.192,.006,.159,.081,.04,.081).rotation.x=PI/2;
  const shine=glow(panel,.192,.006,.197,.516,'#fdba34',.7);
  for(const x of [-1.033,-.918]){
    const stub=group(p,x,.957,.157,.12+x*.19);
    inscription(stub,'星汐',0,.002,0,.104,.241,0,{rx:-PI/2,ink:'#813535',paper:'#ffeabe',border:false});
  }
  shade(p,0,0,0,3.6,1.47);
  w.solid(-.237,6.311,2.415,.914);
  return shine;
}

function dust(w){
  const rng=seeded(92314);
  const sprite=painted(32,32,c=>{
    const r=c.createRadialGradient(16,16,0,16,16,15);
    r.addColorStop(0,'#ffffffdd');r.addColorStop(.46,'#fff7d494');r.addColorStop(1,'#ffba6200');c.fillStyle=r;c.fillRect(0,0,32,32);
  });
  const g=new T.BufferGeometry(),pts=new Float32Array(2100*3);
  for(let i=0;i<pts.length;i+=3){
    pts[i]=rng()*14-7;pts[i+1]=.4+6.6*rng();pts[i+2]=14*rng()-7;
  }
  g.setAttribute('position',new T.BufferAttribute(pts,3));
  const mote=new T.Points(g,new T.PointsMaterial({size:.026,map:sprite,color:'#ffe3a9',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.63}));
  w.scene.add(mote);
  const beams=group(w.scene);
  for(const j of [-2,-1,0,1]){
    const x=j*3.12+1.56;
    const map=painted(96,96,c=>{
      for(let i=0;i<96;i++){
        const grd=c.createLinearGradient(0,0,0,96),amount=Math.round(80*Math.sin(i*PI/96)*(.5+rng()*.5));
        grd.addColorStop(0,'rgba(251,211,145,'+amount/255+')');grd.addColorStop(1,'rgba(252,165,83,0)');
        c.fillStyle=grd;c.fillRect(i,0,1,96);
      }
    });
    for(const k of [-1,0,1]){
      const material=lit('#fff2b2',1.18,{map,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.29,blending:T.AdditiveBlending});
      mesh(beams,grid(1,1,(u,v)=>[-7.42+v*9.1,6.15+k*.19-6.4*v,-x+(u-.5)*(2.36+1.67*v)-3.75*v,u,1-v]),material);
    }
  }
  const projection=mesh(w.scene,grid(1,1,(u,v)=>[-.825+.825*v+(u-.5)*(.073+11.56*v),4-.23*v,7.86-15.1*v,u,v]),
    lit('#acdfff',.54,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.05}));
  const light=glow(w.scene,-.825,4,7.808,2.67,'#cce8ff',.86);
  return (t,power)=>{mote.position.set(.33*Math.cos(.12*t),.273*Math.sin(.19*t),-.57*Math.sin(.214*t));
    projection.material.opacity=power*(.023+.002*Math.cos(t*36));light.material.opacity=power*.94;
  };
}

export function auditorium(){
  const w=zone('dawn',[7.18,7.655]),scene=w.scene;
  scene.background=new T.Color('#0f1924');scene.environment=tex.skyLight;scene.environmentIntensity=.213;
  scene.fog=new T.FogExp2('#735352',.016);
  const main=new T.HemisphereLight('#ead6c7','#855345',.87);
  const sun=new T.DirectionalLight('#ffda93',2.19);sun.position.set(-9,8,4);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:38});sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00026;sun.shadow.normalBias=.019;
  scene.add(main,sun);
  const reflected=point(scene,'#88d6ff',48,14,0,3,-4.44);
  const aisle=point(scene,'#ffe3b4',1.1,2.66,.71,1.82,.06);
  point(scene,'#ffb055',6.57,5,-1.127,2.7,6.72);
  const screen=silverScreen(tex.interview.image);
  const silver=plane(scene,lit('#ffffff',1.12,{map:screen.texture}),0,3.512,-7.37,11.81,4.92);
  const seats=seatRows(w),shine=consoleDesk(w),air=dust(w);
  house(w);batch(w.statics);
  let projected=false,chair=0,gaze=0,frameNo=-2;
  const update=t=>{
    const dim=projected?.58:1;
    main.intensity=.99*dim;sun.intensity=2.26*dim;
    reflected.color.set(frameNo===-4?'#ffb575':'#88d6ff');
    reflected.intensity=frameNo===-3?2:projected?49:19;
    aisle.intensity=frameNo===-3?1.65:1.05;
    shine.material.opacity=projected?.06:.55+.16*Math.cos(t*2);
    silver.material.color.setScalar(projected?1.23:.89);
    seats(t,chair,gaze,projected);air(t,frameNo===-3?.045:projected?1:.1);
  };
  w.updates.push((t,dt,s)=>{projected=s.leaf.projecting;update(t);});
  w.project=(time,frame,sit=0,turn=0)=>{
    chair=sit;gaze=turn;frameNo=frame;screen.draw(frame);update(time);
  };
  return w;
}
function cushion(p){
  box(p,'#492139',0,.005,-.186,.598,.098,.497,.045);
  box(p,cloth(),0,.06,-.182,.598,.084,.504,.038);
  box(p,'#b85834',0,.034,-.435,.533,.009,.009);
}
function seatRows(w){
  const xs=[-6.03,-5.19,-4.35, -2.1,-1.26,-.42,.42, 2.69,3.53,4.37,5.21,6.05];
  const positions=[],upright=[];
  for(let i=-3;i<=3;i++){
    const z=seatZ+i*1.358;
    for(const [left,right] of [[-6.03,-4.35],[-2.1,.42],[2.69,6.05]])w.solid((left+right)/2,z,right-left+.77,.705);
    for(const x of xs){
      positions.push([x,0,z]);
      if(i!==0||Math.abs(x)>.43)upright.push([x,.399,z+.134]);
    }
    for(const x of [-3.225,1.55]){
      box(w.statics,'#471f24',x,.007,z,1.282,.012,1.362);
      for(const s of [-1,1]){box(w.statics,'#bb7537',x+.567*s,.016,z,.017,.007,1.362);
        box(w.statics,lit('#ffa747',1.38),x+s*.597,.038,z,.052,.039,.136);}
    }
  }
  // Batch the woodworking once. Reuse the same local geometry at every seat.
  function repeat(make,coords,tilt){
    const unit=group();make(unit);batch(unit);
    for(const part of unit.children){
      if(!part.isMesh)continue;
      const instances=new T.InstancedMesh(part.geometry,part.material,coords.length);
      instances.castShadow=part.castShadow;instances.receiveShadow=part.receiveShadow;
      part.updateMatrix();
      coords.forEach(([x,y,z],i)=>{
        const m=new T.Matrix4().makeRotationX(tilt);m.setPosition(x,y,z);m.multiply(part.matrix);
        instances.setMatrixAt(i,m);
      });
      w.scene.add(instances);
    }
  }
  repeat(seatFrame,positions,0);repeat(cushion,upright,1.23);
  const ours=group(w.scene,seatX,.399,seatZ+.134);cushion(ours);batch(ours);
  const other=group(w.statics,-.42,.399,seatZ+.134);cushion(other);
  const ticket=group(ours,0,.109,-.26,.128);
  inscription(ticket,'四排　七座',0,.002,0,.274,.129,0,{rx:-PI/2,ink:'#71392e',paper:'#f7db98',trim:'#ad6331'});
  const heart=projectionist(group(w.scene,-.42,0,seatZ+.005,PI));
  const spark=glow(w.scene,seatX,.908,seatZ-.003,.59,'#ffd682',.44);
  return (t,sit,turn,on)=>{
    ours.rotation.x=1.23*(1-sit);
    ticket.visible=sit<.55;
    spark.visible=on&&sit===0;spark.material.opacity=.33+.11*Math.sin(2*t);
    heart(t,turn);
  };
}

function drapes(p){
  // Gathered velvet with a continuous gold hem.
  function drop(s,u,v){
    const fold=Math.cos(u*8*PI+.32*Math.sin(v*PI))+.21*Math.sin(39*u);
    const tied=Math.exp(-((v-.32)**2)*43);
    const width=1.56-.79*tied-.13*Math.sin(v*PI);
    return [s*(7.48-u*width),.56+6.48*v+.115*fold*(1-v),-7.28+.236*fold*(1-.6*tied)+.088*Math.sin(v*6),u,v];
  }
  for(const s of [-1,1]){
    mesh(p,grid(92,36,(u,v)=>drop(s,u,v)),mat('#8b1721',{map:tex.velvet,side:T.DoubleSide}));
    for(const v of [.032,.055,.316,.327])curve(p,edging,Array.from({length:85},(_,i)=>{
      const [x,y,z]=drop(s,i/84,v);return [x,y,z+.035];
    }),v>.25?.042:.022,85,false,5);
    const x=s*6.76;
    bar(p,gilt,[x,2.517,-7.02],[x,2.028,-7],.012);
    ball(p,edging,x,2.06,-7,.105);
    cyl(p,gilt,x,1.86,-7,.068,.33,.14,10);
  }
  for(let j=-2;j<=2;j++){
    const valance=(u,v)=>[j*2.95+(u-.5)*3.08,7.49-(.74+.638*Math.sin(PI*u))*v,-7.134+.114*Math.cos(12*PI*u)+v*.125];
    mesh(p,grid(82,10,valance),mat(j%2?'#92202a':'#70162b',{side:T.DoubleSide,map:tex.velvet}));
    curve(p,gilt,Array.from({length:90},(_,i)=>valance(i/89,1)),.042,86,false,6);
    for(let i=0;i<31;i++){
      const [x,y,z]=valance((i+.5)/31,1);bar(p,edging,[x,y,z],[x,y-.097,z],.012,.017,5);
    }
  }
}

function house(w){
  const p=w.statics,rng=seeded(121);
  for(let i=0;i<42;i++)box(p,mat(i%3?'#55312d':'#5f3731','wood'),i*.36-7.38,-.07,0,.356,.14,16.6);
  box(p,'#16172b',0,7.52,0,15.22,.16,16.5);
  box(p,'#222233',0,3.76,-8.03,15.2,7.53,.17);
  box(p,'#662b26',0,.323,-7.041,14.96,.653,1.925);
  box(p,'walnut',0,.683,-7.016,14.96,.104,1.953);
  box(p,edging,0,.617,-6.065,14.9,.042,.043);
  w.solid(0,-7.02,15.1,2.02);
  box(p,'#141029',0,3.518,-7.569,12.67,5.331,.273);
  for(const y of [.942,6.09])box(p,'#cd804f',0,y,-7.405,12.49,.037,.034);
  drapes(p);
  for(const s of [-1,1]){
    const left=group(p,s*7.52,0,0,-s*PI/2);
    box(left,mat('#976e57',{map:tex.plaster}),0,3.73,-.09,16.1,7.51,.17);
    for(let i=-13;i<14;i++){
      box(left,mat(i%2?'#26383d':'#313941','wood'),i*.586,.886,.022,.57,1.755,.062);
      box(left,boards(),i*.586,.75,.061,.032,1.417,.046);
    }
    for(const y of [.145,1.78,5.21,7.21])box(left,boards(),0,y,.035,16.06,.158,.19);
    for(const j of [-2,-1,0,1,2]){
      const x=3.12*j;
      box(left,'#462427',x,3.597,.091,.228,7.173,.164);
      for(const dx of [-.089,.089])box(left,edging,x+dx,3.65,.187,.016,6.566,.026);
      const lamp=group(left,x,3.18,.223);
      box(lamp,boards(),0,0,0,.419,.921,.142,.059);
      box(lamp,lit('#ffcc7d',2.45),0,.024,.194,.292,.702,.269,.066);
      for(const y of [-.378,-.314,.334,.419])box(lamp,edging,0,y,.187,.378,.051,.326,.022);
      for(const dx of [-.123,0,.123])box(lamp,'#662f1d',dx,.02,.328,.016,.732,.021);
      glow(lamp,0,.02,.441,2.87,'#ff8e42',.57);
      if(Math.abs(j)===1)point(w.scene,'#ffa064',11,7,s*6.66,3.235,x*s);
      box(p,boards(),0,7.232,x,15.1,.32,.262);
    }
    for(let j=-2;j<2;j++){
      const x=j*3.12+1.56;
      const win=group(left,x,6.122,.048);
      box(win,'walnut',0,0,0,2.65,1.65,.055);
      for(const k of [-1,0,1])for(const dy of [-.32,.32])box(win,lit(s===-1?'#fff1be':'#fbb670',s===-1?1.65:.78),k*.795,dy,.061,.738,.59,.066);
      for(const dy of [-.812,.812])box(win,edging,0,dy,.085,2.68,.026,.053);
      for(let h=0;h<4;h++){
        let xp=.34+rng()*.92,yp=.88;
        for(let k=0,m=rng()*9+5;k<m;k++){
          const dx=.08*Math.sin(k*.7);bar(win,'#633729',[xp,yp,.205],[xp+dx,yp-.11,.208],.013,.012,4);
          xp+=dx;yp-=.11;
          const leaf=ball(win,k%3?'#4e7541':'#857a2b',xp+k%2*.146-.064,yp,.21,.074,.137,.021,6);
          leaf.rotation.z=k%2?-.65:.81;
        }
      }
    }
    for(let j=0;j<3;j++)box(p,'#562934',s*6.223,7.123-j*.24,0,.167,.084,15.6);
  }
  const rear=group(p,0,0,8.058,PI);
  box(rear,mat('#796055',{map:tex.plaster}),0,3.75,-.12,15.12,7.52,.22);
  for(const [y,h] of [[.88,1.76],[5.3,.12],[7.2,.25]])box(rear,boards(),0,y,.033,15.16,h,.111);
  for(const x of [-.825,.825]){
    box(rear,boards(),x,4,.018,1.591,1.421,.205);
    box(rear,'#101422',x,4,.12,1.34,1.18,.064);
    if(x>0){
      for(const dx of [-.214,.214]){
        cyl(rear,'#73503a',x+dx,4.22,.176,.24,.037,.24,24).rotation.x=PI/2;
        for(let j=0;j<5;j++)ball(rear,'#171422',x+dx+.137*Math.sin(TAU*j/5),4.22+.137*Math.cos(TAU*j/5),.199,.052,.052,.013,9);
      }
      box(rear,'#544037',x,3.758,.205,.72,.418,.239);
    }else{
      const light=group(rear,x,4.3,.2);
      cyl(light,'#996531',0,.074,0,.049,.18,.31,18);
      ball(light,lit('#ffba61',2),0,-.024,0,.094);glow(light,0,-.13,.14,1.037,'#eda153',.58);
    }
  }
  for(const s of [-1,1]){
    const d=group(rear,s*5.463,0,.112);
    box(d,'walnut',0,1.433,0,2.17,2.88,.19);
    for(const u of [-1,1]){
      box(d,boards(),u*.483,1.32,.111,.925,2.616,.083);
      ring(d,edging,u*.48,1.933,.167,.249,.043);
      cyl(d,'#1b2b3a',u*.48,1.933,.184,.224,.021,.224).rotation.x=PI/2;
      bar(d,gilt,[u*.137,.981,.221],[u*.137,1.382,.221],.023);
    }
    inscription(d,'散　场',0,3.043,.075,1.279,.397,0,{paper:'#143937',ink:'#c8faac'});
  }
  inscription(rear,'星　汐　电　影　院',0,5.8,.066,5.79,.81,0,{paper:'#45202c',ink:'#fff2ce',trim:'#eaaf63'});
  for(const x of [-3.24,3.24])star(rear,gilt,x,5.8,.136,.272,.47,5);
}

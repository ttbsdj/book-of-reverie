import * as T from 'three';
import {group,box,bar,ball,star,cyl,ring,lathe,grid,mesh,plane,curve,batch,glow,lit,tex} from './geometry.js';
import {axis,bank,memories,END,ease} from './river-course.js';
import {createBook} from './magic.js';
import {seeded} from './motion.js';
const {sin,cos,PI,sqrt,abs}=Math;
function palette(){
  const paint=(color,map)=>new T.MeshLambertMaterial({color,map,side:T.DoubleSide});
  return {
    brick:paint('#a7a397',tex.pave),white:paint('#fff6da',tex.plaster),
    stone:paint('#c4bcaa',tex.plaster),slate:paint('#395667',tex.plaster),
    trim:paint('#344354',tex.wood),wood:paint('#9d5233',tex.timber),
    post:paint('#693930',tex.wood),red:paint('#cb3523',tex.wood),redRoof:paint('#ac3c2e',tex.plaster),
    gold:paint('#ffcf76',tex.bronze),honey:lit('#ffcc76',1.76),ember:lit('#ffa545',1.94,{side:T.DoubleSide}),
    cream:lit('#fff1ad',1.7),jade:paint('#207b82',tex.wood),ink:paint('#233846',tex.wood)
  };
}
function lantern(p,m,x,y,z,r=.3,sprite=false){
  const body=group(p,x,y,z);body.scale.setScalar(r);
  const silk=grid(24,10,(u,v)=>{
    const a=PI*2*u,h=(v-.5)*2,mid=Math.sqrt(1-h*h*.78);
    const pleat=Math.cos(a*12);
    const rr=mid*(.982+pleat*.023);
    const w=(.835+.135*pleat)*(1.-.42*h*h);
    return [rr*sin(a),1.223*h,rr*cos(a),u,v,[w,.28*w*w+.022,.24*w*w+.072]];
  });
  mesh(body,silk,m.ember);
  for(const sign of [-1,1]){
    ring(body,m.honey,0,.947*sign,0,.721,.039,PI/2,0,PI*2,14);
    ring(body,m.red,0,.878*sign,0,.76,.024,PI/2,0,PI*2,12);
  }
  star(body,m.honey,0,0,1.018,.261,.326,4,.032);
  for(const k of [-1,1]){
    cyl(body,m.post,0,k*1.23,0,.52,.19,.521,10);
    cyl(body,m.honey,0,k*1.077,0,.69,.073,.682,10);
  }
  cyl(body,m.gold,0,-1.653,0,.057,.638,.086,6);
  cyl(body,m.red,0,-2.187,0,.069,.515,.136,6);
  if(sprite)glow(p,x,y,z,r*9.17,'#ff9e49',.405);
}
// Tile fields curve upward at the corners; the dark moulding follows
// exactly the same curve, so the eaves remain closed from river level.
function roof(p,m,x,y,z,w,d,h,red=false){
  const fields=group(p,x,y,z);
  const point=(k,u,v)=>{
    const t=2*u-1,flare=t**4;
    return [t*w*.5*(.847+.153*v),h*((1-v)**1.76+.211*flare*v+.068*flare),v*d*.5*k];
  };
  for(let k of [-1,1]){
    mesh(fields,grid(18,7,(u,v)=>[...point(k,u,v),u*w*.334,v*d*.211]),red?m.redRoof:m.slate);
    for(let i=0;i<=18;i++){
      const nodes=Array.from({length:6},(_,j)=>point(k,i/18,j/5));
      curve(fields,i===0||i===18?m.gold:m.trim,nodes,i===0||i===18?.081:.038,6,false,4);
    }
    const nodes=Array.from({length:17},(_,j)=>point(k,j/16,1));
    curve(fields,m.trim,nodes,.115,18,false,6);
    curve(fields,m.gold,nodes.map(([x,y,z])=>[x,y-.127,z]),.039,18,false,5);
  }
  box(fields,m.trim,0,h,0,w*.904,.234,.253);
  box(fields,m.trim,0,.028,0,w*.82,.191,d*.83);
  for(let k of [-1,1]){
    bar(fields,m.trim,[k*.395*w,h,0],[k*.48*w,h+.26,0],.14,.092,7);
    ball(fields,m.gold,k*.48*w,h+.279,0,.089,.138,.089,7);
  }
}
function house(p,m,x,y,z,w,d,n,yaw=0,red=false){
  const g=group(p,x,y,z,yaw);
  box(g,m.brick,0,-.235,0,w+.29,1.02,d+.29);
  for(let i=0;i<n;i++){
    const base=.135+i*3.03;
    box(g,m.white,0,base+1.442,0,w,2.89,d);
    box(g,m.post,0,base+.06,0,w+.48,.34,d+.48);
    for(let k=0;k<4;k++){
      const sz=k%2?d:w;
      const face=group(g,0,base,0,k*PI/2);
      const depth=(k%2?w:d)/2;
      box(face,m.post,0,2.76,depth,sz+.19,.197,.19);
      for(const a of [-1,1])box(face,m.post,a*sz/2,1.43,depth,.21,3,.21);
      const win=sz*.19;
      for(let q=-1;q<=1;q++){
        const X=q*sz*.287;
        box(face,m.post,X,1.491,depth+.02,win+.202,1.762,.132);
        const tone=cos(x*5.31+q*1.62+i*.68+k*.54);
        const panel=lit(tone<-.907?'#49727c':tone<-.15?'#ff9d54':'#ffd582',1.19+tone*.228);
        box(face,panel,X,1.533,depth+.094,win,1.501,.035);
        for(let j=-1;j<=1;j++)box(face,m.post,X+j*win*.24,1.522,depth+.136,.057,1.52,.038);
        for(const b of [-1,1])box(face,m.post,X,1.531+b*.434,depth+.117,win,.069,.05);
      }
      if(k===0){
        for(const a of [-1,1])lantern(face,m,a*sz*.415,2.13,depth+.496,.316);
        for(let j=-2;j<=2;j++)bar(face,m.trim,[j*sz*.214,2.4,depth],[j*sz*.214,2.844,depth+.729],.077,.091,6);
        box(face,m.trim,0,.548,depth+.23,sz*.96,.17,.562);
        const blossoms=new T.MeshBasicMaterial({map:tex.flowers,alphaTest:.44,color:'#eaccaa',side:T.DoubleSide});
        for(let j=0;j<3;j++){
          const X=(j-1)*sz*.268;
          if(Math.sin(X+x+z+j+i*2)<-.2)continue;
          plane(face,blossoms,X,.617,depth+.564,sz*.272,.91);
        }
      }
    }
    if(i<n-1){
      box(g,m.slate,0,base+2.887,0,w+1.61,.25,d+1.71);
      for(let side of [-1,1])box(g,m.red,0,base+3.106,side*(d+.914)*.5,w+.8,.105,.109);
    }
  }
  roof(g,m,0,n*3.03+.03,0,w+1.99,d+2.14,1.94,red);
}
function tower(p,m,x,y,z,height){
  const a=group(p,x,y,z);
  for(let i=0;i<height;i++){
    const size=4.9-i*.55;
    const h=i*2.734;
    box(a,m.red,0,h+1.113,0,size,2.331,size);
    for(let j=0;j<4;j++){
      const wall=group(a,0,h,0,j*PI/2);
      for(const s of [-1,0,1]){
        box(wall,m.honey,s*size*.28,1.212,size*.5,size*.196,1.295,.045);
        box(wall,m.post,s*size*.28,1.212,size*.5+.025,.102,1.33,.061);
      }
    }
    roof(a,m,0,h+2.099,0,size+2.68,size+2.26,1.448);
  }
  bar(a,m.gold,[0,height*2.734,0],[0,height*2.734+3.03,0],.275,.016);
  for(let j=0;j<4;j++)ball(a,m.gold,0,height*2.734+1.14+j*.351,0,.335-j*.065,.141,.331-j*.065,8);
}
function cameo(p,index,row,x,y,z,w,h){
  const picture=tex.riverActors.clone();
  const sx=.003,sy=.003;
  picture.repeat.set(1/3-2*sx,.5-2*sy);
  picture.offset.set(index/3+sx,row===0?.5+sy:sy);picture.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map:picture,alphaTest:.46,side:T.DoubleSide,alphaToCoverage:true});
  const art=plane(p,mat,x,y,z,w,h);
  art.userData.localTexture=picture;return art;
}
function bridge(scene,m,mark){
  const s=memories[0].at,p=group(scene,axis(s),0,-s);
  const a=group(p);
  const shape=(u,v)=>{
    const theta=u*PI;
    const x=(13.84+1.02*v)*cos(theta),y=-.52+(8.92+v*1.29)*sin(theta);
    return [x,y];
  };
  const crown=x=>9.94-.0167*x*x;
  for(let k of [-1,1]){
    mesh(a,grid(74,9,(u,v)=>{
      const [x,y]=shape(u,1);return [x,y+(crown(x)-y)*v,k*1.68,x*.21,y*.21+(crown(x)-y)*v*.19];
    }),m.brick);
    for(let i=0;i<33;i++){
      const geo=grid(3,1,(u,v)=>{
        const [x,y]=shape((i+.016+.968*u)/33,v);
        return [x,y,k*(1.791+.012*(i%2)),u*.546,v*.55];
      });mesh(a,geo,i%2?m.stone:m.white);
    }
    for(const v of [0,1]){
      const path=Array.from({length:33},(_,i)=>[...shape(i/32,v),1.83*k]);
      curve(a,m.slate,path,.096,64,false,7);
    }
    for(let j=-11;j<=11;j++){
      const x=j*1.435,h=crown(x);
      box(a,m.red,x,h+.54,1.616*k,.223,1.67,.242);
      box(a,m.trim,x,h+1.41,1.616*k,.322,.124,.342);
      ball(a,m.gold,x,h+1.546,1.616*k,.13,.171,.13,7);
      if(j%3===0)lantern(a,m,x,h-.56,2.015*k,.375);
    }
    for(const [dy,col,r] of [[.1,m.slate,.205],[.49,m.red,.086],[1.23,m.red,.125]]){
      const path=Array.from({length:25},(_,i)=>{const x=(i-12)*1.48;return [x,crown(x)+dy,1.616*k];});
      curve(a,col,path,r,32,false,6);
    }
    box(a,m.brick,k*16.76,2.51,0,4.01,6.5,4.31);
    for(let j=0;j<3;j++)lantern(a,m,k*(5.12+j*1.9),7-j*.68,2.19,.432,j===0);
  }
  mesh(a,grid(48,1,(u,v)=>[...shape(u,0),3.53*(v-.5),u*10,v]),m.brick);
  mesh(a,grid(46,1,(u,v)=>[32*u-16,crown(32*u-16),3.42*(v-.5),u*7,v]),m.stone);
  for(let k of [-1,1])for(let j=0;j<2;j++)box(a,m.red,k*2.62,11.36,j?1.22:-1.22,.327,3.18,.342);
  roof(a,m,0,12.93,0,7.65,5.15,1.95);
  for(const k of [-1,1])lantern(a,m,k*1.95,12.23,1.72,.32);
  batch(a);
  const tether=group(p,0,8.447,1.04);
  const silk=cameo(tether,mark,0,0,-3.31,0,5.39,4.99);
  const string=bar(tether,m.post,[0,0,0],[0,-2.89,0],.031);
  string.position.z=-.036;
  const ribbons=[];
  for(const k of [-1,1]){
    const points=Array.from({length:13},(_,j)=>[k*(1.1+.26*sin(j*.591)),-3.3-j*.215,-.14-j*.073]);
    const r=curve(tether,k===1?m.red:m.gold,points,.049,26,false,4);ribbons.push(r);
  }
  return (time,s0)=>{
    p.visible=s0<s+14&&s0>s-131;
    tether.rotation.z=.118*sin(1.967*time);
    tether.rotation.x=.12+.107*cos(2*time);
    silk.rotation.y=.14*sin(time*2.27);
    ribbons.forEach((r,i)=>r.rotation.y=.145*cos(2.72*time+i));
  };
}

function pier(p,m,x,y,z,w,d){
  const n=Math.ceil(d/.5);
  for(let j=0;j<n;j++){
    box(p,j%3===0?m.post:m.wood,x,y,z+(j+.5-n*.5)*d/n,w,.224,d/n-.017);
  }
  for(let k of [-1,1]){
    box(p,m.post,x+k*(w/2-.358),y-.228,z,.29,.27,d);
    for(let i=0;i<Math.ceil(d/3);i++){
      const r=z-d/2+3*i+.52;
      cyl(p,m.post,x+k*(w*.5-.21),y-.354,r,.169,2.53,.194,10);
      for(let j=0;j<3;j++)cyl(p,m.gold,x+k*(w*.5-.21),y+.69+j*.062,r,.196,.043,.196,10);
    }
  }
}
function wheel(p,m){
  const b=group(p,14.721,3.83,-1,-.49);
  for(const k of [-1,1]){
    for(const j of [-1,1])bar(b,m.post,[k*2.29,-4.7,j*.95],[0,0,j*.95],.154,.258);
    box(b,m.gold,0,0,.973*k,.78,.788,.242);
  }
  const w=group(b);
  for(let j=0;j<16;j++){
    const z=group(w);z.rotation.z=j*PI/8;
    box(z,m.wood,0,4.137,0,1.39,.221,1.711).rotation.z=.182;
    for(const k of [-1,1]){
      box(z,m.wood,0,2.07,.703*k,.122,4.068,.134);
      box(z,m.gold,0,3.544,.703*k,.093,.21,.168);
    }
  }
  for(const k of [-1,1]){
    ring(w,m.wood,0,0,k*.672,3.927,.194,0,0,2*PI,36);
    ring(w,m.red,0,0,k*.732,3.622,.064,0,0,2*PI,36);
    ring(w,m.wood,0,0,k*.713,1.627,.149,0,0,2*PI,27);
  }
  bar(w,m.post,[0,0,-1.2],[0,0,1.2],.429,.412,12);
  ball(w,m.gold,0,0,1.186,.407,.407,.185,10);
  batch(w);return w;
}
function village(scene,m,mark){
  const s=memories[1].at;
  const p=group(scene,axis(s),0,-s);
  const a=group(p);
  for(let k of [-1,1]){
    pier(a,m,k*15.08,.89,-3.85,5.17,42.73);
    for(let j=0;j<5;j++){
      house(a,m,k*(18.65+(j%2)*1.24),.94,11.43-j*8.395,6.435,5.861,1+(j+(k<0?0:1))%3,-k*1.38,j%3===0);
      if(j%2===1){
        const x=k*12.64;
        box(a,m.post,x,2.491,11.42-j*8.399,.21,3.236,.237);
        bar(a,m.post,[x,4.04,11.42-j*8.399],[x-k*1.153,4.04,11.42-j*8.399],.091);
        lantern(a,m,x-k*.93,3.37,11.42-j*8.399,.381);
      }
    }
  }
  tower(a,m,-16.36,1.43,-31.277,5);
  // The edge of the boat points up the channel. Its passenger stays above
  // the rail from either steering extreme, even on a narrow display.
  const punt=group(p,11.92,0,1.126,-.233);
  const hull=lathe(punt,m.wood,0,.047,0,[[0,0],[.62,.042],[.931,.232],[1.29,.775],[1.21,.836],[1.06,.726],[.89,.252],[0,.196]],28);
  hull.scale.set(1.22,1,2.81);
  const trim=ring(punt,m.gold,0,.848,0,1.261,.059,PI/2);trim.scale.set(1.22,2.81,1);
  box(punt,m.jade,0,.77,1.842,2.168,.248,1.756);
  for(const z of [-2.036,.711]){
    for(let k of [-1,1])cyl(punt,m.post,k*1.177,2,z,.058,2.711,.062,7);
  }
  mesh(punt,grid(26,7,(u,v)=>[1.456*cos(PI*u),2.28+1.269*sin(PI*u),-2.533+3.562*v,u*2.174,v*2.233]),m.jade);
  for(const z of [-2.511,-1.014,1.025]){
    ring(punt,m.gold,0,2.28,z,1.421,.061,0,0,PI,24);
  }
  batch(punt);
  const pet=cameo(punt,mark,1,.0,2.215,2.362,3.021,3.048);
  const mill=wheel(p,m);batch(a);
  const line=group(p);
  for(let j=0;j<2;j++){
    const pts=[];
    for(let i=0;i<=14;i++){
      const x=(i-7)*2.19,h=6.042+.0135*x*x,z=-9.351-j*3.67-.217*x;
      pts.push([x,h,z]);
      if(i%2!==j)lantern(line,m,x,h-.511,z,.27);
    }
    curve(line,m.post,pts,.036,32,false,4);
  }
  batch(line);
  return (t,s0)=>{
    p.visible=s0>s-140&&s0<s+41;
    mill.rotation.z=-t*.41;
    punt.position.y=.066*sin(t*2.27);punt.rotation.z=.039*cos(t*2.24);
    pet.rotation.z=.047*sin(t*1.61);
    pet.rotation.y=-.19+.146*sin(t*.83);
    pet.position.y=2.238+.043*sin(t*3.2);
  };
}
function lamp(m,which){
  const p=group();
  lathe(p,m.red,0,.079,0,[[0,-.07],[.265,-.052],[.403,.034],[.446,.144],[0,.155]],14);
  ring(p,m.honey,0,.223,0,.431,.032,PI/2,0,Math.PI*2,16);
  if(which===0){
    for(let k=0;k<2;k++)for(let j=0;j<8;j++){
      const a=j*PI/4+k*PI/8;
      const petal=group(p);petal.rotation.y=a;
      mesh(petal,grid(6,6,(u,v)=>[(u-.5)*.639*sqrt(Math.max(.0,sin(v*PI))),.204+v*(.461+.302*k)-.177*sin(v*PI)+.27*(u-.5)**2,.078+v*(.69-.219*k)+.13*sin(v*PI)]),k?lit('#ffbed2',1.735,{side:T.DoubleSide}):lit('#ee6592',1.4,{side:T.DoubleSide}));
    }
    ball(p,m.cream,0,.607,0,.231,.436,.231,11);
  }else if(which===1){
    star(p,m.honey,0,.797,0,.686,.475,5,.121);
    star(p,m.cream,0,.793,.132,.484,.47,5,.037);
  }else{
    const moon=new T.Shape();
    moon.moveTo(.234,.635);
    moon.bezierCurveTo(-1.016,.826,-.708,-1.017,.344,-.494);
    moon.bezierCurveTo(-.278,-.476,-.432,.387,.234,.635);
    const crescent=new T.ExtrudeGeometry(moon,{depth:.148,bevelSize:.023,bevelThickness:.026,bevelSegments:2,curveSegments:20});
    const wax=mesh(p,crescent,m.cream,.116,.853,0);wax.rotation.z=-.23;
  }
  batch(p);return p;
}
function lamplitBend(scene,m,mark){
  const p=group(scene),R=seeded(48875),lights=[];
  const template=lamp(m,mark);
  // Two winding strings of floating lanterns, never solid obstacles.
  for(const k of [-1,1]){
    for(let i=0;i<17;i++){
      const d=481+i*3.95+2.2*R(),n=template.clone();
      const x=axis(d)+k*(6.25+2.13*sin(.38*i+2.21)+R()*2.534);
      n.position.set(x,.05,-d);p.add(n);n.userData={x,d,k,ref:null};
      const z=i<7?.94+R()*.461:.61+R()*.56;
      n.scale.setScalar(z);
      const col=mark===0?'#ff7785':'#ffb64d';
      glow(n,0,.66,.19,3.14,col,.37);
      if(i%2===1){
        const reflection=new T.MeshBasicMaterial({map:tex.glow,color:col,transparent:true,depthWrite:false,opacity:.46,blending:T.AdditiveBlending});
        n.userData.ref=plane(p,reflection,x,.017,-d+.22,2.08,4.22,-PI/2);
      }
      lights.push(n);
    }
  }
  return (t,s,beat,skiff)=>{
    p.visible=s>=395;
    lights.forEach((o,j)=>{
      const {x,k,d,ref}=o.userData;
      // Passing close sends the paper boats drifting harmlessly outwards.
      const along=d-s,part=ease(16,4,along)*(1-ease(-2,1,-along));
      o.position.x=x+k*Math.max(0,(axis(d)+skiff-x)*k+3.12)*part;
      if(ref)ref.position.x=o.position.x;
      o.position.y=.067+.058*sin(2.81*t+1.239*j);
      o.rotation.y=.286*cos(1.1*t+j);
      o.rotation.z=.097*sin(t*1.618+j*3.44);
    });
  };
}

function jetty(scene,m){
  const base=axis(END+6),p=group(scene,base,0,-END-6);
  const a=group(p);
  pier(a,m,0,.64,-9,4.88,23.51);
  pier(a,m,-.24,.654,-16.246,30,7.41);
  for(let k of [-1,1]){
    for(let i=0;i<4;i++){
      const z=1.787-4.731*i;
      const post=group(a,k*2.08,0,z);
      cyl(post,m.post,0,1.85,0,.077,4.162,.105,9);
      bar(post,m.post,[-.18*k,3.74,0],[1.113*k,3.984,0],.086,.055);
      lantern(post,m,k*.823,3.216,0,.375,true);
      for(let j=0;j<3;j++)ring(post,m.gold,0,1.31+j*.11,0,.121,.04,PI/2,0,2*PI,12);
    }
    house(a,m,k*9.228,.684,-17.114+(k<0?.568:0),7.129,6.636,k<0?2:1,-k*.18);
    if(k>0)house(a,m,k*14.62,1.08,-24.57,6.974,6.636,3,-k*.513);
    for(let j=0;j<2;j++){
      const col=plane(a,new T.MeshBasicMaterial({map:tex.sakura,alphaTest:.41,side:T.DoubleSide,color:'#df88a7'}),
        k*(13.24+2*j),4.57,-11.28+j*1.59,9.17,7.79,0,-k*.7,.21);
      col.userData.noBatch=true;
    }
    box(a,m.red,2.378*k,3.027,-10.39,.396,4.82,.396);
    box(a,m.post,2.378*k,1.079,-10.39,.565,1.747,.534);
  }
  roof(a,m,0,5.46,-10.39,8.31,3.4,2.18);
  for(const k of [-1,1])lantern(a,m,1.59*k,4.482,-9.251,.363,true);
  tower(a,m,-6.65,.49,-31.71,6);
  box(a,m.brick,.0,.044,-24.23,43.22,.861,16.13);
  batch(a);
  // The same book that woke the player in the bedroom waits on the pier.
  const book=createBook(p);book.root.position.set(.092,2.617,-4.73);
  book.root.scale.setScalar(2.27);book.root.rotation.x=-.108;
  let flipped=-1;
  return (t,s,beat)=>{
    p.visible=s>429;
    if(!p.visible)return;
    if(s>=END&&beat!==flipped){book.turn(t);flipped=beat;}
    book.root.rotation.y=.116*sin(t*1.365);
    book.tick(t,{magic:.84,talk:s===END?.54:0,bob:1});
  };
}
export function landmarks(scene,marks){
  const m=palette();
  const list=[bridge(scene,m,marks[0]),village(scene,m,marks[1]),lamplitBend(scene,m,marks[2]),jetty(scene,m)];
  return (s,t,beat,skiff)=>{for(const tick of list)tick(t,s,beat,skiff);};
}
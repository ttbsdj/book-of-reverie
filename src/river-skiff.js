import * as T from 'three';
import {group,grid,mesh,bar,ring,box,curve,ball,star,cyl,batch,lathe,tex} from './geometry.js';
import {seeded} from './motion.js';
import {axis} from './river-course.js';
const {PI,sin,cos}=Math;

// Raised sheer, ribs and tapered strakes are shaped together. Port and
// starboard hardware sit on the actual gunwales even at the narrow stem.
export function skiff(scene){
  const boat=group(scene),p=group(boat),R=seeded(9120);
  const wood=(color,map=tex.wood)=>new T.MeshStandardMaterial({color,map,side:T.DoubleSide,roughness:.74});
  const planks=['#bb683c','#c0753f','#c67648','#ba6c40','#d28a49'].map(c=>wood(c));
  const sea=wood('#126069'),teak=wood('#773f2f'),rim=wood('#4e2927'),brace=wood('#a35737');
  const gold=new T.MeshStandardMaterial({color:'#ffd574',map:tex.bronze,metalness:.3,roughness:.29,side:T.DoubleSide});
  const brass=new T.MeshStandardMaterial({color:'#ffda78',metalness:.48,roughness:.29,side:T.DoubleSide});
  const red=wood('#cf3323',tex.cloth),rope=wood('#f7c78a',tex.cloth);
  const rw=u=>1.10*(1-Math.pow(u,2.68))+.052, ry=u=>.62+.365*u**3;
  const pt=(k,u,y,f=0)=>[k*(rw(u)*(.65+.35*y)+f),-.16+(ry(u)+.16)*y,-u*3.13];
  for(let i=-6;i<=6;i++){
    const x=i*.123;
    const d=2.78-.64*Math.abs(x)-.68*x*x;
    box(p,planks[~~(R()*5)],x,.207,-d*.5,.119,.086,d,.012);
    for(const y of [.83,1.6,2.08])if(d>y)ball(p,rim,x,.253,-y,.012,.006,.012,6);
  }
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      const geo=grid(28,1,(u,v)=>[...pt(k,u,(j+v*.97)/6),u*1.92,v*.31+.136*j]);
      mesh(p,geo,[teak,brace,planks[1],planks[2],sea,rim][j]);
    }
    for(let j=1;j<6;j++){
      const y=.061+j*.143;
      curve(p,j===5?brass:rim,Array.from({length:22},(_,i)=>pt(k,i/21,y,-.01)),j>4?.016:.008,28,false,6);
    }
    for(let j=0;j<=4;j++){
      const u=.22+j*.157;
      curve(p,brace,[pt(k,u,.38,-.02),pt(k,u,.72,-.041),pt(k,u,.984,-.023)],.041,8,false,7);
      ball(p,brass,...pt(k,u,.754,-.071),.022,.024,.024,9);
    }
    const rail=(y,f)=>Array.from({length:22},(_,i)=>pt(k,i/21,y,f));
    curve(p,rim,rail(.98,0),.084,32,false,12);
    curve(p,planks[1],rail(1.044,.003),.069,32,false,10);
    curve(p,brass,rail(1.096,0),.016,32);
    curve(p,gold,rail(1.033,-.067),.011,32);
    for(const u of [.428,.616,.836]){
      for(let n=-2;n<=2;n++){
        const pos=pt(k,u+n*.0094,1,0);
        ring(p,n===0?brass:rope,...pos,.119,.016,0,k*Math.atan(.94*(u**1.68)),2*PI,14);
      }
    }
    const panel=grid(18,2,(a,b)=>{
      const u=.652+.346*a;
      return [k*rw(u)*b*.98,ry(u)-.012-.031*b,-3.13*u,1.3*a,b*.78];
    });
    mesh(p,panel,sea);
    for(const v of [.55,.87]){
      const line=Array.from({length:14},(_,i)=>{const u=.676+.315*i/13;return [k*rw(u)*v,ry(u)-.031*v,-3.13*u];});
      curve(p,brass,line,.011,22);
    }
    curve(p,red,[[.04*k,1.132,-3.152],[.16*k,.994,-2.855],[.44*k,.877,-2.606],[.629*k,.758,-2.237]],.022,22);
  }
  box(p,teak,0,.58,-1.89,1.58,.13,.342,.035);
  box(p,planks[1],0,.658,-1.89,1.59,.044,.34,.018);
  for(let j=0;j<2;j++){
    box(p,brass,0,.684,-2.023+.26*j,1.52,.009,.016);
    for(const k of [-1,1])cyl(p,gold,k*.589,.691,-2+.23*j,.028,.012,.028,8);
  }
  // Handmade brass compass set into the foredeck.
  const rose=group(p,0,.795,-2.298);rose.rotation.x=.18;
  cyl(rose,rim,0,-.016,0,.231,.044,.257,36);
  cyl(rose,brass,0,.009,0,.21,.027,.22,40);
  cyl(rose,sea,0,.024,0,.19,.013,.19,40);
  for(let i=0;i<16;i++){
    const a=i*PI/8,k=i%4===0?.151:.167;
    bar(rose,brass,[k*sin(a),.04,k*cos(a)],[.185*sin(a),.04,.185*cos(a)],.0045,.005,5);
  }
  star(rose,brass,0,.045,0,.148,.25,8,.005).rotation.x=-PI/2;
  for(const color of [red,brass]){
    bar(rose,color,[0,.058,0],[0,.061,color===red?-.173:.14],.031,0,4);
  }
  ball(rose,gold,0,.069,0,.027);
  const stem=group(p,0,1.029,-3.127);
  lathe(stem,brass,0,0,0,[[.129,-.113],[.145,-.087],[.086,-.029],[.083,.084],[.102,.107],[.054,.127],[.0,.151]],16);
  for(let n=0;n<5;n++)ring(stem,n===2?gold:red,0,-.019+.026*n,0,.09,.017,PI/2,0,2*PI,16);
  // Two ends of the vermilion bookmark flutter towards the passenger.
  batch(p);
  const tails=[];
  for(let k of [-1,1]){
    const geo=grid(22,2,()=>[0,0,0]);
    const ribbon=mesh(boat,geo,red,0,1.076,-3.102);
    ribbon.frustumCulled=false;tails.push({k,geo});
  }
  const paddle=group(boat,.94,.735,-.85);
  bar(paddle,rim,[-.35,.13,0],[1.14,-.41,0],.039,.042,10);
  for(let i=0;i<4;i++)bar(paddle,i%2?rope:brass,[.32+i*.034,-.112-i*.012,0],[.353+i*.034,-.124-i*.012,0],.053,.053,10);
  const blade=ball(paddle,sea,1.36,-.527,0,.56,.068,.149);
  blade.rotation.z=-.35;batch(paddle);
  return {boat,tick(t,ship,move){
    const v=ship.v,velocity=ship.speed*.15,s=ship.s;
    const wave=move?1:0;
    boat.position.set(axis(s)+ship.x,.026+.024*wave*sin(t*2.58),-s);
    boat.rotation.set(.008*wave*cos(t*2.07),-Math.atan((axis(s+3)-axis(s))/3+v*.039),(-.009*sin(2.3*t)+v*.010)*wave,'YXZ');
    paddle.rotation.set(.15,-.62-.42*Math.sin(t*2.7)*velocity,.22*cos(t*2.7)*velocity);
    for(const {k,geo} of tails){
      const a=geo.attributes.position;
      for(let j=0;j<=2;j++)for(let i=0;i<=22;i++){
        const u=i/22,w=(j-1)*.034;
        const h=.05*sin(u*6.3-t*4.87+k)*velocity;
        const x=k*(.016+(.17+.054*k)*u+.15*sin(u*3.3)*u)+u*(h*1.7-v*.024);
        a.setXYZ(j*23+i,x+w,-.088*u-.071*sin(u*2.5)+u*h+w*cos(5*u+t),u*(k>0?.477:.635));
      }
      a.needsUpdate=true;geo.computeVertexNormals();
    }
  }};
}

// Wind-worn and mineral-streaked rocks, scaled from one consistent profile.
export function stoneShape(variant){
  const random=seeded(739+variant*115),n=11+variant;
  const radial=Array.from({length:n},()=>.878+random()*.171);
  const crest=Array.from({length:n},()=>.785+random()*.177);
  const geo=grid(n,5,(u,v)=>{
    const i=Math.round(u*n)%n,j=Math.round(v*5),a=2*PI*u+v*.22;
    const r=[.92,.995,.94,.686,.407,.0001][j]*radial[i],top=[-.51,.06,.414,.772,.962,1][j]*crest[i];
    const y=j===5?.939:top;
    const band=(.82+.15*cos(i*4.1))*(.57+v*.6);
    return [r*cos(a)+.21*v,y,-r*sin(a),u*1.45,v,[band,band*(1+.07*v),band*(1+.16*v)]];
  });
  const smooth=geo.toNonIndexed();smooth.computeVertexNormals();geo.dispose();return smooth;
}
export function rapids(scene,hazards,shapes){
  const rough=new T.MeshStandardMaterial({color:'#66575b',map:tex.plaster,bumpMap:tex.bark,bumpScale:.048,vertexColors:true});
  const wet=new T.MeshStandardMaterial({color:'#345159',map:tex.plaster,vertexColors:true});
  const bark=new T.MeshLambertMaterial({color:'#925435',map:tex.bark});
  const ends=new T.MeshLambertMaterial({color:'#edb267',map:tex.wood});
  const foam= new T.MeshBasicMaterial({color:new T.Color('#c3ffff').multiplyScalar(1.46)});
  const water=new T.MeshBasicMaterial({color:new T.Color('#74e5f6').multiplyScalar(1.16)});
  const swirl=[],logs=[];
  const R=seeded(47);
  for(const [id,h] of hazards.entries()){
    const p=group(scene,h.worldX,0,-h.s),r=h.r;
    if(h.kind==='rock'){
      const o=mesh(p,shapes[id%shapes.length],rough);
      o.scale.set(r,r*.87,r*.761);
      for(let j=0;j<6;j++){
        const a=j*1.063,s=.12+R()*.226;
        const piece=mesh(p,shapes[j%shapes.length],wet,r*.78*cos(a),-.047,r*.57*sin(a));
        piece.scale.set(s*r,r*s*1.66,s*r);
      }
      batch(p);
    }else if(h.kind==='log'){
      bar(p,bark,[-r,.29,0],[r,.294,0],.594,.46,14);
      for(const k of [-1,1]){
        const z=k>0?.442:.576;
        bar(p,ends,[r*k,.29,0],[(r+.039)*k,.29,0],z,z,14);
        for(let j=1;j<5;j++)ring(p,bark,(r+.041)*k,.29,0,z*.19*j,.013,0,PI/2,PI*2,15);
      }
      for(let j=-1;j<2;j++){
        const x=r*.61*j;
        bar(p,bark,[x,.47,0],[x-.72,.95+R()*.67,-.11],.23,.09);
        bar(p,bark,[x-.476,.938,-.06],[x-.18,1.33,.24],.116,.039);
      }
      for(const k of [-1,1])for(let j=-1;j<2;j++)
        ring(p,j===0?'red':'maple',k*r*.738+j*.092,.29,0,.548-.047*k,.049,0,PI/2,PI*2,16);
      batch(p);logs.push(p);
    }else{
      const spray=group(p);
      const ringlets=group(p);
      for(let j=0;j<89;j++){
        const angle=R()*PI*2,d=(.24+R()*.615)*r,s=.017+R()*.041;
        const blob=ball(spray,j%3?foam:water,d*cos(angle),R()*.278+.036,d*sin(angle),s,s*.86,s*2.9,5);
        blob.rotation.y=-angle-.52;
      }
      for(let j=0;j<3;j++){
        const pts=[];
        for(let i=0;i<26;i++){
          const d=i/25,angle=j*PI*2/3+d*3.22,radius=r*(.325+.464*d);
          pts.push([radius*cos(angle),.056+.28*sin(PI*d)**2,radius*sin(angle)]);
        }
        curve(spray,j%2?water:foam,pts,.039,36,false,4);
      }
      // Whitecaps break above the horizon of the water. A tight turn of
      // spray is visible long before the dark mouth becomes apparent.
      for(let j=0;j<28;j++){
        const a=R()*PI*2;
        const dr=.71+.13*R(),size=.067+.109*R();
        const pop=ball(ringlets,j%3?foam:water,r*dr*sin(a),.114+R()*.46,r*dr*cos(a),size*.42,size*.96,size*.57,6);
        pop.rotation.z=.44*sin(a*3);
      }
      batch(ringlets);batch(spray);swirl.push([spray,ringlets]);
    }
  }
  return (s,t)=>{
    for(const [r,d] of swirl){
      r.rotation.y=t*1.332;d.rotation.y=t*1.73;
      d.scale.y=1.096+.315*sin(t*5.82);
    }
    for(const [i,n] of logs.entries()){n.position.y=.09*sin(t*2.21+i);n.rotation.z=.031*cos(t*1.8+i);}
  };
}
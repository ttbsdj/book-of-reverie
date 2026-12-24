import * as T from 'three';
import {group,box,mesh,plane,tex,ball,cyl,bar,curve,grid,ring,star,mat,lit,batch,shade,PI,TAU} from './geometry.js';
import {clamp,damp} from './motion.js';

// The child at the station and the flat cut-out in the theatre wear the
// same raincoat, knitted scarf and red-trimmed wellies. All measurements
// below are relative to the centre of the bench, whose seat is at .596 m.
export function waitingChild(parent,x,z){
  const root=group(parent,x,0,z);
  root.name='小满 · 九岁';
  const coat=mat('#ffbd19',{roughness:.43,emissive:'#461b01'}),
    edge=mat('#ffd958',{roughness:.48,emissive:'#452207'}),
    seam=mat('#c57216',{roughness:.68,emissive:'#2e0f00'}),
    cuff=mat('#fb8027',{roughness:.54,emissive:'#380f03'}),
    scarf=mat('#c63520',{roughness:.84,emissive:'#380e09'}),
    hair=mat('#4f2820',{roughness:.65,emissive:'#180907'}),
    skin=mat('#ffcea3',{roughness:.76,emissive:'#783b22',emissiveIntensity:.64}),
    mitten=mat('#b63428',{roughness:.84,emissive:'#310e07'}),
    welt=mat('#25526f',{roughness:.4,emissive:'#07192c'}),
    sock=mat('#263658',{roughness:.93,emissive:'#111327'});
  const form=group(root),feet=[];
  shade(form,0,.598,.134,1.12,.68,.63);
  // Keep the two legs attached to the rounded seat even at full swing.
  for(const side of [-1,1]){
    const xx=.107*side;
    ball(form,sock,xx,.653,.268,.083,.084,.205,22);
    const leg=group(root,xx,.647,.446);feet.push(leg);
    ball(leg,sock,0,-.006,0,.076,.079,.076,18);
    bar(leg,sock,[0,0,0],[0,-.31,0],.073,.05,18);
    cyl(leg,welt,0,-.275,0,.077,.243,.067,22);
    cyl(leg,scarf,0,-.173,0,.083,.051,.083,22);
    cyl(leg,edge,0,-.155,0,.084,.01,.084,22);
    ball(leg,welt,0,-.372,.041,.082,.067,.135,24);
    ball(leg,'#a63521',0,-.422,.045,.084,.031,.14,24);
    ball(leg,'#562e28',0,-.435,.045,.084,.023,.14,24);
    star(leg,edge,side*.077,-.231,.011,.029,.48,5,.004).rotation.y=side*PI/2;
    batch(leg);
  }
  // The hem spreads over the knees, the upper part follows the torso.
  const cloth=(u,v)=>{
    const a=u*TAU,b=Math.cos(a),s=Math.sin(a),pleat=.008*Math.cos(a*9)*Math.pow(1-v,3);
    const width=.13+.108*(1-v)**2+.019*Math.exp(-((v-.82)**2)/.016)+pleat;
    const depth=.106+.123*(1-v)**3+pleat;
    return [width*s,.67+v*.415+.005*Math.sin(a*6)*(1-v)**4+.084*Math.pow(Math.max(0,b),.32)*(1-v)**2,.143+.079*(1-v)**3+b*depth];
  };
  mesh(form,grid(72,24,cloth),coat);
  const loop=(f,n=48)=>Array.from({length:n},(_,i)=>f(i/n*TAU));
  curve(form,edge,loop(t=>cloth(t/TAU,.018)),.012,65,true,8);
  curve(form,seam,loop(t=>cloth(t/TAU,.062)),.0034,65,true);
  const front=v=>cloth(0,v)[2];
  curve(form,seam,Array.from({length:12},(_,i)=>[0,cloth(0,.029+i*.077)[1],front(.029+i*.077)+.003]),.006);
  for(const v of [.28,.45,.62,.79])ball(form,'gold',.019,.685+v*.41,front(v)+.008,.013,.013,.007);
  // A hand-sewn red scarf, with a double stripe near the loose end.
  ball(form,skin,0,1.076,.143,.081,.104,.081);
  ball(form,scarf,0,1.064,.144,.175,.072,.15,32);
  ball(form,scarf,0,1.021,.148,.169,.052,.149,32).rotation.z=-.092;
  curve(form,'#ef6941',[[-.143,1.05,.223],[-.058,1.037,.282],[.061,1.045,.288],[.14,1.064,.222]],.007);
  const end=group(form,-.115,.967,.275,-.219);
  end.rotation.z=-.262;end.rotation.x=-.231;
  box(end,scarf,0,0,0,.088,.19,.033,.016);
  for(const y of [-.069,-.046])box(end,edge,0,y,.017,.089,.01,.004);
  for(let j=-2;j<=2;j++)bar(end,scarf,[j*.016,-.087,.004],[j*.017,-.118+.004*(j%2),.009],.0055);
  // The paper cinema rests on her knees, held under the station awning.
  const toy=group(form,0,.861,.327,.028);
  toy.rotation.x=-.236;toy.rotation.z=-.038;
  box(toy,'#bc773b',0,0,0,.345,.221,.138,.008);
  box(toy,'#e09652',0,.109,0,.342,.005,.148);
  box(toy,'#5e351e',0,.001,.072,.305,.136,.006);
  plane(toy,lit('#fff7ed',1,{map:tex.tidefilm}),0,.001,.076,.296,.123);
  for(const x of [-.136,.136]){
    cyl(toy,'#f7c552',x,.128,0,.012,.036,.012,7);
    cyl(toy,'#c88972',x,.15,0,.012,.012,.012);
    cyl(toy,'gold',x,.14,0,.013,.011,.013);
    for(const y of [-.061,.061])box(toy,'#ffca6e',x,y,.077,.052,.011,.003).rotation.z=-Math.sign(x*y)*.72;
  }
  for(let j=-1;j<=1;j++)star(toy,'gold',j*.053,.087,.073,.014,.46,5,.003);
  for(const side of [-1,1]){
    const at=(x,y,z)=>[x*side,y,z];
    const shoulder=at(.144,.985,.139),elbow=at(.213,.827,.222),wrist=at(.177,.802,.365);
    ball(form,coat,...shoulder,.086,.086,.09,24);
    bar(form,coat,shoulder,elbow,.085,.078,24);
    ball(form,coat,...elbow,.081,.078,.078,22);
    bar(form,coat,elbow,wrist,.076,.065,24);
    bar(form,edge,at(.166,.807,.33),wrist,.075,.073,22);
    bar(form,cuff,at(.164,.807,.334),at(.163,.806,.342),.077,.076,22);
    ball(form,mitten,...at(.149,.805,.409),.059,.051,.055,22).rotation.z=-side*.25;
    ball(form,mitten,...at(.13,.833,.424),.028,.029,.031,16);
    for(let j=0;j<3;j++)ball(form,'#ffdaa3',...at(.2,.805+j*.012,.4),.004);
  }
  batch(form);
  // A lined hood open at the front. The brim and hair are separate from
  // the face so that a side view shows an actual profile.
  const neck=group(root,0,1.069,.145),hat=group(neck,0,.193,0);
  const rim=(t,depth=0)=>[Math.sin(t)*(.211+.011*Math.cos(t)),.006+.205*Math.cos(t),.095+Math.cos(t)*.052+depth];
  mesh(hat,grid(64,26,(u,v)=>{
    const t=TAU*u,phi=v*PI*.503;
    const [x,y,z]=rim(t),bulge=Math.cos(phi)*(1+.102*Math.sin(v*PI));
    return [x*bulge,y*bulge+.022*v,z*Math.cos(phi)-.217*Math.sin(phi)];
  }),mat('#f5a513',{side:T.DoubleSide,roughness:.49,emissive:'#431900'}));
  ball(hat,hair,0,-.011,.039,.204,.198,.159,36);
  ball(hat,skin,0,-.034,.095,.166,.152,.124,42);
  for(const s of [-1,1]){
    ball(hat,skin,s*.153,-.049,.102,.03,.041,.034,22);
    ball(hat,hair,s*.157,-.005,.125,.031,.105,.045,26).rotation.z=-s*.2;
    ball(hat,hair,s*.171,-.099,.088,.033,.058,.044,22).rotation.z=s*.31;
    ball(hat,cuff,s*.169,-.129,.084,.038,.016,.036);
    ball(hat,hair,s*.181,-.157,.088,.038,.041,.036,22);
  }
  // Scalloped fringe and a little uneven parting.
  for(const [x,y,rz,rx] of [[-.119,.069,-.45,.053],[-.065,.086,-.64,.061],[-.013,.106,-.61,.059],[.066,.093,.7,.067],[.125,.066,.39,.043]]){
    ball(hat,hair,x,y,.157-.035*(x/.13)**2,rx,.081,.045,28).rotation.z=rz;
  }
  curve(hat,edge,loop(t=>rim(t,.012),64),.027,80,true,12);
  curve(hat,seam,loop(t=>rim(t,-.012),64),.008,80,true);
  const gloss=mat('#fff2a2',{roughness:.38,emissive:'#664310'});
  curve(hat,gloss,Array.from({length:12},(_,i)=>rim(-.98+.078*i,.038)),.004);
  const lashes=group(neck,0,.15,.211);
  // Coordinates following the curvature of the cheeks.
  const faceZ=(x,y)=>.095+.124*Math.sqrt(Math.max(0,1-(x/.166)**2-((y+.034)/.152)**2));
  const dark=mat('#321e25',{emissive:'#0e0808',roughness:.55}),sparkle=lit('#fffcee',1.4);
  for(const s of [-1,1]){
    const eye=group(lashes,s*.068,0,-.001,s*.302);
    ball(eye,dark,0,0,.003,.016,.024,.009,24);
    ball(eye,'#86402b',0,-.009,.01,.011,.01,.003,16);
    ball(eye,sparkle,-.003,.008,.0125,.0059,.0069,.0028,12);
    ball(eye,sparkle,.005,-.007,.013,.002,.002,.001,8);
    for(const d of [0,1]){
      const u=.088+d*.012;
      ball(hat,mat('#de8364',{emissive:'#6b2213'}),s*u,-.076,faceZ(u,-.076)+.002,.003,.002,.002);
    }
    const cheek=ball(hat,mat('#ff9e81',{emissive:'#50200e'}),s*.103,-.079,faceZ(.103,-.079),.029,.013,.004,20);
    cheek.rotation.set(.28,s*.51,0,'YXZ');
    const brow=[.043,.054,.071,.088].map((x,i)=>{
      const y=[.001,.006,.006,.001][i];
      return [x*s,y,faceZ(x,y)+.002];
    });
    curve(hat,hair,brow,.0036,10);
  }
  ball(hat,skin,0,-.066,.214,.011,.009,.009,16);
  curve(hat,mat('#a85242',{emissive:'#29100e'}),[-.02,-.01,0,.01,.02].map(x=>{
    const y=-.107+.004*(x/.02)**2;return [x,y,faceZ(x,y)+.002];
  }),.0032,12);
  batch(hat);batch(lashes);
  let yaw=0,nod=0;
  function animate(g,dt){
    if(!root.visible||!g||!g.opts.motion){
      neck.rotation.set(-.106,0,-.045);lashes.scale.y=1;feet.forEach((leg,i)=>leg.rotation.x=.039-i*.085);
      yaw=0;nod=-.106;return;
    }
    const t=g.time,cam=g.cam.position,dx=cam.x-x,dz=cam.z-z;
    const near=clamp((4.7-Math.hypot(dx,dz))*.51,0,1);
    const look=dz>.24?near:0;
    yaw=damp(yaw,look*clamp(Math.atan2(dx,dz),-.52,.52),3.3,dt);
    nod=damp(nod,look*clamp(-Math.atan2(cam.y-1.262,Math.hypot(dx,dz)),-.28,.05)+.035*(1-look),4,dt);
    neck.rotation.set(nod+.014*Math.sin(2.718*t),yaw,-.043+.02*Math.sin(t),'YXZ');
    const blink=(t+.15*Math.sin(t*.74))%3.67;
    lashes.scale.y=.06+.94*clamp(Math.abs(blink-.121)/.097,0,1);
    for(let i=0;i<2;i++)feet[i].rotation.x=.017+(i?1:-1)*(.046+.072*Math.sin(2.61*t));
  }
  animate(null,0);return {root,animate};
}

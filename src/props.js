import * as T from 'three';
import { PI, TAU, V, mat, mats, tex, lit, group, mesh, box, plane, ball, cyl, lathe, ring, bar, curve, star, grid, shade, glow, batch, noCast } from './geometry.js';
import { seeded, mix } from './motion.js';

const R=seeded(2407), pick = a => a[Math.floor(R()*a.length)];
const covers=['#672d32','#1a5261','#7e4941','#3b4455','#9e4a2a','#6d643c','#76502e','#275057','#6e3037','#27415c','#467171','#be8742'];
const greens=['#456d41','#437a53','#789345','#5a8542','#84a548','#397853','#2e6951','#7b9b4e'];

export function makeApple(parent) {
  const a=group(parent);
  const skin=mat('#ffffff',{roughness:.275,metalness:.02,vertexColors:true});
  const geo=grid(64,48,(u,v)=>{
    const lat=(v-.5)*PI, lon=u*TAU, k=Math.cos(lat);
    const xz=.119*k*(1+.093*Math.sin(lat))*(1+.033*Math.cos(5*lon)*(.3+.7*Math.abs(Math.sin(lat))));
    const y=.112*Math.sin(lat)-.041*Math.exp(-k*k*17)*(v>.5?1:-.51)+.0035*Math.sin(lon*5)*k**.33;
    const striation=Math.sin(lon*17+lat*2)*.019+Math.sin(lon*33-lat)*.016;
    const light=.5+.5*Math.sin(lon*3+lat)+striation;
    const color=new T.Color('#bc1122').lerp(new T.Color('#ff3722'),light*.85+.15*v);
    if(v>.72)color.lerp(new T.Color('#ef9e31'),(v-.72)*2.15);
    if(v<.22)color.lerp(new T.Color('#7e1023'),(.22-v)*2.78);
    return [Math.sin(lon)*xz,y,Math.cos(lon)*xz,u,v,color.toArray()];
  });
  mesh(a,geo,skin);
  curve(a,'walnut',[[0,.065,0],[-.002,.103,.005],[.007,.13,.003],[.019,.145,-.006]],.0065,12);
  const leaf=mesh(a,grid(10,6,(u,v)=>{
    const side=(v-.5)*Math.sin(PI*u);
    return [.006+u*.109,.121+Math.sin(u*PI)*.037-side*.031,.003-side*.058+u*.021,u,v,[.16,.35+.23*u,.024]];
  }),mats.leaf);
  curve(a,'#b2bd51',[[.004,.121,.003],[.05,.157,.012],[.083,.15,.017],[.115,.121,.023]],.0013,12);
  const rand=seeded(1122);
  for(let i=0;i<40;i++){
    const r=rand()*.00095+.00036;
    const j=(Math.floor(rand()*64)+64*(0))*3+Math.floor(rand()*22+20)*65*3;
    const xyz=geo.attributes.position.array;
    ball(a,'#ffc068',xyz[j],xyz[j+1],xyz[j+2],r,r,r,5);
  }
  noCast(batch(a));return a;
}
export function plate(p,x,y,z){
  const g=group(p,x,y,z);
  shade(g,0,0,0,.71,.71,.66);
  lathe(g,'white',0,0,0,[[0,.007],[.105,.006],[.12,.001],[.137,.002],[.14,.013],[.215,.025],[.297,.064],[.311,.08],[.311,.084],[.309,.086]],64);
  const top=grid(72,26,(u,v)=>{
    const r=.309*v, k=Math.max(0,v-.51)/.49, a=u*TAU;
    return [Math.cos(a)*r,.029+.057*k**1.37,Math.sin(a)*r,.5+.5*v*Math.cos(a),.5+.5*v*Math.sin(a)];
  });
  mesh(g,top,mat('#fffdf3',{map:tex.plate,roughness:.23,side:T.DoubleSide}));
  ring(g,'gold',0,.085,0,.309,.0046,PI/2,0,TAU,64);
  return g;
}

export function leaf(p,start,end,width,color,twist=0,arc=.1,detail=false) {
  const s=V(...start), e=V(...end), dir=e.clone().sub(s).normalize();
  let w=dir.clone().cross(V(0,1,0));
  if(w.lengthSq()<.01)w=V(1,0,0);
  w.normalize().applyAxisAngle(dir,twist);
  const c=new T.Color(color);
  const get=(u,v)=>{
    const bend=Math.sin(u*PI);
    const pt=s.clone().lerp(e,u).addScaledVector(w,width*(v-.5)*bend**.78);
    pt.y+=arc*bend-width*.15*Math.abs(v-.5)*bend;
    const f=(.55+.63*u)*(v>.49?1:.85);
    return [...pt.toArray(),u,v,[c.r*f,c.g*f,c.b*f]];
  };
  mesh(p,grid(detail?9:5,detail?4:2,get),mats.leaf);
  if(detail)curve(p,c.clone().lerp(new T.Color('#f0df88'),.31),[0,.25,.5,.75,.94].map(a=>get(a,.5).slice(0,3)),width*.012,8);
}
export function bouquet(p,x,y,z,s=1,n=7,palette=['#fff3cb','#fff2ce','#ffc04e','#ed8752']) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  for(let i=0;i<n;i++){
    const a=TAU*i/n+R()*.76, r=.07+R()*.16, end=[Math.sin(a)*r,.24+R()*.25,Math.cos(a)*r];
    bar(g,'#4f7840',[0,-.07,0],end,.004,.003,5);
    for(let j=0;j<2;j++) {
      const t=.23+.21*j;
      const a0=a+(j?1:-1),base=end.map(b=>b*t);
      leaf(g,base,[base[0]+.12*Math.sin(a0),base[1]+.035,base[2]+.12*Math.cos(a0)],.064,pick(greens),.8,.034);
    }
    const f=group(g,...end,a);
    f.rotation.x=-.6-R()*.75;
    const c=pick(palette),sz=.7+R()*.58;f.scale.setScalar(sz);
    for(let k=0;k<7;k++){
      const m=k*TAU/7;
      const a0=ball(f,c,Math.sin(m)*.034,Math.cos(m)*.034,0,.022,.034,.012,7);
      a0.rotation.z=-m;
    }
    ball(f,'#e08c20',0,0,.009,.022,.022,.017,9);
  }
  return g;
}
export function pot(p,x,y,z,s=1,type='leaf',color='#be6749') {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  shade(g,0,0,0,.54,.54);
  lathe(g,mat(color,{roughness:.45}),0,0,0,[[0,.003],[.114,.003],[.125,.011],[.168,.222],[.181,.224],[.182,.26],[.167,.27],[.14,.263],[.14,.228]],20);
  for(const [h,r] of [[.05,.134],[.214,.169],[.26,.18]])ring(g,'gold',0,h,0,r,.006,PI/2,0,TAU,24);
  cyl(g,'#342622',0,.241,0,.15,.006,.15,18);
  if(type==='flowers')bouquet(g,0,.258,0,1.25,9);
  if(type==='leaf'||type==='fern'){
    const n=type==='fern'?24:14;
    for(let i=0;i<n;i++){
      const a=i*2.4, l=.25+.28*R(), tall=.22+R()*.38;
      const st=[.024*Math.cos(a),.234,.024*Math.sin(a)];
      const end=[Math.cos(a)*l,.21+tall*(1-i/n),Math.sin(a)*l];
      leaf(g,st,end,type==='fern'?.083:.192,pick(greens),(R()-.5)*1.7,.16+R()*.13,i<9);
    }
  }
  return g;
}
export function vine(p,x,y,z,len,side=1) {
  const pts=[], phase=R()*3;
  for(let i=0;i<=12;i++){
    const u=i/12, q=[x+Math.sin(u*6+phase)*.08+u*side*.08,y-u*len,z+Math.sin(u*5)*.038];pts.push(q);
    for (const s of [-1,1]) {
      const l=.125*R()+.077;
      leaf(p,q,[q[0]+l*s,q[1]-.088-l*.3,q[2]+R()*.123],l*.8,pick(greens),s*1.13,.027);
    }
  }
  curve(p,'#365b40',pts,.008,16);
}
export function vase(p,x,y,z,s=1,m='white',flowers=true) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  shade(g,0,0,0,.47,.47);
  lathe(g,m,0,0,0,[[0,.005],[.117,.005],[.119,.023],[.099,.033],[.141,.091],[.156,.177],[.139,.247],[.068,.313],[.063,.369],[.083,.39],[.078,.4],[.065,.399],[.05,.34]],28);
  for(const [h,r] of [[.022,.118],[.088,.141],[.308,.074],[.386,.08]])ring(g,'gold',0,h,0,r,.005,PI/2,0,TAU,24);
  if(flowers) bouquet(g,0,.386,0,1.1,9);
  return g;
}
export function bookStack(p,x,y,z,s=1,n=3) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  shade(g,0,0,0,.86,.63);
  let h=0;
  for(let j=0;j<n;j++){
    const col=pick(covers),w=.385+R()*.12,d=.31+R()*.055,t=.044+.061*R();
    const a=group(g,0,h,0,R()*.42-.21);
    box(a,'bookEdge',0,t/2,0,w-.025,t-.01,d-.018);
    for(const v of [0,t])box(a,col,0,v,0,w,.01,d,.003);
    box(a,col,0,t/2,d*.48,w,t,d*.08,.008);
    for(const u of [-.44,-.38,.38,.44])box(a,'gold',w*u,t/2,d*.524,.011,t*.93,.004);
    box(a,'antique',0,t/2,d*.526,.12,t*.48,.004);
    h+=t+.01;
  }
  return h*s;
}
export function volumes(p,x,y,z,len,scale=1) {
  let dx=0;const books=group(p,x-len*.5,y,z);
  while(dx<len-.05*scale) {
    const w=Math.min(len-dx,.054*scale+R()*.062*scale),h=(.23+.105*R())*scale, d=(.19+.048*R())*scale;
    const b=group(books,dx+w*.5,0,R()*.025), col=pick(covers);
    box(b,'bookEdge',0,h*.49,0,w-.01,h*.95,d-.014);
    for (const k of [-1,1]) box(b,col,k*(w/2-.003),h*.5,0,.006,h,d);
    box(b,col,0,h*.5,d*.485,w,h,.029,.008);
    for(const k of [.085,.91,...(R()>.45?[.17,.84]:[])])box(b,'gold',0,k*h,d*.485+.016,w*.94,.006,.003);
    if(R()>.36) {
      box(b,'antique',0,h*.625,d*.485+.018,w*.76,.067,.004);
      box(b,col,0,h*.625,d*.485+.02,w*.61,.056,.002);
      box(b,'gold',0,h*.625,d*.485+.022,w*.41,.012,.002);
    }
    dx+=w+.004;
  }
}
export function candle(p,x,y,z,s=1) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  cyl(g,'gold',0,.012,0,.07,.025,.084,18);
  cyl(g,'#f9da9b',0,.107,0,.048,.187,.051,18);
  cyl(g,'walnut',0,.205,0,.004,.033,.004,8);
  ball(g,lit('#fff3af',1.6),0,.246,0,.019,.049,.019,10);
  glow(g,0,.252,0,.43,'#ffb139',.66);
}
export function frame(p,x,y,z,w,h,map,rot=0,style='walnut') {
  const g=group(p,x,y,z,rot),b=.049;
  box(g,style,0,0,0,w+.04,h+.04,.055,.012);
  for(const k of [-1,1]) {
    box(g,style,k*(w/2-b/2),0,.04,b,h,.073,.015);
    box(g,style,0,k*(h/2-b/2),.04,w,b,.073,.015);
    box(g,'gold',k*(w/2-b),0,.056,b*.23,h-b*2,.02);
    box(g,'gold',0,k*(h/2-b),.056,w-b*2,b*.23,.02);
  }
  plane(g,mat('#ffffff',{map:tex[map],roughness:.74}),0,0,.031,w-1.8*b,h-1.8*b);
  return g;
}
export function armillary(p,x,y,z,s=1) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  lathe(g,'walnut',0,0,0,[[0,0],[.165,0],[.17,.022],[.13,.036],[.118,.065],[.051,.079],[.03,.16],[0,.16]]);
  cyl(g,'gold',0,.09,0,.072,.016,.084);
  bar(g,'gold',[0,.081,0],[0,.235,0],.02);
  const globe=group(g,0,.41,0);
  globe.rotation.z=-.33;
  bar(globe,'gold',[0,-.255,0],[0,.255,0],.009);
  ring(globe,'gold',0,0,0,.229,.012,0,.25);
  ring(globe,'antique',0,0,0,.21,.01,.72,.34);
  ring(globe,'gold',0,0,0,.196,.012,-.83,-.4);
  ring(globe,'gold',0,0,0,.17,.009,PI/2);
  ring(globe,'antique',0,0,0,.128,.008,0,PI/2);
  ball(globe,'gold',0,.26,0,.025);
  ball(globe,'#ff9e57',0,0,0,.072);
  for(const side of [-1,1])star(g,'gold',side*.047,.044,.136,.018,.32,4,.003);
  ball(globe,'#3a879e',.17,0,0,.031);
  ball(globe,'#bc5938',-.095,-.13,.065,.023);
  return globe;
}
export function mug(p,x,y,z,s=1) {
  const g=group(p,x,y,z,-.15);g.scale.setScalar(s);
  shade(g,0,0,0,.31,.31);
  cyl(g,'white',0,.01,0,.14,.016,.119,36);
  ring(g,'gold',0,.018,0,.136,.003,PI/2);
  lathe(g,'white',0,.018,0,[[0,0],[.061,0],[.063,.012],[.053,.019],[.083,.041],[.101,.105],[.102,.133],[.096,.134],[.092,.094]],36);
  ring(g,'gold',0,.15,0,.101,.003,PI/2);
  ring(g,'white',.112,.092,0,.047,.011);
  cyl(g,'#6d341b',0,.139,0,.095,.004,.095,36);
  return g;
}
export function knob(p,x,y,z,s=1) {
  const q=cyl(p,'antique',x,y,z,.038*s,.028*s);q.rotation.x=PI/2;
  ball(p,'gold',x,y,z+.039*s,.031*s,.031*s,.038*s,10);
}
export function leg(p,x,z,h,r=.065) {
  const g=group(p,x,0,z);
  const profile=[[.7,0],[.9,.03],[.92,.065],[.7,.09],[.47,.11],[.52,.23],[.83,.67],[1.15,.695],[1.16,.72],[.81,.74],[.94,.82],[1.18,.86],[1.18,1]];
  lathe(g,'walnut',0,0,0,profile.map(([a,b])=>[a*r,b*h]),12);
  cyl(g,'antique',0,h*.72,0,r*1.145,.027,r*1.145,12);
  shade(g,0,.002,0,.39,.39,.55);
  return g;
}
export function deskLamp(p,x,y,z,s=1,on=true) {
  const g=group(p,x,y,z);g.scale.setScalar(s);
  shade(g,0,0,0,.56,.56);
  lathe(g,'antique',0,0,0,[[0,0],[.145,0],[.15,.026],[.114,.032],[.102,.058],[.06,.067],[.04,.103],[.032,.325],[.052,.36],[0,.38]]);
  ball(g,'teal',0,.167,0,.098,.116,.098,16);
  for (const h of [.06,.28,.36]) cyl(g,'gold',0,h,0,.069,.016);
  const shadeMat=new T.MeshStandardMaterial({color:'#ffdaa0',map:tex.cloth,emissive:'#ffaf4d',emissiveIntensity:on?.68:0,side:T.DoubleSide});
  mesh(g,grid(72,1,(u,v)=>{
    const r=.225-.109*v+.012*Math.cos(36*u*TAU);
    return [Math.sin(u*TAU)*r,.366+.28*v,Math.cos(u*TAU)*r];
  }),shadeMat);
  for(const [h,r] of [[.37,.228],[.64,.126]])ring(g,'gold',0,h,0,r,.012,PI/2);
  ball(g,'gold',0,.67,0,.033);
  const light=glow(g,0,.44,0,1.24,'#ffb343',.43);
  return enabled=>{shadeMat.emissiveIntensity=enabled?.68:0;light.visible=enabled;};
}

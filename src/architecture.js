import * as T from 'three';
import { PI, TAU, V, mat, mats, tex, lit, group, mesh, box, plane, ball, cyl, lathe, ring, bar, curve, star, grid, shade, glow, batch, noCast, point } from './geometry.js';
import { seeded, mix, clamp, range } from './motion.js';
import { vine, pot, frame } from './props.js';
import { morningVista } from './window-vista.js';

export const X=4.25, Z=3.65, H=4.12, WX=-1.27, DOOR_X=2.34;
export function skyBackdrop(scene,garden=false) {
  scene.background=new T.Color('#b7e1f5');
  scene.environment=tex.skyLight;scene.environmentIntensity=garden?.28:.205;
  if(!garden){
    return morningVista(scene,WX,-Z);
  }else{
    // Mirrored longitude and feathered poles leave no hard edge overhead.
    const dome=new T.Mesh(new T.SphereGeometry(48,48,32),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,uniforms:{panorama:{value:tex.paradise}},
      vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:[
        'varying vec3 pos;uniform sampler2D panorama;',
        'void main(){vec3 d=normalize(pos);float lon=atan(d.x,-d.z);',
        'float u=1.-abs(mod(lon*0.318309886+.315,2.)-1.);',
        'float v=.425+asin(clamp(d.y,-1.,1.))*.994;',
        'vec3 sky=texture2D(panorama,vec2(u,clamp(v,.002,.998))).rgb;',
        'vec3 top=mix(vec3(.078,.397,.827),vec3(.039,.133,.452),smoothstep(.49,.996,d.y));',
        'sky=mix(sky,top,smoothstep(.863,1.02,v));',
        'sky=mix(vec3(.561,.693,.956),sky,smoothstep(.008,.153,v));',
        'gl_FragColor=vec4(sky,1.);',
        '#include <colorspace_fragment>',
        '}'
      ].join('\n')
    }));
    dome.renderOrder=-3;dome.position.y=1.56;scene.add(dome);
  }
}

export function lighting(world, garden=false) {
  const sc=world.scene;
  const animateSky=skyBackdrop(sc,garden);
  if(animateSky)world.updates.push(animateSky);
  sc.fog=new T.FogExp2(garden?'#f1dff4':'#ffe3bc',garden?.023:.021);
  sc.add(new T.HemisphereLight(garden?0xe0eaff:0xffeacf,garden?0xf5cbd9:0xebae8b,garden?1.39:1.26));
  const sun=new T.DirectionalLight(garden?0xffdda7:0xffe2a1,garden?2.76:3.48);
  sun.position.set(garden?-5.8:-5.15,garden?10:6.45,-10);
  sun.target.position.set(.24,.03,0);
  sc.add(sun,sun.target);
  const d=garden?9.2:5.62;
  Object.assign(sun.shadow.camera,{left:-d,right:d,bottom:-d,top:d,near:.28,far:28});
  sun.shadow.camera.updateProjectionMatrix();
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00024;
  sun.shadow.normalBias=.013;
  sun.shadow.radius=3.4;
  world.sun=sun;
  const fill=new T.DirectionalLight(garden?0xfff9ec:0xc4e0ff,garden?.72:.63);
  fill.position.set(1,3,5);sc.add(fill);
  if(!garden){
    point(sc,0xffdfac,6.45,7.5,-.93,2.42,-2.85);
    point(sc,0xffc578,2.0,5.5,2.8,2.52,1);
  }
}
export function roomShell(world) {
  const p=world.statics;
  const rand=seeded(125);
  // Staggered wooden boards. Each one gets its own slice of the grain.
  box(p,'dark',0,-.109,0,X*2,.15,Z*2);
  const woods=['#c58d5d','#d19c68','#d2945e','#b98057','#c4824c','#e2ab72','#c58b5f'];
  const count=27,width=2*Z/count;
  for(let i=0;i<count;i++){
    const z=-Z+width*(i+.5);
    let x=-X;
    while(x<X-.001){
      const len=Math.min((x===-X?.4+rand()*1.84:1.52+rand()*1.62),X-x);
      const m=mat(woods[Math.floor(rand()*woods.length)],'wood');
      box(p,m,x+len/2,-.019,z,len-.005,.039,width-.005,.006);
      x+=len;
    }
  }
  const rugGeo=new T.CircleGeometry(1.89,112);
  const uv=rugGeo.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,.5+.977*(uv.getX(i)-.5),.501+.969*(uv.getY(i)-.5));
  const rug=mesh(p,rugGeo,mat('#ffffff',{map:tex.rug,roughness:.98}),.02,.014,.15);
  rug.rotation.x=-PI/2; rug.castShadow=false;
  ring(p,'antique',.02,.012,.15,1.885,.009,PI/2,0,TAU,112);
  shade(p,.02,.003,.15,4.49,4.49,.32);
  for(let i=0;i<4;i++){
    const len=i%2?Z*2:X*2, d=i%2?X:Z;
    const w=group(p,0,0,0,i*PI/2);
    const paintedWall=(a,b,y,h)=>{
      const center=(a+b)/2;
      box(w,'#eed9b0',center,y,-d-.077,b-a,h,.15);
      const surface=grid(1,1,(u,v)=>[mix(a,b,u),y+(v-.5)*h,-d,(a+len/2+u*(b-a))/1.88,(y-h/2+v*h)/1.88]);
      mesh(w,surface,'wallpaper');
    };
    if (i===0) {
      paintedWall(-X,WX-1.61,H/2,H);
      paintedWall(WX+1.61,DOOR_X-.72,H/2,H);
      paintedWall(DOOR_X+.72,X,H/2,H);
      paintedWall(WX-1.61,WX+1.61,.545,1.09);
      paintedWall(DOOR_X-.72,DOOR_X+.72,(H+2.63)/2,H-2.63);
      const lintel=mesh(w,grid(48,2,(u,v)=>{
        const a=PI*(1-u),x=WX+Math.cos(a)*1.61,y=mix(2.59+1.07*Math.sin(a),H,v);
        return [x,y,-Z,(x+X)/1.88,y/1.88];
      }),'wallpaper');lintel.material.shadowSide=T.DoubleSide;
    }
    else paintedWall(-len/2,len/2,H/2,H);
    for(const [from,to] of i===0?[[-X,DOOR_X-.72],[DOOR_X+.72,X]]:[[-len/2,len/2]]) {
      const w0=to-from, cx=(to+from)/2;
      box(w,'walnut',cx,.447,-d+.021,w0,.89,.056);
      const n=Math.round(w0/.74), size=w0/n;
      for(let j=0;j<n;j++){
        const x=from+(j+.5)*size;
        box(w,'cherry',x,.455,-d+.052,size-.073,.666,.025,.007);
        for(const k of [-1,1]) {
          box(w,'oak',x+k*(size/2-.062),.455,-d+.073,.025,.623,.033,.006);
          box(w,'oak',x,.455+k*.304,-d+.073,size-.1,.028,.033,.006);
        }
      }
      for(const [y,h,dep,m] of [[.08,.16,.119,'walnut'],[.166,.027,.128,'oak'],[.83,.093,.11,'walnut'],[.887,.036,.14,'cherry'],[.913,.037,.155,'oak']]){
        box(w,m,cx,y,-d+dep/2,w0,h,dep,.008);
      }
    }
    for(const [y,h,dep,m] of [[H-.17,.12,.152,'walnut'],[H-.24,.028,.184,'maple'],[H-.29,.07,.084,'cherry'],[H-.055,.155,.237,'walnut']]){
      box(w,m,0,y,-d+dep/2,len,h,dep,.01);
    }
    const edge=plane(w,new T.MeshBasicMaterial({map:tex.shadow,transparent:true,opacity:.63,depthWrite:false,color:0x301414}),0,.008,-d,len*2.3,1.76,-PI/2);
    edge.renderOrder=1;
  }
  for(const x of [-X+.126,X-.126])for(const z of [-Z+.126,Z-.126]){
    box(p,'walnut',x,H/2,z,.237,H,.237,.014);
    for(const y of [.16,.91,3.74])box(p,'oak',x,y,z,.268,.1,.268,.016);
  }
  box(p,'#f3e6ca',0,H+.05,0,2*X,.105,2*Z);
  for(const x of [-3,-1.02,1.02,3]){
    box(p,'walnut',x,H-.118,0,.185,.24,2*Z,.012);
    box(p,'cherry',x,H-.237,0,.20,.023,2*Z);
  }
  for(const z of [-2.73,0,2.73])box(p,'cherry',0,H-.077,z,2*X,.143,.125,.012);
  makeWindow(world);chandelier(p);
}

function makeWindow(world) {
  const p=group(world.statics,WX,0,-Z);
  const outline=(rx,ry,z)=>Array.from({length:49},(_,i)=>[rx*Math.cos(PI*i/48),2.59+ry*Math.sin(PI*i/48),z]);
  for(const k of [-1,1]){
    box(p,'walnut',k*1.613,1.82,.009,.14,1.56,.239,.016);
    box(p,'maple',k*1.551,1.84,.102,.041,1.55,.066,.009);
    box(p,'gold',k*1.682,1.84,.119,.032,1.51,.049);
  }
  curve(p,'walnut',outline(1.61,1.07,.036),.101,56);
  curve(p,'maple',outline(1.55,1.012,.11),.032,56);
  curve(p,'gold',outline(1.694,1.155,.091),.025,56);
  box(p,'oak',0,1.074,.114,3.67,.114,.403,.024);
  box(p,'walnut',0,1,.079,3.54,.055,.263,.011);
  box(p,'walnut',0,2.59,0,3.18,.078,.109,.008);
  box(p,'maple',0,2.56,.032,3.18,.025,.094);
  for (const x of [-.97,0,.97]) {
    box(p,'cherry',x,1.833,0,.059,1.51,.094,.008);
    box(p,'maple',x,1.833,.05,.02,1.51,.021);
  }
  box(p,'oak',0,1.855,0,3.16,.041,.069);
  for(let i=1;i<6;i++){
    const a=PI*i/6;
    bar(p,'oak',[.325*Math.cos(a),2.59+.325*Math.sin(a),-.012],[1.598*Math.cos(a),2.59+1.07*Math.sin(a),-.012],.021);
  }
  ring(p,'gold',0,2.59,.015,.33,.034,0,0,PI);
  star(p,'gold',0,2.716,.038,.124,.29,8,.025);
  for(let i=0;i<2;i++){
    const k=i?-1:1;
    const drape=mat('#226174',{map:tex.cloth,side:T.DoubleSide,vertexColors:true});
    function curtain(u,v,d=0) {
      const tie=Math.exp(-(((v-.339)/.165)**2)), top=Math.pow(v,3);
      const span=.74-.481*tie+.48*top;
      const pleat=Math.cos(u*TAU*6+.4*Math.sin(v*5));
      const x=k*(1.56+tie*.245-.22*top+(u-.5)*span);
      const y=.13+3.56*v+.063*(1-v)*Math.cos(6.5*u*PI);
      const z=.314+.069*pleat*(1-.65*tie)+.034*Math.sin(3*PI*v)+.035*Math.cos(TAU*u)+d;
      const a=.69+.31*pleat;
      return [x,y,z,u*1.55,v*3.6,[a,a,a]];
    }
    mesh(p,grid(72,36,curtain),drape);
    for(const u of [.018,.048]){
      curve(p,'gold',Array.from({length:31},(_,j)=>curtain(u,j/30,.012).slice(0,3)),u<.02?.012:.005,32);
    }
    for(const v of [.027,.041,.06]){
      curve(p,'gold',Array.from({length:51},(_,j)=>curtain(j/50,v,.01).slice(0,3)),v===.041?.014:.005,64);
    }
    for(const y of [1.286,1.326,1.366]){
      const tie=ring(p,'gold',k*1.81,y,.294,.162,.022,PI/2);
      tie.scale.y=.79;
    }
    curve(p,'antique',[[k*1.67,1.34,.349],[k*1.60,1.245,.439],[k*1.58,1.07,.421]],.014,14);
    ball(p,'polished',k*1.58,1.083,.421,.046);
    cyl(p,'gold',k*1.58,.981,.421,.033,.144,.069);
    ball(p,'gold',k*2.24,3.735,.26,.081,.07,.07);
    for(let j=0;j<8;j++)ring(p,'antique',k*(.74+j*.166),3.712,.267,.082,.013,0,PI/2,TAU,12);
    vine(p,k*2.21,3.72,.229,1.25+i*.47,k);
  }
  bar(p,'antique',[-2.23,3.742,.256],[2.23,3.742,.256],.032);
  for(const [x,y,r] of [[-.884,2.92,.062],[-.63,2.742,.042],[.72,2.885,.065],[1.07,2.704,.041]]){
    const h=2.59+1.07*Math.sqrt(1-(x/1.61)**2);
    bar(p,'antique',[x,y,0.08],[x,h,.08],.0035);
    star(p,'gold',x,y,.08,r,.34,4,.014);
  }
  // Soft slanted shafts behind the window tracery.
  for (let i=0;i<4;i++) {
    const s=group(world.scene,WX-1.28+i*.66,0,-Z+.14);
    const m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 p;void main(){float f=pow(max(0.,sin(p.x*3.14159265)),1.5)*smoothstep(0.,.06,p.y)*pow(max(0.,1.-p.y),1.65);gl_FragColor=vec4(1.,.82,.44,.092*f);}'
    });
    mesh(s,grid(1,1,(u,v)=>[(u-.5)*(1+v*.62)+2.5*v,2.96-.13*i-3.05*v,4.68*v]),m);
  }
  const glare=glow(p,-.61,3.09,.124,4.85,'#ffe691',.42);
  glare.material.opacity=.28;
}
function chandelier(p) {
  const g=group(p,.025,H-.14,.15);
  bar(g,'antique',[0,.11,0],[0,-.461,0],.019);
  cyl(g,'gold',0,-.02,0,.173,.047,.124);
  ring(g,'antique',0,-.58,0,.525,.027,PI/2);
  ring(g,'gold',0,-.506,0,.529,.012,PI/2);
  for(let j=0;j<9;j++) {
    const a=j*TAU/9, x=Math.cos(a)*.525,z=Math.sin(a)*.525;
    if(j%3===0)bar(g,'gold',[0,-.18,0],[x,-.58,z],.011);
    const y=-.736-(j%3)*.08;
    bar(g,'gold',[x,-.50,z],[x,y,z],.006);
    star(g,'gold',x,y,z,.068,.32,4,.014).rotation.y=a;
    ball(g,lit('#ffeb9e'),x,-.56,z,.037,.052,.037,10);
  }
  ball(g,'gold',0,-.44,0,.073);star(g,'polished',0,-.7,0,.204,.27,8,.023);
}

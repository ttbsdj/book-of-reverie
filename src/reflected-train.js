import * as T from 'three';
import {V,PI,TAU,box,bar,ball,star,cyl,mesh,group,lathe,glow,ring,lit,mat,plane,batch,noCast} from './geometry.js';
import {inscription,track,painted,gameLine,marker,note} from './scenery.js';
import {platform} from './platform-progress.js';
import {hand,click} from './quest.js';
import {range,damp} from './motion.js';

const {sin,cos}=Math;
const stage=s=>platform(s).stage;
const glass=()=>painted(2048,512,(c,W,H)=>{
  const hull=c.createLinearGradient(0,0,0,H);
  for(const [n,v] of [[0,'#0b2438'],[.064,'#37757d'],[.16,'#4eafaf'],[.49,'#036c71'],[.738,'#105764'],[.846,'#0e3441'],[.956,'#1b2b3c'],[1,'#0f1626']])hull.addColorStop(n,v);
  c.fillStyle=hull;c.fillRect(0,0,W,H);
  for(const j of [32,52,338,361,379,437,453]){
    c.fillStyle='#e7a05b';c.fillRect(0,j,W,5);c.fillStyle='#ffe1a1';c.fillRect(0,j-2,W,3);
  }
  function round(x,y,w,h,r,paint){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=paint;c.fill();
  }
  const glow=c.createLinearGradient(0,87,0,324);glow.addColorStop(0,'#ffffd8');glow.addColorStop(.44,'#ffcc69');glow.addColorStop(1,'#c66e33');
  for(let j=0;j<8;j++){
    const x=23+215*j+(j>=4?278:0);
    round(x,78,182,248,25,'#072333');round(x+4,82,174,232,22,'#fcbe78');
    round(x+11,90,160,217,17,'#522f2a');round(x+15,96,152,204,13,glow);
    c.fillStyle='#844031';c.fillRect(x+12,141,154,7);
    for(const s of [-1,1]){
      const a=x+91+76*s;
      c.fillStyle='#a34b39';c.beginPath();c.moveTo(a,96);
      c.quadraticCurveTo(a-66*s,160,a-15*s,224);c.lineTo(a-31*s,300);c.lineTo(a,298);c.fill();
    }
    if(j===3||j===4)continue;
    const dx=x+86;
    c.fillStyle='#193444';c.beginPath();c.arc(dx,196+(j%3)*11,34,0,TAU);c.fill();
    round(dx-44,222,88,78,18,'#1b3747');
  }
  round(882,53,284,422,18,'#0d2632');round(892,61,264,405,17,'#f4c87d');
  round(901,70,246,391,14,'#104556');c.fillStyle='#efbc6e';c.fillRect(1020,63,8,401);
  for(const x of [924,1042]){
    round(x,97,82,233,24,'#d19851');round(x+6,103,70,220,23,glow);
  }
  c.fillStyle='#ffdc88';c.textAlign='center';c.font='bold 36px SimSun,serif';c.fillText('潮 汐 号',1024,401);
  for(let i=0;i<42;i++){c.beginPath();c.arc(i*50+9,471,5,0,TAU);c.fillStyle='#ffd889';c.fill();}
});
function portalWater(w){
  // Only rays reaching the shallow puddles sample the carriage. We project a
  // vertical plane across the track into the water, so the reflected door
  // moves with the observer and is entirely absent from the real horizon.
  const u={train:{value:glass()},time:{value:0},show:{value:0},light:{value:0},p0:{value:0},p1:{value:0}};
  const m=new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 wp;
      void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`
    varying vec3 wp; uniform sampler2D train;uniform float time,show,light,p0,p1;
    float ellipse(vec2 v,vec2 size){return 1.-smoothstep(.95,1.,length(v/size));}
    float line(vec2 p,vec2 a,vec2 b,float w){vec2 s=b-a;float f=clamp(dot(p-a,s)/dot(s,s),0.,1.);return 1.-smoothstep(w,w+.68,length(p-a-s*f));}
    void main(){
      vec2 p=wp.xz-vec2(2.772,-.133);
      float rip=.057*sin(12.*p.x+p.y*8.)+.048*cos(p.x*21.+sin(6.*p.y))+.04*cos(p.y*11.+sin(p.x*3.));
      float rim=max(max(length((p-vec2(.08,3.19))/vec2(1.139,1.438+.69*p0))-.991, -1.),-1.);
      rim=min(rim,length((p-vec2(.0,-3.05))/vec2(.917,1.542+.57*p1))-1.);
      float center=length((p-vec2(-.026,.036))/vec2(1.136,1.326+.402*p0+.467*p1))-1.;
      rim=min(rim,center);
      rim=min(rim,length((p-vec2(-1.,1.72))/vec2(.185,.201))-.9);
      rim=min(rim,length((p-vec2(.97,-1.0))/vec2(.317,.184))-.99);
      if(rim+rip>.024)discard;
      vec3 d=wp-cameraPosition;
      float l=(5.27-cameraPosition.x)/max(.064,d.x);
      vec2 pt=vec2(cameraPosition.z+l*d.z+.81,-(cameraPosition.y+l*d.y));
      float r=.016*cos(p.x*71.-time*1.285)+.014*sin(p.y*12.+cos(24.*p.x)+time);
      pt+=vec2(r*.76,r*1.39)*mix(2.,.47,light);
      float u=pt.x/14.001+.5+(1.-show)*1.62;
      float v=(pt.y-.033)/3.334;
      vec3 under=vec3(.01,.063,.101)+vec3(.037,.099,.17)*sin(p.x+p.y+time*.6);
      vec3 col=under+vec3(.05,.14,.16)*pow(.5+.5*cos(31.*p.x+sin(18.*p.y+time)),3.);
      if(u>0.&&u<1.&&v>0.&&v<1.&&d.x>.0){
        vec3 car=texture2D(train,vec2(u,v)).rgb;
        vec2 px=vec2(u*2048.,(1.-v)*512.);
        // A passenger waves from the window nearest the door.
        vec2 a=px-vec2(757.,196.);
        vec2 wrist=vec2(48.+sin(5.*time)*18.,-26.);
        float mask=max(ellipse(a,vec2(33.,37.)),ellipse(a-vec2(0.,84.),vec2(44.,64.)));
        mask=max(mask,line(a,vec2(23.,63.),vec2(49.,40.),10.));
        mask=max(mask,line(a,vec2(49.,40.),wrist,7.));
        mask=max(mask,ellipse(a-wrist,vec2(10.,15.)));
        // The cat on the far sill turns its head; its eyes blink in unison.
        vec2 b=px-vec2(1253.,221.);
        mask=max(mask,ellipse(b,vec2(36.,28.)));mask=max(mask,ellipse(b-vec2(0,58),vec2(44.,45.)));
        vec2 ear=vec2(abs(b.x),b.y);
        if(ear.y<0.&&ear.y>-44.&&abs(ear.x-24.)<.39*(ear.y+44.))mask=1.;
        if(px.y<300.)car=mix(car,vec3(.009,.026,.039),mask);
        if(sin(time*1.67)<.98)car+=vec3(2.,1.63,.15)*ellipse(ear-vec2(15.,-2.),vec2(5.2,5.5));
        col=mix(col,car*vec3(.96,1.07,1.22),show*(.546+.432*light));
      }
      col+=vec3(.419,.888,1.04)*smoothstep(-.029,.012,rim+rip);
      col+=vec3(.102,.063,.021)*light;
      gl_FragColor=vec4(max(col,vec3(.0)),.957);
      #include <colorspace_fragment>
    }`
  });
  const puddles=plane(w.scene,m,2.772,.045,-.133,2.985,11.343,-PI/2);
  puddles.renderOrder=3;
  return u;
}
export function reflectedTrain(q){
  const w=q.w,p=w.statics,u=portalWater(w);
  let arrive=-99,announced=false;
  const prism=group(w.scene,-1.623,1.288,-3.411);
  cyl(p,'marine',-1.623,.479,-3.411,.096,.923,.17,14);
  lathe(p,'gold',-1.623,.915,-3.411,[[.174,0],[.247,.068],[.162,.178],[.135,.298]]);
  cyl(prism,'teal',0,0,.03,.311,.632,.264,24).rotation.x=PI/2;
  cyl(prism,lit('#ffe2a6',2.22),0,0,.35,.256,.035).rotation.x=PI/2;
  ring(prism,'gold',0,0,.341,.299,.033);
  glow(prism,0,0,.471,1.79,'#ffdd77',.619);
  const cone=cyl(prism,lit('#ffe4a4',1.45,{transparent:true,opacity:.087,depthWrite:false,side:T.DoubleSide}),0,0,2.944,1.073,5.19,.249,33,true);
  cone.rotation.x=PI/2;
  w.circle(-1.623,-3.411,.292);
  q.bind('searchlight',[-1.623,1.149,-3.411],[1.088,1.434,.957,2.872],click('转动探照灯'),g=>{
    if(g.change('focusLamp')){
      g.audio.play('rune',0);const f=platform(g.state).beam;
      note(g,['光落在空座椅上','光越过了潮线','散开的车窗在水面上亮了起来','灯光越过了铁轨'][f],2.84);
    }else gameLine(g,'铜制探照灯','灯罩上刻着一列火车，倒着的。');
  });
  for(const [j,a] of [3.894,-4.421].entries()){
    const x=1.638,z=a,id=j?'spout':'grate',bit=1<<j;
    const base=group(p,x,.066,z);
    cyl(base,'antique',0,.033,0,.391,.093,.419);
    cyl(base,'marine',0,.089,0,.337,.036);
    for(let k=-3;k<=3;k++)box(base,'gold',k*.084,.11,0,.031,.024,.614-.035*k*k);
    const trash=group(w.scene,x,.199,z);
    for(let i=0;i<9;i++){
      const leaf=ball(trash,i%2?'#cc8341':'#e6b750',.237*cos(i*2.61),.015*i,.189*sin(i*3.05),.21,.041,.076,7);
      leaf.rotation.y=i*3.46;leaf.rotation.z=.36*sin(i);
    }
    ring(base,lit('#76eff0',1.48),0,.139,0,.388,.013,PI/2);
    q.bind(id,[x,.225,z],[1,.669,1,2.859],hand('清理堵住的水道'),g=>{
      if(g.change(j?'clearSpout':'clearGrate')){
        g.audio.play('wake');note(g,'积水沿着铜槽汇向月台');
      }else gameLine(g,'水沟','落叶堵住了水道。铁轨旁的广播灯还亮着。');
    },s=>stage(s)===16&&!(platform(s).channel&bit));
    w.updates.push((t,dt,s)=>trash.visible=!(platform(s).channel&bit));
  }
  marker(p,.292,.056,-1.531,.436,'#ebc780');
  q.on('rail',s=>click(stage(s)===15?'持票候车':'查看铁轨'),g=>{
    if(g.change('waitTrain')){
      arrive=g.time;g.audio.bottle(2);
      gameLine(g,'站台广播','潮汐号列车已进站，请各位旅客有序乘车。',4.77);
    }else gameLine(g,'寂静的铁轨',g.state.rift?'回声从脚下的裂口传来。':'铁轨上空空的。只有脚边的水洼，映着一格一格的暖光。');
  },s=>stage(s)>=15);
  q.bind('puddle',[2.771,.093,-.212],[2.686,.212,9.285,5.31],click('查看水里的灯光'),g=>{
    const a=platform(g.state);
    if(a.channel!==3)gameLine(g,'碎开的列车','乘客隔着车窗往水沟那边指了指。每处积水里都只剩一小截车厢。');
    else if(a.beam!==2)gameLine(g,'一列模糊的火车','水面已经连上了。车厢上的字太暗，试着把探照灯转过来。');
    else gameLine(g,'玻璃车门','站在月台星纹上往下看，门缝里透出一线金光。');
  },s=>stage(s)===16||stage(s)===17);
  const door=q.bind('trainDoor',[2.87,.16,-.931],[.823,.274,1.036,5.39],click('打开水中的车门'),g=>{
    if(g.change('rail'))g.events.start('quake');
  },(s,p)=>stage(s)===17&&p.pos.x<2.33&&Math.abs(p.pos.z+.81)<3.63);
  const old=q.beforeAim;
  q.beforeAim=g=>{
    old?.(g);
    const c=g.cam.position,l=(c.y-.045)/(c.y+1.638);
    track(door,c.x+(5.27-c.x)*l,.147,c.z+(-.81-c.z)*l);
  };
  q.resets.push(s=>{arrive=-99;announced=false;});
  q.frames.push((g,dt)=>{
    const {time:t,state:s}=g,v=platform(s),i=v.stage;
    u.time.value=t;u.show.value=i>=16?range(t-arrive,.51,4.29):0;
    u.light.value=damp(u.light.value,v.beam===2?1:0,3.74,dt);
    u.p0.value=damp(u.p0.value,v.channel&1?1:0,2.76,dt);
    u.p1.value=damp(u.p1.value,v.channel&2?1:0,2.76,dt);
    prism.rotation.order='YXZ';prism.rotation.y=damp(prism.rotation.y,[-.207,.453,1.041,1.673][v.beam],5,dt);
    prism.rotation.x=.249;
    if(i===17&&!announced){
      announced=true;g.audio.play('forge');
      gameLine(g,'二号站台','灯、一排车窗、一扇门。铁轨上空无一物，水里却停着一整列火车。',5);
    }
  });
}

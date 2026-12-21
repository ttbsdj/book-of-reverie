import * as T from 'three';
import {V,PI,TAU,box,bar,ball,star,cyl,mesh,group,lathe,glow,ring,lit,mat,plane,batch,noCast} from './geometry.js';
import {inscription,track,painted,gameLine,marker,note} from './scenery.js';
import {platform,hitched,dock} from './platform-progress.js';
import {hand,click} from './quest.js';
import {range,damp,clamp} from './motion.js';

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
  // Only the corners of a missing doorway and a brass star remain.
  c.fillStyle='#136670';c.fillRect(889,56,270,383);
  for(const x of [895,1153])for(const y of [169,304]){
    c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#ffe5a4';c.fillRect(-9,-9,18,18);c.restore();
  }
  for(const i of [0,1])for(const j of [0,1]){
    c.save();c.translate(i?1153:895,j?443:67);c.scale(i?-1:1,j?-1:1);
    c.strokeStyle='#ffde8c';c.lineWidth=7;c.beginPath();c.moveTo(0,42);c.lineTo(0,0);c.lineTo(44,0);c.stroke();c.restore();
  }
  c.fillStyle='#ffdc88';c.textAlign='center';c.font='bold 33px SimSun,serif';c.fillText('潮 汐 号',1024,249);
  for(let i=0;i<42;i++){c.beginPath();c.arc(i*50+9,471,5,0,TAU);c.fillStyle='#ffd889';c.fill();}
});
export function portalWater(w,mirror=false){
  // Only rays reaching the shallow puddles sample the carriage. We project a
  // vertical plane across the track into the water, so the reflected door
  // moves with the observer and is entirely absent from the real horizon.
  const u={mirror:{value:+mirror},train:{value:glass()},time:{value:0},show:{value:0},light:{value:0},p0:{value:0},p1:{value:0},cart:{value:3},open:{value:0}};
  const m=new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 wp;
      void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`
    varying vec3 wp; uniform sampler2D train;uniform float time,show,light,p0,p1,cart,open,mirror;
    float ellipse(vec2 v,vec2 size){return 1.-smoothstep(.95,1.,length(v/size));}
    float line(vec2 p,vec2 a,vec2 b,float w){vec2 s=b-a;float f=clamp(dot(p-a,s)/dot(s,s),0.,1.);return 1.-smoothstep(w,w+.68,length(p-a-s*f));}
    void main(){
      vec2 p=wp.xz-vec2(2.772,-.133);
      if(mirror>.5&&show<.01)discard;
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
        float swipe=sin(time*2.3);
        float wave=smoothstep(.36,.49,fract(time*.139));
        vec2 wrist=mix(vec2(36.*swipe,-16.+18.*cos(time*4.6)),vec2(48.+sin(5.*time)*18.,-26.),wave);
        float mask=max(ellipse(a,vec2(33.,37.)),ellipse(a-vec2(0.,84.),vec2(44.,64.)));
        mask=max(mask,line(a,vec2(23.,63.),vec2(49.,40.),10.));
        mask=max(mask,line(a,vec2(49.,40.),wrist,7.));
        mask=max(mask,ellipse(a-wrist,vec2(10.,15.)));
        // The cat on the far sill turns its head; its eyes blink in unison.
        vec2 b=px-vec2(1253.,221.);
        mask=max(mask,ellipse(b,vec2(36.,28.)));mask=max(mask,ellipse(b-vec2(0,58),vec2(44.,45.)));
        vec2 ear=vec2(abs(b.x),b.y);
        if(ear.y<0.&&ear.y>-44.&&abs(ear.x-24.)<.39*(ear.y+44.))mask=1.;
        mask=max(mask,line(b,vec2(-22.,24.),vec2(-77.,-4.+sin(time*4.)*9.),9.));
        mask=max(mask,ellipse(b-vec2(-79.,-4.+sin(time*4.)*9.),vec2(13.,12.)));
        if(abs(a.x)<69.&&a.y<92.&&a.y> -91.){
          float mist=(1.-wave)*(1.-ellipse(a-vec2(wrist.x,wrist.y),vec2(48.,57.)));
          car=mix(car,vec3(.54,.84,.89),mist*.618);mask*=1.-mist*.714;
        }
        if(px.y<300.&&(mirror<.5||px.x>1024.))car=mix(car,vec3(.009,.026,.039),mask);
        if(sin(time*1.67)<.98)car+=vec3(2.,1.63,.15)*ellipse(ear-vec2(15.,-2.),vec2(5.2,5.5));
        // The brass inspection frame reflects at the trolley's actual
        // lateral position. The windows behind it open only with the verb.
        vec2 k=abs(pt-vec2(cart,1.652));
        float edge=max(k.x-.887,k.y-1.268);
        if(edge<.102){
          float border=1.-smoothstep(.06,.097,abs(edge));
          car=mix(car,vec3(1.94,1.31,.38),border);
          if(edge<-.089&&abs(cart)<.085){
            float m=1.-smoothstep(.79,.82,k.x);
            car=mix(car,vec3(.025,.091,.137),.42*m);
            if(k.x<.772*open)car=mix(vec3(1.29,.414,.148),vec3(2.14,1.21,.58),1.-k.y*.671);
            else if(k.x<.772*open+.027)car=vec3(1.18,.773,.279);
            if(abs(k.x-(.117+.772*open))<.034&&k.y<.224)car=vec3(2.2,1.37,.39);
          }
        }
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
// A narrow inspection trolley runs on its own rails. Holding it couples
// the frame to lateral walking, including an approach from either bank.
function trolley(q,u){
  const w=q.w,x=4.503,start=2.497;
  const root=group(w.scene,x,0,start,-PI/2);
  const frame=group(root);
  for(const side of [-1,1]){
    box(frame,'antique',side*.883,1.652,0,.121,2.803,.176,.021);
    box(frame,'gold',side*.883,1.71,.107,.061,2.472,.053,.014);
    for(const h of [.372,.57,2.72,2.954])box(frame,'gold',side*.883,h,0,.21,.078,.241,.012);
    for(const i of [-1,1]){
      cyl(frame,'ink',side*.659,.173,i*.146,.147,.063).rotation.x=PI/2;
      cyl(frame,'antique',side*.659,.169,i*.182,.114,.055).rotation.x=PI/2;
      ball(frame,'gold',side*.659,.169,i*.218,.042);
    }
    box(w.statics,'antique',x+side*.158,.023,0,.052,.031,9.63);
  }
  box(frame,'walnut',0,.322,0,2.028,.158,.481,.035);
  box(frame,'gold',0,.378,.247,2.046,.04,.022);
  box(frame,'teal',0,2.936,0,1.963,.343,.161,.018);
  inscription(frame,'流 动 检 票',0,2.939,.087,1.534,.296);
  for(const sign of [-1,1]){
    bar(frame,'gold',[.879*sign,.977,.09],[.879*sign,.977,.297],.036);
    bar(frame,'gold',[.879*sign,1.523,.09],[.879*sign,1.523,.297],.036);
    bar(frame,'walnut',[.879*sign,.977,.297],[.879*sign,1.523,.297],.047);
  }
  batch(frame);noCast(frame);
  const halo=glow(root,0,.449,.254,2.89,'#ffde80',0);
  let held=false,delta=0;
  function park(g){
    held=false;
    if(g.change({type:'shunt',z:root.position.z})){
      const snap=hitched(platform(g.state));
      g.audio.play(snap?'punch':'place');
      if(snap)note(g,'咔哒。铜框留在了水里的金边上。');
    }
  }
  const car=q.bind('trolley',[x-.197,1.345,start],[.538,2.676,2.035,3.26],s=>hitched(platform(s))?click('检票车'):hand(held?'松开扶手':'检票车的扶手'),g=>{
    if(hitched(platform(g.state)))return gameLine(g,'空检票车','两只铜轮都锁住了。现实里空荡荡的，倒影里却有一扇门。');
    if(held)return park(g);
    held=true;delta=root.position.z-g.pilot.pos.z;
    g.audio.play('take');note(g,'握住了扶手。沿轨道走动，按 E 松开。',4.4);
  },s=>stage(s)>=15&&stage(s)<18&&!platform(s).doorway);
  const key=q.key;
  q.key=(g,e)=>{
    if(held&&e.code==='KeyE'){park(g);return true;}
    return key?.(g,e);
  };
  const follow=(g,dt)=>{
    const p=platform(g.state);
    if(held){
      root.position.z=clamp(g.pilot.pos.z+delta,-3.65,3.65);
      if(Math.abs(root.position.z-dock)<.376||g.pilot.pos.x<1.334||
        Math.abs(g.pilot.pos.z-root.position.z)>2.66||p.doorway)park(g);
    }else root.position.z=damp(root.position.z,p.frame??start,7.24,dt);
    track(car,x-.197,1.345,root.position.z);
    u.cart.value=root.position.z-dock;
    halo.material.opacity=hitched(p)?.54:held?.28:0;
    root.visible=p.stage>=15&&p.stage<=17;
  };
  q.resets.push(s=>{held=false;root.position.z=platform(s).frame??start;});
  q.frames.push(follow);
}

export function reflectedTrain(q){
  const w=q.w,p=w.statics,u=portalWater(w);
  trolley(q,u);
  let arrive=-99,announced=false,unlatched=-50;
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
    else gameLine(g,'水里的车厢',!hitched(a)?'黑猫把爪子搭在车窗边，旁边是一块没有门的空白。':'铜框嵌进去了。窗里有人拉着把手等我。');
  },s=>stage(s)===16||stage(s)===17);
  const door=q.bind('trainDoor',[2.87,.16,-.931],[.823,.274,1.036,5.39],s=>platform(s).doorway?click('登车'):hitched(platform(s))&&platform(s).verb?hand('水中的铜框'):click('车厢中央'),g=>{
    const p=platform(g.state);
    if(!hitched(p))return gameLine(g,'空车厢','连一扇门都没有。车窗之间只留着四个金色的角。');
    if(!p.verb)return gameLine(g,'没有字的门','框里有了把手，拉不动。把手上方，缺了一条小长方形的纸。');
    if(g.change('fitVerb')){
      unlatched=g.time;g.audio.play('door');note(g,'窗里的人从另一边拉开了门。',3.25);
    }else if(g.time-unlatched>.78&&g.change('rail'))g.events.start('quake');
  },(s,p)=>stage(s)===17&&p.pos.x<2.33&&Math.abs(p.pos.z+.81)<3.63);
  const old=q.beforeAim;
  q.beforeAim=g=>{
    old?.(g);
    const c=g.cam.position,l=(c.y-.045)/(c.y+1.638);
    track(door,c.x+(5.27-c.x)*l,.147,c.z+(-.81-c.z)*l);
  };
  q.resets.push(s=>{arrive=-99;announced=false;unlatched=-50;u.open.value=+!!platform(s).doorway;});
  q.frames.push((g,dt)=>{
    const {time:t,state:s}=g,v=platform(s),i=v.stage;
    u.time.value=t;
    u.open.value=v.doorway?range(t-unlatched,0,1.353):0;u.show.value=i>=16?range(t-arrive,.51,4.29):0;
    u.light.value=damp(u.light.value,v.beam===2?1:0,3.74,dt);
    u.p0.value=damp(u.p0.value,v.channel&1?1:0,2.76,dt);
    u.p1.value=damp(u.p1.value,v.channel&2?1:0,2.76,dt);
    prism.rotation.order='YXZ';prism.rotation.y=damp(prism.rotation.y,[-.207,.453,1.041,1.673][v.beam],5,dt);
    prism.rotation.x=.249;
    if(i===17&&!announced){
      announced=true;g.audio.play('forge');
      gameLine(g,'二号站台','水里停着一整列火车。有人擦开了窗雾，朝我招了招手。',5);
    }
  });
}

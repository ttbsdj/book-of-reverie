import * as T from 'three';
import {PI,TAU,group,mesh,bar,box,ball,star,plane,cyl,ring,lathe,lit,mat,curve,glow,point,batch,noCast} from './geometry.js';
import {clamp,range} from './motion.js';
import {gameLine,inscription,marker} from './scenery.js';
import {sea,route} from './sea-progress.js';
import {indigo,lagoon,fire,aqua,passage} from './sea-world.js';
import {blackCat,traveler} from './travelers.js';
import {click,hand} from './quest.js';

const {sin,cos,abs}=Math;
const enamel='#0c6268',rail='#072e3e',roof='#183a45';
const amb=lit('#ffce86',1.59),amber=lit('#ffb356',1.183),fog=lit('#577f94',.478);
const stop=-3.366;

function station(q){
  const w=q.w,g=w.statics;
  passage(q,'palace',0,0,9.692,PI);
  const gold='gold';
  for(const z of [-3.007,-2.782,-2.691]){
    box(g,gold,0,.021,z,17.453,.016,.029);
  }
  for(let n=-19;n<=19;n++){
    box(g,n%3?'polished':fire,n*.43,.039,-2.894,.088,.027,.088).rotation.y=PI/4;
  }
  marker(g,0,.045,-1.816,.669,'#ffd275');
  for(const side of [-1,1]){
    const pier=group(g,side*4.913,0,4.536,side*-.266);
    const h=3.955;
    for(const k of [-1,1]){
      const post=group(pier,k*1.626,0,0);
      lathe(post,rail,0,0,0,[[.273,0],[.274,.196],[.141,.621],[.087,1.347],[.069,h-.341],[.147,h],[0,h+.037]],10);
      for(const y of [.223,.461,1.179,2.116,2.853,h-.09])ring(post,gold,0,y,0,y<.6?.217:.118,.022,PI/2);
      ball(post,fire,0,h+.191,0,.12,.234,.12);
      glow(post,0,h+.179,0,1.834,'#ffbf65',.659);
    }
    box(pier,lagoon,0,2.496,0,3.22,1.135,.204,.086);
    for(const s of [-1,1]){
      inscription(pier,side<0?['深 海 车 站','末班车　·　潮汐号']:['候 车 室','去往　　？？？'],0,2.496,s*.111,3.151,1.069,s===1?0:PI);
    }
    box(pier,rail,0,3.513,0,3.285,.148,.183);
    for(const z of [0,.163,.326,.488])box(pier,'cherry',0,.486,z,3.129,.093,.137,.014);
    for(const x of [-1.274,1.274])box(pier,rail,x,.222,.21,.107,.468,.556);
    for(let i=0;i<3;i++)box(pier,'walnut',0,.659+i*.181,-.019,3.173,.126,.099,.014);
    w.solid(4.913*side,4.633,3.577,1.123);
    for(const z of [-1.573,2.321,7.268]){
      const x=6.864*side,post=group(g,x,0,z,-side*PI/2);
      w.circle(x,z,.341);
      lathe(post,rail,0,0,0,[[.284,0],[.286,.145],[.136,.707],[.126,.891],[.064,3.757],[.121,4.197],[.051,4.432],[0,4.442]],12);
      for(const d of [1,-1]){
        curve(post,gold,[[0,2.756,0],[.179*d,3.447,0],[.811*d,3.759,0],[1.108*d,3.586,0]],.029,12);
        bar(post,gold,[1.103*d,3.598,0],[1.104*d,3.268,0],.016);
        ball(post,amb,1.101*d,3.144,0,.133,.216,.134,13);
        cyl(post,'gold',1.101*d,3.306,0,.076,.162,.206,9);
        glow(post,1.101*d,3.122,0,1.398,'#ffc980',.667);
      }
      star(post,aqua,0,4.531,0,.227,.286,4);
    }
    for(const z of [-5.834,-4.251]){
      box(g,'darkMetal',side*14.346,.003,z,28.633,.155,.187);
      box(g,'polished',side*14.346,.097,z,28.633,.04,.206);
    }
    for(let k=0;k<51;k++)box(g,'walnut',k*.551*side,-.095,-5.039,.213,.083,2.548);
  }
  for(let k=0;k<3;k++){
    const z=[-1.582,2.315,7.252][k];
    const pos=u=>[u*13.728-6.864,4.137+sin(u*PI)*(.927+k*.183),z];
    curve(g,'darkMetal',Array.from({length:20},(_,i)=>pos(i/19)),.017,34);
    for(let n=1;n<28;n++){
      const [x,y]=pos(n/28);
      cyl(g,'gold',x,y-.045,z,.028,.131,.031,7);
      ball(g,n%5?fire:aqua,x,y-.166,z,.053,.096,.053,8);
    }
  }
  // Fragments of the station roof curve away into the dark.
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const arch=group(g,side*(9.687+j*4.714),.046,-5.056,PI/2);
    for(const z of [-1,1]){
      cyl(arch,indigo,z*3.161,.991,0,.131,5.717,.342,13);
      for(const y of [.266,2.791,3.669])ring(arch,gold,z*3.161,y,0,.207,.039,PI/2);
    }
    for(const [r,t,m] of [[3.17,.24,lagoon],[3.376,.049,gold],[2.938,.042,aqua]]){
      ring(arch,m,0,3.833,0,r,t,0,0,PI,42);
    }
    for(const k of [-1,1]){
      bar(arch,gold,[k*3.16,2.178,0],[k*.893,6.739,0],.029);
      ball(arch,fire,k*3.166,3.693,0,.164,.306,.164);
    }
  }
}

function moonCarriage(q){
  const w=q.w,g=group(w.statics,0,0,stop);
  const gold='gold';
  const velvet=mat('#9b3f3a',{roughness:.78});
  box(g,roof,0,.08,-1.641,15.973,.265,3.14,.106);
  box(g,'walnut',0,.186,-1.696,15.93,.122,3.136);
  for(let k=-22;k<=22;k++)box(g,'cherry',.351*k,.249,-1.57,.341,.024,2.941);
  box(g,enamel,0,1.62,-3.048,15.791,2.914,.138);
  box(g,roof,0,3.168,-1.492,15.983,.326,3.535,.15);
  box(g,enamel,0,3.397,-1.53,15.754,.225,2.858,.107);
  for(const side of [-1,1]){
    const end=group(g,side*7.81,1.738,-1.553,-side*PI/2);
    box(end,enamel,0,0,0,3.109,3.013,.211,.086);
    for(const x of [-.82,.82]){
      ring(end,gold,x,.35,.169,.311,.066);
      cyl(end,amber,x,.35,.143,.277,.058,.277,21).rotation.x=PI/2;
    }
    const wing=group(g);
    const mid=side*4.443;
    box(wing,enamel,mid,.787,-.126,6.959,1.192,.242,.036);
    box(wing,enamel,mid,2.821,-.126,6.956,.681,.239,.041);
    for(const y of [.303,.416,.924,1.041,1.189,2.682,2.855,3.091,3.315]){
      box(wing,gold,mid,y,.014,6.974,y===.924?.062:.031,.041);
    }
    for(let i=0;i<5;i++){
      const x=side*(1.039+i*1.68);
      box(wing,enamel,x,1.945,-.114,.312,1.285,.233);
      for(const j of [-1,1])box(wing,gold,x+j*.089,1.934,.002,.014,1.311,.021);
      cyl(wing,indigo,x,3.64,-1.784,.174,.282,.189,10);
      ring(wing,'gold',x,3.763,-1.784,.187,.028,PI/2);
      if(i===4)continue;
      const u=x+side*.845;
      const b=group(wing,u,1.938,0);
      // Only the occupied windows need depth. Leave the surface clear for
      // the moving doors and recess the backlight behind the passengers.
      const recess=i===0?.62:0;
      box(b,rail,0,0,-.151-recess,1.418,1.377,.188,.046);
      box(b,gold,0,0,-.072-recess,1.354,1.303,.118,.058);
      box(b,i===0?amber:amb,0,0,-.017-recess,1.251,1.211,.069,.034);
      if(i===0){
        for(const sign of [-1,1]){
          box(b,'cherry',sign*.635,0,-.315,.073,1.217,.638);
          box(b,'cherry',0,sign*.571,-.315,1.301,.086,.637);
          box(b,gold,sign*.641,0,.014,.064,1.223,.066);
        }
        box(b,lit('#c7eceb',1,{transparent:true,opacity:.075,depthWrite:false}),0,0,.003,1.251,1.211,.008);
      }
      box(b,'cherry',0,.315,.026,1.276,.045,.047);
      box(b,'gold',0,-.644,.043,1.439,.065,.168,.026);
      for(const s of [-1,1]){
        const drape=group(b,s*.58,0,.042);
        ball(drape,velvet,0,.102,0,.112,.57,.043,11).rotation.z=.175*s;
        ball(drape,velvet,0,-.327,0,.092,.311,.049,11).rotation.z=-.187*s;
        ball(drape,'polished',0,-.228,0,.121,.027,.066);
      }
      if(i>0){
        const shadow=group(b,.097*cos(i*32),-.11,.067);
        ball(shadow,rail,0,.061,0,.163,.186,.038,14);
        ball(shadow,rail,0,-.274,0,.243,.217,.037,11);
        box(shadow,rail,0,-.453,0,.466,.114,.051);
        if((i+side)%2===0){
          box(shadow,rail,0,.171,0,.466,.042,.093,.019);
          box(shadow,rail,0,.212,0,.3,.107,.053,.024);
        }
      }
      if(i%2===0)glow(b,0,.037,.148,2.737,'#ffa244',.458);
      // Amber lights and wooden frames continue down the real aisle.
      for(const v of [-2.884,-.313]){
        const inside=group(wing,u,1.851,v-(v>-1?recess*.91:0));
        box(inside,'cherry',0,0,0,1.577,1.392,.079,.032);
        box(inside,amber,0,0,v>-1?-.05:.05,1.361,1.156,.029);
        for(const k of [-1,1])box(inside,gold,k*.483,0,v>-1?-.07:.07,.025,1.236,.031);
        box(inside,velvet,0,-1.173,v>-1?-.313:.313,1.512,.288,.557,.077);
        box(inside,velvet,0,-.769,v>-1?-.106:.106,1.538,.615,.216,.097);
      }
      box(wing,'gold',u,2.994,-1.548,.902,.033,.223);
      for(let j=0;j<6;j++)ball(wing,fire,side*(1.229+1.671*i+j*.252),.357,.052,.021,.021,.017,7);
    }
    for(let i=0;i<3;i++){
      const x=side*(4.79+i*.965);
      cyl(wing,rail,x,.128,-.515,.415,.16,.416,24).rotation.x=PI/2;
      ring(wing,gold,x,.127,-.404,.379,.031);
    }
    box(wing,'gold',side*.992,1.717,.04,.072,2.985,.089);
    w.solid(mid,stop-.165,6.821,.493);
    w.solid(mid,stop-2.597,6.821,.672);
    w.solid(mid,stop-.661,6.819,.573);
    w.solid(side*7.713,stop-1.579,.571,3.487);
  }
  w.solid(0,stop-3.042,17.386,.392);
  box(g,'cherry',0,1.55,-2.934,2.552,2.864,.095);
  box(g,velvet,0,.587,-2.569,1.915,.307,.691,.082);
  box(g,velvet,0,.989,-2.78,1.919,.711,.218,.097);
  for(const h of [.207,.344])box(g,'gold',0,h,.108,2.094,.067,.436,.026);
  box(g,'marine',0,.123,.293,2.204,.212,.691,.033);
  for(const s of [-1,1])bar(g,'gold',[s*.955,.312,.128],[s*.955,2.315,.128],.037);
  inscription(g,'第 四 站',0,1.849,-2.851,1.397,.51);
  inscription(g,'潮　汐　号',0,2.909,.075,1.738,.4);
  box(g,'gold',0,2.998,-1.897,.966,.078,.351);
  box(g,fire,0,2.918,-1.897,.73,.087,.326);
  point(w.scene,'#ffa55a',11.689,5.288,0,2.558,stop-1.411);
  for(const s of [-1,1])point(w.scene,'#ffb263',4.639,4.211,s*3.193,2.018,stop+1.061);
  const cat=blackCat(w.scene);
  const self=traveler(w.scene);self.root.position.set(-1.856,.468,stop-.339);self.root.scale.setScalar(1.062);
  w.updates.push(t=>{
    cat.tick(t);self.pose(t,{wave:.895+.105*cos(t*3.2),ticket:true});
  });
  const doors=[-1,1].map(side=>{
    const door=group(w.scene,side*.479,0,stop+.025);
    box(door,rail,0,1.586,0,.958,2.748,.099,.045);
    box(door,enamel,0,1.629,.053,.926,2.477,.038,.026);
    for(const k of [-1,1])box(door,gold,k*.423,1.552,.087,.037,2.444,.045);
    for(const y of [.389,1.003,2.737])box(door,'polished',0,y,.087,.846,.031,.036);
    box(door,'gold',0,1.949,.075,.707,1.384,.104,.049);
    box(door,amb,0,1.947,.109,.619,1.271,.087,.033);
    box(door,'cherry',0,2.356,.174,.63,.041,.029);
    ball(door,'polished',-side*.304,1.118,.136,.077,.082,.078);
    star(door,'gold',0,.702,.093,.237,.247,5);
    batch(door);return door;
  });
  w.solid(0,stop,1.974,.32);
  const barrier=w.blocks.at(-1);
  return u=>{
    cat.root.position.set(1.839-u*1.454,1.382-.652*u+.263*sin(u*PI),stop-.286-2.201*u);
    doors.forEach((p,i)=>p.position.x=(i?1:-1)*(.479+u*1.028));
    barrier.disabled=u>.889;
  };
}

function arrival(g){
  let root;
  return {
    show(){
      root=document.createElement('section');root.className='scene-action night-train';
      root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','第三关完成');
      root.innerHTML='<div class="journey-wrap"><div class="punch-ticket"><header><span>沉星王庭</span><span>单 程　04</span></header>'+
        '<div class="punch-itinerary"><b>深海车站</b><i>✧</i><b>未署名的站台</b></div>'+
        '<div class="pierced"><span>✦ 浮光</span><span>✦ 远帆</span><span>✦ 归港</span><span>✦ 回声</span></div>'+
        (g.state.platform?.quietTicket?'<span class="ticket-stamp quiet">静步纪念</span>':'<span class="ticket-stamp">已检<br>潮汐号</span>')+'</div>'+
        '<h2>第 三 关　·　完</h2><p>我认出了车窗对面的小姑娘。<br>她坐在鞋盒后面，一手扶住纸卷，一手摇铅笔。隔着那张薄纸，所有站名都是反的。</p>'+
        '<p class="next-page">票背是九岁的我写的。「暑假最后一个星期天，第一次放给爸爸看。出门就下大雨。」</p>'+
        '<footer><button id="toHarbour">前往晴雨长街</button><button id="stayHere">留在车上</button><button id="returnSea">返回王庭</button><button id="leaveSea">主菜单</button></footer></div>';
      document.body.append(root);
      const stay=root.querySelector('#stayHere'),go=root.querySelector('#toHarbour');
      go.onclick=()=>{g.closeActivity();g.transfer('toHarbour');};
      stay.onclick=()=>g.closeActivity();
      root.querySelector('#returnSea').onclick=()=>{g.closeActivity();g.transfer(route('depth','court'));};
      root.querySelector('#leaveSea').onclick=()=>g.action('menu');
      go.focus({preventScroll:true});
    },
    destroy(){root?.remove();}
  };
}

export function deepStation(q){
  const w=q.w;
  station(q);
  const door=moonCarriage(q);
  let open=0,opening=false;
  q.resets.push(s=>{opening=sea(s).finished;open=+opening;door(open);});
  q.spawn=cam=>{cam.position.set(1.607,1.756,7.054);cam.lookAt(-.224,1.953,stop);};
  q.labels.set('compartment','猫咪的车票');
  q.target=id=>id==='nextDoor'&&open===1?'compartment':id;
  q.bind('nextDoor',[0,1.602,stop],[2.008,2.841,.417,2.819],hand('拉开车门'),g=>{
    if(!opening){
      opening=true;g.audio.play('door');g.audio.play('rail');
      gameLine(g,'车站广播','欢迎登上潮汐号。请从正门登车，照看好随身的书。',4.508);
    }
  },()=>open<1);
  q.bind('compartment',[0,1.147,stop-2.333],[1.916,1.577,1.053,2.046],
    s=>hand(sea(s).finished?'重读下一张车票':'拾起座位上的车票'),g=>{
      g.change('depart');g.audio.play('end');g.showActivity(arrival(g));
    },(s,p)=>open===1&&p.pos.z<stop-.036);
  const slip=group(w.statics,-.214,.773,stop-2.464,-.133);
  box(slip,'sheet',0,0,0,.482,.018,.229,.007);
  inscription(slip,'潮 汐 号',0,.01,0,.478,.221,0,{paper:'#ffe2a7',ink:'#164456',trim:'#91492b',rx:-PI/2});
  glow(slip,0,.088,.077,.875,'#ffde84',.622,'twinkle');
  q.bind('windowCat',[1.841,1.656,stop+.153],[1.023,.842,.49,2.374],click('敲敲车窗'),g=>{
    g.audio.bottle(5);gameLine(g,'窗边的黑猫','喵。它的爪子在玻璃上留下了一枚小小的车票印。');
  },()=>!opening);
  w.constrain=p=>{
    p.z=Math.max(p.z,stop-1.998);
    if(abs(p.x)>.692&&p.z<stop+.427&&p.z>stop-1.041)p.z=stop+.427;
    if(p.z<stop+.373){
      if(p.y>2.693&&p.z>stop-.1)p.z=stop+.373;
      else p.y=Math.min(p.y,2.629);
    }
  };
  q.deck=(g,dt)=>{
    if(opening&&open<1){open=Math.min(1,open+dt/(g.opts.motion?1.142:.174));door(range(open,0,1));}
    const p=g.pilot.pos;
    const u=range(stop+.921-p.z,0,1.086);
    q.maxHeight=5.27-2.695*range(u,.664,1);
    return .268*u;
  };
}

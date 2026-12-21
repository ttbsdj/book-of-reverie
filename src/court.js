import {PI,TAU,V,group,ball,cyl,ring,star,glow,bar,lit,lathe,box,mat} from './geometry.js';
import {passage,seaQuest,conch,fire,lagoon,indigo,tints} from './sea-world.js';
import {sea,shrines,cleared,sigils,districts} from './sea-progress.js';
import {jellyfish,blueWhale} from './sea-art.js';
import {inscription,gameLine,note,track} from './scenery.js';
import {hand,click} from './quest.js';
import {range} from './motion.js';

const {cos,sin}=Math;
export function royalCourt(w){
  const q=seaQuest(w,'court');
  const guide=jellyfish(w.scene,'#86f6fc',1.883,true),shell=conch(guide.root);
  shell.position.set(.125,-.368,.467);shell.rotation.z=.671;shell.scale.setScalar(.842);
  const object=q.bind('shell',[0,2.14,-1.321],[1.481,1.78,1.467,3.37],s=>sea(s).shell?click('听听小水母'):hand('接过潮息海螺'),g=>{
    if(g.change('takeShell')){
      g.audio.play('unfold');
      gameLine(g,'潮息海螺','左键点铜环，海螺就会把空气送进去。再点一次，海水便会回来。四盏灯亮起时，王庭才会开门。',8.12);
    }else gameLine(g,'小水母','它用触须指了指两侧的拱门。每道门里，都有一盏灯等着被唤醒。');
  });
  q.on('stele',click('阅读沉星碑'),g=>{
    g.audio.play('hello');
    gameLine(g,'沉星碑','沉城的夜晚，四盏长明灯各自漂去。浮光在高塔，远帆在书中，归港随船长沉眠，回声总比你慢一步。',8.76);
  });
  const spots=[[-3.802,4.134],[3.802,4.134],[-3.975,-2.084],[3.975,-2.084]];
  q.spawn=(cam,s,via)=>{
    const i=shrines.indexOf(via?.from);
    cam.position.set(0,1.62,5);cam.lookAt(0,2.1,-5);
    if(i!==-1){
      const [x,z]=spots[i];
      cam.position.set(x*.358,1.62,z);cam.lookAt(0,1.75,-7.5);
    }else if(via?.from==='palace'||via?.from==='depth'){
      cam.position.set(0,1.62,-6.13);cam.lookAt(0,1.548,4.226);
    }
  };
  shrines.forEach((k,i)=>{
    const [x,z]=spots[i];
    passage(q,k,x,0,z,x<0?PI/2:-PI/2,1.44);
  });
  const vault=passage(q,'palace',0,.071,-8.141,0,1.606);
  const halo=group(w.scene,0,1.791,-7.851);
  for(let i=0;i<4;i++){
    box(halo,'gold',0,0,0,.051,2.644,.064).rotation.z=i*PI/4;
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.704;
    const o=group(w.statics,x,.013,-6.24);
    cyl(o,lagoon,0,.159,0,.178,.316,.263,12);
    lathe(o,indigo,0,.303,0,[[.171,0],[.135,.141],[.213,.232],[.249,.309],[.168,.32],[0,.32]],14);
    for(const y of [.132,.316,.56])ring(o,'gold',0,y,0,.199,.019,PI/2);
    inscription(o,sigils[i],0,.337,.237,.567,.203);
    const pearl=ball(w.scene,lit(tints[i],1.69),x,.859,-6.24,.127,.22,.127,17);
    const rays=glow(w.scene,x,.887,-6.24,1.633,tints[i],.521);
    q.frames.push(({state:s,time:t})=>{
      pearl.visible=rays.visible=cleared(sea(s),shrines[i]);pearl.position.y=.914+.06*cos(1.554*t+i);
    });
  }
  q.bind('lights',[0,.569,-6.226],[2.93,.945,.518,2.96],click('查看长明灯'),g=>{
    const a=sea(g.state),missing=shrines.filter(k=>!cleared(a,k)).map(k=>districts[k]);
    gameLine(g,'长明灯座',missing.length?'空灯座朝向'+missing.join('、')+'。':'四盏长明灯同时点燃了王庭的大门。');
  });
  let leftAt=-40;
  q.resets.push(()=>{leftAt=-40;});
  let last=false;
  q.frames.push(({time:t,cam,state:s})=>{
    const a=sea(s);
    if(last!==a.shell){if(a.shell)leftAt=t;last=a.shell;}
    const f=a.shell?range(t-leftAt,.467,3.29):0;
    shell.visible=!a.shell;
    guide.root.position.set(-1.94*f+.206*sin(t*.761),2.029+.152*sin(t*1.186)+.64*f,-1.321-.662*f);
    guide.root.lookAt(cam.position);guide.tick(t);
    track(object,...guide.root.position.toArray());
    halo.visible=a.seals!==15;vault.visible=!halo.visible;
  });
  q.target=(id,a,g,help)=>{
    if(id!=='shrines')return id;
    const missing=shrines.map((k,i)=>[k,Math.hypot(g.cam.position.x-spots[i][0],g.cam.position.z-spots[i][1])])
      .filter(([k])=>!cleared(a,k)).sort((a,b)=>a[1]-b[1]);
    return missing.length&&(help||missing[0][1]<4.01)?'to_'+missing[0][0]:'';
  };
  q.clue=(a,n)=>!a.shell?'水母带来了一只海螺。游近它，按 E 接过来。':a.seals===15?'四盏长明灯都亮了。北边那道圆门通往正殿。':
    '点两侧拱门就能出发。还没点亮的灯在'+shrines.filter(k=>!cleared(a,k)).map(k=>districts[k]).join('、')+'。';
  blueWhale(w,10.814);
  return q;
}

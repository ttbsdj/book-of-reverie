import * as T from 'three';
import {makeRoom,onPlate} from './room.js';
import {bookRest} from './opening.js';
import {tex,batch,group,box,grid,mesh,bar,ball,cyl,star,glow,mat,PI,shade} from './geometry.js';
import {inscription,track,gameLine} from './scenery.js';
import {sheet,lines,chapter} from './folio-world.js';
import {click,hand} from './quest.js';
import {range} from './motion.js';
import {lastCut} from './last-cut.js';

const breakfast=[
  ['七点四十','爸把茶杯搁在桌角。我一抬头，脸上还印着报幕簿的书脊。'],
  ['爸爸','怎么睡这儿了？我昨天走的时候你还说，十分钟就剪完。'],
  ['林小满','你那段采访，能用的就剩一个镜头了。'],
  ['爸爸','我说了那么多呢。'],
  ['林小满','你一会儿问我几点的车，一会儿说我袖子上沾了饭。正经问你一句，你就看我。'],
  ['爸爸','那还剩什么？'],
  ['林小满','你上楼梯。上了三遍。'],
  ['爸爸','怪不得昨天腿疼。'],
  ['他把苹果切成两半','那我的《开往海底的火车》呢？'],
  ['林小满','爸，你到底看上那部哪儿了？一到海底就笑场，车都抖得没法看了。'],
  ['爸爸','我就记得那儿。'],
  ['林小满','……可我只找着前半卷。'],
  ['爸爸','两卷我都拿来了。你再看看，白的那个呢？']
];

function unwind(g){
  // The blank side kept the old drawing safe. Hold it against the
  // bedroom window, then wind the paper across the opening.
  let amount=0,rolling=false,found=false;
  sheet(g,'书桌　 /　第二卷',`
    <h2>我差点把它当成了衬纸。</h2>
    <div class="last-roll"><img alt="水母和一路开往海底的火车"><div class="blank-leader"></div><i></i></div>
    <p id="rollNote" aria-live="polite">白纸卷得很紧。一端沾着一点蓝铅笔屑。把纸举到窗边，慢慢展开。</p>
    <footer><input id="windRoll" type="range" min="0" max="100" step="1" value="0" aria-label="迎着光展开纸卷"><button id="unroll" class="golden">迎光展开　E</button></footer>`,find=>{
    const slide=find('#windRoll'),button=find('#unroll'),paper=find('.last-roll');
    find('img').src=tex.tidefilm.image.src;
    function draw(value){
      amount=Math.min(1,value);slide.value=Math.round(amount*100);
      paper.style.setProperty('--leader',(amount*100)+'%');
      if(amount<1||found)return;
      rolling=false;found=true;slide.hidden=true;g.audio.play('unfold');
      find('h2').textContent='原来这片海一直朝里卷着。';
      find('#rollNote').textContent='我把手机架在几本旧杂志上，爸替我摇铅笔。录到水母的时候，他特意摇得慢了一点。我把昨晚转好的磁带录音跟画面对齐。还剩四秒黑场。';
      button.textContent='再看一眼昨天剪掉的采访';button.focus({preventScroll:true});
    }
    button.onclick=()=>{
      if(found){g.openModal(null);lastCut(g);return;}
      if(!g.opts.motion||rolling)draw(1);
      else{g.audio.play('page');rolling=true;button.textContent='全部展开';}
    };
    slide.oninput=()=>{rolling=false;draw(Number(slide.value)/100);};
    return {key(e){
      if(!e.repeat&&['Enter','KeyE','Space'].includes(e.code)){e.preventDefault();button.click();}
    },tick(dt){if(rolling)draw(amount+dt*.34);}};
  },'morning-roll');
}

function appleSlices(w){
  // Two separate halves, each with its own flat cut surface and seeds.
  const pieces=[];
  for(const s of [-1,1]){
    const a=group(w.scene);
    const skin=grid(22,16,(u,v)=>{
      const theta=PI*u,phi=PI*(v-.5),r=.102*Math.cos(phi);
      return [r*Math.cos(theta),-.099*Math.cos(phi)*Math.sin(theta),.105*Math.sin(phi),u,v];
    });
    mesh(a,skin,mat('#e52c20',{side:T.DoubleSide,roughness:.32}));
    ball(a,'#ffe9ab',0,.003,0,.1,.007,.103);
    for(const side of [-1,1]){
      ball(a,'#763923',side*.016,.012,.007,.006,.002,.012,9).rotation.y=side*.46;
    }
    if(s===1)bar(a,'walnut',[0,0,-.096],[.016,.017,-.141],.005);
    batch(a);pieces.push(a);
  }
  return pieces;
}
function diningChairs(w){
  const a=group(w.scene);
  for(const s of [-1,1]){
    const x=2.232,z=.273+s*1.012;
    const p=group(a,x,0,z,s===1?0:PI);
    for(const k of [-1,1])for(const dx of [-1,1])bar(p,'cherry',[dx*.319,.013,k*.314],[dx*.279,.462,k*.259],.042);
    box(p,'walnut',0,.478,0,.789,.116,.719,.041);
    box(p,'ocean',0,.564,0,.756,.144,.723,.071);
    for(const dx of [-1,1]){
      bar(p,'cherry',[dx*.339,.552,.273],[dx*.351,1.247,.379],.036);
      ball(p,'gold',dx*.351,1.254,.379,.049);
    }
    box(p,'walnut',0,1.079,.355,.713,.26,.099,.041);
    star(p,'gold',0,1.079,.413,.094,.38,5);
    shade(p,0,.005,0,1.596,1.253);
    w.solid(x,z,.751,.726);
  }
  const page=group(a,-.747,.949,-2.812,.148);
  box(page,'sheet',0,0,0,.736,.035,.471);
  inscription(page,['开往海底的火车','画片　小满　　报幕　小页'],0,.024,0,.717,.464,0,{paper:'#fff1d4',ink:'#59402d',trim:'#ad5e38',rx:-PI/2});
  const roll=group(page,0,.105,.212,-.212);
  cyl(roll,'#fcecc5',0,0,0,.078,.569,.078,36,true).rotation.z=PI/2;
  cyl(roll,'#c99a64',0,0,0,.071,.567,.071,36).rotation.z=PI/2;
  for(const dx of [-.142,.142])cyl(roll,'#c47648',dx,0,0,.079,.011,.079,32).rotation.z=PI/2;
  bar(page,'#aa2520',[.348,.049,-.214],[.325,.049,.187],.012);
  glow(page,0,.142,0,.623,'#fcd470',.227);
  batch(a);
}

export function makeDawn(){
  const w=makeRoom(true);
  w.name=w.scene.name='dawn';
  // The dream route has no live exit in this separate instance. Keep all
  // real save flags intact for chapter history and for older checkpoints.
  delete w.gate;
  const peaceful={apple:'plated',bloom:'wild',door:false,complete:false};
  w.updates=w.updates.map(fn=>(t,dt)=>fn(t,dt,peaceful));
  w.wardrobe.restore(peaceful);bookRest(w);
  w.items=w.items.filter(item=>['plate','journal','mug','door'].includes(item.id));
  const q=chapter(w,{plate:'苹果',drawing:'白纸筒'},['早上七点四十　·　林小满','我在家里的工作桌前醒来。鞋盒还在，磁带也在。爸从楼下买了早饭回来，正叫我过去。'],
    (a,id)=>[id,a.shared?'窗边的书桌上，找找那卷白纸。':'圆桌旁多了把椅子。走近盘子，按 E 把它往中间推。']);
  q.speed=2.37;
  q.spawn=cam=>{cam.position.set(-.231,1.619,1.212);cam.lookAt(2.093,1.051,.296);};
  diningChairs(w);
  const halves=appleSlices(w),plate=w.items.find(e=>e.id==='plate');
  q.on('plate',s=>s.leaf.shared?click('看看切开的苹果'):hand('把盘子推到两把椅子中间'),g=>{
    if(g.state.leaf.shared){gameLine(g,'一人一半','我从自己那半边挑了最甜的一块，留给他。');return;}
    lines(g,'早上七点四十　 /　一人一半',breakfast,()=>{
      if(g.change('slice')){g.audio.play('place');gameLine(g,'爸爸指指窗边','「你要找的那一卷，是不是在书桌上？」',7);}
    },'放下半个苹果，去找纸筒',i=>i===0||i>=11?tex.shoebox.image.src:i===3||i===4?tex.proofphoto.image.src:tex.breakfast.image.src);
  });q.both('plate');
  q.on('journal',click('看看小页'),g=>gameLine(g,'扉页','画片　林小满。报幕　小页。红书签的角压弯了，我替它抚平。'));
  q.on('door',click('看门后的衣钩'),g=>gameLine(g,'衣钩',g.state.leaf.shared?'衣袋里有两张没用过的空白票。':'爸爸还没脱外套。'));
  q.on('mug',click('摸摸杯子'),g=>gameLine(g,'瓷杯','热的。'));
  q.bind('drawing',[-.747,1.012,-2.812],[.936,.343,.732,2.413],hand('拿起白纸筒'),g=>{
    if(g.state.leaf.shared)unwind(g);
    else gameLine(g,'书桌','扉页还夹着一枚薄荷绿书签。先陪爸爸吃早饭吧。');
  });q.both('drawing');
  let t=0;
  function pose(k){
    const x=onPlate.x+.178*range(k,0,.52),z=onPlate.z-.057*range(k,0,.52);
    w.dish.position.set(x,.852,z);track(plate,x,.934,z);
    w.apple.position.set(x,onPlate.y,z);w.apple.visible=k<.518;
    halves.forEach((p,i)=>{
      const r=range(k,.518,.953),s=i?1:-1;
      p.visible=k>=.518;p.rotation.z=s*(1-r)*PI/2;
      p.position.set(x+s*(.026+.092*r),.989+.044*Math.sin(r*PI),z);
    });
  }
  q.resets.push(s=>{t=s.leaf.shared?1:0;pose(t);});
  q.beforeAim=(g,dt)=>{if(g.state.leaf.shared&&t<1){t=Math.min(1,t+(g.opts.motion?dt*.758:1));pose(t);}};
  return w;
}

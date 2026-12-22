import * as T from 'three';
import {makeRoom,onPlate} from './room.js';
import {bookRest} from './opening.js';
import {tex,batch,group,box,grid,mesh,bar,ball,star,glow,mat,PI,shade} from './geometry.js';
import {inscription,track,gameLine} from './scenery.js';
import {sheet,lines,chapter} from './folio-world.js';
import {journal} from './handbook.js';
import {click,hand} from './quest.js';
import {range,seeded} from './motion.js';

const breakfast=[
  ['十八年后的清晨　·　七点四十','我从画稿上抬起头来。爸爸拎着早饭，袖子上还沾着露水。他看了眼表。「来得及改吗？」'],
  ['我把新画稿递给他','「我不怕」三个字不见了。蓝帆船在光里打了个转。爸爸看了很久。「这回铜镜画对了。」'],
  ['林小满','爸，那晚是我点的灯。我知道你得救人。可我烫伤了手，特别想让你先来接我。'],
  ['爸爸','我上车的时候，看见你把手藏在袖子里了。我以为你生我的气。我给你剥了个橘子，你一直用另一只手吃。'],
  ['林小满','你怎么不问问我？'],
  ['爸爸','我怕你说，爸，我喊了你好多声，你怎么没回头。'],
  ['爸爸把纸放平','后来人家一夸你胆子大，我就松一口气。我一直拿别人的话安慰自己，都没问过你。小满，对不起。'],
  ['林小满','我没说过「我不怕」。可我确实把灯点亮了。这两件事，可以一起画在书里吧？'],
  ['爸爸','嗯。我知道你那晚有多勇敢了。也知道你等了我多久。'],
  ['林小满','爸，今天能陪我吃完吗？\n我吃得很慢的。'],
  ['爸爸','嗯。今天不赶路。']
];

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
  inscription(page,['第二位乘客','画　林小满　林小页'],0,.024,0,.717,.464,0,{paper:'#fff1d4',ink:'#59402d',trim:'#ad5e38',rx:-PI/2});
  bar(page,'#aa2520',[.348,.049,-.214],[.325,.049,.187],.012);
  glow(page,0,.142,0,.623,'#fcd470',.227);
  batch(a);
}

const mushrooms=[[68,196,.8],[135,277,1.11],[209,171,.7],[254,233,1.16],[328,140,.6],[448,209,.859],[515,144,.807],[568,262,1.107]];
function forestPage(){
  const rand=seeded(815);
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  return `<svg viewBox="0 0 666 329" role="img" aria-label="最后一幅画。松林间有几朵红蘑菇，右下角压着一只手。">
    <defs><linearGradient id="woodsky" x2="0" y2="1"><stop stop-color="#95ccba"/><stop offset=".51" stop-color="#fff0ba"/><stop offset="1" stop-color="#90b863"/></linearGradient>
    <linearGradient id="woodfloor" x2="0" y2="1"><stop stop-color="#84ac69"/><stop offset="1" stop-color="#174543"/></linearGradient></defs>
    <rect width="666" height="329" fill="url(#woodsky)"/>
    <circle cx="381" cy="72" r="53" fill="#fffed8"/>
    ${rep(42,i=>`<path d="M${i*17} -4 l${rand()*28-14} 187" stroke="#3d7560" stroke-width="${3+rand()*11}" opacity="${.11+rand()*.22}"/>`)}
    <path d="M0 115 Q139 103 260 146T666 101V329H0Z" fill="url(#woodfloor)"/>
    <path d="M385 143Q300 190 393 212T340 329H500Q522 274 437 221T385 143Z" fill="#f4c97b" opacity=".85"/>
    ${rep(14,i=>`<path d="M${i%2?666-i*19:i*22} -7l${i%2?-17:11} ${140+rand()*74}" stroke="${i%3?'#406151':'#805e40'}" stroke-width="${9+rand()*15}"/>`)}
    ${rep(175,i=>`<circle cx="${rand()*666}" cy="${rand()*65-24}" r="${9+rand()*45}" fill="${['#164b47','#206a53','#38845f','#79a052','#b0bb5f'][i%5]}" opacity=".79"/>`)}
    ${rep(450,i=>`<ellipse cx="${rand()*666}" cy="${137+rand()*204}" rx="${1+rand()*6}" ry="${.7+rand()*2.1}" fill="${['#ffde8a','#a6c171','#86bb69','#235e52'][i%4]}" opacity=".72"/>`)}
    ${mushrooms.map(([x,y,k])=>`<g transform="translate(${x} ${y})scale(${k})"><ellipse cx="1" cy="13" rx="21" ry="5" fill="#13373388"/><rect x="-7" y="-7" width="14" height="22" rx="6" fill="#ffe1a8"/><path d="M-21 0C-19-32 19-32 21 0Q0 6-21 0" fill="#d63729" stroke="#872922" stroke-width="1.8"/><g fill="#ffefc2"><circle cx="-9" cy="-8" r="3"/><circle cx="2" cy="-16" r="3.5"/><circle cx="11" cy="-7" r="2.6"/></g></g>`).join('')}
    <g id="fatherHand"><path d="M664 344L540 270Q519 254 531 234Q544 214 568 226L653 271L674 279V349Z" fill="#e9ad76" stroke="#9e5b3d" stroke-width="3"/>
    <path d="M533 246Q539 222 562 232L576 242L561 263Z" fill="#ffd8ad" stroke="#ac724e" stroke-width="2"/>
    <path d="M643 263L606 316L634 344H685V288Z" fill="#245667"/><path d="M652 272L617 325" stroke="#ffdf99" stroke-dasharray="6 4" stroke-width="3"/></g>
    </svg>`;
}
function lastPage(g){
  sheet(g,'散场　 /　最后一幅画',`
    <div class="last-drawing">${forestPage()}</div>
    <p id="lastWords" aria-live="polite">爸爸　「小满，你这儿画错了。我数了好几遍，红蘑菇只有七朵。」</p>
    <footer><i>画　林小满、林小页</i><button id="seeHand" class="golden">看看爸爸指的地方</button></footer>`,
    find=>{
      let beat=0;
      const step=()=>{
        if(beat===0){
          find('#fatherHand').classList.add('lift');
          find('#lastWords').textContent='他的大拇指，正好按在第八朵上。\n他使劲忍着笑。我也忍着。';
          find('#seeHand').textContent='「那怎么办呢？」';g.audio.play('page');
        }else if(beat===1){
          g.change('eighth');g.audio.play('end');
          find('#lastWords').textContent='爸爸　「要不，咱们再从头走一遍？」';
          find('header span').textContent='✦　第二位乘客　 /　全书完';
          find('#seeHand').textContent='留在这个早晨';
          const back=document.createElement('button');back.id='endMenu';back.textContent='返回主菜单';
          back.onclick=()=>g.action('menu');find('footer').prepend(back);
          const read=document.createElement('button');read.id='readEnd';read.textContent='全书回顾　J';
          read.onclick=()=>{g.openModal(null);journal(g);};find('footer i').replaceWith(read);
        }else g.closeActivity();
        beat++;
      };
      find('#seeHand').onclick=step;
      find('#fatherHand').onclick=()=>{if(!beat)step();};
      return {key(e){
        if(e.repeat)return;
        if(beat===2&&e.code==='KeyJ'){e.preventDefault();find('#readEnd').click();}
        else if(['Space','Enter','KeyE'].includes(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();step();}
      }};
    },'folio-last');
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
  const q=chapter(w,{plate:'苹果',drawing:'最后一幅画'},['早上七点四十　·　林小满','我在画桌前醒来。新家还照着老家的样子摆，圆桌旁多了一把椅子。爸爸拎着早饭来了。这次我想和他谈谈那一夜。'],
    (a,id)=>[id,a.shared?'爸爸翻到了树林那一页。回到最初放苹果的书桌旁。':'圆桌旁多了把椅子。走近盘子，按 E 把它往中间推。']);
  q.speed=2.37;
  q.spawn=cam=>{cam.position.set(-.231,1.619,1.212);cam.lookAt(2.093,1.051,.296);};
  diningChairs(w);
  const halves=appleSlices(w),plate=w.items.find(e=>e.id==='plate');
  q.on('plate',s=>s.leaf.shared?click('看看切开的苹果'):hand('把盘子推到两把椅子中间'),g=>{
    if(g.state.leaf.shared){gameLine(g,'一人一半','我从自己那半边挑了最甜的一块，留给他。');return;}
    lines(g,'早上七点四十　 /　一人一半',breakfast,()=>{
      if(g.change('slice')){g.audio.play('place');gameLine(g,'小页把红书签从画稿里伸出来','「二位当心。书怕果汁。」爸爸没听见。他已经翻到了树林那一页。',7);}
    },'寄出画稿，和爸爸分苹果',i=>i>=9?tex.breakfast.image.src:i>=3&&i<=6?tex.lasttrain.image.src:tex.sailbook.image.src);
  });q.both('plate');
  q.on('journal',click('看看小页'),g=>gameLine(g,'扉页','画　林小满、林小页。两行字的墨水都还没干。'));
  q.on('door',click('看门后的衣钩'),g=>gameLine(g,'衣钩',g.state.leaf.shared?'爸爸的外套好好地挂在那里。今天可以慢慢吃。':'爸爸还没脱外套。'));
  q.on('mug',click('摸摸杯子'),g=>gameLine(g,'瓷杯','热的。'));
  q.bind('drawing',[-.747,1.012,-2.812],[.936,.343,.732,2.413],click('翻到树林那一页'),g=>{
    if(g.state.leaf.shared)lastPage(g);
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

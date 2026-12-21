import {clamp,damp,range} from './motion.js';
import {gameLine,painted} from './scenery.js';
const {sin,cos,abs}=Math;
const serif='"STKaiti","KaiTi","SimSun",serif';
const midnight='#183c55',deep='#173950',turq='#1c807e',paper='#fff0c7',copper='#b35c36';
export function pen(c){
  const path=(ink,xy,stroke=0)=>{
    c.beginPath();xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.stroke();}
    else {c.closePath();c.fillStyle=ink;c.fill();}
  };
  const dot=(ink,x,y,r,ry=r)=>{
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill();
  };
  const rect=(ink,x,y,w,h,r=0)=>{
    c.fillStyle=ink;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  };
  const word=(s,x,y,size,col=midnight)=>{
    c.fillStyle=col;c.font='bold '+size+'px '+serif;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
  };
  return {path,dot,rect,word};
}
function background(c){
  const {path,dot,rect,word}=pen(c);
  rect('#703c30',6,17,1028,522,19);rect('#c08048',12,10,1016,523,17);
  for(let j=5;j>=0;j--)for(const s of [0,1]){
    const x=20+s*501;
    rect(j%2?'#dec197':paper,x,9+j*3,499,504,14);
  }
  const sky=c.createLinearGradient(0,72,0,408);
  for(const [v,col] of [[0,'#f3cc94'],[.45,'#ffd9aa'],[1,'#d7dfb9']])sky.addColorStop(v,col);
  rect(sky,45,128,950,344,10);
  dot('#fff4c4',770,214,64);dot('#fffada',770,214,56);
  for(let i=0;i<6;i++){
    const x=86+140*i,y=212+52*sin(i*7.2);
    dot('#fff4cd',x,y,36,10);dot('#fff4cd',x+22,y-9,21,16);dot('#fff4cd',x+39,y,35,9);
  }
  for(let i=0;i<12;i++){
    const x=43+87*i,y=315+32*sin(i*23.7);
    path('#7fb2a1',[[47,409],[x-35,354],[x,y],[x+26,y+21],[x+54,y-7],[Math.min(992,x+103),365],[992,409]]);
  }
  for(let i=0;i<6;i++){
    const x=78+i*172,y=349+42*sin(i*7.2);
    path('#559996',[[43,409],[x-49,381],[x,y],[x+31,y+8],[x+55,367],[992,409]]);
  }
  rect('#84c5b1',44,361,952,106);
  const shore=(x,y,right)=>{
    c.save();c.translate(x,y);if(right)c.scale(-1,1);
    path(midnight,[[0,0],[187,0],[156,49],[115,81],[18,100],[0,98]]);
    path('#306659',[[0,0],[187,0],[148,19],[85,10],[31,24],[0,16]]);
    for(let j=0;j<5;j++){
      const x=13+j*28,h=42+33*cos(7*j);
      rect(deep,x,-h*.76,6,h*.83);
      for(let i=0;i<3;i++)path(j%2?turq:'#285a58',[[x-24,-h*(.21+i*.18)],[x+3,-h*(1+i*.18)],[x+32,-h*(.21+i*.18)]]);
    }
    for(let j=0;j<28;j++){
      const x=6+162*(j*.721%1);
      rect('#50867a',x,-9,2,10);
      dot(j%3?'#f9a355':'#fff0c7',x,-10-5*sin(j),3);
    }
    c.restore();
  };
  shore(45,354,false);shore(995,354,true);
  word('小　 穿过了大海',237,82,31);
  word('终 于 抵 达 了 彼 岸',781,82,27);
  word('─　潮 　汐　─',247,487,17,copper);
  word('─　彼 　岸　─',792,487,17,copper);
  for(const x of [34,530]){c.lineWidth=1.3;c.strokeStyle='#ba9464';c.strokeRect(x,30,476,472);}
}
function actor(c,x,y,dir,t,walk){
  const {path,dot,rect}=pen(c);
  c.save();c.translate(x,y);c.scale(dir,1);
  dot('#21465370',0,0,21,4);
  for(let i of [-1,1]){
    const s=walk?5*sin(t*14)*i:0;
    rect('#5e3b31',i*6-3+s,-17,8,16);rect('#462c26',i*6-3+s,-6,12,6,2);
  }
  path('#0c5662',[[-10,-39],[10,-39],[18,-11],[-19,-11]]);
  dot('#173b51',0,-51,17,19);dot('#ffc784',6,-51,12);
  path('#185964',[[-19,-42],[-16,-65],[-2,-76],[13,-68],[20,-57],[7,-60],[-3,-51],[-6,-40]]);
  dot('#10253b',10,-52,1.94);
  rect('#d36132',-13,-41,29,7,2);
  path('#d36132',[[-6,-39],[-21,-43],[-41,-37+4*sin(t*5)],[-22,-33],[-5,-36]]);
  dot('#ffe7a5',3,-26,2.43);
  c.restore();
}
export function boat(c,x,y){
  const {path,dot,rect}=pen(c);
  c.save();c.translate(x,y);
  rect(deep,-3,-107,6,111);
  path('#faf1d8',[[4,-98],[63,-14],[4,-24]]);
  path('#ecba7f',[[-6,-97],[-46,-11],[-6,-23]]);
  path('#c55937',[[0,-112],[35,-104],[0,-94]]);
  path('#733f31',[[-85,-4],[86,-4],[58,25],[-54,25]]);
  rect('#d49246',-82,0,166,6,2);
  for(let i=-2;i<=2;i++)dot(paper,i*22,14,3);
  c.restore();
}
export function storyArt(){
  return painted(1560,825,c=>{
    c.scale(1.5,1.5);
    background(c);
    const {path,dot,rect,word}=pen(c);
    word('船',174,82,33,copper);
    for(let j=0;j<4;j++){
      const line=Array.from({length:160},(_,k)=>[45+950*k/159,385+j*22+5*sin(k*.32+j)]);
      path(['#54b1a4','#309688','#237779','#174b60'][j],[...line,[995,472],[45,472]]);
      for(let i=0;i<32;i++)rect('#fbe5aa',69+(i*77+j*166)%888,397+22*j+6*sin(i*12.553+j),14,1.36);
    }
    for(let i=0;i<6;i++){
      const x=182+i*66,y=194+33*cos(i*.93);
      path('#245464',[[x-17,y-7],[x,y],[x+16,y-6]],3.1);
    }
    path(paper,[[890,354],[896,239],[930,239],[941,354]]);
    for(const y of [266,306])rect('#cd6039',893,y,43,15);
    rect(deep,884,231,59,13);
    rect('#ffa842',893,209,42,23);
    path(copper,[[884,210],[912,176],[944,210]]);
    dot('#ffefb5aa',915,215,34);
    boat(c,391,396);
  });
}

export function voyage(g){
  // Everything, including the draggable nouns, belongs to the illustrated
  // book. Only a visit to the far beacon can commit the saved story flag.
  let root,c,back,time=0,msg,keys=new Set(),drag=null;
  let x=147,y=354,vy=0,dir=1,ship=false,wind=-1,aboard=false,bx=311,ground=true,finished=false;
  const line=words=>{if(msg.textContent!==words)msg.textContent=words;};
  const help=()=>{
    if(!ship)line('把句子里的「船」拖到海面上，或者站在左岸按 E。');
    else if(!aboard&&x<765)line('往右走上小船。要是掉进海里，海浪会送你回岸。');
    else if(wind<0)line('点一下天上的风向标，或在船上按 E，让它转向。');
    else if(x<798)line('到岸后，按空格和 D 跳上右岸。');
    else line('靠近右岸的灯塔，按 E 点灯。');
  };
  const launch=()=>{
    ship=true;drag=null;g.audio.play('wake');
    line('句子缺了一个字，海上多了一艘船。');
  };
  const turn=()=>{
    wind*=-1;g.audio.play('petal');
    line(wind>0?'风向变了。':'风正在把船吹回出发的地方。');
  };
  const interact=()=>{
    if(!ship&&x<=231)return launch();
    if(aboard)return turn();
    if(x>868&&g.change('farShore')){
      finished=true;g.closeActivity();g.audio.play('end');
      gameLine(g,'远帆之灯','灯塔亮了。小船从书页里驶出来，沿着水纹游向王庭。',6.404);
      return;
    }
    help();
  };
  const render=()=>{
    const {path,dot,rect,word}=pen(c);
    c.drawImage(back,0,0);
    c.save();c.beginPath();c.rect(45,128,950,339);c.clip();
    for(let j=0;j<3;j++){
      const top=391+j*23,points=[[43,474]];
      for(let i=0;i<116;i++){const u=i/115;points.push([43+u*956,top+6*sin(i*.328-time*(j+1))]);}
      points.push([1000,476]);
      path(['#38a69e','#207f85','#18556c'][j],points);
      for(let i=0;i<26;i++){
        const x=78+((i*107+sin(time+i)*19+1300)%894);
        rect('#fce8b7',x,top+sin(i+time)*6+8,11,1.55);
      }
    }
    for(let j=0;j<4;j++){
      const at=286+j*38+14*sin(time*.559+j),a=192+j%2*23;
      path(turq,[[at-11,a],[at,a+4*sin(5*time+j)],[at+11,a]],2.6);
    }
    const hl=ship&&wind>0;
    path(paper,[[890,354],[896,239],[930,239],[941,354]]);
    for(const y of [266,306])rect('#cd6039',893,y,43,15);
    rect(deep,884,231,59,13);
    rect(hl?'#ffde78':deep,893,209,42,23);path(copper,[[884,210],[912,176],[944,210]]);
    if(hl)dot('#fff7bdad',914,218,41);
    if(ship)boat(c,bx,382+sin(3*time)*2);
    c.save();c.translate(635,185);c.scale(wind,1);
    for(let j=0;j<3;j++){
      const x=32*sin(j+time*2),y=j*19-13;
      path('#54788a',[[x-45,y],[x+32,y],[x+21,y-7]],3);
      path('#54788a',[[x+32,y],[x+23,y+7]],3);
    }
    c.restore();
    actor(c,x,y,dir,time,keys.has('KeyA')||keys.has('KeyD'));
    c.restore();
    const fold=c.createLinearGradient(482,0,550,0);
    fold.addColorStop(0,'#53321000');fold.addColorStop(.525,'#4d260839');fold.addColorStop(.58,'#ffe3a75c');fold.addColorStop(1,'#f5f7e200');
    rect(fold,482,14,68,499);
    rect('#dc9966',157,101,36,2);
    if(!ship){
      const [u,v]=drag||[174,82+2*sin(time*3)];
      word('船',u,v,33,copper);
    }
  };
  return {
    show(){
      root=document.createElement('section');root.className='scene-action paper-action';root.tabIndex=-1;
      root.setAttribute('aria-label','童话书里的航行');
      root.innerHTML='<button class="actionExit">合上书页</button><div class="paper-wrap"><canvas width="1040" height="550" aria-label="小船与远岸的灯塔"></canvas><p role="status"></p><small>A / D 移动　　空格 跳跃　　E 交互　　H 提示</small></div>';
      document.body.append(root);root.focus({preventScroll:true});
      root.querySelector('button').onclick=()=>g.closeActivity();
      const el=root.querySelector('canvas');msg=root.querySelector('p');
      c=el.getContext('2d');back=document.createElement('canvas');back.width=1040;back.height=550;background(back.getContext('2d'));
      const pos=e=>{const r=el.getBoundingClientRect();return [(e.clientX-r.x)*1040/r.width,(e.clientY-r.y)*550/r.height];};
      el.onpointerdown=e=>{
        const [u,v]=pos(e);
        if(!ship&&abs(u-174)<38&&abs(v-82)<34){drag=[u,v];el.setPointerCapture(e.pointerId);}
        else if(abs(u-640)<101&&abs(v-190)<58)turn();
        else if(abs(u-910)<56&&v>190&&v<371)interact();
        render();
      };
      el.onpointermove=e=>{if(drag){drag=pos(e);render();}};
      el.onpointercancel=()=>{drag=null;render();};
      el.onpointerup=e=>{
        const [u,v]=pos(e);
        if(drag&&v>=333&&u>219&&u<824)launch();drag=null;render();
      };
      line('魔法书　「小船明明写在这里，为什么岸边一艘也没有？」');render();
    },
    key(e){
      if(e.repeat)return;
      if(['Space','KeyW','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
      keys.add(e.code);
      if(e.code==='KeyH')help();
      if(e.code==='KeyE')interact();
      if(['Space','KeyW','ArrowUp'].includes(e.code)&&ground){ground=false;vy=-374;g.audio.play('petal');}
    },
    keyup(e){keys.delete(e.code);},
    tick(dt,draw){
      if(finished)return;
      time+=dt;
      const l=keys.has('KeyA')||keys.has('ArrowLeft'),r=keys.has('KeyD')||keys.has('ArrowRight');
      const v=Number(r)-Number(l);if(v)dir=v;
      const prev=bx;
      if(ship)bx=clamp(bx+(aboard?wind*128:-89)*dt,311,729);
      x=clamp(x+v*195*dt+(aboard?bx-prev:0),68,975);
      const old=y;vy+=882*dt;y+=vy*dt;
      const ledge=x<=232||x>=808;
      const deck=ship&&abs(x-bx)<=86;
      const floor=ledge?354:deck?382:650;
      const was=aboard;
      ground=vy>=0&&old<=floor+3&&y>=floor;
      aboard=!ledge&&deck&&ground;
      if(ground){y=floor;vy=0;}
      if(aboard&&!was&&wind<0)line('船帆鼓起来了，可风往左吹。');
      if(y>472){
        g.audio.play('wake');x=147;y=354;vy=0;ground=true;aboard=false;bx=311;
        line('浪花把你送回了岸上。站稳后，试试按空格跳上岸。');
      }
      if(draw)render();
    },
    destroy(){keys.clear();root.remove();}
  };
}

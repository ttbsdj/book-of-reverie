import {sheet} from './folio-world.js';
import {draft,pencil} from './worktable.js';
import {pathError,stops,lanes,joins} from './reconstruction.js';

const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const points=path=>path.map(i=>stops[i].slice(1).join(',')).join(' ');
const traces=[
  ['港务日志','第一声钟后，栈桥升起，渡船停航。'],
  ['救护单','鱼市有人摔断了腿，守灯人背他去车站。'],
  ['路面的痕迹','石阶上的青苔完好。钟楼下的积水齐腰，爸爸的裤子只湿到膝盖。']
];
function canopy(t){
  const a=.22+1.14*t;
  const at=(i,r=285)=>[360+Math.sin(-a+a*i/4)*r,305-Math.cos(-a+a*i/4)*r];
  const [x,y]=at(0,218),[ex,ey]=at(8,218);
  return `<svg viewBox="0 0 720 332" role="img" aria-label="黄伞的两端绣着灯塔和车站">
  ${rep(68,i=>`<circle cx="${(i*41.65)%720}" cy="${(i*111.1)%320}" r="${i%3*.68+.5}" fill="#ffe298" opacity=".43"/>`)}
  ${rep(8,i=>`<path d="M360 305L${at(i)}Q${at(i+.5,268)} ${at(i+1)}Z" fill="${i%2?'#e8a949':'#ffcd60'}" stroke="#a16532" stroke-width="2"/>`)}
  <polyline points="${Array.from({length:9},(_,i)=>at(i,218-17*(i%3))).map(p=>p.join(',')).join(' ')}" fill="none" stroke="#fdf3cd" stroke-width="5" stroke-dasharray="10 5"/>
  ${[[x,y,'灯塔',-1],[ex,ey,'车站',1]].map(([xx,yy,label,s])=>`<circle cx="${xx}" cy="${yy}" r="10" fill="#824833" stroke="#ffedb0" stroke-width="4"/><text x="${xx+s*9}" y="${yy+34}" text-anchor="${s<0?'end':'start'}" fill="#fff7cd" font-size="21">${label}</text>`).join('')}
  <circle cx="360" cy="305" r="12" fill="#ebba61" stroke="#8c6337" stroke-width="4"/></svg>`;
}

function chart(){
  return `<svg viewBox="0 0 738 316" aria-hidden="true">
    <defs><pattern id="portStitches" width="45" height="16" patternUnits="userSpaceOnUse"><path d="M0 6 Q11 0 22 6T45 6" stroke="#d9efce" fill="none" stroke-width="1.3" opacity=".33"/></pattern>
    <linearGradient id="portFabric" x2=".12" y2="1"><stop stop-color="#ffd87d"/><stop offset="1" stop-color="#c78036"/></linearGradient></defs>
    <rect width="738" height="316" fill="url(#portFabric)"/>
    <path d="M0 288 Q145 221 183 258 T320 217 Q353 181 422 211 T560 208 Q641 230 738 257V316H0Z" fill="#28646c"/>
    <path d="M0 288 Q145 221 183 258 T320 217 Q353 181 422 211 T560 208 Q641 230 738 257V316H0Z" fill="url(#portStitches)"/>
    ${rep(10,i=>`<path d="M369 402 L${i*150-270} 0" stroke="#8c4b22" stroke-width="1" opacity=".24"/>`)}
    <g stroke="#643b25" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="3 7" opacity=".83">
      ${lanes.map(p=>`<polyline points="${points(p)}"/>`).join('')}</g>
    <polyline id="threadShadow" fill="none" stroke="#793722" stroke-width="11" stroke-linejoin="round"/>
    <polyline id="thread" fill="none" stroke="#fff9ca" stroke-width="6" stroke-linejoin="round" stroke-dasharray="11 3"/>
    <g id="walkHome" visibility="hidden"><circle cy="-15" r="8" fill="#163e4d"/><circle cx="-11" cy="-10" r="7" fill="#8a3827"/><path d="M-9 5L0-7 10 6V15H-10Z" fill="#163e4d"/></g>
    <path d="M8 8H730V308H8Z" fill="none" stroke="#fff3be" stroke-width="2" stroke-dasharray="9 4"/>
    </svg>${stops.map(([label,x,y],i)=>`<button data-stop="${i}" style="left:${x/7.38}%;top:${y/3.16}%">${label}</button>`).join('')}`;
}

export function umbrellaMap(g){
 const d=draft(g.state,()=>({path:[0],opened:false}));
 const path=d.path;
 sheet(g,'候车厅　 /　小满的黄伞',`<h2>爸爸为什么来得那么迟？</h2>
  <div id="fold">
    <p>九岁的小满抱紧了怀里的书。「他从灯塔过来，只隔一座桥。我等到车都快开了。」</p>
    <div class="frame" id="mapArt"></div>
    <div class="lever"><label>收拢<input type="range" min="0" max="100" value="0" aria-label="打开雨伞" id="openMap">撑开</label><button id="mapOne">撑开黄伞</button></div>
  </div>
  <section id="rainRoute" hidden>
    <div class="rain-clues">${traces.map(([title,line])=>`<div><b>${title}</b>${line}</div>`).join('')}</div>
    <div id="mapPlot">${chart()}</div>
    <p id="mapWords" data-note aria-live="polite">从灯塔出发，沿虚线点选下一站，缝出爸爸那晚的路。点走过的地方可以退回。</p>
    <footer id="mapFoot"><button data-pencil>提示　H</button><button id="undoWalk">退回一步</button><button id="clearWalk">拆掉缝线</button><button class="golden" id="checkWalk">沿线走一遍</button></footer>
  </section>`,(find,root)=>{
    const $=id=>find('#'+id);
    const stopsUI=[...root.querySelectorAll('[data-stop]')];
    const {say,key}=pencil(g,find,[
      '你让两片桥面留在了雨里，可当年没人替爸爸遮住桥轮。先排除水上的两条路。',
      '救护单能证明他一定到过哪儿？避开没留下脚印的石阶和齐腰深的水，沿高处走。',
      '依次点鱼市、外堤、缓坡、车站，再沿线走一遍。'
    ]);
    let travel=false,walking=0,done=false;
    function draw(){
      for(const id of ['thread','threadShadow'])$(id).setAttribute('points',points(path));
      for(const [i,b] of stopsUI.entries()){
        b.setAttribute('aria-pressed',String(path.includes(i)));
        b.classList.toggle('here',i===path.at(-1));
        b.classList.toggle('near',joins(i,path.at(-1))&&!path.includes(i));
      }
      $('undoWalk').disabled=$('clearWalk').disabled=path.length===1;
    }
    function plot(){
      const t=Number($('openMap').value)/100;
      if(d.opened||t>=.985){
        d.opened=true;travel=false;$('fold').hidden=true;$('rainRoute').hidden=false;
        g.audio.play('unfold');draw();
      }else $('mapArt').innerHTML=canopy(t);
    }
    function feedback(){
      draw();say(path.length===1?'从灯塔重新出发。':'缝线　'+path.map(i=>stops[i][0]).join(' → '));
    }
    for(const [i,b] of stopsUI.entries())b.onclick=()=>{
      if(done)return;
      if(path.includes(i))path.length=path.indexOf(i)+1;
      else if(!joins(i,path.at(-1)))return say('两处之间没有缝线。先退到上一处岔路，再试着从另一边走。',true);
      else path.push(i);
      g.audio.play('place');feedback();
    };
    $('undoWalk').onclick=()=>{if(path.length>1)path.pop();feedback();};
    $('clearWalk').onclick=()=>{path.length=1;feedback();};
    $('openMap').oninput=()=>{travel=false;plot();};
    $('mapOne').onclick=()=>{travel=true;g.audio.play('page');if(!g.opts.motion){$('openMap').value=100;plot();}};
    $('checkWalk').onclick=()=>{
      const error=pathError(path);if(error)return say(error,true);
      if(!g.change({type:'trace',path}))return;
      done=true;g.audio.play('unfold');
      $('walkHome').setAttribute('visibility','visible');
      for(const b of stopsUI)b.disabled=true;
      root.classList.add('routed');
      find('h2').textContent='我借到的桥，爸爸没有。';
      say('那一晚，爸爸背着伤员，绕了整条外堤。我等到了他。可后来上台演的故事里，我为什么连一句「爸爸，快点」都没说过？');
      $('mapFoot').innerHTML='<span>小满把当年的节目单折成了一只鸟。</span><button class="golden" id="nextB">跟去看看那场戏</button>';
      $('nextB').onclick=()=>{g.closeActivity();g.transfer('birdFlight');};
      $('nextB').focus({preventScroll:true});walk(0);
    };
    function walk(dt){
      walking=g.opts.motion?Math.min(path.length-1,walking+dt*1.13):path.length-1;
      const k=Math.min(path.length-2,Math.floor(walking)),a=stops[path[k]],b=stops[path[k+1]],pos=i=>a[i]+(b[i]-a[i])*(walking-k);
      $('walkHome').setAttribute('transform','translate('+pos(1)+' '+(pos(2)-26)+')');
    }
    plot();
    return {key(e){
      if(done)return;
      if(!d.opened&&e.code==='KeyE'&&!e.repeat)$('mapOne').click();
      else if(d.opened)key(e);
    },tick(dt){
      if(done){if(walking<path.length-1)walk(dt);return;}
      if(!travel)return;
      $('openMap').value=Math.min(100,+$('openMap').value+Math.max(1,Math.round(63*dt)));plot();
    }};
  },'desk-puzzle map-desk');
}

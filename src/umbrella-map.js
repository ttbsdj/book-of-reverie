import {sheet} from './folio-world.js';
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export function umbrellaMap(g){
 sheet(g,'候车厅　 /　伞骨上的旧港',`<div class="mech"><h2>隔着一根伞骨</h2><p>坐在长椅上，慢慢撑开膝头的旧伞。看一看两枚铜扣之间的白线。</p>
 <div class="frame" id="mapArt"></div><div class="lever"><label>收拢<input type="range" min="0" max="100" value="${g.state.leaf.map?100:0}" aria-label="打开雨伞" id="openMap">撑开</label><button  id="mapOne">沿着伞骨展开</button></div>
 <p id="mapWords" aria-live="polite"></p><div id="mapFoot"></div></div>`,find=>{
 const $=id=>find('#'+id);
 const plot=()=>{
  const t=+$('openMap').value/100,ang=.15+1.2*t,n=(i,dist=290)=>[350+Math.sin(-ang+ang*i/4)*dist,345-Math.cos(-ang+ang*i/4)*dist],path=Array.from({length:9},(_,i)=>n(i,218-(i===3?15:0)));
  const marker=path[Math.max(0,Math.min(8,Math.floor((t-.66)*24)))];
  const d=path.map(x=>x.join(',')).join(' '),[lx,ly]=path[0],[rx,ry]=path[8];
  $('mapArt').innerHTML=`<svg viewBox="0 0 700 365" aria-label="黄伞展开，显示被折起来的海堤"><rect width="700" height="365" fill="#102f3d"/>
  ${rep(62,i=>`<circle cx="${i*13.43%700}" cy="${(i*111.1)%356}" r="${i%3*.65+.5}" fill="#eed69a" opacity=".55"/>`)}
  ${rep(8,i=>`<path d="M350 345L${n(i)}Q${n(i+.5,276)} ${n(i+1)}Z" fill="${i%2?'#e8a949':'#f6ca68'}" stroke="#946336" stroke-width="1.6"/>`)}
  <path d="M350 345L${n(0,173)} Q350 ${147-50*t} ${n(8,173)}Z" fill="#437d86" opacity=".95"/>
  <path d="M${lx} ${ly}L${rx} ${ry}" stroke="#924134" stroke-width="4" stroke-dasharray="9 9" fill="none"/>
  <polyline points="${d}" fill="none" stroke="#9b532e" stroke-width="10" stroke-linejoin="round"/><polyline points="${d}" fill="none" stroke="#fff5d4" stroke-width="6" stroke-linejoin="round" stroke-dasharray="10 5"/>
  ${[[lx,ly,'灯塔',-1],[rx,ry,'车站',1]].map(([x,y,l,s])=>`<circle cx="${x}" cy="${y}" r="10" fill="#824833" stroke="#ffedb0" stroke-width="4"/><text x="${x+s*9}" y="${y+34}" text-anchor="${s<0?'end':'start'}" fill="#fff7cd" font-size="21" font-weight="bold">${l}</text>`).join('')}
  ${t>.66?`<text x="350" y="102" text-anchor="middle" fill="#653615" font-size="22" font-weight="bold">旧 鱼 市</text><text x="350" y="${ly-12}" text-anchor="middle" fill="#f6eddb" font-size="20">雨夜　·　桥已升起</text><path d="M332 ${ly-14}l14 28M368 ${ly-14}l-14 28" stroke="#fff5e7" stroke-width="5" transform="translate(0,17)"/>
   <g transform="translate(${marker[0]} ${marker[1]})"><circle cy="-13" r="7" fill="#153d54"/><circle cx="-9" cy="-6" r="6" fill="#793b27"/><path d="M-8 5L0-7 9 6V14H-9Z" fill="#153d54"/></g>`:''}
   <circle cx="350" cy="342" r="12" fill="#ebba61" stroke="#8c6337" stroke-width="4"/></svg>`;
  $('mapWords').textContent=t<.25?'收起来时，从灯塔到车站，只隔着一根伞骨。':t<.96?'有一条绕过旧鱼市的白线。还有半截，藏在最后一道褶里。':'小满　「可我刚才明明从桥上过来的。」\n魔法书　「你从晴天借了一座桥。爸爸背着伤员，绕了整条外堤。」\n小满　「那天他没有伞吗？」\n魔法书　「有。黄色的。你拿着呢。」';
  if(t>=.96){if(g.change('trace'))g.audio.play('unfold');}
  $('mapFoot').innerHTML=t>=.96?'<button class="golden" id="nextB">跟随折纸鸟　→　极光剧院</button>':'';
  if($('nextB'))$('nextB').onclick=()=>{g.closeActivity();g.transfer('birdFlight');}
 };
 let travel=false;
 $('openMap').oninput=()=>{travel=false;plot()};
 $('mapOne').onclick=()=>{if(+$('openMap').value>=100)$('openMap').value=0;travel=true;g.audio.play('page');};
 plot();
 return {key(e){if(!e.repeat&&e.code==='KeyE'){if(g.state.leaf.map&&$('nextB'))$('nextB').click();else $('mapOne').click();}},tick(dt){
   if(!travel)return;
   $('openMap').value=Math.min(100,+$('openMap').value+Math.max(1,Math.round(43*dt)));
   plot();if(+$('openMap').value>=100)travel=false;
 }};
 });
}

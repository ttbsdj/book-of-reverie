import {sheet} from './folio-world.js';
import {cutoutPaths,fitsShadow} from './folio-progress.js';
import {clamp as limit} from './motion.js';
import {gameLine} from './scenery.js';
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const {ticket:papercut,girl:actor,key:keyShape}=cutoutPaths;
const origami='M-44 -44L-7-30L6-48L32-78L50-73L31-67L24-41L32-15L1 0L-19-9L-38-19L-27-22Z';

export function projector(g,b){
 const door=g.state.leaf.girl==='seat',xx=door?'doorX':'actorX',dd=door?'doorDist':'actorDist',tx=door?38:62,td=door?80:34;
 sheet(g,'极光剧院　 /　剪影裁纸台',`<div class="mech"><h2>${door?'幕布上的缺口':'借她一个剪影'}</h2>
 <p>${door?'侧幕的旧裁痕缺了一角。看看怎样的影子，连几个小孔也能对上。':'把投在纸上的影子与金色裁痕重合。靠近灯口，影子会变大。'}</p>
 ${door?'<div class="picker"><button class="secondary" data-pick="0">黄铜钥匙</button><button class="secondary" data-pick="1">节目单纸鸟</button><button class="secondary" data-pick="2">单程 04</button></div>':''}
 <div class="frame" id="target" aria-label="幕布和投影，可以拖动影子调整位置和大小"></div>
 <div class="lever"><label>偏左<input id="align" type="range" min="0" max="100" value="${b[xx]}" aria-label="左右摆灯">偏右</label><label>贴幕<input type="range" min="0" max="100" id="size" value="${b[dd]}" aria-label="改变投影大小">靠灯</label>
 ${door?'<button id="rotate" class="secondary">转动道具 ↻</button>':''}</div>
 <div class="barline"><div id="exp" aria-live="polite"></div><button  id="assist">看裁纸说明</button><button id="cut" class="golden">拉下裁绳</button></div>
 </div>`,(find,w)=>{
 const $=id=>find('#'+id);
 let tip=0;
 const op=()=>({type:'trim',x:b[xx],scale:b[dd],prop:door?['key','bird','ticket'][b.mask]:'girl',spin:door?b.turn:0});
 const fits=()=>fitsShadow(door,op());
 const art=()=>{
  let blank=door?papercut:actor,shadow=door?[keyShape,origami,papercut][b.mask]:actor,scl=v=>(.65+v*.0138),wx=x=>155+x*4.12;
  let compass=!door?0:(b.turn-1)*90;
  const good=fits(),px=good?tx:b[xx],sz=good?td:b[dd];
  let solids=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#142c4b"/><stop offset=".44" stop-color="#306667"/><stop offset="1" stop-color="#203f54"/></linearGradient>
  <radialGradient id="spot"><stop stop-color="#ffe9b6"/><stop offset=".62" stop-color="#ebd293"/><stop offset="1" stop-color="#c4a77b"/></radialGradient></defs><rect x="0" width="720" height="330" fill="url(#sky)"/>
  ${rep(34,i=>`<circle cx="${i*105%704+10}" cy="${i*137%306}" r="1.6" fill="#ffc361"/>`)}
  <rect x="85" y="24" width="550" height="267" fill="url(#spot)" stroke="#e4ab62" stroke-width="4" rx="13"/>
  <rect x="93" y="32" width="534" height="251" fill="none" stroke="#9c6a4a" stroke-width="1.6" rx="8"/>
  <path d="M10 0H144Q138 123 55 165L104 297H0Z M710 0H576Q584 123 665 165L617 297H720Z" fill="#7b2d38" stroke="#e1ae62" stroke-width="5"/>
  <path d="M12 0H105Q116 98 44 165L80 297H29Z M707 0H615Q604 98 676 165L640 297H691Z" fill="#953743"/>
  <path d="M0 284H720V330H0Z" fill="#37242a"/><path d="M0 286H720" stroke="#e4a455" stroke-width="6"/>
  ${rep(12,i=>`<path d="M${i*60+21} 303 q10-33 20 0Z" fill="#ffe8b1" stroke="#c69150" stroke-width="2"/>`)}
  <path d="M132 259H588" stroke="#704b3d" stroke-dasharray="4 8" stroke-width="1.4"/>
  <g transform="translate(${wx(px)} 259) scale(${scl(sz)})"><g transform="rotate(${compass} 0 -60)"><path d="${shadow}" fill="${good?'#124d56':'#283949'}" fill-opacity=".91" stroke="#163040" stroke-width="1" fill-rule="evenodd"/></g></g>
  <g transform="translate(${wx(tx)} 259) scale(${scl(td)})"><path d="${blank}" fill="#ffe9a31f" fill-rule="evenodd" stroke="#925527" stroke-width="3.3" stroke-linejoin="round"/><path d="${blank}" fill="none" stroke="${good?'#fffab6':'#ffec8c'}" stroke-width="2.1" stroke-dasharray="${good?'none':'4 3'}" stroke-linejoin="round"/></g>
  <path d="M657 22V172" stroke="#ffd892" stroke-width="4"/><circle cx="657" cy="188" r="14" fill="none" stroke="#ffdb9d" stroke-width="6"/>`;
  $('target').innerHTML=`<svg viewBox="0 0 720 330" role="img" aria-label="幕上的道具剪影">${solids}</svg>`;
  w.querySelectorAll('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',String(b.mask===Number(el.dataset.pick))));
  $('exp').textContent=good?'两道边缘已经贴紧，裁绳动了一下。':door&&b.mask===0?'投出的钥匙很大。可幕布上没有锁眼。':door&&b.mask===1?'嘴尖和翅膀都伸出了裁痕。':'拖动影子或按 A D 平移、W S 调大小。';
 };
 function sync(){ $('align').value=b[xx];$('size').value=b[dd];art() }
 $('align').oninput=e=>{b[xx]=+e.target.value;art()};$('size').oninput=e=>{b[dd]=+e.target.value;art()};
 if(door){
  w.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>{b.mask=+el.dataset.pick;b.turn=0;g.audio.play('page');art()});
  $('rotate').onclick=()=>{b.turn=(b.turn+1)%4;art()};
 }
 const surface=$('target');let drag=null;
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,b[xx],b[dd]]};
 surface.onlostpointercapture=()=>drag=null;
 surface.onpointermove=e=>{if(!drag)return;b[xx]=limit(Math.round(drag[2]+(e.clientX-drag[0])*175/surface.clientWidth),0,100);b[dd]=limit(Math.round(drag[3]-(e.clientY-drag[1])*165/surface.clientHeight),0,100);sync()};
 $('assist').onclick=()=>{
   const clue=door?['看哪件道具的孔和裁痕一样。','让猫爪孔躺在幕布的左上角，再去对齐长边。','用 R 转到缺角朝向金线，再左右摆灯调大小。']:
     ['先让脚踩在白线上。','影子太大，往远离灯口的方向挪。','先按 A 或 D 调左右，再用 W 或 S 把斗篷边缘贴到金线上。'];
   $('exp').textContent=clue[tip++%clue.length];
   $('assist').textContent=tip%clue.length?'再看一条':'重读说明';
 };
 $('cut').onclick=()=>{
   if(!fits()){ $('exp').textContent=door&&b.mask!==2?'试剪的纸屑落在脚边。那组细小的爪孔需要另一件东西。':door&&b.turn!==1?'边角的方向不对。转动道具试试。':Math.abs(b[xx]-tx)>4?(b[xx]<tx?'影子还在裁痕左边。':'影子还在裁痕右边。'):(b[dd]<td?'影子偏小，向灯口靠一点。':'影子偏大，往幕布方向挪一挪。');return }

   if(!g.change(op()))return;
   g.closeActivity();g.audio.play('unfold');g.display.shadows();
   if(door)gameLine(g,'一扇纸门落进手里','拧过把手，门后还是我的掌心。台上那块红布好像漏进了风。',6);
   else gameLine(g,'纸片小满','剪影站稳了。脚下的钉子松了。「我就坐一会儿，散场我会回来的。」',6);
 };
 surface.onwheel=e=>{e.preventDefault();b[dd]=limit(b[dd]-Math.sign(e.deltaY)*3,0,100);sync();};
 w.oncontextmenu=e=>{e.preventDefault();if(door)$('rotate').click()};
 art();
 return {key(e){
   const move={KeyA:[xx,-2],KeyD:[xx,2],KeyW:[dd,2],KeyS:[dd,-2]}[e.code];
   if(move){e.preventDefault();b[move[0]]=limit(b[move[0]]+move[1],0,100);sync();}
   if(e.repeat)return;
   if(e.code==='KeyE'&&door)w.querySelectorAll('[data-pick]')[(b.mask+1)%3].click();
   if(e.code==='KeyR'&&door)$('rotate').click();
   if(e.code==='Space'){e.preventDefault();$('cut').click();}
 }};
 },'shadow-desk');
}

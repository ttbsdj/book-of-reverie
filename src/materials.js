import * as T from 'three';
import { mat, mats, tex, TAU, PI } from './geometry.js';
import { seeded, clamp } from './motion.js';

let rand = seeded(5727);
function register(name,t,repeat=true){
  t.name=name;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  tex[name]=t;return t;
}
export function surface(name,w,h,draw,repeat=true) {
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.lineJoin='round';ctx.lineCap='round';draw(ctx,w,h);
  return register(name,new T.CanvasTexture(c),repeat);
}
function paper(ctx,w,h,n=10) {
  const d=ctx.getImageData(0,0,w,h);
  for(let i=0;i<d.data.length;i+=4){
    const v=(rand()+rand()-1)*n;
    for(let j=i;j<i+3;j++) d.data[j]+=v;
  }
  ctx.putImageData(d,0,0);
}
function stroke(c,clr,width,draw) {
  c.strokeStyle=clr;c.lineWidth=width;c.beginPath();draw(c);c.stroke();
}
function star2(c,x,y,r,fill,n=4,ratio=.25) {
  c.fillStyle=fill;c.beginPath();
  for(let i=0;i<n*2;i++){
    const k=r*(i%2?ratio:1);
    c.lineTo(x+Math.sin(PI*i/n)*k,y-Math.cos(PI*i/n)*k);
  }
  c.closePath();c.fill();
}
function woodGrain(c,w,h) {
  c.fillStyle='#e6d5bd';c.fillRect(0,0,w,h);
  for(let i=0;i<h*1.3;i++) {
    const y=rand()*h, a=2+8*rand(), wiggle=rand()*2+1;
    c.globalAlpha=.035+rand()*.17;
    stroke(c,rand()>.44?'#763715':'#ffffea',.5+rand()**3*5, ctx=>{
      for(let x=0;x<=w;x+=3) {
        const s=x/w*TAU;
        const t=y+a*Math.sin(s+y*.011)+3*Math.sin(s*2+y*.03)+wiggle*Math.sin(s*4+y*.12);
        ctx.lineTo(x,t);
      }
    });
  }
  c.globalAlpha=1;
  for(let i=0;i<23;i++){
    const x=w*(rand()*.8+.1),y=h*rand(),r=rand()*7+2;
    for(let j=1;j<4;j++) stroke(c,'rgba(66,29,8,.09)',rand()*1.5+.55,ctx=>ctx.ellipse(x,y,j*r*3,r*j*.44,.03,0,TAU));
  }
  paper(c,w,h,11);
}
function fabric(c,w,h){
  c.fillStyle='#fffbf2';c.fillRect(0,0,w,h);
  for(let i=0;i<h;i+=3){
    c.fillStyle='rgba(120,89,61,'+(.025+.1*rand())+')';c.fillRect(0,i,w,1.2);
    c.fillStyle='rgba(40,41,45,'+(.022+.075*rand())+')';c.fillRect(i,0,1,h);
  }
  paper(c,w,h,23);
}
function wallpaper(c,w,h){
  c.fillStyle='#f9edd1';c.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=128){
    c.fillStyle='#eedeBE';c.fillRect(i,0,32,h);c.fillRect(i+37,0,3,h);
    c.fillRect(i+121,0,3,h);
  }
  for(let i=-1;i<=5;i++)for(let j=-1;j<5;j++){
    const x=80+i*128,y=70+j*128+(i%2)*64;
    c.save();c.translate(x,y);
    star2(c,0,0,14,'#caaa72',4,.34);
    for(let k=0;k<4;k++){
      c.rotate(PI/2);c.fillStyle='#d1b98e';c.beginPath();c.arc(0,21,2.3,0,TAU);c.fill();
      stroke(c,'#dbc397',1.4,d=>{d.moveTo(0,33);d.quadraticCurveTo(7,14,27,0);});
    }
    c.restore();
  }
  paper(c,w,h,14);
}
function starCloth(c,w,h){
  fabric(c,w,h);
  c.fillStyle='#103654';c.fillRect(0,0,w,h);
  for(let i=0;i<370;i++) {
    const x=rand()*w,y=rand()*h;
    star2(c,x,y,rand()**3*8+1.2,rand()>.7?'#daab5b':'#70a3a3');
  }
  for(let j=0;j<2;j++)for(let i=0;i<2;i++) {
    c.save();c.translate(128+i*256,128+j*256);
    stroke(c,'#467986',1.7,d=>d.arc(0,0,100,0,TAU));
    for(let k=0;k<8;k++){
      c.rotate(PI/4);
      star2(c,0,100,7,k%2?'#ddaa57':'#64979c');
    }
    if((i+j)%2){
      c.fillStyle='#d8af63';c.beginPath();c.arc(0,0,35,0,TAU);c.fill();
      c.fillStyle='#103654';c.beginPath();c.arc(14,-8,33,0,TAU);c.fill();star2(c,16,0,14,'#ffe192');
    }else{
      star2(c,0,0,46,'#c5984f',8,.3);
      star2(c,0,0,34,'#ffe29b',4,.24);
    }
    c.restore();
  }
  paper(c,w,h,24);
}
function duvet(c,w,h){
  c.fillStyle='#347d89';c.fillRect(0,0,w,h);
  for(let i=0;i<1900;i++){
    star2(c,rand()*w,rand()*h,rand()**5*10+1,rand()>.55?'#c3b179':'#84b4ac');
  }
  for(let k=0;k<2;k++){
    c.save();if(k){c.translate(0,h);c.scale(1,-1);}
    for(const [y,d,col] of [[28,130,'#154a61'],[32,4,'#dfb661'],[43,2,'#efcc88'],[142,4,'#dfb661'],[156,7,'#d3a556']]){
      c.fillStyle=col;c.fillRect(0,y,w,d);
    }
    for(let i=0;i<=16;i++){
      const x=i*64;
      star2(c,x,92,i%2?33:17,'#f4cd85',i%2?8:4);
      if(i%2)star2(c,x,92,16,'#b47132',4);
      stroke(c,'#e4bc6d',2,x0=>{x0.moveTo(x-48,93);x0.lineTo(x,49);x0.lineTo(x+48,93);x0.lineTo(x,135);x0.closePath();});
    }c.restore();
  }
  for(let i=0;i<6;i++) for(let j=0;j<5;j++){
    const x=i*178+(j%2)*89,y=236+j*137;
    star2(c,x,y,30,'#cfb77e',4,.18);star2(c,x,y,9,'#fff2b4');
  }
  paper(c,w,h,27);
}
function starChart(c,w,h){
  c.fillStyle='#132c46';c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);
  const g='#e4b564';
  for(let i=0;i<920;i++){
    const x=(rand()-.5)*w,y=(rand()-.5)*h;star2(c,x,y,rand()**4*5+1,'#bfc9ac');
  }
  for (const r of [51,97,153,225,287,300,305,350,358]) stroke(c,g,r===350?4:1.6,d=>d.arc(0,0,r,0,TAU));
  for(let i=0;i<72;i++){
    c.rotate(TAU/72);const len=i%6===0?30:10;
    stroke(c,g,i%6?1:3,d=>{d.moveTo(0,305);d.lineTo(0,305+len);});
    if(i%6===0){
      stroke(c,'#8a8e7c',1.4,d=>{d.moveTo(0,35);d.lineTo(0,295);});
      star2(c,0,237,15,g,4,.24);
      c.fillStyle=g;c.beginPath();c.arc(0,[97,153,225,287,51][i%5],5+i%8,0,TAU);c.fill();
    }
  }
  star2(c,0,0,135,g,12,.22);star2(c,0,0,92,'#ffdb8d',6,.36);
  c.resetTransform();paper(c,w,h,17);
}
function botanical(c,w,h){
  c.fillStyle='#e6d3ae';c.fillRect(0,0,w,h);
  c.strokeStyle='#ad7340';c.lineWidth=3;c.strokeRect(21,21,w-42,h-42);
  c.lineWidth=1;c.strokeRect(30,30,w-60,h-60);
  c.translate(w*.46,h*.86);
  for(let k=-1;k<=1;k++){
    c.save();c.rotate(k*.35);
    const len=k===0?h*.66:h*.49;
    stroke(c,'#435549',4,d=>d.bezierCurveTo(0,0,-15,-len*.72,14,-len));
    for(let i=0;i<9;i++) {
      const side=i%2===0?1:-1;
      c.save();c.translate(-5,-len*(.09+i*.088));c.rotate(side*(.97-i*.045));
      const s=100-3*i;c.fillStyle=i%3?'#4a7054':'#718452';c.beginPath();
      c.moveTo(0,0);c.bezierCurveTo(31,-s*.5,13,-s*.7,0,-s);c.bezierCurveTo(-18,-s*.65,-33,-s*.4,0,0);c.fill();
      stroke(c,'#d1b879',1.5,d=>{d.moveTo(0,0);d.lineTo(0,-s*.88);});c.restore();
    }
    c.translate(14,-len);
    for(let i=0;i<9;i++){
      c.rotate(TAU/9);c.fillStyle=k?'#b35632':'#d2852d';c.beginPath();c.ellipse(0,28,13,34,0,0,TAU);c.fill();
    }
    c.fillStyle='#e5aa40';c.beginPath();c.arc(0,0,17,0,TAU);c.fill();c.restore();
  }
  c.resetTransform();paper(c,w,h,22);
}
function gradient(c,w,h,type){
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  const stops=type==='shadow'?[[0,1],[.3,.78],[.59,.34],[1,0]]:[[0,1],[.08,.76],[.24,.35],[.6,.08],[1,0]];
  for (const [n,v] of stops)g.addColorStop(n,'rgba(255,255,255,'+v+')');
  c.fillStyle=g;c.fillRect(0,0,w,h);
}
function platePattern(c,w,h){
  c.fillStyle='#fff9e2';c.fillRect(0,0,w,h);c.translate(w/2,h/2);
  for(let i=0;i<24;i++){
    c.rotate(TAU/24); star2(c,0,214,i%2?10:15,i%2?'#be914b':'#336390',4,.37);
    if(i%2) {
      c.fillStyle='#437291';
      for(const d of [-1,1]) {c.beginPath();c.ellipse(d*14,213,9,4,d*.6,0,TAU);c.fill();}
    }
  }
  for(const r of [241,187,182,137,134]) stroke(c,r>200?'#c0904a':'#527397',r===187?5:2,d=>d.arc(0,0,r,0,TAU));
  star2(c,0,0,68,'#dba65c',8,.14);star2(c,0,0,55,'#3e6b85',4,.24);
}
export async function loadArt(files){
  const loader=new T.TextureLoader();
  await Promise.all(Object.entries(files).map(async ([id,src])=>{
    const t=await loader.loadAsync(src);register(id,t,['bark','moss','soil','pave','velvet','plaster','wainscot','bronze','timber'].includes(id));
    if(['canopy','fern','blooms'].includes(id))t.anisotropy=2;
  }));
  surface('wood',768,384,woodGrain);
  surface('cloth',384,384,fabric);
  surface('wall',512,512,wallpaper);
  surface('stars',512,512,starCloth);
  surface('duvet',1024,1024,duvet,false);
  surface('chart',768,768,starChart,false);
  surface('botany',512,768,botanical,false);
  surface('plate',512,512,platePattern,false);
  surface('shadow',128,128,(...a)=>gradient(...a,'shadow'),false);
  surface('glow',128,128,(...a)=>gradient(...a,'glow'),false);
  surface('twinkle',128,128,(c,w,h)=>{
    gradient(c,w,h,'glow');star2(c,64,64,57,'#ffffff',4,.1);
    star2(c,64,64,22,'#ffffff',8,.22);
  },false);
  surface('paperEdges',256,128,(c,w,h)=>{
    c.fillStyle='#ffebb9';c.fillRect(0,0,w,h);
    for(let i=0;i<60;i++) {
      c.fillStyle='rgba(112,50,10,'+rand()*.27+')';c.fillRect(0,rand()*h,w,1);
    }
  });
  surface('skyLight',512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [a,col] of [[0,'#b6d2eb'],[.4,'#f9e8c4'],[.51,'#ac9996'],[.6,'#8a6f63'],[1,'#553b32']])g.addColorStop(a,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fffce8';c.fillRect(110,40,90,100);
  });
  tex.skyLight.mapping=T.EquirectangularReflectionMapping;
  Object.assign(mats,{
    oak:mat('#c5824c','wood'),cherry:mat('#a05a39','wood'),walnut:mat('#72402e','wood'),
    dark:mat('#4b2b28','wood'),maple:mat('#e6b673','wood'),wood:mat('#b67243','wood'),
    teal:mat('#245264','wood'),marine:mat('#163543','wood'),
    cream:mat('#f4dca7','wood'),gold:mat('#e8ae54',{metalness:.45,roughness:.29}),
    antique:mat('#ad6934',{metalness:.34,roughness:.39}),polished:mat('#ffdf8d',{metalness:.32,roughness:.23}),
    darkMetal:mat('#493032',{metalness:.48,roughness:.38}),
    white:mat('#fff2d9',{roughness:.28}),ink:mat('#203147',{roughness:.42}),
    bookEdge:mat('#fff2cd','paperEdges'),sheet:mat('#fff3d9','cloth'),red:mat('#b44338','cloth'),
    quilt:mat('#ffffff',{map:tex.duvet,side:T.DoubleSide}),night:mat('#ffffff','stars'),
    ocean:mat('#236777','cloth'),sage:mat('#9aaa80','cloth'),
    leaf:mat('#ffffff',{side:T.DoubleSide,vertexColors:true,roughness:.72}),
    wallpaper:mat('#fff9f0','wall')
  });
  tex.wall.repeat.set(1,1);
}

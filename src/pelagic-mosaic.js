import * as T from 'three';
import {PI,TAU,tex} from './geometry.js';
import {surface} from './materials.js';
import {seeded} from './motion.js';

const {cos,sin,abs,floor}=Math;
const gilt='#efc773', azure='#134456', ink='#132f43',bone='#d9dbb6';

// Periodic, distorted limestone strata with pale quartz veins, darker
// fissures and salt pitting. Shared by the colonnade and terrace tiles.
function strata(c,w,h){
  const rand=seeded(101),a=Float32Array.from({length:65536},()=>rand()-.5);
  function wave(x,y,n){
    x*=n;y*=n;
    const i=floor(x),j=floor(y),k=n-1;
    const ix=i&k,jy=(j&k)*256,ix1=(i+1)&k,jy1=((j+1)&k)*256;
    let f=x-i,g=y-j;
    f=f*f*(3-2*f);g=g*g*(3-2*g);
    return (a[ix+jy]*(1-f)+a[ix1+jy]*f)*(1-g)+(a[ix+jy1]*(1-f)+a[ix1+jy1]*f)*g;
  }
  const im=c.createImageData(w,h),data=im.data;
  for(let j=0,n=0;j<h;j++)for(let i=0;i<w;i++,n+=4){
    const u=i/w,v=j/h;
    const s=wave(u,v,4)+.63*wave(u,v,8)+.31*wave(u,v,16)+.11*wave(u,v,32);
    const fine=wave(u,v,64)+.5*wave(u,v,128)+wave(u,v,256)*.25;
    const f=.24*s+.006*fine;
    const seam=abs(sin((u+v+f)*TAU*2));
    const rust=wave(v,u,8)+.28*fine;
    const t=209+46*s+fine*24+rand()*21-12-76/(1+182*seam*seam)
      +42/(1+1278*(seam-.135)**2)-(rand()<.012?rand()*72:0);
    data[n]=t+15*rust;data[n+1]=t;data[n+2]=t-17*rust;data[n+3]=255;
  }
  c.putImageData(im,0,0);
}

function stroke(c,col,width,draw){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();draw();c.stroke();
}
function fillet(c,r,w,col=gilt){
  stroke(c,col,w,()=>c.arc(0,0,r,0,TAU));
}
function star(c,r,k,n,col){
  c.fillStyle=col;c.beginPath();
  for(let j=0;j<2*n;j++){
    const a=j*PI/n,l=j%2?k:r;
    c.lineTo(l*cos(a),l*sin(a));
  }
  c.closePath();c.fill();
}
function weather(c,w,h){
  c.resetTransform();
  c.globalCompositeOperation='multiply';
  c.drawImage(tex.reefStone.image,0,0,w,h);
  c.globalCompositeOperation='source-over';
}

// Twin flying fish surround a compass of mother-of-pearl. Painted as
// tesserae so that each band reads as a mosaic at walking distance.
function astrolabe(c,w,h){
  const rand=seeded(7342);
  c.fillStyle=ink;c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);
  for(let i=0;i<33;i++){
    const r=20*i+9, n=4*(i+1);
    for(let j=0;j<n;j++){
      const a=TAU*j/n;
      stroke(c,['#296768','#1a5662','#287d80','#398181','#227279'][floor(rand()*5)],18,()=>c.arc(0,0,r,a,a+TAU/n-.0028));
    }
  }
  fillet(c,560,137,ink);
  for(const r of [341,348,483,498,620,632])fillet(c,r,5);
  for(let j=0;j<32;j++){
    c.rotate(PI/16);
    c.save();c.translate(0,560);
    star(c,49,19,4,j%4?gilt:bone);
    star(c,37,13,4,azure);
    fillet(c,6,5);
    c.restore();
    stroke(c,gilt,3,()=>{
      c.moveTo(0,503);
      c.bezierCurveTo(70,534,64,595,0,617);
      c.bezierCurveTo(-64,595,-70,534,0,503);
    });
  }
  for(const r of [356,462])fillet(c,r,1.5);
  for(let j=0;j<12;j++){
    c.rotate(PI/6);
    // Forked tail, scales and wing-shaped pectoral fins
    c.save();c.translate(0,414);
    c.fillStyle=j%2?bone:gilt;
    c.beginPath();c.moveTo(-94,-26);
    c.bezierCurveTo(-82,-28,-61,2,-37,-11);
    c.bezierCurveTo(7,-34,58,-42,98,-4);
    c.bezierCurveTo(56,24,24,33,-38,3);
    c.quadraticCurveTo(-63,-7,-97,25);
    c.quadraticCurveTo(-91,7,-70,-4);c.closePath();c.fill();
    c.beginPath();c.moveTo(40,6);c.quadraticCurveTo(-32,64,-79,40);c.quadraticCurveTo(-26,34,-11,6);c.fill();
    for(let k=-28;k<59;k+=13)stroke(c,azure,3,()=>c.arc(k,-5,23,-.77,.86));
    c.fillStyle=ink;c.beginPath();c.arc(78,-10,5,0,TAU);c.fill();
    c.restore();
  }
  fillet(c,269,98,azure);
  for(let i=0;i<96;i++){
    c.rotate(PI/48);
    c.fillStyle=i%4?gilt:bone;c.fillRect(-2,276,4,i%4?20:40);
  }
  for(const r of [164,248,259,320])fillet(c,r,4);
  star(c,334,117,8,ink);star(c,314,111,8,gilt);
  star(c,283,99,8,ink);
  for(let i=0;i<8;i++){
    c.rotate(PI/4);
    c.fillStyle=bone;c.beginPath();c.moveTo(0,0);c.lineTo(0,283);c.lineTo(38,91);c.fill();
  }
  fillet(c,74,20,gilt);fillet(c,41,60,azure);star(c,53,12,8,bone);
  weather(c,w,h);
}

function meander(c,w,h){
  c.fillStyle=ink;c.fillRect(0,0,w,h);
  for(const k of [0,1]){
    c.save();
    if(k){c.translate(w,h);c.rotate(PI);}
    for(let i=-1;i<=3;i++){
      c.save();c.translate(i*128,0);
      stroke(c,gilt,8,()=>{
        c.moveTo(0,69);c.lineTo(0,22);c.lineTo(102,22);c.lineTo(102,82);
        c.lineTo(48,82);c.lineTo(48,56);c.lineTo(76,56);
      });
      c.restore();
    }
    c.fillStyle=gilt;c.fillRect(0,3,w,5);
    c.restore();
  }
  weather(c,w,h);
}

export function stonework(){
  if(!tex.reefStone){
    surface('reefStone',512,512,strata);
    surface('seaCompass',1280,1280,astrolabe,false);
    surface('seaFrieze',512,128,meander);
  }
  const enamel=(map,color='#ffffff',roughness=.56)=>new T.MeshStandardMaterial({
    map,color,roughness,bumpMap:map,bumpScale:map===tex.reefStone ? .005 : .003
  });
  return {
    tile:color=>enamel(tex.reefStone,color,.72),compass:enamel(tex.seaCompass),
    frieze:enamel(tex.seaFrieze)
  };
}

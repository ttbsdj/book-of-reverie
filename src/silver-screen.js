import * as T from 'three';
import {seeded,range,mix} from './motion.js';

const W=1440,H=600,TAU=2*Math.PI;

// A miniature paper railway. Wheels turn by distance / radius, with
// coupled pistons. The scenery moves in layers behind the rolling stock.
export function silverScreen(interview){
  const sheet=(w=W,h=H)=>{
    const p=document.createElement('canvas');p.width=w;p.height=h;return p;
  };
  const canvas=sheet(),c=canvas.getContext('2d',{alpha:false});
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const rng=seeded(43914),grain=sheet(480,300),gc=grain.getContext('2d');
  for(let i=0;i<16500;i++){
    gc.strokeStyle=i%2?'#67393936':'#fffcec60';
    const x=rng()*480,y=rng()*300;
    gc.beginPath();gc.moveTo(x,y);gc.lineTo(x+rng()*8,y-1-rng()*4);gc.stroke();
  }
  const tooth=c.createPattern(grain,'repeat');
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  const disc=(x,y,r,col,ry=r)=>{
    c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=col;c.fill();
  };
  const line=(x,y,x2,y2,col,w)=>{
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
  };
  const path=(d,col,edge,width=2)=>{
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
  };
  const group=(x,y,scale,fn)=>{
    c.save();c.translate(x,y);c.scale(scale,scale);fn();c.restore();
  };
  const words=(str,y,size,col)=>{
    c.fillStyle=col;c.textAlign='center';c.font='600 '+size+'px KaiTi, STKaiti, "Songti SC", serif';c.fillText(str,W/2,y);
  };
  function title(t){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#142b47');g.addColorStop(1,'#125266');fill(0,0,W,H,g);
    for(let j=0;j<68;j++){
      const x=51+j*137%1340,y=38+j*111%517;
      if(x>180&&x<1260&&y>180&&y<430)continue;
      line(x-4,y,x+4,y,'#ffe4a5',1.7);line(x,y-6,x,y+6,'#fff2c8',2);
    }
    for(let i=0;i<2;i++){const d=24+i*9;c.strokeStyle='#efca87';c.lineWidth=3-i;c.strokeRect(d,d,W-2*d,H-2*d);}
    const ready=t>-2;
    words(ready?'星 汐 电 影 院   ·   加 映':'一 厅',155,36,'#e1bf87');
    words(ready?'开 往 海 底 的 火 车':'星 汐 电 影 院',334,92,'#fff1cb');
    line(523,402,917,402,'#e9bc78',2);
    words(!ready?'欢　迎　光　临':t<0?'请　对　号　入　座':'画 片　 林 小 满　　 报 幕　 小 页',498,32,'#ffeac0');
  }
  function woods(t){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#7acbc9');g.addColorStop(.54,'#ffdf89');g.addColorStop(1,'#5b9144');
    fill(0,0,W,H,g);disc(957,187,114,'#ffebb0');
    for(let l=0;l<3;l++)for(let j=0;j<11;j++){
      const xx=(197*j+2060-(21+19*l)*t)%2060-200,yy=369+l*72;
      const n=(j*87+l*12)%92;
      disc(xx,yy,176,['#91be94','#679f7e','#317569'][l],160+n);
      fill(xx-11,yy-211-n,22,268,'#764d37');
      for(let k=0;k<5;k++)disc(xx+65*Math.sin(k*4),yy-239-n+42*Math.cos(k*4),60,['#9bc470','#549768','#297357'][l]);
      if(l===1&&j===4){
        fill(xx-93,yy-207-n,177,110,'#ba713a');
        group(xx,yy-205-n,1,()=>path('M-114 0L0-84L114 0Z','#a33625','#602c25',4));
        fill(xx-63,yy-176-n,43,51,'#ffe78a');fill(xx+19,yy-173-n,43,76,'#774429');
        line(xx-104,yy-98-n,xx+101,yy-98-n,'#613f2e',13);
      }
    }
  }
  function jelly(x,y,r,t,col,patched=false){
    group(x,y,r,()=>{
      const p=1+.052*Math.sin(t*2.3+x*.0001);
      for(let j=-3;j<=3;j++){
        c.beginPath();c.moveTo(j*18,0);
        for(let k=0;k<=38;k++){
          const u=k/38;
          c.lineTo(j*(18+u*10)+u*27*Math.sin(u*8+1.9*t+j),u*(136+20*(j%3))+7*Math.sin(u*6+t+j)*u);
        }
        const orange=patched&&j>=2;
        c.lineWidth=orange?5.2:j%2?2.8:4.5;c.strokeStyle=orange?'#fb6232':j%2?'#ffcaab':'#ffe6cc';c.stroke();
      }
      c.scale(p,1/p);
      path('M-80 8C-84-100 68-110 80 8Q66 25 48 8Q35 25 16 8Q2 25-16 8Q-34 25-49 8Q-68 27-80 8Z',col,'#fff5c8',4);
      path('M-48 0Q-44-65 0-69Q45-64 49 0M-17 1Q-18-40 0-69Q18-44 16 1',null,'#ffe2b4',3);
      disc(-27,-45,10,'#fff6cc',5);disc(28,-20,5,'#ffe2ca');
    });
  }
  function ocean(t){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#80ebcd');g.addColorStop(.34,'#1ea6bb');g.addColorStop(1,'#07456f');
    fill(0,0,W,H,g);
    for(let i=0;i<17;i++){
      const x=i*137+31*Math.sin(t*.26+i)-41;
      path('M'+x+' 0l'+(15+i%4*14)+' 0l-213 600h-135Z','#fcffba18');
      disc(x,0,78, '#ffffd633',5+i%5);
    }
    group(1432-(t-3)*48,124+.37*t+20*Math.sin(.61*t),.97,()=>{
      path('M-183 4C-157-72-6-78 122-16Q154-6 178-24Q174-54 202-83Q206-35 198-14Q229-15 258 5Q196 18 188-5C112 70-98 78-183 4Z','#20659a','#d0f0dc',4);
      path('M-171 15Q-112 41 22 24Q104 21 166 3Q80 59-20 55Q-129 57-171 15','#a1dfd4');
      disc(-130,-10,5,'#ffdf96');
      group(-51,8,.87,()=>{c.rotate(.16*Math.sin(t*1.9));path('M0 0Q65 5 131 113Q52 109 0 0','#255c8c','#c3e1de',3);});
    });
    for(let j=0;j<5;j++){
      const x=(2110+394*j-55*t)%1990-180;
      jelly(x,108+59*(j%3)+26*Math.sin(t*1.1+j*2),[.44,.76,.56,1.17,.84][j],t+j*5.2,j%2?'#f38498e6':'#f2a2acd4',j===3);
    }
    for(let j=0;j<35;j++){
      const x=(4300+j*173-132*t)%1860-110,y=190+76*Math.sin(.006*x)+j%5*16;
      group(x,y,.3+.13*(j%4),()=>{c.rotate(.22*Math.cos(x*.006));disc(0,0,22,'#fff1b8',6);path('M18 0L32-9V9Z','#fce5a7');});
    }
  }
  const navy='#153253',red='#b83930',gold='#efaa39',cream='#ffe29d';
  function train(x,y,t,travel){
    group(x,y,.91,()=>{
      const wheel=(x,r)=>{
        const a=travel/(r*.91);
        group(x,-r,1,()=>{
          disc(0,0,r,navy);c.rotate(a);disc(0,0,r*.81,'#af4a3e');
          for(let k=0;k<5;k++){c.rotate(Math.PI/5);line(0,-r*.78,0,r*.78,gold,2.5);}
          disc(0,0,5,cream);
        });
      };
      for(let i=1;i<=3;i++){
        group(-i*226,-27,1,()=>{
          fill(-106,-99,210,91,'#345c90');fill(-111,-105,220,12,navy);
          for(let j=0;j<5;j++)fill(-95+j*40,-86,31,48,cream);
          if(i===1){
            group(40,-47,1,()=>path('M-15 9L-14-18L-6-12L3-13L10-21L14 9Z','#26344c'));
            disc(34,-52,2,cream);disc(45,-52,2,cream);
          }
          fill(-104,-27,207,7,gold);fill(-109,-11,228,9,navy);
        });
        for(const dx of [-74,72])wheel(dx-i*226,16);
      }
      fill(-108,-164,87,118,red);fill(-121,-170,112,13,navy);fill(-90,-148,54,59,cream);
      fill(-22,-117,132,73,'#194875');disc(105,-81,20,navy,39);
      for(const dx of [-14,21,74,99])fill(dx,-117,7,73,gold);
      fill(53,-166,34,55,navy);fill(44,-172,51,17,red);disc(116,-86,14,'#ffffcd',22);
      fill(-117,-52,248,19,red);line(118,-35,151,-3,red,11);
      for(const dx of [-74,-3,68])wheel(dx,31);
      const a=travel/(31*.91),b=16*Math.cos(a),d=16*Math.sin(a);
      line(-74+b,-31+d,68+b,-31+d,cream,7);
      for(let j=0;j<9;j++){
        const u=(j/9+t*.33)%1;
        c.save();c.globalAlpha=1-u;c.strokeStyle='#fffad3';c.lineWidth=4;
        c.beginPath();c.arc(72-u*188+9*Math.sin(t*3+u*14),-184-151*u,7+u*16,0,TAU);c.stroke();c.restore();
      }
    });
  }
  let last=-1;
  function draw(t){
    const frame=Math.floor(t*18);
    if(last===frame)return;
    last=frame;c.lineJoin=c.lineCap='round';c.globalAlpha=1;
    if(t===-4)c.drawImage(interview,0,0,W,H);
    else if(t===-3)fill(0,0,W,H,'#070910');
    else if(t<1.9)title(t);
    else{
      if(t<7)woods(t);else ocean(t);
      const travel=t*212;
      for(let j=0;j<10;j++){
        const x=j*211-travel%211;
        group(x,420,1,()=>path('M0 185V0H211V185H191V121C191 5 20 5 20 121V185Z','#60555a','#c39864',4));
      }
      fill(0,409,W,13,'#622d34');fill(0,405,W,6,cream);
      for(let k=0;k<39;k++)fill(k*40-travel%40,420,22,7,'#c79964');
      const x=214+(t-1.9)*55+range(t,15,20)*915;
      train(x,407+1.6*Math.sin(t*13),t,travel+x);
      if(t>7)for(let i=0;i<6;i++){
        const x=2600+581*i-233*t;
        jelly((x+6720)%2240-220,470+65*Math.cos(t+i),1.13+i%3*.37,t+i,'#ed96abd9');
      }
      // A navy railway tunnel briefly fills the screen at the change of scenery.
      const arc=(t-7)*1.28;
      if(Math.abs(arc)<1.95){
        const l=W*(-.89-arc),r=W*(.89-arc);
        fill(l,-2,r-l,H+4,'#102b48');
        for(const x of [l,r-21])fill(x,0,21,H,gold);
        for(let i=0;i<8;i++)disc(l+132+i*293,289,15,'#edc771');
      }
      if(t<2.34)fill(0,0,W,H,'rgba(255,242,204,'+(1-range(t,1.9,2.34))+')');
    }
    c.globalAlpha=t===-3?.025:t===-4?.14:.43;c.fillStyle=tooth;c.fillRect(0,0,W,H);c.globalAlpha=1;
    texture.needsUpdate=true;
  }
  draw(-2);
  return {texture,draw};
}

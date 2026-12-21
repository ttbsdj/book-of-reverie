import * as T from 'three';
import {lit,plane,group,box,PI,bar,ball,ring,star,mat} from './geometry.js';

// Artwork in the world is drawn at build-independent resolution, including
// Chinese lettering. There are no external font or image requests.
export function painted(width,height,draw){
  const c=document.createElement('canvas');c.width=width;c.height=height;
  draw(c.getContext('2d'),width,height);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}

export function inscription(parent,text,x,y,z,width,height,yaw=0,opts={}){
  const {ink='#fff2cc',paper='#143f45',trim='#e9bb73',border=true,serif=true,scale=1,rx=0}=opts;
  const lines=Array.isArray(text)?text:[text];
  const size=Math.min(1024,Math.max(256,Math.round(width*315),Math.max(...lines.map(l=>l.length))*50));
  const map=painted(size,Math.max(48,Math.round(size*height/width)),(c,W,H)=>{
    if(paper){c.fillStyle=paper;c.fillRect(0,0,W,H);}
    if(border){
      c.strokeStyle=trim;
      c.lineWidth=Math.min(W,H)*.027;c.strokeRect(4,4,W-8,H-8);
      c.lineWidth=1.6;c.strokeRect(10,10,W-20,H-20);
      c.fillStyle=trim;
      for(const x of [15,W-15])for(const y of [15,H-15]){c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();}
    }
    const font=Math.min(H*(border?.6:.86)/lines.length,W*(border?.84:.96)/Math.max(...lines.map(l=>l.length)));
    c.textAlign='center';c.textBaseline='middle';
    lines.forEach((l,i)=>{
      c.fillStyle=i&&border?trim:ink;
      c.font='bold '+Math.round(font*scale*(i?.87:1))+'px '+(serif?'"STKaiti","KaiTi","Songti SC","SimSun",serif':'"Microsoft YaHei",sans-serif');
      c.fillText(l,W/2,H*.527+(i-(lines.length-1)/2)*font*1.3,W*.935);
    });
  });
  return plane(parent,lit('white',1,{map,transparent:!paper,depthWrite:!!paper}),x,y,z,width,height,rx,yaw);
}
export function track(item,x,y,z){
  item.pos.set(x,y,z);
  item.box.min.copy(item.pos).sub(item.half);item.box.max.copy(item.pos).add(item.half);
}
export function marker(p,x,y,z,r=.55,col='#9effeb'){
  const g=group(p,x,y,z);
  ring(g,'antique',0,0,0,r,.024,PI/2);
  ring(g,lit(col,1.6),0,.008,0,r*.85,.011,PI/2);
  star(g,lit(col,1.35),0,.008,0,r*.68,.34,6).rotation.x=-PI/2;
  return g;
}
export function gameLine(g,title,line,seconds=5){
  g.ui.inspectUntil=g.ui.noticeUntil=0;
  g.ui.describe(title,line,g.time,seconds);
}
export function note(g,text,ttl=2.6){
  g.ui.feedback(text,g.time,ttl);
}
export function askKey(g,key,what){
  note(g,what+'　·　'+(key==='E'?'按 E':'按鼠标左键'),1.8);
  return true;
}
export function guidepost(w,id,text,x,y,z,yaw=0,width=1.4,h=.39){
  const p=group(w.statics,x,y,z,yaw);
  for(const sign of [-1,1]){
    box(p,'walnut',sign*width*.36,.57,0,.087,1.38,.09);
    ball(p,'gold',sign*width*.36,1.28,0,.069);
  }
  box(p,'oak',0,1,0,width+.06,h+.061,.096,.018);
  for(const side of [-1,1])inscription(p,text,0,1,.05*side,width,h,side>0?0:PI);
  if(id)w.item(id,x,y+1,z,Math.abs(Math.cos(yaw))*width+.18,h+.16,Math.abs(Math.sin(yaw))*width+.15);
  w.solid(x,z,Math.abs(Math.cos(yaw))*width+.05,Math.abs(Math.sin(yaw))*width+.05);
  return p;
}

import {createBook} from './magic.js';
import {V} from './geometry.js';
import {range} from './motion.js';
import {reunion} from './handbook.js';

const pages=[
  '抓紧我！……算了，我只有书页。别慌，你掉进了一条时空隧道。',
  '我把书页间的风借给你。从现在起，你可以在这里自由穿梭。按住空格就能上升，松开就会下落。',
  '这里有六张画。把那晚的事情拼回去，就能看见小满在等谁。对准碎片按左键，时间会停下来。',
  '每张画藏着一位数字。碎片掉下来的次序全乱了。到了最底下，照那一晚真正发生的先后来开锁。'
];

// These events have their own camera while the pilot is stationary.
// Save the plot change before a reveal, and resume with the geometry open.
export class TideEvents{
  constructor(g){this.g=g;}
  start(kind){
    const g=this.g,c=g.cam;
    this.kind=kind;this.t=0;this.cue=0;
    this.origin=c.position.clone();this.quat=c.quaternion.clone();
    g.pilot.clear();g.phase='event';
    g.ui.screen('intro');g.ui.eye(1);g.ui.speak(null);
    document.querySelector('#intro .movie-skip').innerHTML='<kbd>空格</kbd>跳过演出';
    if(kind==='resonance'){
      g.w.resonance.start(g);
    }else if(kind==='quake'){
      g.audio.play('greatBell');
      g.ui.speak('我','这声钟响……是从海底传来的吗？',0,2);
    }else if(kind==='fall'){
      this.page=-1;this.due=1.2;
      const b=g.w.guideBook??=createBook(g.w.scene);
      b.root.visible=false;
      g.audio.play('wake');
    }else{
      g.audio.play('unlockTime');
      if(!g.opts.motion)this.finish();
    }
  }
  next(skip=false){
    if(!skip&&this.kind==='resonance'){
      this.t=this.g.w.resonance.next(this.t);
      return;
    }
    if(!skip&&this.kind==='quake'){
      if(this.cue===0)this.t=1.87;
      else this.g.ui.speak(null);
      return;
    }
    if(this.kind!=='fall'||skip)return this.finish();
    if(++this.page===pages.length)return this.finish();
    const g=this.g;
    this.t=Math.max(this.t,1.2);
    g.ui.speak('魔法书',pages[this.page],this.page,pages.length);
    g.w.guideBook.turn(g.time);g.audio.play(this.page===0?'hello':'page');
    this.due=this.t+pages[this.page].length*.159+.92;
  }
  update(dt){
    const g=this.g,{cam:c,w,opts}=g,t=this.t+=dt,move=Number(opts.motion);
    if(this.kind==='resonance'){
      if(w.resonance.frame(g,this))this.finish();
    }else if(this.kind==='quake'){
      const {x,z}=w.rift;
      if(this.cue===0&&t>=1.87){
        this.cue=1;g.audio.play('quake');
        g.ui.speak('我','等等……在脚下！',1,2);
      }
      if(this.cue===1&&t>3.42){this.cue=2;g.ui.speak(null);g.audio.play('rupture');}
      const u=range(t,1.83,3.52),v=range(t,3.47,6.04);
      const shake=move*range(t,1.87,2.05)*(1-range(t,3.98,5.79));
      w.rift.set(range(t,2.8,5.57));
      if(move){
        c.position.set(x+1.66-1.57*v,2.36-.51*v,z+2.062-.46*v).lerp(this.origin,1-u);
        c.position.y+=shake*(.031*Math.sin(t*46)+.016*Math.sin(t*77));
        c.lookAt(x,-.18-.57*v,z);
        c.quaternion.slerp(this.quat,1-u);
        c.rotateZ(shake*.018*Math.sin(t*31));c.rotateY(shake*.009*Math.sin(t*59));
      }else if(t>2.6){
        c.position.set(x+.12,1.72,z+1.79);c.lookAt(x,-.33,z);
      }
      if(t>6.14)this.finish();
    }else if(this.kind==='fall'){
      if(t>=this.due){this.next();if(g.phase!=='event')return;}
      const b=w.guideBook,book=b.root,enter=range(t,.38,1.62);
      const depth=move?Math.min(4,t*.16+.9*range(t,0,1.6)):4;
      c.position.set(0,-depth,0);
      c.rotation.set(-.43-.91*(1-enter)*move,.009*Math.sin(t)*move,.022*Math.sin(t*1.1)*move,'YXZ');
      book.visible=t>.38;
      book.position.copy(V((1-enter)*1.2*move,.088+.22*(1-enter),-1.39).applyQuaternion(c.quaternion).add(c.position));
      book.quaternion.copy(c.quaternion);
      book.rotateX(-.241);book.rotateY((1-enter)*1.62*move);book.rotateZ((1-enter)*.6*move);
      book.scale.setScalar(1.17*Math.min(1,c.aspect*1.2)*Math.max(.02,enter));
      b.tick(g.time,{open:range(t,.56,1.47),magic:1,talk:1,bob:move});
    }else{
      const u=range(t,0,1.12),v=range(t,.6,3.28);
      if(move){
        c.position.set(0,-72,-.32-1.02*v).lerp(this.origin,1-u);
        c.lookAt(0,-71.55,-5);c.quaternion.slerp(this.quat,1-u);
      }
      w.unlock(v);
      if(t>=3.42)this.finish();
    }
  }
  finish(){
    const g=this.g,{w,pilot:p,cam:c}=g;
    g.ui.speak(null);
    if(this.kind==='fall'){
      w.guideBook.root.visible=false;
      g.change('bless');g.enterWorld(false,false);
      g.ui.feedback('左键触碰有编号的碎片，调查时会暂停下落',g.time,4.3);
      return;
    }
    g.phase='play';
    if(this.kind==='resonance'){
      w.resonance.finish(g);
    }else if(this.kind==='quake'){
      w.rift.set(1);
      p.pos.set(w.rift.x+.1,1.62,w.rift.z+1.87);
      c.position.copy(p.pos);c.lookAt(w.rift.x,-.21,w.rift.z);
    }else{
      w.unlock(1);
      p.pos.set(0,-72,-1.37);
      c.position.copy(p.pos);c.lookAt(0,-71.55,-5);
    }
    p.yaw=c.rotation.y;p.pitch=c.rotation.x;g.ui.enter(g.state,g.time,false);
    p.tick(g,.00001);
    if(this.kind==='unlock')reunion(g);
    else if(g.mouse.failed)g.requireMouse();
  }
}

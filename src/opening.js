import * as T from 'three';
import { V } from './geometry.js';
import { mix, range, smooth, damp, clamp } from './motion.js';
import { lines } from './story.js';
import { shelfBook, cameraPose } from './room.js';
const PI = Math.PI;

const head = V(-2.312,.968,2.998);
const sit = V(-2.24,1.371,2.416);
const middle = V(-.58,1.618,1.545);
const look=V(-.707,1.087,-2.66);
const euler=new T.Euler(0,0,0,'YXZ');
export function spawnPose(cam) {
  cameraPose(cam,middle,look,66);
}
export function bookRest(w) {
  const book=w.book.root;
  book.visible=true;
  book.position.copy(shelfBook);
  book.rotation.set(-.361,-.168,.062);book.scale.setScalar(1);
}
export class Opening {
  constructor(room,cam,ui,sound,done,motion=true) {
    this.room=room;this.cam=cam;this.ui=ui;this.sound=sound;this.done=done;this.motion=motion;
    this.t=0;this.i=-1;this.since=0;this.endAt=Infinity;
    this.gaze=0;this.toApple=0;this.arrived=false;this.stand=null;
    this.book=room.book;
    this.paper=document.getElementById('prologue');
    this.paper.hidden=false;this.prelude=0;
    this.book.root.visible=false;
    this.ui.eye(0);
    this.ui.speak(null);
    sound.play('start');
  }
  advance(time,skip=false) {
    if(skip){this.finish();return;}
    if(!this.paper.hidden){this.paper.hidden=true;this.sound.play('page');return;}
    if(this.i<0 || this.t<this.since+.29 || this.stand)return;
    if(this.i===0 && this.t<7.96){this.t=7.96;this.arrived=true;this.sound.play('page');}
    this.say(this.i+1,time);
  }
  say(i,time) {
    this.i=i;this.since=this.t;
    if(i>=lines.length){
      this.stand={pos:this.cam.position.clone(),quat:this.cam.quaternion.clone(),fov:this.cam.fov,
        book:this.book.root.position.clone(),bq:this.book.root.quaternion.clone(),size:this.book.root.scale.x};
      this.ui.speak(null);this.sound.play('wake');this.sound.play('page');
      return;
    }
    const l=lines[i];this.endAt=this.t+l[2];
    this.ui.speak(l[0],l[1],i,lines.length);
    if(l[0]==='魔法书')this.sound.play('hello');
    if(i===3 || i===5){this.book.turn(time);this.sound.play('page');}
  }
  finish(){
    this.paper.hidden=true;
    spawnPose(this.cam);bookRest(this.room);this.ui.eye(1);this.ui.speak(null);
    this.done();
  }
  tick(dt,time) {
    if(!this.paper.hidden){
      this.prelude+=dt;
      const t=this.prelude;
      this.paper.style.opacity=String(1-range(t,9.74,10.55));
      this.paper.style.setProperty('--pencil',1-range(t,.97,2.42));
      this.paper.style.setProperty('--question',range(t,2.19,3.12));
      if(t<10.55)return {};
      this.paper.hidden=true;this.sound.play('page');
    }
    const before=this.t;
    this.t+=dt;
    const t=this.t,cam=this.cam,book=this.book.root,fx={};
    const bob=this.motion?1:0;
    if(this.stand) {
      const el=t-this.since, s=this.stand;
      const b=range(el,.02,2.085),a=range(el,.37,2.94);
      // Swing the legs off the bed first, then lift the viewpoint to standing height.
      const p=s.pos.clone().lerp(middle,a);
      p.y-=.112*Math.sin(a*PI)*bob;
      p.z+=.118*Math.sin(a*PI)*bob;
      const quat=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(middle,look,V(0,1,0)));
      cam.position.copy(p);cam.quaternion.slerpQuaternions(s.quat,quat,a);
      cam.rotateX(-Math.sin(a*PI)*.139*bob);cam.rotateZ(.027*Math.sin(a*PI*2)*bob);
      cam.fov=mix(s.fov,66,a);cam.updateProjectionMatrix();
      book.position.copy(s.book).lerp(shelfBook,b);book.position.y+=.471*Math.sin(b*PI);
      book.position.x+=.68*Math.sin(b*PI);
      book.quaternion.slerpQuaternions(s.bq,new T.Quaternion().setFromEuler(new T.Euler(-.361,-.168,.062)),b);
      book.rotateY(Math.sin(b*PI)*.92);book.rotateZ(Math.sin(b*PI)*-.154);
      book.scale.setScalar(mix(s.size,1,b));
      this.book.tick(time,{magic:1-.4*b,bob});
      if(el>=2.97)this.finish();
      return {dof:(1-b)*1.38};
    }
    if(before<1.974&&t>=1.974)this.sound.play('wake');
    if(t>4.39 && this.i<0) this.say(0,time);
    if(t>=this.endAt && this.i>=0)this.say(this.i+1,time);
    if(!this.arrived&&t>=6.33) {
      this.arrived=true;this.sound.play('page');this.sound.play('start');
    }
    const eyes=range(t,.384,1.87)*(1-.919*range(t,1.81,2.067))+.919*range(t,2.115,2.956);
    this.ui.eye(eyes);
    fx.blur=(1-eyes)*9+(1-range(t,1.68,3.81))*1.95;
    const a=range(t,1.769,5.856);
    const tilt=range(t,.542,5.264);
    const p=head.clone().lerp(sit,a);
    p.y+=Math.sin(t*2.18)*.008*bob;
    this.gaze=damp(this.gaze,(this.i===2||this.i===3)?1:0,2.5,dt);
    this.toApple=damp(this.toApple,this.i>=6?1:0,2.6,dt);
    const yaw=mix(-.254,-.335,tilt)-this.gaze*.248-this.toApple*.027;
    const pitch=mix(1.116,-.042,tilt)+.068*Math.sin(a*PI*2)*bob-.057*this.toApple;
    const roll=(.125*(1-a)+.019*Math.sin(t*1.271)*(1-a)+.0039*Math.sin(t*1.456))*bob;
    cam.position.copy(p);
    cam.quaternion.setFromEuler(euler.set(pitch,yaw,roll,'YXZ'));
    cam.fov=64-7*range(t,6.06,8.56)+this.gaze*4;
    cam.updateProjectionMatrix();
    const enter=range(t,5.428,8.141),open=range(t,6.688,8.239);
    book.visible=t>5.428;
    if(book.visible){
      const ratio=Math.min(1,cam.aspect*1.21);
      const forward=this.gaze+this.toApple;
      const edge=clamp(cam.aspect/1.62,.25,1);
      const b=V((-.558*this.gaze+.533*this.toApple)*edge,.11+.043*this.gaze,-1.282-.158*forward);
      b.applyQuaternion(cam.quaternion).add(p);
      book.position.set(-1.146,.935,-.314).lerp(b,enter);
      book.position.y+=.584*Math.sin(PI*enter);
      book.quaternion.copy(cam.quaternion);
      book.rotateY((1-enter)*2.265+(1-open)*1.321+.26*this.gaze-.19*this.toApple);
      book.rotateX(-.262-.13*(1-enter)+.024*Math.sin(t*1.7)*bob);
      book.rotateZ(.55*(1-enter)+.039*Math.sin(t*2.2)*bob+.08*this.gaze);
      book.scale.setScalar((.005+range(t,5.44,6.664)*1.151)*ratio*(1-.156*forward));
      this.book.tick(time,{open,magic:1,talk:lines[this.i]?.[0]==='魔法书'?1:0,bob,flip:t>=7.882&&t<8.7?(t-7.882)/.816:null});
    }
    fx.dof=enter*mix(2.75,.18,Math.max(this.gaze,this.toApple));fx.focal=1.61;
    return fx;
  }
}

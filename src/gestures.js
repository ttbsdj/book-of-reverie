import {V,group,bar,ball,ring,star,batch,noCast,PI} from './geometry.js';
import {range} from './motion.js';

// Small first-person gestures, using the traveler's teal cuff. Keep the
// hand in camera space with moving finger joints and a fixed sleeve exit.
export function gesture(q){
  const root=group(q.w.scene),palm=group(root),fingers=[];
  const skin='#ffc096',cloth='#185469';
  const cuff=group(root,0,-.07,.012);
  bar(cuff,cloth,[.027,-.26,.157],[0,.004,0],.071,.048,18);
  ring(cuff,'gold',0,0,0,.047,.005,PI/2+.497);
  star(cuff,'gold',-.014,-.024,.065,.014,.438,5,.005).rotation.x=-.455;
  ball(palm,skin,0,-.008,0,.049,.068,.023,19);
  bar(palm,skin,[-.034,-.027,0],[-.059,.009,-.015],.019,.014);
  ball(palm,skin,-.061,.013,-.018,.014,.021,.014).rotation.z=.375;
  for(let i=0;i<4;i++){
    const stem=group(root,(i-1.5)*.021,.028,0),size=[.041,.047,.042,.033][i];
    const tip=group(stem,0,size,0);
    bar(stem,skin,[0,-.009,0],[0,size,0],.012,.01,12);
    ball(stem,skin,0,size,0,.011,.012,.011,12);
    bar(tip,skin,[0,0,0],[0,size*.878,0],.011,.009,12);
    ball(tip,skin,0,size*.876,0,.009);
    fingers.push([stem,tip]);
  }
  batch(palm);batch(cuff);noCast(root);
  root.visible=false;
  const scratch=V();
  let start=-100,mode='touch';
  q.resets.push(()=>{start=-100;root.visible=false;});
  q.frames.push(g=>{
    const elapsed=(g.time-start)/(g.opts.motion?1:.72);
    root.visible=elapsed>=0&&elapsed<1.674;
    if(!root.visible)return;
    const up=range(elapsed,0,.436)-range(elapsed,1.162,1.673);
    const f=range(elapsed,.481,1.09);
    const arc=mode==='wave'?Math.sin(f*PI*3)*Math.sin(f*PI):0,grip=mode==='pull'?range(elapsed,.298,.492)*(1-range(elapsed,.891,1.211)):0;
    root.position.copy(scratch.set(.183-.136*up-.044*arc,-.46+up*(mode==='pull'?.484-.184*f:.43),-.373-.16*up).applyQuaternion(g.cam.quaternion)).add(g.cam.position);
    root.quaternion.copy(g.cam.quaternion);
    root.rotateZ(.213+.507*arc);root.rotateY(.221+.223*grip);root.rotateX(-.127-.345*grip);
    fingers.forEach(([stem,tip],i)=>{
      stem.rotation.z=(1.5-i)*(.14-.091*grip);stem.rotation.x=-1.37*grip;
      tip.rotation.x=-.15-1.167*grip;
    });
  });
  return (t,kind='touch')=>{start=t;mode=kind;};
}

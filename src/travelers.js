import * as T from 'three';
import {PI,TAU,V,group,lit,mat,mesh,ball,bar,box,cyl,ring,lathe,glow,curve,batch,noCast,star} from './geometry.js';
const {sin,cos}=Math;
// This silhouette recurs on the quay, in the mirror and beneath the dome.
export function traveler(parent,spectral=false){
  const root=group(parent),body=group(root),head=group(body,0,1.516,0);
  const skin=spectral?'#d7ffed':'#ffc79c',hair=spectral?'#127691':'#402638';
  const coat=spectral?'#22809c':'#1b5e6e',pants=spectral?'#1c5d7e':'#28394b';
  const scarf=spectral?'#ffbd62':'#d46d36',fabric=group(body);
  lathe(fabric,coat,0,.632,0,[[0,0],[.241,.018],[.224,.162],[.184,.284],[.219,.578],[.165,.69],[0,.71]],18).scale.z=.738;
  for(const y of [.748,.847,.937,1.055,1.158])ball(fabric,'gold',0,y,.154,.023,.024,.008,7);
  for(let i=0;i<2;i++)ring(fabric,scarf,0,1.299+i*.054,0,.152,.069,PI/2).scale.y=.842;
  box(fabric,scarf,.131,1.14,.157,.104,.307,.042,.018).rotation.z=.161;
  bar(fabric,'cherry',[.162,1.301,.139],[-.18,.815,.163],.031);
  box(fabric,'oak',-.202,.88,.123,.22,.19,.117,.032);
  box(fabric,'walnut',-.202,.925,.154,.229,.093,.103,.022);
  ball(fabric,'gold',-.202,.901,.206,.022,.022,.011);
  ball(head,skin,0,0,0,.197,.225,.19,24);
  ball(head,hair,0,.039,-.042,.222,.229,.207,24);
  for(let i=0;i<7;i++){
    const a=(i-3)*.414;
    const f=ball(head,hair,sin(a)*.177,.139-.093*(i===0||i===6),cos(a)*.126,.068,.106,.068,12);
    f.rotation.z=-.52;
  }
  for(const s of [-1,1]){
    ball(head,skin,s*.189,0,.019,.036,.059,.042);
    ball(head,'#321f34',s*.071,-.021,.175,.018,.027,.011);
    ball(head,lit('#fff3c6',1.34),s*.069,-.015,.187,.005);
    ball(head,'#ff987e',s*.112,-.056,.153,.029,.013,.008);
    ring(head,'antique',s*.077,-.009,.179,.057,.006);
  }
  curve(head,'#98454b',[[-.027,-.085,.175],[0,-.096,.174],[.027,-.085,.175]],.005,6);
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const arm=group(body,s*.215,1.229,0),leg=group(body,s*.103,.726,0);
    arms.push(arm);legs.push(leg);
    bar(arm,coat,[0,0,0],[s*.052,-.41,.015],.088,.067);
    ball(arm,coat,0,0,0,.089);
    cyl(arm,'gold',s*.052,-.396,.016,.068,.024);
    ball(arm,skin,s*.056,-.475,.024,.063,.093,.067);
    cyl(leg,pants,0,-.275,0,.09,.569,.068);
    cyl(leg,'walnut',0,-.53,0,.092,.216,.085);
    ball(leg,'walnut',0,-.644,.046,.093,.087,.159);
    cyl(leg,'oak',0,-.449,0,.093,.047,.097);
    batch(arm);batch(leg);
  }
  batch(head);batch(fabric);noCast(root);
  const slip=group(arms[0],-.047,-.551,.073);
  box(slip,'sheet',0,0,0,.238,.132,.007);
  box(slip,'marine',0,0,.007,.146,.042,.005);
  slip.visible=false;
  if(spectral){
    root.traverse(n=>{
      if(!n.isMesh)return;
      n.material=n.material.clone();n.material.transparent=true;n.material.opacity=.781;
      if(n.material.emissive){n.material.emissive.set('#30b6cf');n.material.emissiveIntensity=.31;}
    });
    glow(root,0,.977,0,2.21,'#4cddff',.322);
  }
  return {root,head,arms,legs,slip,pose(t,{wave=0,reach=0,step=0,ticket=false}={}){
    body.position.y=.008*sin(t*2.35);
    head.rotation.y=sin(t*1.11)*.067;head.rotation.x=.035*cos(t*1.7);
    arms[0].rotation.x=-1.36*reach-.47*step;
    arms[1].rotation.x=-.213*wave+.47*step;
    arms[1].rotation.z=(2.386+.333*sin(t*5))*wave;
    for(let j=0;j<2;j++)legs[j].rotation.x=step*(j?-.538:.538);
    slip.visible=ticket;
  }};
}
export function blackCat(parent){
  const root=group(parent),face=group(root,0,.475,.057);
  const coal='#1c2035',silk='#353552',paws=[],eyes=[];
  ball(root,coal,0,.219,0,.183,.266,.179,16);
  ball(face,coal,0,0,0,.217,.179,.17,22);
  for(const side of [-1,1]){
    cyl(face,coal,.138*side,.137,.008,.007,.217,.099,4).rotation.z=-side*.2;
    cyl(face,'#b86f79',.139*side,.148,.051,.001,.129,.063,4).rotation.z=-side*.2;
    paws.push(ball(root,coal,side*.095,.064,.109,.083,.065,.144));
    const eye=group(face,.084*side,.017,.148);eyes.push(eye);
    ball(eye,lit('#ffe060',1.43),0,0,0,.043,.048,.018,14);
    ball(eye,'ink',0,.006,.018,.012,.036,.007);
    ball(eye,lit('#ffefcf',1.56),-.011,.024,.022,.007);
    eye.traverse(o=>{if(o.isMesh)o.userData.noBatch=true;});
    for(let j=0;j<3;j++)bar(face,'#c6b6cc',[side*.058,-.054,.139],[side*.257,-.079+.036*j,.126],.003,.0019,5);
  }
  ball(face,'#fab3a2',0,-.036,.164,.018,.014,.019);
  ring(root,'#c55438',0,.332,0,.167,.023,PI/2);
  ball(root,'gold',0,.302,.181,.041);
  const tail=group(root,.098,.09,-.097);
  curve(tail,silk,[[0,0,0],[.239,.024,0],[.257,.271,-.012],[.329,.302,.033]],.038,16);
  batch(face);noCast(root);
  return {root,tick(t,sleep=0,scared=0,inspect=0){
    tail.rotation.x=.391*sin(t*1.442)*(1-sleep)+.85*scared;
    face.rotation.z=sin(t*1.803)*.126+.246*inspect;
    face.rotation.y=.315*sin(.89*t)*(1-sleep);
    face.rotation.x=.34*sleep-.19*inspect;
    face.position.y=.475-.131*sleep-.054*scared+.008*sin(t*3);
    face.position.x=.023*scared*sin(t*31);
    eyes.forEach(e=>e.scale.y=1-.94*sleep);
    paws[0].position.y=.064+.115*inspect*(1-sleep);
    paws[0].position.z=.109+.173*sleep;
    paws[0].rotation.x=.487*inspect*(1-sleep);
  }};
}

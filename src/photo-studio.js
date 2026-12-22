import {group,box,plane,tex,lit,bar,ball,PI,glow,cyl} from './geometry.js';
import {click} from './quest.js';
import {sheet} from './folio-world.js';

function inspect(g){
  const status=g.state.leaf.portrait||0;
  g.audio.play('page');
  sheet(g,'晴日照相馆　 /　第二次快门',`
    <button id="turnPrint" class="portrait-paper" aria-label="翻看照片" aria-pressed="false">
      <img alt="小满看着镜头，爸爸却在看她。">
      <span class="script"></span>
    </button>
    <footer><i id="photoCaption">两个人，只有一个人看镜头。</i>
    <button class="golden" id="reversePrint">看背面</button></footer>`,find=>{
    const print=find('#turnPrint'),button=find('#reversePrint');
    find('img').src=tex.proofphoto.image.src;
    find('.script').textContent=status===2?'重拍一次。\n她说我没看前面。\n\n九月一日　·　林':'';
    let flip=false;
    const turn=()=>{
      if(flip&&!status&&!g.state.leaf.rain&&!g.state.leaf.map){
        g.change('hangPrint');g.audio.play('place');g.closeActivity();return;
      }
      flip=!flip;
      g.audio.play('page');
      print.setAttribute('aria-pressed',String(flip));
      find('#photoCaption').textContent=flip?
        status===2?'铅笔字又看得清了。':'背面好像有几行压痕。':'两个人，只有一个人看镜头。';
      button.textContent=flip&&!status&&!g.state.leaf.rain&&!g.state.leaf.map?'挂到屋檐外':flip?'看正面':'看背面';
    };
    print.onclick=button.onclick=turn;
    return {key(e){if(!e.repeat&&['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();turn();}}};
  },'portrait-sheet');
}

// A side story in the old studio. Its state never appears in the hint system
// and doesn't participate in bridge or chapter gating.
export function photoStudio(w,q){
  const rack=group(w.statics,4.428,0,6.493,-1.09);
  for(const s of [-1,1]){
    bar(rack,'cherry',[s*.33,0,.13],[s*.22,1.652,-.163],.027);
    bar(rack,'walnut',[s*.33,0,-.269],[s*.22,1.652,-.163],.026);
    ball(rack,'gold',s*.22,1.67,-.163,.054);
  }
  box(rack,'walnut',0,1.177,-.051,.822,.694,.055,.023).rotation.x=-.164;
  box(rack,'gold',0,.824,.027,.911,.055,.126,.018);
  // A real bellows camera on the shelf to the left of the contact print.
  const camera=group(w.statics,4.912,.667,4.056,-1.122);
  for(let i=0;i<3;i++){
    const t=i*PI*2/3;
    bar(camera,'walnut',[Math.sin(t)*.286,-.347,Math.cos(t)*.286],[0,.66,0],.039,.022);
  }
  box(camera,'walnut',0,.714,0,.522,.054,.593);
  box(camera,'cherry',0,.973,-.22,.534,.479,.098);
  for(let j=0;j<9;j++)box(camera,j%2?'ink':'darkMetal',0,.974,-.157+j*.044,.441-.013*j,.39-j*.009,.037);
  box(camera,'gold',0,.974,.207,.321,.337,.078);
  for(const [z,r,c] of [[.288,.127,'antique'],[.35,.141,'gold'],[.375,.111,'ink']]){
    cyl(camera,c,0,.986,z,r,.048).rotation.x=PI/2;
  }
  const print=group(w.scene);
  box(print,'sheet',0,0,-.011,.677,.49,.021);
  plane(print,lit('#fff8e6',1.18,{map:tex.proofphoto}),0,.009,.001,.625,.418);
  box(print,'oak',-.018,.245,.023,.051,.142,.05).rotation.z=.149;
  glow(print,0,.038,.11,.993,'#ffbc71',.146);
  w.circle(4.427,6.493,.325);
  const apply=s=>{
    print.position.set(4.428-(s.leaf.portrait?.288:0),1.189,6.492);
    print.rotation.set(-.156,-1.09,s.leaf.portrait?-.086:0,'YXZ');
  };
  q.resets.push(apply);
  q.bind('portrait',[4.364,1.26,6.521],[.746,.937,.816,2.242],click('翻看合影'),g=>{
    inspect(g);
  });
  w.updates.push((t,dt,s)=>{if(s?.leaf)apply(s);});
}

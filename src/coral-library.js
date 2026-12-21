import * as T from 'three';
import {PI,TAU,V,tex,group,mesh,box,bar,ball,cyl,ring,lathe,star,glow,lit,mat,curve,batch,noCast,plane,shade} from './geometry.js';
import {airVolume,conchPort,passage,porcelain,fire,aqua,indigo,lagoon} from './sea-world.js';
import {sea,cleared,dictionary,unlockedWord,looseWord} from './sea-progress.js';
import {hand,click} from './quest.js';
import {track,note,gameLine,inscription,painted} from './scenery.js';
import {seeded,damp,range} from './motion.js';
import {voyage} from './paper-voyage.js';
import {seaLedger,passageBook} from './sea-pages.js';
import {blackCat} from './travelers.js';
import {floatingCargo} from './floating-cargo.js';

const fills=['#397864','#307197','#96596e','#aa4f30','#695992'];
const colors=['#62ffa2','#8cd9ff','#ffb4e7','#ff9a54','#efc8ff'];
const {cos,sin,abs,hypot}=Math;
function cover(parent,m){
  box(parent,m,0,0,0,.387,.572,.138,.014);
  box(parent,'sheet',.008,0,0,.37,.54,.118);
  for(const j of [-1,1]){
    box(parent,m,0,0,j*.067,.387,.572,.019);
    box(parent,'antique',0,0,j*.078,.302,.472,.011);
    box(parent,m,0,0,j*.085,.286,.451,.009);
    star(parent,'gold',0,0,j*.098,.099,.47,6);
  }
  box(parent,m,-.18,0,0,.054,.562,.133,.013);
}
function shelves(w){
  const p=w.statics,R=seeded(389),books=[];
  for(const side of [-1,1])for(let k=-2;k<=2;k++){
    const g=group(p,side*6.488,0,3.49*k,-side*PI/2);
    w.solid(side*6.46,3.49*k,.744,3.254);
    box(g,'walnut',0,3.159,-.264,3.16,6.29,.158);
    for(const k of [-1,1]){
      box(g,'cherry',k*1.568,3.107,0,.156,6.19,.697);
      cyl(g,'gold',k*1.568,3.026,.352,.042,6.054);
    }
    for(let j=0;j<8;j++){
      const y=j*.783+.24;
      box(g,'oak',0,y,0,3.168,.082,.65);
      box(g,'antique',0,y,.346,3.168,.048,.029);
      let x=-1.433;
      while(x<1.27){
        const width=.138+R()*.164,h=.376+.292*R();
        const b=group(g,x+width/2,y+.052,.091);
        const ink=fills[Math.floor(R()*fills.length)];
        box(b,ink,0,h*.5,0,width,h,.423);
        const m=R()>.524?'gold':'antique';
        box(b,m,0,h*.8,.213,width*.835,.022,.011);
        box(b,m,0,h*.183,.213,width*.835,.019,.011);
        if(R()>.78)box(b,'sheet',0,h*.541,.214,width*.444,.154,.015);
        x+=width+.019;
      }
    }
    for(const [y,s] of [[6.06,.14],[6.235,.056],[6.319,.091]])box(g,'gold',0,y,0,3.395,s,.854);
    star(g,fire,0,6.832,.06,.44,.44,6);
    ring(g,'antique',0,6.832,0,.536,.029);
  }
  for(let i=0;i<23;i++){
    const book=group(w.scene);cover(book,fills[i%5]);
    book.scale.setScalar(.676+R()*.83);
    const side=i%2?1:-1,k=.832+i*4.178;
    books.push({book,x:side*(2.65+R()*2.929),y:1.685+R()*5.98,z:-5.676+R()*11.48,k});
    batch(book);noCast(book);
  }
  return books;
}
function floatingWord(parent,i){
  const p=group(parent),color=colors[i],v=lit(color,1.11),body=group(p);
  const finish=mat(fills[i],{emissive:fills[i],emissiveIntensity:.392,roughness:.337,metalness:.116});
  ball(body,finish,0,0,0,.783,.351,.217,22);
  const tail=group(p,-.626,0,0);
  for(const sign of [-1,1]){
    ball(tail,v,-.223,.127*sign,0,.278,.088,.04,11).rotation.z=-sign*.641;
    ball(tail,finish,-.191,.102*sign,.031,.217,.046,.037,11).rotation.z=-sign*.641;
    ball(body,v,-.147,.286*sign,0,.232,.069,.047).rotation.z=.459*sign;
    curve(body,v,Array.from({length:9},(_,j)=>{
      const a=(j+1)*PI/10;
      return [.682*cos(a),.285*sin(a)*sign,.089];
    }),.011,16);
  }
  inscription(body,dictionary[i],-.057,0,.223,.897,.396,0,{paper:null,ink:'#fff4cd',border:false});
  for(let j=0;j<3;j++){
    ball(body,v,-.568,.078*(j-1),.157,.019);
    ball(body,v,.398,.078*(j-1),.195,.014);
  }
  ball(body,'gold',.576,.067,.137,.08,.08,.033);
  ball(body,'#052339',.578,.072,.151,.06,.06,.028);
  ball(body,fire,.597,.086,.181,.016);
  curve(body,'#ffe396',[[.68,-.063,.104],[.733,-.052,.078],[.761,-.033,.049]],.009,9);
  glow(body,0,0,-.178,1.824,color,.299);
  batch(body);batch(tail);noCast(p);
  p.userData.swim=t=>{tail.rotation.y=.61*sin(t*4.235+i);tail.rotation.z=.217*sin(t*2.619+i);};
  return p;
}
function bed(parent){
  const g=group(parent,3.921,.031,-2.742,-.36);
  box(g,'walnut',0,.343,0,2.187,.287,3.411,.034);
  box(g,'cherry',0,.771,-1.57,2.296,1.611,.184,.086);
  box(g,'sheet',0,.621,0,2.155,.329,3.237,.133);
  box(g,'marine',0,.822,.461,2.238,.233,2.387,.121);
  for(let i=-3;i<=3;i++)box(g,'gold',i*.285,.942,.384,.017,.012,2.115);
  box(g,'sheet',0,.931,-.478,2.193,.176,.376,.063);
  for(const i of [-1,1]){
    box(g,'ivory',.51*i,.888,-1.111,.954,.277,.568,.124);
    for(const j of [-1,1]){
      cyl(g,'cherry',1.064*i,1.314,1.586*j,.058,2.641,.073,13);
      ball(g,'gold',1.064*i,2.684,1.586*j,.103,.139,.103);
    }
  }
  box(g,'teal',0,2.681,0,2.319,.141,3.403,.069);
  for(const i of [-1,1])for(let j=0;j<3;j++){
    curve(g,'#e1c58d',[[i*1.097,2.632,-1.56+j*1.04],[i*1.078,2.269,-1.04+j*1.04],[i*1.097,2.632,-.52+j*1.04]],.035);
  }
  batch(g);noCast(g);
  return g;
}

export function coralLibrary(q,textures){
  const w=q.w,p=w.statics;
  const air=airVolume(q,'stacks',0,0,6.638,8.496,8.771);
  floatingCargo(q,air,-4.772,.136,4.572,6);
  floatingCargo(q,air,3.927,4.906,3.461,5);
  conchPort(q,'stacks',-3.378,0,4.37,'书库水闸',a=>a.air?a.ink===1?'气泡破了！在这片天空下，轻轻一跳就能跃过书架。':'书又有了重量。试试改写大海上方的那片天空。':a.ink===3?'海水回来了。书页上的火焰冒出了白色的雾。':'书重新浮在水里。',.526);
  w.circle(-3.378,4.37,.431);
  passage(q,'court',0,0,8.861,PI);
  const books=shelves(w),R=seeded(268);
  for(let i=0;i<4;i++){
    const g=group(p,0,7.391,-6.81+i*4.388);
    for(const r of [6.363,6.526,6.697]){
      const arc=ring(g,r>6.46?'gold':indigo,0,0,0,r,r>6.46?.041:.252,0,0,PI,41);
      arc.scale.y=.493;
    }
    for(let j=-4;j<=4;j++){
      const height=10.513-j*j*.074;
      bar(g,'antique',[j*1.263,height-7.391,0],[j*1.263,-.433-.511*cos(j),0],.018);
      ball(g,fire,j*1.263,-.411-.511*cos(j),0,.103,.215,.103);
    }
  }
  // A two-page sentence, readable from the aisle. Each word changes the
  // physical scene. Released words stay loose even after another edit.
  const mark=seaLedger(w,fills);
  w.solid(0,-2.264,4.363,.69);
  q.bind('folio',[0,1.777,-2.11],[4.373,2.097,.686,3.474],s=>sea(s).word!==-1?hand('填入「'+dictionary[sea(s).word]+'」'):click('读未完的句子'),g=>{
    const a=sea(g.state),n=a.word;
    if(g.change('write')){
      g.audio.play('unfold');
      const effects=['树根托起了积满灰尘的灯。火焰从灯芯里游了出来。',a.air?'天空让一切都变得很轻。我好像也能跳上去了。':'书堆浮了起来。一个词被困在高处的气泡里。','我的床？枕头底下露出一角金色的东西。',a.air?'火焰烧得很安静。它还在等一场大雨。':'火在水里变成了蒸汽。雾里有两个字，正在往上游。',a.bookmark?'金色书签摊开了。故事的尽头就在书后的那一页。':'书页粘在一起了。画里有人把一枚书签藏在枕头下。'];
      gameLine(g,'小船穿过了大海，最终抵达了'+dictionary[n]+'。',effects[n],6.31);
    }else gameLine(g,'潮汐航记',a.ink<0?'小船穿过了大海，最终抵达了________。空白的纸上，留着一排小鱼的鳞片。':'小船穿过了大海，最终抵达了'+dictionary[a.ink]+'。'+(cleared(a)?'一枚小小的船锚印在了页脚。':'句子还能改写。'));
  });
  const tree=group(w.scene,-3.857,0,-3.564);
  for(let i=0;i<6;i++){
    const points=Array.from({length:12},(_,j)=>{
      const a=i*1.051+j*.53;
      return [(.23+j*.086)*sin(a),.59*j,(.23+j*.083)*cos(a)];
    });
    curve(tree,i%2?'#3c936b':'#71ad5b',points,.082,31);
    for(let j=2;j<12;j++){
      const [x,y,z]=points[j],k=group(tree,x,y,z,j*.621);
      ball(k,i%2?'#81cc72':'#398e68',.188,0,.101,.357,.106,.164,8).rotation.z=.627;
      if(j%3===0)ball(k,fire,0,.167,0,.08);
    }
  }
  batch(tree);noCast(tree);
  const chest=group(w.scene,3.248,0,2.109);
  const cork=ball(w.scene,lit('#7ff2ff',1.09,{transparent:true,opacity:.153,depthWrite:false}),0,0,0,1.119,.739,.717,24);
  const hoop=ring(w.scene,'gold',0,0,0,.765,.013);hoop.scale.x=1.462;
  for(let i=0;i<5;i++){
    const atlas=group(chest,0,.164+i*.286,0,.25*sin(i*2.16));
    box(atlas,'sheet',0,0,0,1.63,.226,1.161);
    for(let j of [-1,1])box(atlas,fills[i],0,j*.129,0,1.71,.052,1.212,.019);
    box(atlas,fills[i],0,0,.597,1.69,.271,.047,.023);
    inscription(atlas,['夜航图','杂  录','藏  书','白昼志','睡梦集'][i],0,.014,.621,.692,.194);
  }
  batch(chest);noCast(chest);
  const berth=bed(w.scene),cat=blackCat(berth);
  cat.root.position.set(-.372,.946,.431);
  const bookmark=group(berth,.18,1.153,-.862);
  box(bookmark,'gold',0,0,0,.269,.034,.641);
  star(bookmark,fire,0,.174,.226,.158,.339,6);
  glow(bookmark,0,.186,0,.915,'#ffdc6a',.621);
  const at=berth.localToWorld(V(.18,1.273,-.797));
  q.bind('bedmark',at.toArray(),[1.333,.936,1.427,3.671],hand('取出枕边的书签'),g=>{
    if(g.change('bookmark')){
      g.audio.play('take');gameLine(g,'金色书签','我想起来了。小时候，我总把书翻到小船靠岸的那一页。');
    }
  },s=>sea(s).ink===2&&!sea(s).bookmark);
  const steam=Array.from({length:48},(_,i)=>{
    const dot=ball(w.scene,lit(i%4?'#c0f7ff':'#ffc183',1.295,{transparent:true,opacity:.38,depthWrite:false}),0,0,0,.071,.071,.071,7);
    return {dot,seed:R(),x:R()-.5};
  });
  const home=[[-3.263,2.13,1.1],[3.548,3.441,.49],[3.14,6.707,2.062],[-3.813,4.118,-3.037],[.293,6.121,-4.924]];
  const words=home.map(([x,y,z],i)=>{
    const fish=floatingWord(w.scene,i),id='word'+i;
    q.labels.set(id,dictionary[i]);
    const item=q.bind(id,[x,y,z],[1.824,1.003,1.194,3.641],s=>looseWord(sea(s),i)?hand('捉住「'+dictionary[i]+'」'):click('查看封住的词'),g=>{
      if(!looseWord(sea(g.state),i)){
        return gameLine(g,'封在气泡里的词',sea(g.state).ink!==1?'它需要一片天空才能自由。':'气泡里有一个小小的晴天。只有离开海水，气泡才会破。');
      }
      if(i===2&&!(sea(g.state).story&4)&&air.water>.187)return note(g,'气泡正在变薄，等一等。');
      if(g.change({type:'fishWord',i})){g.audio.play('take');note(g,'词语跳进了掌心　·　'+dictionary[i]);}
    },s=>{const a=sea(s);return !cleared(a)&&a.ink!==i&&a.word!==i&&unlockedWord(a,i);});
    if(i===2)q.both(id);
    return {fish,item};
  });
  const gateway=passageBook(w);
  const open=a=>a.ink===4&&a.bookmark&&!cleared(a);
  q.bind('storybook',[0,1.548,-6.064],[4.244,2.812,.874,3.625],click('走进画中的海'),g=>g.showActivity(voyage(g)),s=>open(sea(s)));
  q.frames.push((g,dt)=>{
    const {cam,time:t,state:s}=g,a=sea(s);
    mark(a.ink);
    const high=a.ink===1,grew=!!(a.story&1);
    tree.visible=grew;tree.scale.y=damp(tree.scale.y,grew?1:.012,2.42,dt);
    chest.position.y=damp(chest.position.y,a.story&2?3.755:.016,1.697,dt);
    cork.visible=hoop.visible=!!(a.story&2)&&(!looseWord(a,2)||air.water>.187)&&!(a.story&4)&&a.word!==2;
    gateway.visible=open(a);berth.visible=a.ink===2;bookmark.visible=!a.bookmark;cat.tick(t);
    books.forEach(({book,x,y,z,k})=>{
      const h=high?7.36+.34*sin(t+k):.316+air.water*(y-.354+.31*sin(t*.754+k));
      book.position.set(x+.226*cos(k+t*.676),damp(book.position.y,h,2.7,dt),z+.316*sin(t*.327+k));
      book.rotation.set(high?PI:sin(k+t*.464)*air.water,k+.33*t,high?sin(k+t):cos(k+t*.61)*.364);
    });
    words.forEach(({fish,item},i)=>{
      const carry=a.word===i;
      fish.userData.swim(t);
      fish.visible=!cleared(a)&&unlockedWord(a,i)&&a.ink!==i;
      if(!fish.visible)return;
      if(carry){
        fish.position.set(.168,-.089,-.271).applyQuaternion(cam.quaternion).add(cam.position);
        fish.quaternion.copy(cam.quaternion);fish.rotateY(-.329);fish.scale.setScalar(.086);
      }else{
        const [x,y,z]=home[i];
        fish.position.set(x+.462*sin(t*.679+i),1.314+(y-1.314)*(i===2&&!(a.story&4)?1:air.water)+.178*cos(t*1.02+i*.72),z+.463*sin(t*.742+i));
        fish.lookAt(cam.position);fish.rotateY(.067*cos(2.32*t+i));fish.scale.setScalar(1);
        track(item,...fish.position.toArray());
        if(i===2){cork.position.copy(item.pos);hoop.position.copy(item.pos);hoop.lookAt(cam.position);hoop.rotation.z=.123*sin(2*t);}
      }
    });
    for(const {dot,x,seed} of steam){
      dot.visible=a.ink===3;
      if(dot.visible){
        const f=(seed+t*.359)%1;
        dot.position.set(.62*x+.227*sin(t+12*seed),2.61+f*(a.air?1.12:3.679),-2.59-f*1.746);
        dot.scale.setScalar(.015+.133*sin(f*PI));dot.material.color.set(a.air?'#ff8a2e':'#b8feff');
      }
    }
  });
  q.target=(id,a,g,help)=>{
    if(id!=='words')return id;
    if(help&&a.ink===1&&!a.air&&!(a.story&4))return 'stacks';
    if(!help&&a.ink<0)return 'folio';
    if(!help)return '';
    if((a.story&2)&&!(a.story&4)&&a.ink!==1)return 'word1';
    return 'word'+(!(a.story&1)?0:!(a.story&2)?1:!a.bookmark?2:!(a.story&8)?3:4);
  };
  q.clue=(a,n)=>cleared(a)?'小船靠岸了。回王庭去吧。':a.word>=0?'把手里的词送到敞开的书上。按 E 可以再改写一次。':
    open(a)?'游到书桌后面，走进翻开的画册。':a.ink===2&&!a.bookmark?'枕边的书签闪着金光，别把它留在梦里。':
    a.ink===3&&a.air?'火焰遇水，才能在雾里写字。用铜环收回空气。':
    a.ink===1&&!(a.story&4)?a.air?'在右侧书堆上方，按空格轻轻一跳。半空中对准「卧室」按 E。':'把空气送进书库，气泡就会破掉。写进书里的天空能让你跳得很高。':
    !(a.story&1)?'会游动的词也能拿在手里。试试让小船先抵达森林。':
    !(a.story&2)?'把「天空」写进去。厚书也许就能飞起来。':
    !(a.story&4)&&a.ink!==1?'把「天空」再写进书里，让「卧室」松绑。':!a.bookmark?'「卧室」可以让丢失的书签回到你身边。':!(a.story&8)?'去树枝之间找「火焰」，在水中把它写进书里。':
    '真正的目的地藏在天花板下方。按住空格，上浮捉住「彼岸」。';
}

import {pathError,recordError,pageError,testimony} from './reconstruction.js';

// Each new page owns a small, serializable puzzle state. The previous sea ticket
// is retained, including old saves already aboard the last train.
export const lateAreas=['harbour','theatre','snow','press','dawn'];
export function firstLeaf(area){
  switch(area){
    case 'harbour':return {rain:false,lock:false,cart:false,left:true,right:true,umbrella:'hook',map:false};
    case 'theatre':return {wish:false,paper:false,copy:false,girl:'stage',seam:false,cut:false};
    case 'snow':return {rows:0,records:0,quiet:false,screen:false,lit:false};
    case 'press':return {proof:false,negative:true,picked:0,quotes:0,heard:false,signed:false,pen:false,authors:false,bookmark:false,window:false};
    case 'dawn':return {shared:false,finished:false};
  }
}
export function enterPage(s,area){return {...s,area,leaf:firstLeaf(area)}}
const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
export const crossing=a=>a.left&&a.right;
export const inRain=a=>crossing(a)&&a.rain;
export const versions=[
  ['前排 · 海浪',testimony[0][1]],
  ['中排 · 过道',testimony[1][1]],
  ['后排 · 售票',testimony[2][1]]
];
// Bit 0 is the front row. Moving away from the stage, the first turned
// row breaks the chain. Only the last uninterrupted bird reads its own paper.
export function speaker(rows){
  for(let i=0;i<3;i++)if(rows&(1<<i))return i-1;
  return 2;
}
export const cutoutPaths={
  girl:'M-6 -88Q-20 -86 -23 -101Q-17 -101 -16 -112Q-4 -128 11 -119Q25 -113 18 -98L22 -94Q20 -87 7 -87L12 -83L20 -80L34 -49L25 -43L19 -55L29 -24L14 -23L14 -7L20 -3L20 0H3L2 -23H-3L-4 0H-19L-18 -5L-12 -8L-12 -23L-29 -24L-19 -55L-26 -43L-34 -50L-20 -81Z',
  ticket:'M-34 0V-120H19L34-105V0Z M-14-90a5 4.4 0 1 0 10 0a5 4.4 0 1 0-10 0 M-17-98a2 3 0 1 0 4 0a2 3 0 1 0-4 0 M-10-102a2 3 0 1 0 4 0a2 3 0 1 0-4 0 M-3-98a2 3 0 1 0 4 0a2 3 0 1 0-4 0',
  key:'M-4-25V-76A20 20 0 1 1 5-76V-12H-25V-24Z M-9-94a10 10 0 1 0 20 0a10 10 0 1 0-20 0',
  book:'M0-82 Q-24-94-52-80V-9 Q-26-22 0-5Q26-22 52-9V-80Q24-94 0-82Z'
};
export function fitsShadow(door,op){
  return op?.prop===(door?'ticket':'girl')&&op.spin===(door?1:0)&&
    Number.isFinite(op.x)&&Math.abs(op.x-(door?38:62))<=3.5&&
    Number.isFinite(op.scale)&&Math.abs(op.scale-(door?80:34))<=4.5;
}
export function validLeaf(s){
  if(!lateAreas.includes(s.area))return s.leaf===undefined;
  if(!s.sea?.finished||s.sea.zone!=='depth'||!s.leaf||!s.vault)return false;
  const a=s.leaf,def=firstLeaf(s.area);
  if(Object.keys(def).some(k=>typeof a[k]!==typeof def[k]))return false;
  switch(s.area){
    case 'harbour':
      return (a.portrait===undefined||a.portrait===1&&!a.rain||a.portrait===2)&&
        ['hand','hook','lock','left','right'].includes(a.umbrella)&&
        (!a.cart||a.lock&&!a.rain)&&(!a.map||inRain(a)&&a.umbrella==='hand');
    case 'theatre':return ['stage','hand','seat'].includes(a.girl)&&(!a.copy||a.paper&&a.wish)&&
      (a.girl==='stage'||a.copy)&&(!a.seam||a.girl==='seat')&&(!a.cut||a.seam);
    case 'snow':return integer(a.rows,7)&&integer(a.records,7)&&(!a.quiet||a.rows===7&&a.records===7)&&(!a.screen||a.quiet)&&(!a.lit||a.screen);
    case 'press':return integer(a.picked,3)&&integer(a.quotes,3)&&(a.quotes&~a.picked)===0&&
      (a.proof||!a.picked&&a.negative)&&(!a.heard||a.quotes===3)&&(!a.signed||a.heard)&&(!a.pen||a.signed)&&
      (!a.authors||a.pen)&&(!a.bookmark||a.authors)&&(!a.window||a.bookmark);
    case 'dawn':return (!a.finished||a.shared)&&
      [a.screening,a.projecting,a.interview].every(v=>v===undefined||typeof v==='boolean')&&
      (a.interview===undefined||a.shared)&&
      (!a.screening||a.shared)&&(!a.projecting||a.screening);
  }
  return false;
}
export function leafStep(s,op){
  const a=s.leaf;
  const patch=p=>({...s,leaf:{...a,...p}});
  if(s.area==='harbour'){
    if(op==='birdFlight'&&a.map)return enterPage(s,'theatre');
    if(a.map)return s;
    if(op==='hangPrint'&&!a.portrait&&!a.rain)return patch({portrait:1});
    if(op==='ringWeather'){
      const rain=!a.rain;
      // Sample shade before removing the day market. A sheltered axle keeps
      // its exact pose until the next bell, even after the umbrella moves.
      return patch({...(a.portrait===1?{portrait:2}:{}),rain,cart:false,lock:a.umbrella==='lock'?a.lock:rain,
        left:a.umbrella==='left'?a.left:!rain,right:a.umbrella==='right'||a.cart?a.right:!rain});
    }
    if(op==='yellow'&&a.umbrella!=='hand')return patch({umbrella:'hand'});
    if(['lock','left','right'].includes(op)&&(a.umbrella==='hand'||op===a.umbrella))
      return patch({umbrella:op===a.umbrella?'hand':op});
    if(op==='rollCart'&&!a.rain&&a.lock)return patch({cart:!a.cart});
    if(op?.type==='trace'&&inRain(a)&&a.umbrella==='hand'&&!pathError(op.path))return patch({map:true});
  }
  if(s.area==='theatre'){
    if(op==='meetGirl'&&!a.wish)return patch({wish:true});
    if(op==='program'&&!a.paper)return patch({paper:true});
    if(op?.type==='trim'&&a.paper&&a.wish){
      if(!a.copy&&fitsShadow(false,op))return patch({copy:true});
      if(a.seam&&!a.cut&&fitsShadow(true,op))return patch({cut:true});
    }
    if(op==='liftGirl'&&a.copy&&a.girl==='stage')return patch({girl:'hand'});
    if(op==='audience'&&a.girl==='hand')return patch({girl:'seat'});
    if(op==='hem'&&a.girl==='seat'&&!a.seam)return patch({seam:true});
    if(op==='throughCut'&&a.cut)return enterPage(s,'snow');
  }
  if(s.area==='snow'){
    if(op?.type==='pivot'&&integer(op.i,2)&&!a.quiet)return patch({rows:a.rows^(1<<op.i)});
    if(op==='listenRow'&&!a.quiet){
      const i=speaker(a.rows);
      if(i>=0&&!(a.records&(1<<i)))return patch({records:a.records|(1<<i)});
      if(a.rows===7&&a.records===7)return patch({quiet:true});
    }
    if(op==='blockLight'&&a.quiet&&!a.screen)return patch({screen:true});
    if(op?.type==='redInk'&&a.screen&&!a.lit&&!recordError(op.order,op.edits))return patch({lit:true});
    if(op==='printHall'&&a.lit)return enterPage(s,'press');
  }
  if(s.area==='press'){
    if(op==='lookProof'&&!a.proof)return patch({proof:true});
    if(!a.proof)return s;
    if(op==='not'&&!a.picked)return patch({negative:!a.negative});
    if(op?.type==='unquote'&&(op.bit===1||op.bit===2)&&!(a.picked&op.bit))return patch({picked:a.picked|op.bit});
    if(op==='connect'&&a.picked!==a.quotes)return patch({quotes:a.picked});
    if(op==='confidence'&&a.quotes===3&&!a.heard)return patch({heard:true});
    if(op?.type==='sign'&&a.heard&&!a.signed&&!pageError(op.bins))return patch({signed:true});
    if(op==='offerPen'&&a.signed&&!a.pen)return patch({pen:true});
    if(op==='turnSign'&&a.pen&&!a.authors)return patch({authors:true});
    if(op==='keepView'&&a.authors&&!a.bookmark)return patch({bookmark:true});
    if(op==='secondWindow'&&a.bookmark&&!a.window)return patch({window:true});
    if(op==='morning'&&a.window)return enterPage(s,'dawn');
  }
  if(s.area==='dawn'){
    if(op==='slice'&&!a.shared)return patch({shared:true});
    if(op?.type==='splice'&&a.shared&&(!a.screening||a.finished)&&typeof op.interview==='boolean'&&op.interview!==a.interview)
      return patch({interview:op.interview});
    if(op==='cinema'&&a.shared&&!a.screening)return patch({screening:true,projecting:false});
    if(op==='backDesk'&&a.screening)return patch({screening:false,projecting:false});
    if(op==='project'&&a.screening&&!a.projecting)return patch({projecting:true});
    if(op==='curtain'&&a.projecting&&!a.finished)return patch({finished:true});
  }
  return s;
}
export function nextGoal(s){
  const a=s.leaf;
  if(s.area==='harbour'){
    if(a.map)return ['foldedBird','跟随节目单折成的鸟'];
    if(inRain(a))return a.umbrella==='hand'?['bench','去候车长椅，看看当年的路']:['yellow','带上黄伞去车站'];
    if(a.umbrella==='hook')return ['yellow','在雨夜走到对岸的长椅'];
    if(a.rain)return a.umbrella==='lock'&&a.lock?['weather','想办法保住空着的锁扣']:['hitch','怎样让桥在雨夜也能通行？'];
    if(!a.lock)return ['weather','找出晴天和雨夜的不同'];
    if(!a.cart)return ['fruit','让两边桥轮都保持落下'];
    return ['weather','让晴天的桥留在雨里'];
  }
  if(s.area==='theatre'){
    if(!a.wish)return ['paperGirl','听听黄雨衣女孩的愿望'];
    if(!a.paper)return ['frontSeat','找材料替她站上舞台'];
    if(!a.copy)return ['spot','怎样才能让舞台认错人？'];
    if(a.girl==='stage')return ['paperGirl','接她下台'];
    if(a.girl==='hand')return ['frontSeat','给她找一把空椅子'];
    if(!a.seam)return ['sideSeam','是谁在替她说话？'];
    if(!a.cut)return ['spot','让侧幕露出一条路'];
    return ['sideSeam','去看大幕背面'];
  }
  if(s.area==='snow'){
    if(!a.quiet)return a.records!==7?['receiver','收录三段声音　'+[1,2,4].filter(v=>a.records&v).length+' / 3']:['receiver','让所有声音都去雪地'];
    if(!a.screen)return ['lens','接住提词灯里残留的光'];
    if(!a.lit)return ['written','把四段录音接起来'];
    return ['printerGate','回到未署名的站台'];
  }
  if(s.area==='press'){
    if(!a.proof)return ['typecase','查看剪辑台上的红叉'];
    if(a.picked!==3)return ['typecase','让录音离开扩音喇叭'];
    if(a.quotes!==3||!a.heard)return ['phone','用听筒听被跳过的几秒'];
    if(!a.signed)return ['signature','接好纸卷和原声'];
    if(!a.pen)return ['pen','两名乘客，一张票'];
    if(!a.authors)return ['signboard','请报幕员也签上名'];
    if(!a.bookmark)return ['seatWord','谁坐靠窗的位子？'];
    if(!a.window)return ['blankWall','再开一扇窗'];
    return ['blankWall','回到早晨'];
  }
  if(a.screening)return a.projecting?['ourSeat',a.finished?'再陪爸爸看一场':'坐到爸爸身边']:['startFilm','在后排的放映台按下播放键'];
  return a.shared?['drawing',a.finished?'再去一次电影院':'看看书桌上的纸筒']:['plate','和爸爸一起吃早饭'];
}
const page=(name,number,chapter,complete)=>({name,number,chapter,complete:s=>complete(s.leaf),goal:nextGoal});
export const paperAreas={
  harbour:page('晴雨长街','04','第 四 关',a=>a.map),
  theatre:page('极光剧院','05','第 五 关',a=>a.cut),
  snow:page('散场以后的雪','06','第 六 关',a=>a.lit),
  press:page('未署名的站台','07','第 七 关',a=>a.window),
  dawn:page('留两个座','尾','尾 声',a=>a.finished)
};

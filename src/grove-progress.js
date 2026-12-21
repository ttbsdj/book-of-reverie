// Persist discoveries and the placement of physical props. Performance,
// eye contact, flight and the moving light are rebuilt on each visit.
const empty=Object.freeze({plank:false,quiet:false,bearing:0,height:0,spark:false,
  lamp:'log',span:false,verse:false,screen:false,shade:0});
export const aligned=v=>v.bearing===3&&v.height===2;
export const grove=s=>!s.grove?empty:s.grove.lamp!==undefined?s.grove:
  {...empty,...s.grove,span:aligned(s.grove)}; // a bridge already built in 0.1.6 stays open
export const connected=s=>!!((s.unsealed&4)||grove(s).span);
export function groveStep(s,a){
  if(!s.feather)return s;
  const v=grove(s);
  const next=delta=>{
    const o={...v,...delta};
    if(o.lamp==='hook'&&aligned(o))o.span=true;
    return {...s,grove:o};
  };
  const release=(k,delta={})=>({...next(delta),unsealed:s.unsealed|(1<<k)});
  switch(a){
    case 'plank':if(!v.plank&&!(s.unsealed&1))return next({plank:true});break;
    case 'mend':if(v.plank&&!(s.unsealed&1))return release(0,{plank:false});break;
    case 'verse':if(!v.verse&&!(s.unsealed&2))return next({verse:true});break;
    case 'screen':if(!(s.unsealed&2))return next({screen:!v.screen});break;
    case 'choir':if(v.verse&&!(s.unsealed&2))return release(1);break;
    case 'sluice':if(s.unsealed&1)return next({quiet:!v.quiet});break;
    case 'shade':if(!(s.unsealed&16))return next({shade:(v.shade+1)%3});break;
    case 'bearing':if(!connected(s))return next({bearing:(v.bearing+1)%5});break;
    case 'height':if(!connected(s))return next({height:(v.height+1)%4});break;
    case 'crossShadow':if(connected(s)&&!(s.unsealed&4))return release(2);break;
    case 'escapeLamp':if(!v.spark&&!(s.unsealed&8))return next({spark:true});break;
    case 'relight':if(v.spark&&!(s.unsealed&8))return release(3,{spark:false});break;
    case 'borrow':if((s.unsealed&8)&&v.lamp==='log')return next({lamp:'hand'});break;
    case 'replaceLamp':if(v.lamp==='hand')return next({lamp:'log'});break;
    case 'hangLamp':if(v.lamp==='hand')return next({lamp:'hook'});break;
    case 'unhook':if(v.lamp==='hook')return next({lamp:'hand'});break;
    case 'scoop':if((s.unsealed&1)&&v.quiet&&v.shade===2&&!(s.unsealed&16))return release(4);break;
  }
  return s;
}
export function validGrove(s){
  if(!s.grove||!s.feather)return false;
  const o=s.grove;
  const legacy=!Object.hasOwn(o,'lamp');
  if(legacy&&['span','verse','screen','shade'].some(k=>Object.hasOwn(o,k)))return false;
  return ['quiet','spark','plank'].every(k=>typeof o[k]==='boolean')
    &&Number.isInteger(o.bearing)&&o.bearing>=0&&o.bearing<5
    &&Number.isInteger(o.height)&&o.height>=0&&o.height<4
    &&!(o.spark&&(s.unsealed&8))&&!(o.plank&&(s.unsealed&1))&&(!o.quiet||!!(s.unsealed&1))
    &&(legacy||(['log','hand','hook'].includes(o.lamp)&&(o.lamp==='log'||!!(s.unsealed&8))
    &&['span','verse','screen'].every(k=>typeof o[k]==='boolean')
    &&(!o.span||aligned(o))&&(!aligned(o)||o.lamp!=='hook'||o.span)
    &&Number.isInteger(o.shade)&&o.shade>=0&&o.shade<3));
}

// Only irreversible discoveries and the two dials live in the save. All
// performance timers, camera angles and animation curves restart on entry.
const empty=Object.freeze({plank:false,quiet:false,bearing:0,height:0,spark:false});
export const grove=s=>s.grove??empty;
export const connected=s=>(s.unsealed&4)!==0 || (grove(s).bearing===3 && grove(s).height===2);
export function groveStep(s,a){
  if(!s.feather)return s;
  const v=grove(s),next=delta=>({...s,grove:{...v,...delta}});
  const release=(k,delta={})=>({...next(delta),unsealed:s.unsealed|(1<<k)});
  switch(a){
    case 'plank':if(!v.plank&&!(s.unsealed&1))return next({plank:true});break;
    case 'mend':if(v.plank&&!(s.unsealed&1))return release(0,{plank:false});break;
    case 'choir':if(!(s.unsealed&2))return release(1);break;
    case 'sluice':if(s.unsealed&1)return next({quiet:!v.quiet});break;
    case 'bearing':if(!connected(s))return next({bearing:(v.bearing+1)%5});break;
    case 'height':if(!connected(s))return next({height:(v.height+1)%4});break;
    case 'crossShadow':if(connected(s)&&!(s.unsealed&4))return release(2);break;
    case 'escapeLamp':if(!v.spark&&!(s.unsealed&8))return next({spark:true});break;
    case 'relight':if(v.spark&&!(s.unsealed&8))return release(3,{spark:false});break;
    case 'scoop':if((s.unsealed&1)&&v.quiet&&!(s.unsealed&16))return release(4);break;
  }
  return s;
}
export function validGrove(s){
  const o=s.grove;
  return !!(s.feather&&o&&['quiet','spark','plank'].every(k=>typeof o[k]==='boolean')
    &&Number.isInteger(o.bearing)&&o.bearing>=0&&o.bearing<5
    &&Number.isInteger(o.height)&&o.height>=0&&o.height<4
    &&!(o.spark&&(s.unsealed&8))&&!(o.plank&&(s.unsealed&1))&&(!o.quiet||(s.unsealed&1)));
}

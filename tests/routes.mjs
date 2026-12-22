export const forge={type:'forge',order:[1,2,3,4,5]};
export const stamp={type:'stampPass',holes:[3,8,9]};
export const trace={type:'trace',path:[0,1,4,6,8]};
export const ink={type:'redInk',order:[2,1,0,3],edits:[2,1,0]};
export const sign={type:'sign',bins:['print','return','keep','print','return','print']};
export const sale=['callClerk','openOffice','wearHat',stamp,'tearPass','clipPass','servePass','ticket'];
export const inspection=['countPair','catchBook','storeBook','validatePass','returnBook'];
export const restoreVoice=i=>[{type:'bottle',i},{type:'giveSound',i}];
export const startShift=[0,1,3,4,5,6].flatMap(restoreVoice);
export const swap=(i,j)=>({type:'swapTones',i,j});
export const playTone=(i,at)=>({type:'playTone',i,at});
export const finishShift=[swap(1,2),...[1,2,3].map(i=>playTone(2,i)),swap(0,1),swap(1,3),playTone(3,3),'claimWhistle',{type:'giveSound',i:2}];
export const enterRail=[...inspection,...startShift,...finishShift,
  'peel','openPlatform','waitTrain','clearGrate','clearSpout','focusLamp','focusLamp',
  {type:'shunt',z:-.914},'liftVerb','fitVerb','rail'];
export const unlocks=[
  ['plank','mend'],['verse','choir'],['borrow','hangLamp','bearing','bearing','bearing','height','height','crossShadow'],
  ['escapeLamp','relight'],['sluice','shade','shade','scoop']
];
export const crystalsInOrder=[0,1,3,2,4].flatMap(i=>[...unlocks[i],'gem'+i]);

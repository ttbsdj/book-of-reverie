export const sale=['callClerk','openOffice','wearHat','stampPass','tearPass','servePass','ticket'];
export const inspection=['countPair','catchBook','storeBook','validatePass','returnBook'];
export const restoreVoice=i=>[{type:'bottle',i},{type:'giveSound',i}];
export const enterRail=[...inspection,...Array.from({length:7},(_,i)=>restoreVoice(i)).flat(),
  'peel','openPlatform','waitTrain','clearGrate','clearSpout','focusLamp','focusLamp','rail'];
export const unlocks=[
  ['plank','mend'],['choir'],['bearing','bearing','bearing','height','height','crossShadow'],
  ['escapeLamp','relight'],['sluice','scoop']
];
export const crystalsInOrder=[0,1,2,3,4].flatMap(i=>[...unlocks[i],'gem'+i]);

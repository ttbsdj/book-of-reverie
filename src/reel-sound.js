// One master take. The snippets use ranges of this recording so the
// two halves of a splice share pitch, phase, grain and room tone.
const TAU=2*Math.PI;
const boundaries=[0,2.1,4.35,6.44,9.4];
const location=[2,1,0,3];
export const segment=i=>boundaries.slice(location[i],location[i]+2);

export function makeTape(rate=24000){
  const data=new Float32Array(Math.ceil(boundaries.at(-1)*rate));
  let seed=18391;
  const white=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
  function lay(start,length,shape){
    const from=Math.round(start*rate),len=Math.round(length*rate);
    for(let i=0;i<len;i++){
      const t=i/rate;
      data[from+i]+=shape(t,t/length)*Math.min(1,t*350,(length-t)*220);
    }
  }
  const wave=(hz,t)=>Math.sin(TAU*hz*t);
  function hit(start,pitch,volume){
    lay(start,.34,t=>volume*(white()*.23*Math.exp(-80*t)+
      (wave(pitch,t)+.42*wave(1.66*pitch,t))*Math.exp(-22*t)));
  }
  lay(0,9.4,t=>(white()+wave(50,t)*.7)*.008);
  // Two brass house bells and a ticket ripped in two pulls.
  for(const [at,f] of [[.07,830.61],[.43,659.25]]){
    lay(at,1.3,t=>(wave(f,t)+.41*wave(f*2.01,t)+.19*wave(f*3.48,t))*.21*Math.exp(-3*t));
  }
  let last=0;
  lay(1.74,.69,(t,u)=>{
    const now=white(),high=now-last;last=now;
    return high*.19*Math.pow(Math.sin(Math.PI*u),.65)*(.61+.27*wave(63+27*u,t)+.12*wave(107,t));
  });
  // Spring in the hinged seat, then the weight of its occupant.
  lay(3.87,.96,(t,u)=>{
    const phase=TAU*(281*t+114*t*t+3*Math.sin(t*13))+.15*white();
    return (.13*Math.sin(phase)+.074*Math.sin(2.04*phase)+.026*white())*
      Math.sin(Math.PI*u)*(.65+.35*wave(16,t));
  });
  hit(4.86,92,.32);
  // A breathy two-pipe whistle straddles the last cut.
  let air=0;
  lay(5.91,1.26,(t,u)=>{
    air=.86*air+.14*white();
    const p=t-.005*Math.sin(t*3.7)+.0005*Math.sin(t*18);
    return (.17*wave(392,p)+.12*wave(493.88,p)+.05*wave(784,p)+air*.18)*Math.sin(Math.PI*u)**.52;
  });
  hit(7.27,155,.4);hit(7.335,262,.17);
  for(const [i,t] of [7.66,8.11,8.53,8.98].entries()){
    hit(t,80+i%2*15,.13+i*.055);hit(t+.068,149,.072+i*.023);
  }
  for(let i=data.length-1;i>=0;i--)data[i]=Math.tanh(data[i]+(data[i-1373]||0)*.116+(data[i-3327]||0)*.058);
  return data;
}
let take;
const active=new WeakMap();
export function stopTape(audio){
  const old=active.get(audio);
  if(!old)return;
  active.delete(audio);
  old.source.stop();old.finished?.();
}
export function playTape(audio,order,finished){
  const c=audio.ctx;
  stopTape(audio);
  if(!c||!audio.master){finished?.();return;}
  if(!take){
    const data=makeTape();
    take=c.createBuffer(1,data.length,24000);
    take.copyToChannel(data,0);
  }
  const ranges=order.map(i=>segment(i).map(t=>Math.round(t*take.sampleRate)));
  const length=ranges.reduce((n,[a,b])=>n+b-a,0);
  if(!length){finished?.();return;}
  const tape=c.createBuffer(1,length,take.sampleRate);
  let offset=0;
  for(const [start,end] of ranges){
    tape.copyToChannel(take.getChannelData(0).subarray(start,end),0,offset);
    offset+=end-start;
  }
  const source=c.createBufferSource(),gain=c.createGain(),now=c.currentTime;
  source.buffer=tape;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.8,now+.009);
  gain.gain.setValueAtTime(.8,now+tape.duration-.016);
  gain.gain.linearRampToValueAtTime(0,now+tape.duration);
  source.connect(gain);gain.connect(audio.master);
  active.set(audio,{source,finished});
  source.onended=()=>{
    gain.disconnect();source.disconnect();
    if(active.get(audio)?.source===source){active.delete(audio);finished?.();}
  };
  source.start(now);
}

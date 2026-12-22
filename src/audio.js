// All sounds are synthesized locally after the first user gesture.
export class Soundscape {
  constructor() {
    this.volume=.48;this.music=true;this.muted=false;
    this.garden=false;this.station=false;this.stepCount=0;
  }
  start() {
    if(!window.AudioContext)return;
    if(!this.ctx){
      const c=this.ctx=new AudioContext();
      this.master=c.createGain();
      this.master.gain.value=0;
      this.master.connect(c.destination);
      const buffer=this.noiseBuffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const delay=c.createDelay(.8);delay.delayTime.value=.303;
      const feedback=c.createGain();feedback.gain.value=.24;
      const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=3800;
      this.room=c.createGain();this.room.gain.value=.186;
      this.room.connect(delay);delay.connect(filter);
      filter.connect(feedback);feedback.connect(delay);
      filter.connect(this.master);
      this.bgm=c.createGain();this.bgm.connect(this.master);
      this.bed=c.createGain();this.bed.connect(this.bgm);
      this.springEnd=0;this.springCue=null;this.flowing=false;
      this.lastBar=c.currentTime-6.85;this.bar=0;this.bird=c.currentTime+1.29;
      const breeze=c.createBufferSource(),cut=c.createBiquadFilter();
      this.wind=c.createGain();breeze.buffer=buffer;breeze.loop=true;
      cut.type='lowpass';cut.frequency.value=560;
      breeze.connect(cut);cut.connect(this.wind);this.wind.connect(this.bgm);this.wind.gain.value=.018;
      breeze.start();
      const stream=c.createBufferSource(),splash=c.createBiquadFilter();
      stream.buffer=buffer;stream.loop=true;stream.playbackRate.value=.83;
      splash.type='bandpass';splash.frequency.value=2130;splash.Q.value=.58;
      this.fountain=c.createGain();this.fountain.gain.value=0;
      stream.connect(splash);splash.connect(this.fountain);this.fountain.connect(this.bgm);
      stream.start(0,.613);this.nextDrop=0;
      // Two offset, slow swells of filtered noise, limited to the pier.
      this.surf=c.createGain();this.surf.gain.value=0;this.surf.connect(this.bgm);
      for(const [hz,rate,period] of [[470,.49,6.7],[1320,.72,9.4]]){
        const src=c.createBufferSource(),filter=c.createBiquadFilter(),swash=c.createGain();
        src.buffer=buffer;src.loop=true;src.playbackRate.value=rate;
        filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.59;
        swash.gain.value=.067;
        const tide=c.createOscillator(),depth=c.createGain();
        tide.frequency.value=1/period;depth.gain.value=.047;
        tide.connect(depth);depth.connect(swash.gain);tide.start();
        src.connect(filter);filter.connect(swash);swash.connect(this.surf);src.start(0,hz/1300);
      }
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    this.set();
  }
  set() {
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted?0:this.volume,t,.042);
    this.bgm.gain.setTargetAtTime(this.music&&!this.lost?(this.hush?.063:1):0,t,.16);
    const wind=this.forest ? .106 : this.tunnel ? .163 : this.garden ? .057 : this.rain?.225:this.page==='snow'?.123:this.page==='theatre'?.068:.017;
    this.wind.gain.setTargetAtTime(wind,t,.55);
    this.surf.gain.setTargetAtTime(this.station?(this.lost?0:1):this.ocean ? .38 : this.page==='harbour'?(this.rain?1.41:.765):0,t,.31);
    if(!this.garden||!this.music||this.muted||!this.volume){
      this.stopSpring();
      this.fountain.gain.cancelScheduledValues(t);
      this.fountain.gain.setTargetAtTime(0,t,.045);
      this.flowing=false;this.nextDrop=0;
    }
  }
  water(distance,awake){
    if(!this.ctx||!this.garden||!this.music||this.muted||!this.volume)return;
    const t=this.ctx.currentTime;
    if(!awake){
      if(this.flowing){this.fountain.gain.cancelScheduledValues(t);this.fountain.gain.setTargetAtTime(0,t,.055);this.flowing=false;}
      return;
    }
    if(t<this.nextDrop)return;
    this.flowing=true;
    const amplitude=Math.min(1,2.2/Math.max(1.5,distance));
    this.nextDrop=t+.14+Math.random()*.31;
    this.fountain.gain.setTargetAtTime(amplitude*.057,t,.16);
    this.tone(720+Math.random()*688,0,.097,.007*amplitude,'sine',.004,1.37,true);
  }
  stopSpring(){
    if(!this.springCue)return;
    const t=this.ctx.currentTime;
    this.springCue.gain.setTargetAtTime(0,t,.03);
    this.bed.gain.cancelScheduledValues(t);
    this.bed.gain.setTargetAtTime(1,t,.14);
    this.springCue=null;this.springEnd=0;
  }
  spring(){
    if(!this.ctx||!this.garden||!this.music||this.muted||!this.volume)return;
    const c=this.ctx,t=c.currentTime;
    if(this.springEnd>t)return;
    // The chimes sound A, E, C-sharp. Answer them in A major with a new
    // four-bar 6/8 theme. Schedule on the audio clock, independent of FPS.
    const cue=this.springCue=c.createGain();
    cue.connect(this.bgm);
    const eighth=.208,begin=t+.26;
    this.springEnd=t+5.8;
    this.bed.gain.cancelScheduledValues(t);
    this.bed.gain.setTargetAtTime(.07,t,.055);
    this.bed.gain.setTargetAtTime(1,t+5.44,.59);
    this.flowing=true;
    this.fountain.gain.setTargetAtTime(.036,t+.25,.32);
    // A short cross-stage reflection connects the glass melody to the harp.
    const echo=c.createDelay(1),returnGain=c.createGain();
    echo.delayTime.value=eighth*1.5;returnGain.gain.value=.18;
    echo.connect(returnGain);returnGain.connect(cue);
    const seat=pan=>{
      const s=c.createStereoPanner();s.pan.value=pan;
      s.connect(cue);s.connect(echo);return s;
    };
    const glass=seat(.12),harp=seat(-.44),flute=seat(.31);
    function note(bus,index,midi,level,length,attack=.01,ratio=1){
      const start=begin+eighth*index,hz=440*2**((midi-69)/12)*ratio;
      const o=c.createOscillator(),volume=c.createGain();
      o.frequency.value=hz;
      const v=volume.gain;
      v.setValueAtTime(0,start);
      v.linearRampToValueAtTime(level,start+attack);
      v.exponentialRampToValueAtTime(level*.28,start+length*.49);
      v.exponentialRampToValueAtTime(.00001,start+length);
      o.connect(volume);volume.connect(bus);o.start(start);o.stop(start+length+.01);
    }
    const melody=[
      [0,69,1],[1,76,.93],[2,73,.83],[3,78,1.02],[5,76,.79],
      [6,73,.93],[7,69,.82],[8,71,.76],[9,73,1.04],[10.5,76,.83],
      [12,78,1.06],[13,81,.99],[15,83,1.02],[16,81,.83],[17,78,.82],
      [18,76,.96],[19,71,.86],[20,80,.97],[21,81,1.1]
    ];
    for(const [i,n,v] of melody){
      const tail=i===21?2.42:.86;
      note(glass,i,n,.133*v,tail);
      note(glass,i,n,.038*v,tail*.74,.006,2.003);
      note(glass,i,n,.017*v,.34,.005,3.008);
      note(flute,i,n-12,.043*v,tail,.094,1.002);
    }
    for(const [start,chord] of [[0,[45,52,61,64,71,64]],[6,[42,49,57,61,64,61]],
      [12,[38,45,54,61,66,69]],[18,[40,47,56]],[21,[45,52,61,64,69,76]]]){
      const finish=start===21;
      for(let i=0;i<chord.length;i++){
        const hit=start+i*(finish?.42:1),n=chord[i];
        note(harp,hit,n,i===0?.105:.067,finish?1.97:1.16,.014);
        note(harp,hit,n,.021,.71,.007,2.001);
        if(i<3)note(flute,start,n+12,.037,finish?2.6:1.7,.243,.998);
      }
    }
  }
  pause() {this.ctx?.suspend().catch(()=>{});}
  tone(hz,delay=.001,duration=1,gain=.096,type='sine',attack=.018,slide=1,bgm=false) {
    const c=this.ctx;if(!c)return;
    const o=c.createOscillator(), v=c.createGain(), t=c.currentTime+delay;
    o.type=type;o.frequency.setValueAtTime(hz,t);
    if(slide!==1)o.frequency.exponentialRampToValueAtTime(hz*slide,t+duration);
    v.gain.setValueAtTime(.00001,t);
    v.gain.linearRampToValueAtTime(gain,t+attack);
    v.gain.exponentialRampToValueAtTime(.00005,t+duration);
    o.connect(v);v.connect(bgm?this.bed:this.master);
    if(!bgm && duration>.18)v.connect(this.room);
    o.start(t);o.stop(t+duration+.011);
  }
  noise(freq,dur,gain,delay=0,kind='bandpass',q=.74) {
    const c=this.ctx;if(!c)return;
    const src=c.createBufferSource(), f=c.createBiquadFilter(), v=c.createGain(),t=c.currentTime+delay;
    src.buffer=this.noiseBuffer;f.type=kind;f.frequency.value=freq;f.Q.value=q;
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.016);
    v.gain.exponentialRampToValueAtTime(.00008,t+dur);
    src.connect(f);f.connect(v);v.connect(this.master);src.start(t,Math.random()*.56);src.stop(t+dur);
  }
  bell(note,delay=0,gain=.104,bgm=false){
    const f=440*2**((note-69)/12);
    this.tone(f,delay,1.73,gain,'sine',.011,1,bgm);
    this.tone(f*2.004,delay,1.22,gain*.28,'sine',.009,1,bgm);
    this.tone(f*3.01,delay,.645,gain*.113,'sine',.005,1,bgm);
    this.tone(f*4.1,delay,.38,gain*.051,'sine',.004,1,bgm);
  }
  tick(){
    const c=this.ctx;if(!c||c.state!=='running'||!this.music)return;
    const t=c.currentTime;
    if(t<this.springEnd)return;
    if(t-this.lastBar>7.16){
      const chords=this.page==='theatre'||this.page==='snow'?[[43,50,57,62,69],[40,47,55,59,66],[45,52,60,67,71],[38,45,54,57,64]]:
        this.page==='press'||this.page==='dawn'?[[41,48,57,64,67],[48,55,59,62,69],[45,52,60,64,67],[43,50,57,60,62]]:
        this.tunnel?[[45,52,60,64,71],[41,48,57,64,67],[48,55,59,62,67],[43,50,57,60,62]]:
        this.ocean?[[41,48,57,60,67],[43,50,58,62,65],[38,45,53,57,64],[48,55,62,65,69]]:
        [[50,57,61,64,69],[47,54,57,62,66],[43,50,57,59,66],[45,52,57,59,64]];
      const chord=chords[this.bar%4],lift=this.garden?5:this.station?-2:0;
      for(let i=0;i<chord.length;i++){
        const f=440*2**((chord[i]+lift-69)/12);
        this.tone(f,.44*i,9.45,i<2?.066:.044,'sine',1.83,1.001,true);
        this.tone(f*1.004,.44*i,7.7,.018,'sine',1.39,1,true);
      }
      const patterns=[[4,2,3,-1,1,-1],[3,-1,2,4,-1,3],[2,3,4,-1,-1,2],[3,-1,2,1,-1,-1]];
      patterns[this.bar%4].forEach((id,i)=>{
        if(id>=0) this.bell(chord[id]+lift+12,i*1.125,.034,true);
      });
      this.bar++;this.lastBar=t;
    }
    if(this.tunnel&&t>this.bird){
      this.bird=t+1.5;
      this.tone(1370,0,.09,.029,'sine',.002,.57,true);
      this.tone(1150,.75,.083,.018,'sine',.002,.54,true);
    }else if(this.ocean&&t>this.bird){
      this.bird=t+1.56+Math.random()*3;
      for(let i=0;i<4;i++)this.tone(290+Math.random()*460,i*.081,.21,.018,'sine',.023,1.45,true);
    }else if(this.rain&&t>this.bird){
      this.bird=t+.65+Math.random()*.7;
      for(let i=0;i<4;i++)this.tone(590+Math.random()*470,.094*i,.062,.012,'sine',.002,.6,true);
    }else if(!this.station&&!['theatre','snow','press'].includes(this.page)&&t>this.bird) {
      this.bird=t+(this.forest?1.6+Math.random()*4:5.16+Math.random()*14);
      for(let i=0;i<3;i++)this.tone(1560+Math.random()*480,.163*i,.175,.019,'sine',.05,1.37,true);
    }
  }
  bottle(n){
    if(!this.ctx)return;
    switch(n){
      case 0:
        for(let j=0;j<8;j++)this.noise(467+88*j,1.33,.067+.138*Math.sin(Math.PI*j/8),j*.149,'lowpass');break;
      case 1:
        for(const t of [0,.317,.714,1.079]){
          this.noise(437,.232,.177,t);this.tone(113,t,.18,.102,'triangle',.018,.65);
        }break;
      case 2:
        for(const f of [390,494,587])for(const t of [0,.51])this.tone(f,t,t?.98:.409,.063,'triangle',.1,1.013);break;
      case 3:
        this.noise(5591,1.91,.17);
        for(let j=0;j<23;j++)this.tone(1053+Math.random()*1420,j*.07,.093,.031,'sine',.008,.56);break;
      case 4:this.bell(83,0,.15);this.bell(79,.372,.176);break;
      case 5:
        for(let i=1;i<=3;i++){
          this.tone(382*i,0,.21,.107/i,'triangle',.063,1.744);
          this.tone(667*i,.168,.65,.102/i,'triangle',.056,.588);
        }break;
      case 6:
        for(let i=0;i<3;i++){this.noise(3400,.237,.101,i*.395);this.noise(1580,.21,.067,i*.395+.155);}break;
    }
  }
  play(id,n=0) {
    if(!this.ctx)return;
    if(this.lost&&(id==='step'||id==='page')){
      const i=id==='step'?1:6,match=this.lost[i];
      if(match!==i){if(match>=0)this.bottle(match);return;}
    }
    switch(id) {
      case 'spring':this.spring();break;
      case 'whale':
        for(const [delay,hz,slide,duration] of [[0,187,.524,4.6],[1.347,112,1.458,3.206],[3.673,163,.581,3.372]]){
          this.tone(hz,delay,duration,.105,'sine',.687,slide);
          this.tone(hz*2.018,delay+.142,duration,.034,'sine',.562,slide*.98);
        }
        break;
      case 'greatBell':
        for(const [hz,vol,len] of [[68,.131,6],[137,.163,7.4],[202,.089,5],[278,.057,6],[352,.041,3.7],[834,.037,2.1]])
          this.tone(hz,0,len,vol,'sine',.033,.994);
        this.noise(267,.29,.212);break;
      case 'rail':
        this.tone(267,0,2.6,.111);this.tone(535,0,2.8,.065);
        this.tone(802,.22,1.8,.065);break;
      case 'quake':
        this.noise(127,3.4,.61,0,'lowpass');this.tone(56,0,2.8,.16,'sine',.19,.6);
        for(let i=0;i<13;i++)this.noise(280+i*47,.3,.13,i*.127);
        break;
      case 'rupture':
        this.noise(890,.68,.225);this.noise(275,2.2,.45,.05,'lowpass');
        this.tone(94,0,2.34,.157,'triangle',.012,.54);
        [83,76,72,69,64,59].forEach((n,i)=>this.bell(n,.25+i*.19,.085));break;
      case 'plunge':
        this.noise(570,1.6,.31);this.tone(370,0,1.63,.15,'sine',.17,.21);break;
      case 'unlockTime':
        [50,57,62,66,69,76,81].forEach((n,i)=>this.bell(n,i*.23,.153));
        this.noise(284,1.85,.34,.81,'lowpass');this.tone(73,.48,2.41,.123,'sine',.38,1.5);break;
      case 'ui': this.bell(78,0,.055);break;
      case 'page':
        this.noise(3100,.26,.071);this.noise(1450,.33,.071,.13);this.noise(3900,.25,.043,.21);break;
      case 'start': [62,69,76,78,81].forEach((a,i)=>this.bell(a,i*.177,.101));break;
      case 'wake': this.noise(420,.99,.126,.03);this.noise(1310,.618,.04,.196);break;
      case 'hello': this.bell(74,0,.061);this.bell(81,.103,.039);break;
      case 'splash':
        this.noise(1530,.314,.064);this.noise(3450,.192,.052,.104);
        this.tone(636,0,.095,.016,'sine',.012,1.63);this.tone(924,.087,.162,.011,'sine',.011,1.45);break;
      case 'step':
        if(this.forest){this.noise(820,.27,.094);this.noise(2950,.25,.057,.022);break;}
        this.noise(310+Math.random()*95,.168,.155);
        this.noise(1020,.19,.032,.032);
        this.tone(113+Math.random()*12,0,.119,.061,'sine',.012,.53);break;
      case 'petal':this.noise(2720,.17,.047);this.noise(1420,.31,.038,.084);break;
      case 'unfold':
        this.noise(1510,.32,.051);
        [69,76,78,81,85,88].forEach((a,i)=>this.bell(a,.76+i*.19,.076));
        this.tone(110,1.72,2.72,.104,'sine',.51,1.49);
        this.noise(275,2.15,.14,1.93);this.noise(417,1.85,.092,2.37);break;
      case 'crossing':
        this.noise(674,1.95,.105);
        [55,59,62,69,74].forEach((a,i)=>this.bell(a,.68+i*.159,.076));break;
      case 'punch':
        this.noise(745,.119,.132);this.noise(2215,.16,.058,.127);
        this.bell(83,.216,.086);this.bell(79,.465,.104);break;
      case 'take': this.noise(1078,.245,.048);this.bell(74,0,.09);this.bell(81,.113,.085);break;
      case 'place':this.tone(522,0,.51,.121,'sine',.004);this.tone(1140,.012,.555,.075,'sine',.01);
        [62,66,69,74,78].forEach((a,i)=>this.bell(a,.181+i*.106,.104));break;
      case 'lock':this.noise(180,.28,.34);this.tone(122,0,.28,.087,'triangle',.016,.68);break;
      case 'door': this.noise(385,.93,.177);this.tone(146,.03,.805,.153,'sine',.02,.5);
        [57,64,69,73,76,81].forEach((a,i)=>this.bell(a,.057+i*.14,.102));break;
      case 'chime': this.bell([69,73,76][n],0,.171);this.bell([81,85,88][n],.07,.078);break;
      case 'keeper':
        this.tone(486,0,.28,.111,'sine',.064,.81);this.tone(400,.245,.292,.093,'sine',.043,.82);break;
      case 'echo': this.bell([60,64,67,72][n],0,.172);break;
      case 'rune':
        this.noise(700,.106,.085);this.bell([72,69,71,76,79][n],.052,.053);break;
      case 'crystal':this.bell([69,73,76,78,81][n],0,.15);this.bell([81,85,88,90,93][n],.09,.084);break;
      case 'forge':[57,64,69,73,76,78,81,85,88,93].forEach((a,i)=>this.bell(a,.178*i,.11));break;
      case 'end': [57,62,66,69,74,78,81,86].forEach((a,i)=>this.bell(a,.089+i*.183,.116));break;
    }
  }
}

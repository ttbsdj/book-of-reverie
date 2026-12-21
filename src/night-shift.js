import {PI,TAU,group,box,bar,curve,ball,ring,cyl,lathe,star,glow,lit,batch,noCast} from './geometry.js';
import {track,gameLine,note,inscription} from './scenery.js';
import {platform,onDuty,duty} from './platform-progress.js';
import {paws,passage,stamped,hosts,tones,bottleIds,zones,perform} from './night-progress.js';
import {click,hand} from './quest.js';
import {range,damp,clamp} from './motion.js';
const {sin,cos,abs}=Math;
const first=-7.683,step=1.544,last=first-3*step;
const station=i=>first-i*step;
const padZ=4.716;
const cell=x=>clamp(Math.round((first-x)/step),0,3);
const journal=[
  '临海的听筒有点旧。人一走，脚印灯就灭了。得有人一直在那儿走才好。',
  '铃声得在离它一步远的地方响。太远了，它只肯转转耳朵。',
  '站长听见浪声就爱伸着爪子睡觉。今天的失物登记簿上又盖满了梅花。'
];
function counter(w,jar){
  const all=group(w.scene),fixed=group(all);
  const counter=group(fixed,last-.598,0,padZ+.28,PI);
  const stamp=group(fixed,last-.103,.533,padZ-.232);
  box(stamp,'gold',0,0,0,.401,.064,.252,.019);
  box(stamp,'#b34750',0,.025,0,.346,.025,.211,.011);
  for(const side of [-1,1]){
    cyl(counter,'marine',side*.692,1.411,0,.059,2.233,.072);
    for(const h of [.591,1.893,2.365])cyl(counter,'gold',side*.692,h,0,.075,.068);
  }
  // Frosted grille and its two circuits. The light of the far receiver
  // travels down a wire, while the paw cap is a mechanical switch.
  box(counter,'marine',.014,2.117,0,1.621,.53,.263,.041);
  inscription(counter,'夜 班 窗 口',0,2.195,.137,1.307,.279);
  box(counter,'teal',0,1.06,-.26,1.364,1.623,.132);
  box(counter,'oak',.021,.918,.005,1.392,.109,.646,.013);
  box(counter,'gold',.021,.902,.324,1.396,.033,.013);
  const shutter=group(all,last-.598,1.435,padZ-.025,PI);
  for(let j=-5;j<=5;j++){
    box(shutter,'walnut',j*.107,0,0,.098,.954,.047,.009);
    ball(shutter,'gold',j*.107,-.413,.041,.014);
  }
  box(shutter,'antique',0,-.418,.028,1.166,.049,.023);
  inscription(shutter,'失 物 07',0,.084,.034,.734,.262);
  ring(shutter,'gold',0,-.208,.054,.094,.021);
  batch(shutter);
  jar.obj.position.set(last-.589,.977,padZ+.113);jar.obj.rotation.y=PI;
  const lamps=[];
  for(const [i,h] of ['脚印','猫爪'].entries()){
    const a=last-.598+(i?-.338:.338);
    inscription(counter,h,i?.209:-.209,1.953,.154,.328,.155,0,{border:false,paper:null});
    ring(fixed,'gold',a+(i?-.148:.148),1.946,padZ+.117,.089,.019);
    const lamp=ball(all,lit('#91ffdf',1.98),a+(i?-.148:.148),1.946,padZ+.108,.083);
    lamps.push([lamp,glow(all,lamp.position.x,1.94,padZ+.041,.824,'#8affd1',0)]);
  }
  curve(fixed,'antique',[[last-.117,1.93,4.828],[last+.125,1.752,4.858],[last+.244,.841,4.91],[first+.477,.836,4.91],[first+.651,1.34,4.826]],.022,35);
  curve(fixed,'antique',[[last-1.085,1.934,4.847],[last-1.091,.865,4.782],[last-.713,.608,4.452],[last-.186,.542,4.383]],.015,23);
  const waves=group(all,first+.505,1.211,4.832,PI);
  const tube=group(fixed,first+.505,1.211,4.832,PI);
  bar(tube,'antique',[0,-.642,0],[0,0,0],.045);
  lathe(tube,'gold',0,0,-.156,[[.083,0],[.061,.107],[.082,.216],[.166,.303],[.317,.374],[.32,.41],[.27,.407]],28).rotation.x=PI/2;
  cyl(tube,'marine',0,0,.227,.298,.019).rotation.x=PI/2;
  for(const k of [-1,1]){
    ball(tube,'gold',k*.075,-.064,.251,.037,.066,.008);
    ball(tube,'gold',k*.075,.055,.251,.053,.084,.008);
  }
  inscription(tube,'临海听筒',0,-.468,.204,.821,.22);
  const ripple=ring(waves,lit('#ffe8a5',1.73),0,0,.28,.331,.011);
  const cord=group(all,first-.44,1.848,4.936);
  bar(fixed,'gold',[first-.44,.59,4.951],[first-.44,2.44,4.951],.022);
  lathe(cord,'gold',0,0,0,[[.226,0],[.184,.066],[.122,.268],[0,.313]]);
  bar(cord,'#ffe39b',[0,.091,0],[0,-.57,-.183],.013);
  ring(cord,'gold',0,-.628,-.186,.091,.014);
  const runes=[];
  for(let i=0;i<4;i++){
    const x=station(i);
    ring(fixed,'gold',x,.023,2.55,.484,.017,PI/2);
    const r=star(all,lit('#99fff4',1.4),x,.036,2.55,.352,.316,6,.008);
    r.rotation.x=-PI/2;runes.push(r);
    for(let j=0;j<8;j++)ball(fixed,'antique',x+.414*cos(j*TAU/8),.028,2.55+.414*sin(j*TAU/8),.021);
    cyl(fixed,'teal',x,.491,padZ,.329,.065,.363);
    ring(fixed,'gold',x,.527,padZ,.322,.012,PI/2);
  }
  const wire=group(all);
  for(let j=0;j<33;j++)ball(wire,lit('#8affcb',1.79),first+.393-.15*j,.85,4.898,.027);
  batch(wire);batch(fixed);noCast(all);
  return {all,shutter,lamps,wire,ripple,cord,runes};
}

// The same four keys and the clickable case are two ways of manipulating
// one sound rack. An audition does not make a sound in the fictional world.
export function nightShift(q,cat,jar){
  const {all,shutter,lamps,wire,ripple,cord,runes}=counter(q.w,jar);
  const panel=document.createElement('aside');
  panel.id='nightKit';panel.hidden=true;
  panel.innerHTML='<strong>换声匣　·　按两个数字交换</strong><div></div><span>R 拉绳　B 翻手记　Tab 打开匣子</span>';
  document.getElementById('hud').append(panel);
  const rack=panel.querySelector('div');
  let active=false,chosen=-1,pos=0,blink=-1,call=-1,foam=-1,entry=0,rendered='';
  let asleep=1,scared=0,mark=0;
  const present=s=>onDuty(platform(s));
  const catId=q.bind('nightCat',[first,.94,padZ],[.548,.824,.523,3.44],click('站长'),g=>{
    const n=duty(platform(g.state));
    g.audio.bottle(5);
    gameLine(g,'站长　·　'+zones[n.cat],paws(n)?'软乎乎的小爪印盖在了印台上。':n.sleep?'枕着浪声享受好梦。一只爪子摊得好开。':n.scared?'贴得太近的脚步声让它夹紧了尾巴。':'两只耳朵都朝着铃声响起的方向。');
  },present);
  q.bind('earHorn',[first+.517,1.182,4.749],[.616,.87,.676,3.65],click('听筒'),g=>{
    gameLine(g,'临海听筒','铜线连到了夜窗的脚印灯。听筒里正一遍遍重复着'+tones[duty(platform(g.state)).slots[0]]+'声。');
  },present);
  q.bind('catBell',[first-.427,1.623,4.893],[.486,1.139,.524,3.27],click('拉绳'),g=>play(g,1),present);
  q.bind('nightWindow',[last-.677,1.438,padZ-.011],[1.047,1.44,.653,3.312],
    s=>stamped(duty(platform(s)))?hand('汽笛声'):click('夜班窗口'),g=>{
      const n=duty(platform(g.state));
      if(!stamped(n))return gameLine(g,'夜班窗口　·　双灯同亮，凭爪领取',
        (passage(n)?'那只小铜鞋亮着。':'脚印灯接着海边的听筒。')+(paws(n)?'站长已经盖过章了。':'另一路铜线连着印台上的梅花爪印。'));
      if(pos!==3)return note(g,'再靠近窗台一些。');
      if(g.change('claimWhistle')){
        g.audio.play('punch');
        gameLine(g,'失物 07　·　汽笛声',n.chimed?'黑猫盖下小小的梅花印。现在还缺汽笛管里的那一声长鸣。':'静步纪念票　·　鞋子一次也没响过铃。黑猫把爪印盖在了你的车票上。',5.5);
      }
    },present);
  function markup(n,buttons=false){
    return hosts.map((name,i)=>{
      const label=(i+1)+'　'+name+'　'+tones[n.slots[i]];
      const body='<kbd>'+(i+1)+'</kbd><span>'+name+'</span><b>'+tones[n.slots[i]]+'</b>';
      return buttons?'<button data-tone="'+i+'" aria-pressed="'+(chosen===i)+'" aria-label="'+label+'">'+body+'</button>':
        '<div class="'+(chosen===i?'chosen':'')+'">'+body+'</div>';
    }).join('');
  }
  function apply(g,a){
    const outcome=perform(duty(platform(g.state)),a);
    if(!outcome||!g.change(a))return '';
    const {result,n,loc,next}=outcome;
    if(n!==undefined)g.audio.bottle(bottleIds[n]);
    if(loc===0&&n===2)blink=g.time+1.05;
    if(a.type==='swapTones'&&loc===0)foam=g.time;
    if(stamped(next))return '咔哒，两盏灯都亮了。';
    return result;
  }
  function swap(g,i){
    const p=platform(g.state),n=duty(p),prev=chosen;
    if(prev<0||i===prev){
      chosen=prev<0?i:-1;
      if(chosen!==-1)g.audio.bottle(bottleIds[n.slots[i]]);
      return chosen===-1?'放回了声音。':'试听　·　'+hosts[i]+'里是'+tones[n.slots[i]]+'。再选一个交换。';
    }
    chosen=-1;
    const msg=apply(g,{type:'swapTones',i,j:prev});
    return msg||hosts[prev]+'里是'+tones[n.slots[i]]+'，'+hosts[i]+'里是'+tones[n.slots[prev]]+'。';
  }
  function play(g,i){
    chosen=-1;
    const n=duty(platform(g.state)),sound=n.slots[i];
    if(i===1)call=g.time;
    const message=apply(g,{type:'playTone',i,at:pos});
    const label=hosts[i]+'　·　'+tones[sound];
    if(i===3&&sound===3)gameLine(g,'夜航手记　·　'+(entry%3+1),journal[entry++%3]);
    else if(i===2)note(g,message||label,2.15);
    else gameLine(g,label,message||'只有风吹过空荡荡的候车室。',3.3);
  }
  function openCase(g){
    let root;
    const refresh=msg=>{
      root.querySelector('.night-select').innerHTML=markup(duty(platform(g.state)),true);
      root.querySelector('p').textContent=msg;
    };
    g.showActivity({
      show(){
        root=document.createElement('section');root.className='scene-action';root.tabIndex=-1;
        root.innerHTML='<button class="actionExit">回到候车厅</button><div class="night-box"><h2>夜 班 换 声 匣</h2><div class="night-select"></div><p aria-live="polite"></p><small>海潮不断重复，拉绳留在听筒边。鞋底每过一道星纹就响，手记随身携带。</small><footer><button data-play="1">R　拉绳</button><button data-play="3">B　翻手记</button></footer></div>';
        root.onclick=e=>{
          const el=e.target.closest('button');if(!el)return;
          if(el.dataset.tone)refresh(swap(g,+el.dataset.tone));
          else{g.closeActivity();if(el.dataset.play)play(g,+el.dataset.play);}
        };
        document.body.append(root);root.focus({preventScroll:true});
        refresh('选中一项试听，再点另一项，交换两者的声音。');
      },
      key(e){
        if(e.repeat)return;
        if(e.code==='Tab'){e.preventDefault();g.closeActivity();}
        else if(/^(Digit|Numpad)[1-4]$/.test(e.code))refresh(swap(g,Number(e.code.at(-1))-1));
        else if(['KeyB','KeyR'].includes(e.code)){g.closeActivity();play(g,e.code==='KeyB'?3:1);}
      },
      destroy(){root?.remove();}
    });
  }
  q.key=(g,e)=>{
    if(!present(g.state))return false;
    if(e.code==='KeyB'||e.code==='KeyR')play(g,e.code==='KeyB'?3:1);
    else if(e.code==='Tab')openCase(g);
    else if(/^(Digit|Numpad)[1-4]$/.test(e.code))note(g,swap(g,Number(e.code.at(-1))-1),2.331);
    else return false;
    return true;
  };
  q.resets.push(()=>{chosen=-1;active=false;panel.hidden=true;rendered='';entry=0;blink=call=foam=-100;});
  q.exits.push(()=>{panel.hidden=true;});
  q.frames.push((g,dt)=>{
    const p=platform(g.state),t=g.time;
    const on=onDuty(p);
    all.visible=jar.obj.visible=q.silentSteps=on;panel.hidden=!on;
    if(!on){active=false;return;}
    const x=g.pilot.pos.x;
    if(!active){
      const n=duty(p);
      pos=cell(x);active=true;chosen=-1;foam=t-1.16;
      asleep=+n.sleep;scared=+n.scared;
      cat.root.position.set(station(n.cat),.539,padZ);
      gameLine(g,'夜班留言','最后一瓶失物交给站长了。听筒和印台的灯都亮着，才好开窗。换声匣借你用，试试按 Tab。',7.227);
    }
    // Hysteresis keeps one deliberate step per brass floor medallion.
    const there=cell(x);
    if(there!==pos&&abs(station(pos)-x)>step*.551){
      pos+=Math.sign(there-pos);play(g,2);
    }
    const n=duty(platform(g.state)),dx=station(n.cat)-cat.root.position.x;
    if(t-foam>2.68){foam=t;g.audio.bottle(bottleIds[n.slots[0]]);}
    const stamp=paws(n),steps=passage(n);
    const key=chosen+'-'+n.slots.join('');
    if(key!==rendered){rack.innerHTML=markup(n);rendered=key;}
    const wave=range(t-foam,0,2.18);
    ripple.scale.setScalar(1+wave*.688);ripple.material.transparent=true;
    ripple.material.opacity=.843*(1-wave);
    cord.rotation.z=(1-range(t-call,0,1.44))*sin((t-call)*14)*.42;
    cat.root.position.x=damp(cat.root.position.x,station(n.cat),6.19,dt);
    cat.root.position.y=.537+.27*Math.min(1,abs(dx))*abs(sin(t*11));
    cat.root.rotation.y=PI+clamp(-dx*1.998,-1.316,1.316);
    asleep=damp(asleep,+n.sleep,5.32,dt);scared=damp(scared,+n.scared,6.11,dt);
    cat.tick(t,asleep,scared,n.cat===3?1:0);
    track(catId,cat.root.position.x,cat.root.position.y+.363,padZ);
    mark=damp(mark,+stamped(n),5.3,dt);
    shutter.position.y=1.435+.947*mark;
    shutter.scale.y=1-.904*mark;
    wire.visible=steps||t<blink;
    lamps.forEach(([light,halo],i)=>{
      const lit=i?stamp:wire.visible;
      light.material.color.set(lit?'#8cffe7':'#543832');
      halo.material.opacity=lit?.86:0;
    });
    runes.forEach((r,i)=>r.material.color.set(i===pos?'#8bffda':'#a88152'));
    jar.flash(t,stamped(n));
  });
}

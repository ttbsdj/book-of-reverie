// The ticket punches keep their original order for partially completed saves.
export const plates=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ'];
export const depths=[8,18,28,38,48,58];

// Each cue belongs to an object in the picture. Only actions that actually
// change the scene enter its history. Looking around never costs progress.
export const cases=[
  {
    name:'长椅下的乘客',digit:4,
    opening:'试着点一点画里的东西。有些物件还能用鼠标拖动。',
    lead:'纸上的小车站在下雨。长椅下的小猫浑身湿透，怎么都不肯出来。',
    steps:[
      ['scarf','雨没淋到椅背。你取下了一条干燥、柔软的围巾。','先找块还没淋湿的布。'],
      ['basket','围巾铺好了。小猫探出头，耳朵竖了起来。','把围巾铺在能带上车的地方。'],
      ['cat','小猫蹭蹭你的手，跳进了暖和的藤篮。','轻轻唤一声，别去拽它。']
    ],
    look:{
      cat:'你刚伸手，它就往里缩。也许可以让它自己走出来。',
      basket:'藤条又冷又硬，底下的缝还漏风。',
      bell:'叮！小猫吓得把脑袋埋进爪子里。'
    },
    end:'猫咪睡熟了。爪下露出一张行李牌，背面画着月牙。'
  },
  {
    name:'没有地址的信',digit:2,
    opening:'魔法书　「请欣赏这片完美的雾。我画了好久，千万别擦。」',
    lead:'信封上只写着「寄到车窗外，每逢整点就唱歌的地方」。该盖哪枚邮戳？',
    steps:[
      ['glass','你擦开水汽。岸边传来当、当、当的声音。','擦一擦起雾的车窗，看看是谁在报时。'],
      ['tower','钟楼的印记落在信封上。窗台下滑出一张女孩的画。','帆船有铃铛，整点报时的却在岸上。']
    ],
    look:{
      tower:'钟楼邮戳。先看清窗外，别让信寄错了地方。',
      sail:'船上的铃铛随风响，没什么准头。',
      bridge:'桥洞底下的回声慢半拍。',
      glass:'岸上的大钟刚好指向六点。'
    },
    end:'信的背面透出一行小字。「爸，上车吧。今天换我带你去玩。」'
  },
  {
    name:'缝过的行李',digit:5,
    lead:'女孩忘了箱子的颜色，只记得爸爸亲手补过它。她递来一张旧行李牌。',
    steps:[
      ['tag','牌背画着月牙。女孩说，箱盖裂开过，爸爸用白线缝了起来。','先把行李牌翻过来。'],
      ['blue','白线缝过箱盖，搭扣上也是月牙。里面有唱片，还有乘务员画的素描。','月牙和白线都要对得上。']
    ],
    look:{
      tag:'牌背是弯月。女孩记得箱盖上有一排白色的针脚。',
      blue:'针脚里还夹着短短的白线。先核对一下行李牌吧。',
      amber:'搭扣是月牙，箱皮却完好无损。女孩说爸爸补过她的箱子。',
      red:'确实有白线缝过的痕迹，可搭扣是一颗星。'
    },
    end:'旧唱片的纸套里掉出一张行李票。背面写着「给我最爱的小旅客」。'
  },
  {
    name:'摇不动的电影',digit:7,
    opening:'小页　「第一场就穿帮了。谁让窗户开这么大的？」',
    lead:'风一吹，纸全松了。鞋盒里的火车还没动，站台倒先飞了起来。',
    steps:[
      ['window','插好窗扣，画纸轻轻落回桌上。','得先让纸在桌上待住。'],
      ['pencil','铅笔的两头都磨白了，笔尖倒是一下也没削。','桌上有个家伙，和鞋盒左边那支长得一样。'],
      ['reel','铅笔正好穿进纸筒，右边也有了卷轴。','把它穿进空着的纸筒。'],
      ['crank','转了半圈，站台从窗边滑过来。咦，长椅底下有两只眼睛。','试着转一转刚装好的铅笔。']
    ],
    look:{
      window:'风停了，少一根轴的纸卷还是动不了。',
      pencil:'铅笔滚到了桌边，追上它之前先把风关在外头。',
      reel:'纸筒中间空空的。左边那一卷怎么就能立起来？',
      crank:'右边的孔里没有轴，捏不住，没法转。'
    },
    end:'两支铅笔，一只鞋盒。我做的头一台放映机。第一幅画上，一只黑猫正躲在车站的长椅底下。'
  },
  {
    name:'给大海的摇篮曲',digit:6,
    lead:'女孩想听爸爸录的歌。「开头有海浪声，最后能听见小猫打呼噜。」',
    steps:[
      ['shell','海螺唱片放上去了。转盘慢慢旋转，唱针还悬在半空。','把贝壳贴在耳边时，你会听见什么？'],
      ['needle','浪花拍打岸边，轻柔的歌声里混进了呼噜声。女孩靠着藤篮睡着了。','把唱针轻轻放下。']
    ],
    look:{
      needle:'唱针碰到了空转盘。得先找一张唱片。',
      shell:'封套上画着一只海螺。',
      bird:'鸟鸣和晨钟响成一片，女孩笑着摇了摇头。',
      flower:'花园圆舞曲响了起来。女孩说这首适合跳舞。'
    },
    end:'歌声停了，唱片中心的标签露出来。上面还有一行铅笔字「到站时，记得叫醒我」。'
  },
  {
    name:'再等一等',digit:9,
    lead:'女孩喊着「爸爸还没上车！」',
    opening:'魔法书说列车已经开走了。汽笛倒是响了，钟楼怎么还挨着窗上那道划痕？',
    steps:[
      ['curtain','帘子后面露出一只瓶子。那道震纹好像是从瓶口传来的。','行李架上的帘子刚才抖了一下，试着把帘子拖到右边。'],
      ['cork','瓶塞咔哒一响，汽笛消失了。咚，咚。另一种声音从窗上传来。','按住声音瓶的软木塞，封住假汽笛。'],
      ['print','爸爸就在窗外。他没追过来，车一直没动。红灯却被人挖掉了一个字。','沿着震纹擦开带有掌印的玻璃。'],
      ['stop','红灯亮起，发车程序中止。爸爸站在门外。','仔细看魔法书说的话，红色的「停」字很像丢失的按钮。'],
      ['door','门开了。爸爸抱起跑来的小猫，女孩扑进他怀里。','他已经赶到门外，替他开门吧。'],
      ['go','绿灯亮了，车门合拢。窗外的星星一颗接一颗沉入海中。','大家都到齐了，给列车发出通行信号。']
    ],
    look:{
      curtain:'天鹅绒的下摆挂着一圈小铜坠。',cork:'汽笛声来自这个瓶口。',print:'雾里有一只手的轮廓。',towerMark:'不管响起几声汽笛，塔尖都紧贴着那道划痕。',
      door:'车门锁着。发车的汽笛响了，怎么没有车轮声？',
      go:'现在发车就接不到爸爸了。',
      stop:'魔法书把这个字抓得很牢。「先证明我说错了！」',
      keeper:'爸爸把手按在玻璃上。魔法书说话时，有个字在发红。'
    },
    end:'「头一回坐你开的车。」爸把票小心地收好。「我能开窗吗？」我赶紧把窗画死了。'
  }
];

export const isDrawing=i=>i===1||i===2;
export const paired=(s,i)=>isDrawing(i)&&!!(s.memories&(1<<(3-i)));
export const validProof=(s,p)=>s.area==='tunnel'&&s.blessed&&p&&paired(s,p.i)&&!(s.memories&(1<<p.i))
  &&Number.isInteger(p.step)&&p.step>=0&&p.step<=3;
export function proofStep(s,a){
  const p=s.proof;
  if(!p)return s;
  if(a==='liftEnvelope'&&p.step===3){
    const {proof,...rest}=s;
    return {...rest,memories:s.memories|(1<<p.i)};
  }
  const update=step=>({...s,proof:{...p,step}});
  if(a==='turnGlass'&&p.step<2)return update(1-p.step);
  if(a==='matchGlass'&&p.step===1)return update(2);
  if(a==='slideGlass'&&p.step===2)return update(3);
  if(a==='resetGlass')return update(0);
  return s;
}
// The tunnel is spatially scrambled. A clue refers to what the previous
// scene left behind. Keep the original punches and save bits unchanged.
export const memories=[
  ['长椅','放映机转起来，长椅下那只猫终于进了篮子，露出了行李牌。'],
  ['信封','我在唱片袋上写完信。邮戳还没干，汽笛就响了。'],
  ['皮箱','从猫爪下抽出行李牌，我开了箱，取出唱片。'],
  ['鞋盒','放映机的轴装好了，第一格画着一只躲在长椅下的猫。'],
  ['唱针','从箱里取出的唱片转完了，纸袋背面正好能写信。'],
  ['车窗','汽笛是假的。爸爸敲响车窗，我开门让他上车。']
];
export const timeline=[3,0,2,4,1,5];
export const vaultCode=timeline.map(i=>cases[i].digit).join('');
export const knownDigits=s=>cases.map((c,i)=>s.memories&(1<<i)?c.digit:'·');
export const countMemories=s=>cases.filter((_,i)=>s.memories&(1<<i)).length;
export function correct(i,history){
  if(!Number.isInteger(i)||!cases[i]||!Array.isArray(history))return false;
  const {steps}=cases[i];
  return history.length===steps.length&&steps.every(([id],n)=>history[n]===id);
}

export function interact(i,history,id){
  const {steps,look}=cases[i];
  const current=steps[history.length];
  if(!current)return null;
  if(current[0]===id)return {advance:true,message:current[1]};
  if(!Object.hasOwn(look,id))return null;
  const prior=history.indexOf(id);
  return {advance:false,message:prior<0?look[id]:steps[prior][1]};
}

import {clues} from './clues.js';
import {sea,cleared,shrines,districts,readable} from './sea-progress.js';

// Each entry has a target, something to look at, how it works, then an
// explicit action. Keep the tier stable as the player looks around.
export function seaClue(a,focus){
  if(!a.shell)return ['shell','有只小水母一直跟着我。','它抱着的螺壳和石碑上的图案一样。','游近广场的小水母，按 E 接过海螺。'];
  if(a.zone==='court'){
    if(a.seals===15)return ['to_palace','四盏灯正投向同一座建筑。','门上的星纹已经亮齐了。','向北穿过圆门，进入王宫正殿。'];
    const k=shrines.find(k=>!cleared(a,k));
    return ['to_'+k,'王庭的门和远处的灯成对出现。','门边亮起的珍珠记录了你走过的地方，四个方向可以任选。','还有一盏灯在'+districts[k]+'。靠近对应拱门，点左键出发。'];
  }
  if(a.zone==='depth')return focus==='compartment'?
    ['compartment','那只猫给谁留了位置？','进了车门才看得见座位上的东西。','往车里走，对准座位上的车票按 E。']:
    ['nextDoor','明明没有风，车门却在轻轻响。','把手上有一枚熟悉的爪印。','游到列车正中的门边，按 E 拉门。'];
  if(a.zone==='palace'){
    if(a.rang)return ['to_depth','钟声停了。门那边还亮着灯。','钟后的通道通往列车。','穿过黄金钟后面的门，进入深海车站。'];
    if(!a.warned)return ['greatBell','钟舌上落着很厚的灰。','穹顶的边缘和钟摆会一起发光。','轻敲黄金钟，绕到钟后，抬头看穹顶。'];
    if(!a.linked)return ['tidePipe','穹顶里少了那一夜映在水中的东西。','列车需要一片水面。那根铜管的一头就在车站门边。','绕到大钟左后方，转动写着「深海车站」的海螺轮。'];
    if(!a.wiped)return ['skyWindow','那个金框和站台上见过的一模一样。','还记得倒影里的人招手之前，手在玻璃上做了什么吗？','到大钟右后的黑猫旁，点一下车窗，左右移动视角擦开雾。'];
    if(!a.called)return ['skyWindow','玻璃擦亮了。拿着车票的人还在等谁？','当时你是看见怎样的手势才走近车门的？','对着擦亮的窗户按 E 招手，等他走到门前。'];
    return ['greatBell','那位乘客站到当晚你站过的地方了。','他听见的最后一声回响来自海底。','等他停在车门前，再敲响黄金钟。'];
  }
  if(cleared(a))return ['to_court','这盏灯已经亮了。','入口的潮水能送你回王庭。','从来时的拱门返回沉星王庭。'];
  if(a.zone==='garden'){
    if(a.raised)return ['upBell','沿着升起的石梯向上看。','梯顶有一座倒悬的钟楼。','按住空格上浮，点钟楼下的铜钟。'];
    if(a.jellies===7)return a.air?
      ['nursery','三把小伞都在扑腾，石梯却没有动。','水母在什么地方才浮得起来？','在花园水闸收回空气，等石梯升起。']:
      ['lift','水母的伞正一朵接一朵地展开。','海水回流需要一点时间。','等石梯升起，按住空格上浮。'];
    if(a.carried===2&&!a.air)return ['nursery','小伞往手心缩了缩。箱子还在对面。','露出浅滩，箱子才会落下来。','用花园水闸送入空气，把金色水母带到倒扣的箱子旁。'];
    if(a.carried===2)return ['cradle','断口的风把金色的小伞吹歪了。附近的鱼躲在哪里？','一团困在木箱下的空气，能载着它过岸。','到金色花托旁的倒扣箱子前，按 E 安置金色水母。'];
    if(a.carried>=0)return ['lift','小水母和石梯边的花瓣颜色一样。','灯罩里有一圈触须留下的印子。','对准圆形石梯按 E，安置手里的水母。'];
    if(a.nest)return a.air?
      ['nursery','旧木箱的侧面有水线。','水位能把箱子和它留住的空气一起托起来。','回水闸收回空气，跟着木箱去另一岸。']:
      ['cradle','那把小伞还隔着一层透明的东西。','气泡护送它到了灯座上方，接下来就用不到了。','等箱子浮到石梯旁，对准它按 E 收起气泡。'];
    if(!a.air)return ['nursery','水母下方有一朵空着的海葵。','退水时，水母会落到花托上。','在花园水闸送入空气，等水母落下。'];
    return [focus,'花瓣上有小小的触须。','水退以后，水母会停在花托上。','靠近未安置的水母，等海水退下后按 E 托起它。'];
  }
  if(a.zone==='library'){
    if(a.word>=0)return ['folio','手里的词还在发光。','缺词的句子可以一再改写。','对准书桌上的大书按 E 写入这个词。'];
    if(readable(a))return ['storybook','书桌后面传来了水声。','画里的小船在等一个掌舵的人。','绕到书桌后面，左键点第二本书就能上船。'];
    if(a.ink===2&&!a.bookmark)return ['bedmark','这张床看起来很眼熟。','枕头下闪着金光。','靠近床头，对着枕边按 E 取出书签。'];
    if(a.ink===3&&a.air&&!(a.story&8))return ['stacks','火焰还在等一场雨。','火和海水相遇，才能写出雾里的字。','到书库水闸收回空气，观察书页上的火。'];
    if(!(a.story&1))return ['word0','书上的空白恰好容得下两字。','能游动的词也能成为故事的目的地。','用 E 捉住「森林」，再对书桌上的书按 E。'];
    if(!(a.story&4)&&a.ink!==1)return ['word1','上方有个气泡，一直在等晴天。','书中写下的地方会改变身边的环境。','把「天空」写进书里，留意右侧书堆。'];
    if(!(a.story&4)&&!a.air)return ['stacks','泡泡里还关着一个词。','气泡离开水就会破，「天空」能让你跳得很高。','保持书里的「天空」，到书库水闸送入空气。'];
    if(!(a.story&4))return ['word2','右边书堆变轻了。','没有水也能借着「天空」跳上去。','在右侧书堆旁按空格跳起，在半空对「卧室」按 E。'];
    if(!a.bookmark)return ['word2','有样东西落在起床的地方了。','把房间写进故事，枕头也会一起回来。','捉住「卧室」，在书桌旁按 E 写入。'];
    if(!(a.story&8))return ['word3','树枝间有一点光。','小船需要一场能化成雾的火。','把「火焰」写入书页，让它接触海水。'];
    return ['word4','水汽把最后一个词送到了高处。','高处的字需要借助浮力去捉。','捉住「彼岸」写进书里。满水时按空格游向天花板，退水时到下方找。'];
  }
  if(a.zone==='ship'){
    if(!a.diary)return ['logbook','船外还有东西夹在纸张间。','船长把这艘船的脾气写在航海日志里。','先看船旁的航海日志。'];
    if(!a.free)return ['wedge','甲板上的铜轨有一道划痕。','铁球前面卡着一小块木头。','在船头对准木楔按 E 拔掉它。'];
    if(!a.flooded)return ['stern','看看是船头高，还是船尾高。','船尾下面困着的空气一直托着它。','在船尾铜环收回空气，让船尾降低。'];
    if(!a.plate)return a.air==='bow'?
      ['dish','轨道上有东西正在滚动。','铁球要一直滚到船尾。','等铁球压住船尾铜盘，栅门会打开。']:
      ['bow','铜盘在铁球的另一头。','被空气托起的一头会变高。','给船首送入空气，等铁球滚到船尾铜盘。'];
    if(a.drift)return ['chest','箱子已经离开了原来的地方。','天窗外的甲板比舱内高。','上浮到船尾的甲板，点漂上来的航海箱。'];
    if(a.air!=='cabin')return ['cabin','水里的箱子在不断撞上木梁。','水下的绳子不好解。','用船长室的铜环送入空气，等水退去。'];
    if(!a.rope)return ['knot','箱底为什么绑着两块软木？','箱子本可以上浮，绳子却连着地板。','在干舱内对准箱底的绳结按 E。'];
    if(!a.hatch)return ['skylight','顺着箱子上的擦痕往上看。','斜梁尽头还挡着一扇小门。','对准箱子上方的天窗锁扣按 E。'];
    return ['cabin','刚才那只杯子是怎么碰到天花板的？','软木比水轻，空舱里反倒搬不动。','在船长室收回空气，让航海箱从天窗浮出去。'];
  }
  if(a.pearl===0)return ['pearl','倒影的目光和你不太一样。','看看他指的那根柱子。','对准左边柱上的珍珠按 E。'];
  if(a.pearl===1)return ['glass','镜面的缺口是圆的。','把手里的东西递给另一边试试。','到镜面圆环前按 E，递出珍珠。'];
  if(!a.echoPair)return ['leverA','镜中的动作会慢几拍。','让他替你守住第一支把手，你就能去拉第二支。','先拉「回声」，再走到「此刻」拉住，留在旁边等倒影。'];
  if(a.mime===2)return ['replayGrip','涟漪留了下来。','最后一次动作可以一直保存在铜面上。','点「再演」把手，看看镜子另一侧。'];
  return ['lastEcho','尽头左右两侧有一处不对称。','只有倒影那边有把手。它重复的动作可以在空处做出来。','对尽头中间那块空铜面按 E 模拟下拉，再点「再演」。'];
}

export function seaHints(q){
  clues(q,'海螺',g=>{
    const a=sea(g.state);
    const target=a.zone==='garden'?q.target('jellies',a,g):a.zone==='depth'?q.target('nextDoor',a,g):null;
    const [id,...text]=seaClue(a,target);
    return [a.zone+':'+text[0],...text,id];
  });
  q.guide=(id,g)=>{
    const a=sea(g.state);
    if(!a.shell||cleared(a)||a.zone==='court'||a.zone==='depth')return q.target?.(id,a,g)??id;
    if(a.zone==='palace'&&(!a.warned||a.called)||a.zone==='garden'&&a.raised)return id;
    // No permanent marker over the solution. The third hint can place one.
    return '';
  };
}
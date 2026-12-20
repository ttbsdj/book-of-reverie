import {countShards} from './story.js';
import {strategies} from './seals.js';

// One recorded take per line. Keep key bindings and changing counters in the
// subtitle footer so that the owl can stay in character.
export const keeperLines={
  hello:'你听，树屋在打呼噜呢。我叫栗羽，替它看门。昨晚风太大，把钥匙都吹散啦！',
  feather:'树桩、菌伞、石门、倒木，还有月岩，各藏着一颗水晶。拿上我的引路羽，去解开封印吧。',
  scenery:'慢慢走，别忘了欣赏沿途的风景哦。上回我沿着原路飞回来，竟然闻到了海风的味道。',
  trail:'还在找水晶呀？让引路羽带你走一段吧。要是遇到难题，记得叫我。',
  forge:'五颗，一颗也不少！树屋门前左边有座星台，去那里就能拼好钥匙啦。',
  key:'树心锁最爱听路上的故事。要是光顾着赶路，可就要被它问住喽。',
  unlocked:'树屋醒啦！快进去听听，今天它给你留了什么故事？',
  after:'最后一页？奇怪……你走以后，我明明又听见它翻了一页。',
  ticket:'你也闻到了？原来那天吹来的，真的是海风啊。',
  gate:'沿着林口那条小路往树屋走，留意两旁长着白点的红伞。有些会成对出现哦。',
  ...Object.fromEntries(strategies.map((text,i)=>['hint'+i,text]))
};

export function keeperDialogue(s) {
  if(!s.feather)return [
    {id:'hello'},
    {id:'feather',note:'H 感应水晶　·　左键解谜　·　E 拾取'},
    {id:'scenery'}
  ];
  if(s.ticket)return [{id:'ticket'}];
  if(s.complete)return [{id:'after'}];
  if(s.unlocked)return [{id:'unlocked'}];
  if(s.key)return [{id:'key'}];
  if(s.shards===31)return [{id:'forge',note:'对准星台按 E 拼合钥匙'}];
  return [{id:'trail',note:'还差 '+(5-countShards(s))+' 颗水晶　·　按 H 感应　·　解谜时可点「栗羽提示」'}];
}

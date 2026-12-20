// Ink and gouache panoramas for the six pauses in the fall. Coordinates use
// one 1000 × 400 drawing surface, shared by the artwork and keyboard targets.
const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const group=(x,y,ink,scale=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${scale})">${ink}</g>`;
const box=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const oval=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const line=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const brass='url(#brass)',wood='url(#wood)',glow='url(#lamplight)',ink='#101834',ivory='#ffebbd',red='#d14c3c';
const flare=(x,y,r)=>oval(x,y,r,r,glow);
const star=(x,y,size)=>group(x,y,path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10',ivory),size);
const gradient=(id,colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
const palettes=['1b3055 617e98 de9e85','3c4979 dd8d87 ffd381','1d295c 75537e f29472','101b46 315883 88bacc','1f1a4b 793d70 f89973','242151 915378 fcc589'];
function harbor(i){
  const sky=palettes[i],moon=i===3?855:704;
  return `<defs>${gradient('evening',sky)}${gradient('water','7393a9 285174 10233c')}
  ${gradient('brass','ffe8a0 f0b455 ad5e31 fdc870') }${gradient('wood','985348 612e31 361f2e')}
  ${gradient('windowFog','a6ceda d6dfde abc6cf')}
  <radialGradient id="lamplight"><stop stop-color="#ffebb0" stop-opacity=".96"/><stop offset=".25" stop-color="#ffc567" stop-opacity=".47"/><stop offset="1" stop-color="#fb8746" stop-opacity="0"/></radialGradient>
  <radialGradient id="edge"><stop offset=".55" stop-color="#171427" stop-opacity="0"/><stop offset="1" stop-color="#100e25" stop-opacity=".43"/></radialGradient>
  <pattern id="grain" width="160" height="130" patternUnits="userSpaceOnUse"><filter id="texture"><feTurbulence baseFrequency=".51" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#texture)" opacity=".105"/></pattern>
  </defs>`+
  box(0,0,1000,242,'url(#evening)')+
  many(82,j=>oval(j*149%1000,j*j*31%147,.6+j%5*.26,1.25,'#fff9df9a'))+
  flare(moon,88,147)+oval(moon,88,32,32,'#fff2c8')+
  many(8,j=>star(37+j*263%940,22+j*211%101,.46+j%5*.13))+
  many(9,j=>group(j*591%1080-100,79+j*39%100,path('M-100 8 Q-41 4-18 2Q-9-6 12-6T61 0L184 7Z','#fff1df26'),.75+(j%3)*.28))+
  path('M0 141L96 113 238 184 314 153 413 208 504 193 576 214 768 162 832 182 955 128 1000 163V250H0Z','#33395777')+
  path('M0 165L34 141 62 164 89 157 213 204 326 189 445 231H700L826 204 916 177 942 186 1000 144V245H0Z','#233259b0')+
  many(39,j=>{
    const x=j*28-40,y=223-((j*23)%39)*Math.abs(x-500)/340;
    return group(x,y,path('M0 52V0L15-11 32 0V55Z',j%2?'#253658':'#353552')+
      box(6,5,5,8,'#ffc680')+box(19,5,5,8,j%3?'#ffdf8b':'#67495b'));
  })+
  box(0,235,1000,170,'url(#water)')+
  many(180,j=>{
    const x=(j*237)%1050-40,y=236+(j*83)%165;
    return box(x,y,6+j*j%42,1+j%3,Math.abs(x-moon)<(y-190)*.53?'#ffe6aeae':j%3?'#e5ebfa48':'#0b23417f');
  });
}
function tower(x,y,s,light=true){
  return group(x,y,path('M-34 0L-19-122H19L36 0',ivory)+path('M1 0L4-122H19L36 0','#956069')+
    path('M-28-39L-25-65 24-93 28-67ZM-32 0L-29-15 28-43 32-17 7 0',red)+
    box(-19,-155,38,35,light?'#ffde85':ink)+
    line('M-18-153V-122M0-152V-122M18-152V-122M-28-122H28',ink,6)+
    path('M-30-154L0-181 30-154',ink)+line('M0-170V-193',ink,4)+
    box(-8,-28,16,30,ink,6)+box(-5,-102,10,15,ink,3)+
    (light?flare(0,-139,64)+star(0,-139,1.45):''),s);
}
function boat(x,y,s){
  return group(x,y,line('M0-90V0',ink,4)+path('M-7-84L-7-16-65-16ZM6-69L8-15H47Z',ivory)+
    path('M-72-9H64L46 7H-52Z',ink)+line('M-66-7H60',brass,4)+path('M0-91H29L0-79',red),s);
}
function ledge(y){
  return box(-5,y,1010,415-y,wood)+box(0,y,1000,5,brass)+
    many(8,j=>line(`M${j*147} ${y+7}l${(j-3)*43} 203`,'#26183677',4))+
    many(42,j=>box(j*251%1092-100,y+12+j*51%125,41+j*57%93,1.5,'#f5aa6233'));
}
function frame(){
  return [-25,939].map(x=>group(x,-6,box(0,0,91,427,wood)+box(12,0,61,420,ink)+box(20,0,42,420,'#452336')+
    box(15,0,3,425,brass)+box(61,0,3,425,brass)+many(5,j=>star(41,36+j*83,.87)))).join('')+box(0,0,1000,10,wood)+box(0,10,1000,4,brass);
}
function kitten(x,y,s){
  return group(x,y,line('M4 2Q49 5 55-16T68-33','#1e2033',13)+
    oval(3,-8,43,36,'#202235')+oval(-4,-5,18,29,'#f5d9b2')+
    box(-25,-36,47,10,red,4)+oval(-2,-25,6,7,'#ffce72')+
    path('M-40-57L-39-101-13-80 15-80 39-103 41-50','#222039')+
    path('M-33-88L-15-71-33-62ZM32-90L17-71 34-61','#d97b75')+
    oval(0,-56,41,29,'#242338')+
    [-17,17].map(dx=>oval(dx,-59,8,9,'#eab355')+oval(dx,-59,3,7,'#19192b')+oval(dx-2,-62,2,2,'white')+
      oval(dx,-41,10,6,'#f8dbb3')+oval(dx,19,12,6,ivory)).join('')+
    path('M-6-49H6L0-44','#f3937f')+line('M20-46L54-51M19-41L54-37M-20-46L-54-51M-19-41L-54-37',ivory,1.3),s);
}

function platform(n,hit){
  if(n===0)hit('scarf','红围巾',304,75,168,139);
  if(n<3)hit('cat','小猫',n<2?239:308,240,156,126);
  hit('basket','藤篮',614,182,246,193);
  hit('bell','站铃',777,13,130,128);
  const x=n===1?538:377,y=n===1?281:117;
  return tower(142,233,.68)+boat(589,236,.65)+ledge(277)+
    many(57,j=>line(`M${j*137%987} ${j*31%272}l-7 17`,'#bfddf672',1.8))+
    box(0,0,1000,27,wood)+line('M0 30H1000',brass,3)+
    [42,926].map(x=>box(x,15,30,288,ink)+box(x+21,22,6,262,'#724851')+box(x-13,250,54,60,ink)).join('')+
    line('M43 142Q50 27 206 21M931 143Q927 23 759 16',ink,14)+
    oval(329,350,287,27,'#1016299f')+
    [129,503].map(x=>line(`M${x} 98l19 146-22 86m20-94l38 80`,ink,18)).join('')+
    many(3,j=>group(86+j*6,95+39*j,box(0,0,454,35,wood,6)+box(0,0,454,3,brass,2)+oval(49,12,4,4,brass)+oval(418,12,4,4,brass)))+
    box(80,216,491,28,wood,6)+box(82,216,488,7,brass,3)+
    (n<3?kitten(n<2?318:386,332,.76):'')+
    group(846,75,line('M0-65V0',brass,7)+oval(0,30,12,14,brass)+
      path('M-52 30C-24 6-46-40 0-40S24 6 52 30Z',brass)+line('M-41 21H41','#90522e',4)+star(-17,-13,1.1),1,-8)+
    oval(733,366,139,20,'#1016298f')+line('M646 295C630 139 836 137 826 294','#be7843',14)+
    line('M647 288C640 146 834 144 826 294','#ffca75',5)+oval(734,282,117,26,'#381d2a')+
    (n>=2?oval(734,276,114,23,red)+line('M632 281Q716 247 827 280','#ff8761',7):'')+
    (n===3?kitten(721,268,.84):'')+
    path('M617 282Q729 319 852 282L829 355Q737 385 639 355Z','#bc7336')+
    many(5,j=>line(`M${625+j*4} ${289+j*14}q${108-j*4} 33 ${219-j*8} 0`,'#f6b65c',7))+
    many(10,j=>line(`M${639+j*21} ${291+Math.sin(j*.347)*14}l${(5-j)*3} 65`,'#91493193',6))+
    (n<2?group(x,y,path('M-64-17Q0-36 65-18L81 98 18 105 5 6-64 13Z',red)+
      line('M20 75L77 69M22 87L78 81','#ffbc72',6)+many(10,j=>line(`M${20+6*j} ${104-j*.6}l1 12`,red,4)),n?.7:1,n?-23:0):'')+frame();
}
function mail(n,hit){
  hit('glass',n?'海湾':'雾窗',134,17,743,217);
  const stamps=['bridge','tower','sail'];
  return tower(295,228,1.04)+boat(589,225,.94)+
    line('M660 209Q786 76 939 209M660 196L942 196','#25334a',13)+
    many(7,j=>line(`M${705+j*32} 194v46`,'#25334a',8))+
    (n?path('M295 84L970 50 955 225Z','#ffeb9b62')+flare(296,83,61):
      '<mask id="fogMask"><rect width="1000" height="260" fill="white"/><path id="wipeTrace" fill="none" stroke="black" stroke-width="143" stroke-linecap="round" stroke-linejoin="round"/></mask><g mask="url(#fogMask)">'+
      box(0,0,1000,256,'url(#windowFog)')+
      many(99,j=>oval(j*137%995,12+j*67%231,2+j%3,4+j%6,'#ffffff77'))+
      line('M319 176Q337 77 448 110T554 84Q587 41 681 100','#ffffff7a',17)+'</g>')+
    frame()+ledge(253)+
    group(207,329,box(-114,-61,228,122,'#edd1a0',4)+line('M-114-58L0 8 114-58M-113 58L-26-9M113 58L26-9','#b57f60')+
      oval(0,8,17,16,red)+star(0,7,1.03),1,-6)+
    stamps.map((id,j)=>{
      const x=453+194*j;
      hit(id,['石桥邮戳','灯塔邮戳','帆船邮戳'][j],x-77,253,154,139);
      const art=[line('M-36 19Q0-37 36 19M-37-12H36',ink,6),tower(0,30,.34,false),boat(0,25,.55)][j];
      return group(x,324,oval(6,8,66,60,ink)+oval(0,0,65,60,brass)+oval(0,0,57,52,ink)+oval(0,0,53,48,'#ffe1a1')+art+
        (n===2&&j===1?flare(0,0,104)+star(0,0,2):''),1,j*8-9);
    }).join('')+(n===2?path('M118 302L248 216 231 267 340 261 211 342 208 288Z',ivory):'');
}
function luggage(n,hit){
  hit('tag','旧行李牌',104,23,169,147);
  return frame()+ledge(296)+
    box(65,35,870,13,wood)+box(65,36,870,3,brass)+
    many(17,j=>line(`M${315+j*36} 36v23q0 13-13 7`,brass,4))+
    group(185,103,line('M0-85Q-33-73 0-46T0-85',brass)+
      path('M-59-31L-25-54H25L59-31V52H-59Z','#eece93')+oval(0,-43,5,5,ink)+
      (n?path('M16-26A32 32 0 1 0 27 25Q-17 23 16-26','#403756'):
        line('M-36-7H36M-36 7H27M-36 22H8','#a76544',5)),1,n?-8:11)+
    ['amber','blue','red'].map((id,j)=>{
      const x=213+j*288,y=j===1?260:276;
      hit(id,['琥珀色皮箱','蓝色皮箱','红色皮箱'][j],x-131,y-86,262,174);
      return group(x,y,oval(3,80,144,20,'#0c142878')+
        line('M-39-73V-100Q0-120 39-100V-73',ink,16)+line('M-39-72V-100Q0-120 39-100V-72',brass,6)+
        box(-133,-82,266,171,ink,22)+box(-131,-82,262,162,['#ce7638','#22597a','#a63740'][j],20)+
        box(-130,-82,260,6,'#fff0be69',8)+box(-131,-17,262,96,'#1e102733',14)+
        [-91,70].map(x=>box(x,-83,22,163,'#452432',5)+box(x+3,-83,2,163,'#c38755')+box(x-3,-19,29,29,brass,4)).join('')+
        line('M-130-17H130',ink,5)+oval(0,-10,36,36,brass)+oval(0,-10,31,31,ink)+
        (j===2?star(0,-11,2.6):path('M10-30A21 21 0 1 0 19 1Q-12 0 10-30',ivory))+
        (j?group(-37,49,line('M-26 0H33',ink,5)+many(7,k=>line(`M${k*9-26}-6l4 13`,ivory,3)),1,-12):'')+
        (n===2&&j===1?flare(0,-10,149)+star(0,-9,3):''),1,j===1?0:j===2?3:-2);
    }).join('');
}

function lampRoom(n,hit){
  hit('window',n?'窗扣':'漏风的窗',662,23,252,232);
  hit('match','火柴盒',122,282,193,111);
  hit('lamp','油灯',346,115,175,240);
  hit('mirror','铜镜',107,33,204,230);
  const lit=n>=3;
  const flame=group(0,0,flare(0,0,122)+path('M0 15Q-23 5 0-33Q23 5 0 15','#ffe991')+star(0,-1,.86));
  return boat(n<4?842:738,224,.82)+
    path('M560 250L606 188 650 226 698 232 728 250ZM904 248L948 188 976 238Z',ink)+
    (n?box(612,0,352,274,'#86c4ff27')+line('M636 243L740 10M661 243L761 14','#ffffff28',11)+box(610,0,18,274,wood):
      line('M919 0L709 36V222L919 269M709 36L919 0',wood,13)+
      many(3,j=>group(546,96+j*61,line('M305-12Q168 14 68-2T36-19Q54-32 53-16','#d0e9f9a3',3),1,j*5-5)))+
    box(n?616:701,114,39,10,brass,5)+frame()+ledge(271)+
    (lit?path(n===3?'M140 89L0 2V302L146 127Z':'M184 90L932 100 956 286 187 124Z','#ffe48578'):'')+
    group(209,137,box(-11,85,22,80,brass)+oval(0,161,68,11,brass)+
      group(0,0,oval(0,0,78,113,brass)+oval(0,0,70,104,ink)+oval(0,0,66,98,'#6c9fab')+
        line('M-49 30L28-77M-32 55L43-50','#f2f6ee88',11)+(lit?flare(3,0,140):''),1,n===4?21:-18))+
    group(430,212,oval(0,126,101,15,'#131226ab')+
      line('M-58 85V-33Q0-120 58-33V85',brass,12)+
      path('M-35-49Q-29-7-41 13Q-56 56-28 70H28Q56 56 41 13Q29-7 35-49Z',lit?'#ff9f3b':'#94d2de8f')+
      box(-14,46,28,27,ink)+line('M-28 7V34','#f7fbdd',6)+
      box(-50,-60,100,14,brass,5)+box(-29,-78,58,23,wood,5)+
      box(-68,68,136,44,wood,15)+box(-66,72,132,9,brass,4)+oval(0,110,79,14,brass)+
      (lit?group(0,29,flame,1.65):''))+
    group(211,341,box(-79,-28,158,76,ink,6)+box(-80,-37,158,64,ivory,6)+box(-75,-32,111,54,red,6)+star(-18,-5,2)+
      many(5,j=>line(`M${46+j*6}-28v43`,'#b5714a',4)),.95,-7)+
    (n===2?line('M263 320L312 246',ivory,6)+group(313,241,flame):'');
}
function recordRoom(n,hit){
  const notes=[
    path('M-18 7Q-2 5-20-14Q4-14 5 0L24-16Q18 7 7 12L-16 16Z',ivory),
    path('M-7 19Q-39-14-14-14Q0-29 14-14Q39-14 7 19Z',ivory)+line('M0 14V-12M-4 14L-14-8M4 14L14-8','#996452',2),
    many(6,j=>group(0,0,oval(0,-11,7,10,ivory),1,j*60))+oval(0,0,6,6,'#e87950')
  ];
  hit('needle','唱针',284,172,160,119);
  const discs=['bird','shell','flower'].map((id,j)=>{
    if(n&&j===1)return '';
    const x=539+j*155;
    hit(id,['飞鸟唱片','海螺唱片','花朵唱片'][j],x-69,201,138,191);
    return group(x,296,box(-65,-81,130,167,['#407984','#cb795a','#7a4860'][j],4)+
      box(-59,-75,118,155,ivory,3)+oval(0,0,58,58,ink)+
      many(5,k=>oval(0,0,53-k*4,53-k*4,k%2?ink:'#2c2e47'))+
      oval(0,0,31,31,['#296374','#bf6035','#91414d'][j])+notes[j],1,j*6-6);
  }).join('');
  return tower(543,220,.74)+frame()+ledge(279)+discs+
    group(235,269,box(-139,-15,278,110,ink,12)+box(-141,-19,282,106,wood,10)+
      box(-144,-19,288,12,brass,5)+box(-145,74,290,9,brass,5)+star(0,35,2)+line('M-101 35H-38M38 35H101',brass,4)+
      line('M112-33Q164-122 68-147',brass,21)+
      path('M103-147Q47-143-38-230L-118-92Q0-136 93-122Z',brass)+
      group(-77,-158,oval(0,0,91,78,brass)+oval(0,0,82,69,'#833e31')+
        many(14,k=>group(0,0,path('M0 0L-11-65 0-68Z','#ffc86552'),1,k*26))+oval(0,0,29,26,ink),1,-43)+
      oval(-6,-26,128,28,brass)+oval(-6,-30,118,25,n?ink:'#705045')+
      (n?oval(-6,-30,39,11,'#e08845'):'')+
      line(n===2?'M151-69L99-51 37-29':'M151-69L89-70 68-57',brass,12)+oval(150,-66,15,14,brass))+
    (n===2?many(5,j=>star(399+j*93,115+Math.sin(j*2.2)*39,1.37)):'');
}
function lastStop(n,hit){
  hit('door',n===2?'敞开的车门':'车门把手',n===2?260:398,124,165,160);
  if(n<2)hit('keeper','守灯人',n?574:675,52,193,254);
  hit('go','通行灯',110,145,118,109);
  return tower(358,218,.94)+ledge(253)+
    group(n>=2?630:n?670:785,191,
      line('M-17 44L-31 99M13 44L28 95',ink,19)+
      path('M-54 64L-31-43Q0-62 31-43L54 64Z','#1c3544')+
      oval(0,-73,30,37,'#c88e69')+path('M-31-83Q-49-44 12-31L21-59 29-72Z','#46323d')+
      path('M-47-90H-31Q-28-133 28-115L42-87H53L49-81H-45',ink)+
      path('M-36-55L29-43 44 9 27 16 13-26-33-37Z',red)+
      line('M-27-27L-77-52',ink,19)+box(-94,-48,32,45,brass,3)+flare(-78,-25,87)+star(-78,-27,1.2)+
      (n>=2?kitten(0,21,.6):''),n>=2?1.31:.96)+
    (n===2?'':box(215,0,702,340,'#9fe1ef2f')+
      many(2,j=>line(`M${231+j*34} 230L${314+j*34} 15`,'#ffffff26',13)))+
    frame()+box(58,9,205,346,'#1a3945')+
    box(103,26,131,244,ink,40)+
    [n===1||n===2?'#f85939':'#59293c',n===0||n===3?'#62dc97':'#203840'].map((color,j)=>
      group(169,90+j*107,oval(0,0,51,51,brass)+oval(0,0,47,47,ink)+oval(0,0,40,40,color)+
        (color==='#f85939'||color==='#62dc97'?flare(0,0,82):'')+
        (j?path('M-10-22L20 0-10 22',ivory):n?'<text y="15" font-size="42" text-anchor="middle" fill="#fff1be">停</text>':line('M-21-21H21V21H-21Z','#d69076',2)))).join('')+
    group(n===2?337:475,0,box(-26,0,52,350,wood)+box(11,0,7,350,brass)+
      box(-14,140,30,113,brass,9)+oval(0,193,23,23,ink)+box(0,184,78,18,brass,9))+
    box(49,331,897,69,wood)+box(50,331,896,8,brass)+many(17,j=>star(89+j*51,366,.82));
}

const pictures=[platform,mail,luggage,lampRoom,recordRoom,lastStop];
export function picture(i,n,finished){
  const buttons=[];
  function hit(id,label,x,y,w,h){
    buttons.push(`<button type="button" data-object="${id}" aria-label="${label}"
      style="left:${x/10}%;top:${y/4}%;width:${w/10}%;height:${h/4}%"><span>${label}</span></button>`);
  }
  const body=pictures[i](n,hit);
  return `<svg viewBox="0 0 1000 400" aria-hidden="true">${harbor(i)}${body}
    ${box(0,0,1000,400,'url(#edge)')}${box(0,0,1000,400,'url(#grain)')}</svg>`+
    (finished?'':buttons.join(''));
}

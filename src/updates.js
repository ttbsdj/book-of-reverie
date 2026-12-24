import repository from '../desktop/repository.json';

const find=id=>document.getElementById(id);
const win=window.reverieDesktop;
const dialog=find('updates'), note=find('updateNote'), action=find('updateAction');
const bar=find('downloadBar'), page=find('releasePage');
let next='close',busy=false,sequence=0;
const show=(title,text,button,task)=>{
  find('updateHeading').textContent=title;note.textContent=text;
  action.querySelector('span').textContent=button;
  action.hidden=!button;page.hidden=busy;next=task;
};
function close(){
  sequence++;
  if(busy)win?.cancelUpdate();
  busy=false;dialog.close();
}
async function run(task){
  if(task==='close'||busy){close();return;}
  if(!win){
    show('窗口试玩版','在 GitHub 发布页下载最新的 Playtest 压缩包，完整解压后打开 index.html。请保留同目录下的 media 文件夹。','返回游戏','close');
    return;
  }
  const id=++sequence;
  const install=task==='install';
  busy=true;bar.hidden=!install;bar.removeAttribute('value');
  show(install?'下载中':'检查更新',install?'正在核对发布信息…':'正在检查 GitHub 上的正式版本…','取消','close');
  let response;
  try{response=await (install?win.installVersion():win.checkVersion());}
  catch{response={state:'error',message:'连接更新服务失败，请稍后重试。'};}
  if(id!==sequence)return;
  busy=false;bar.hidden=true;
  switch(response.state){
    case 'cancelled':close();break;
    case 'current':show('已是最新版本','当前版本为 v'+__GAME_VERSION__+'，已是最新正式版。','返回游戏','close');break;
    case 'available':{
      const mb=(response.size/1048576).toFixed(1);
      const mode=response.portable?'免安装版可从发布页另行下载。':'安装向导会沿用原目录，存档将保留。';
      show('发现新版本','v'+__GAME_VERSION__+'   →   v'+response.version+'　·　'+mb+' MB\n下载并校验完成后将退出游戏，打开安装向导。\n'+mode,'下载并安装','install');
      break;
    }
    case 'opening':show('校验通过','正在打开安装向导…','','close');break;
    default:show('暂时无法更新',response.message||'请稍后重试。','重新检查','check');
  }
}
find('buildInfo').textContent='梦隙之书  ·  v'+__GAME_VERSION__+'  ·  正式版';
find('checkVersion').addEventListener('click',()=>{
  if(dialog.open)return;
  dialog.showModal();run('check');
});
find('closeUpdate').addEventListener('click',close);
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
document.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();close();}
},true);
action.addEventListener('click',()=>run(next));
page.addEventListener('click',()=>{
  if(win)win.releases();
  else window.open('https://github.com/'+repository.owner+'/'+repository.repo+'/releases/latest','_blank','noopener,noreferrer');
});
win?.onDownload?.(n=>{
  if(!busy||bar.hidden)return;
  bar.value=n;
  note.textContent=n===100?'正在校验安装包…':'安装包已下载 '+n+'%';
});
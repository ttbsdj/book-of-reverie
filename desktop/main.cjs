'use strict';
const {app, BrowserWindow, Menu, protocol, session, screen, ipcMain}=require('electron');
const {filmResponse}=require('./film.cjs');
const fs=require('node:fs');
const path=require('node:path');
const checking=process.argv.includes('--reverie-check');
const name='梦隙之书';
const origin='reverie://game/index.html';
app.setName(name);
const data=checking
  ? path.join(app.getPath('temp'),'ReverieCheck-'+process.pid)
  : path.join(app.getPath('appData'),'BookOfReverie');
fs.mkdirSync(data,{recursive:true});
app.setPath('userData',data);
app.setPath('sessionData',data);
app.setAppUserModelId('game.bookofreverie.desktop');
protocol.registerSchemesAsPrivileged([{scheme:'reverie',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
const cfg=path.join(data,'window.json');
const readFull=()=>{try{return JSON.parse(fs.readFileSync(cfg,'utf8')).fullscreen!==false;}catch{return true;}};
let game;
let fullscreen=readFull();
function sendMode(){
  if(!game||game.isDestroyed())return;
  fullscreen=game.isFullScreen();
  game.webContents.send('window:change',fullscreen);
  if(!checking)try{fs.writeFileSync(cfg,JSON.stringify({fullscreen}));}catch{}
}
function toggle(){
  if(!game || game.isDestroyed())return false;
  fullscreen=!game.isFullScreen();
  game.setFullScreen(fullscreen);
  return fullscreen;
}
function isLocal(e){return !!game && e.sender===game.webContents && e.senderFrame?.url===origin;}
function input(e,key) {
  if(key.type!=='keyDown')return;
  if(key.key==='F11'||key.code==='F11'||(key.alt&&(key.key==='Enter'||key.code==='Enter'))){
    e.preventDefault();
    if(!key.isAutoRepeat)toggle();
  }
}
async function open(){
  Menu.setApplicationMenu(null);
  // Stable local origin across portable launches, even when the temporary
  // runtime directory changes. No HTTP listener or external server.
  const html=fs.readFileSync(path.join(__dirname,'index.html'));
  protocol.handle('reverie',request=>{
    if(request.url==='reverie://game/media/last-show.mp4')return filmResponse(request);
    if(request.url!==origin)return new Response(null,{status:404});
    return new Response(html,{headers:{
      'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'none'; img-src data: blob:; media-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none';"
    }});
  });
  const {width,height}=screen.getPrimaryDisplay().workAreaSize;
  const scale=Math.min(width/1280,height/720,.995);
  const w=Math.max(720,Math.floor(1280*scale*.959));
  const h=Math.max(446,Math.floor(w*9/16));
  game=new BrowserWindow({
    title:name,icon:path.join(__dirname,'game.ico'),show:false,width:w,height:h,
    minWidth:Math.min(854,width),minHeight:Math.min(490,height),useContentSize:true,
    fullscreen:checking?false:fullscreen,fullscreenable:true,resizable:true,autoHideMenuBar:true,
    backgroundColor:'#101c2b',webPreferences:{
      preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,
      contextIsolation:true,sandbox:true,webSecurity:true,webviewTag:false,
      backgroundThrottling:!checking,spellcheck:false,devTools:false
    }
  });
  const wc=game.webContents;
  require('./updates.cjs').register(require('electron'),game,isLocal);
  wc.setWindowOpenHandler(()=>({action:'deny'}));
  wc.on('will-navigate',(e,url)=>{if(url!==origin)e.preventDefault();});
  wc.on('before-input-event',input);
  wc.on('page-title-updated',e=>e.preventDefault());
  wc.on('render-process-gone',()=>{if(checking)app.exit(32);});
  wc.on('did-fail-load',(_e,code)=>{if(checking&&code!==-3)app.exit(33);});
  // Restrict Chromium's OS mouse lock to the local game window.
  const canLock=(contents,permission)=>permission==='pointerLock' &&
    contents===wc && !wc.isDestroyed() && contents.getURL()===origin;
  session.defaultSession.setPermissionCheckHandler(canLock);
  session.defaultSession.setPermissionRequestHandler((contents,permission,reply)=>reply(canLock(contents,permission)));
  const deactivate=()=>{if(!wc.isDestroyed())wc.send('window:deactivate');};
  game.on('blur',deactivate);
  game.on('minimize',deactivate);
  game.on('enter-full-screen',sendMode);
  game.on('leave-full-screen',sendMode);
  game.on('closed',()=>{game=null;app.quit();});
  ipcMain.handle('window:fullscreen',e=>isLocal(e)&&game.isFullScreen());
  ipcMain.handle('window:toggle',e=>isLocal(e)&&toggle());
  ipcMain.on('window:quit',e=>{if(isLocal(e))app.quit();});
  ipcMain.on('game:ready',e=>{
    if(!isLocal(e))return;
    sendMode();
    if(checking){
      // Hidden startup check for the shipped binary. Exercise the same event
      // handlers as both user shortcuts, and propagate failure to the launcher.
      input({preventDefault(){}},{type:'keyDown',key:'F11'});
      setTimeout(()=>{
        if(!game.isFullScreen())return app.exit(34);
        input({preventDefault(){}},{type:'keyDown',key:'Enter',alt:true});
        setTimeout(async()=>{
          if(game.isFullScreen())return app.exit(35);
          // Check a decoded frame well beyond the initial buffer in the
          // extracted build. Never read or write a player's progress here.
          try{
            const played=await wc.executeJavaScript(`new Promise(resolve=>{
              const video=document.getElementById('featureFilm');
              video.muted=true;
              video.preload='auto';
              video.onloadedmetadata=()=>{video.currentTime=video.duration*.65;};
              video.onseeked=()=>resolve(video.videoWidth===1920&&video.videoHeight===1080
                &&video.readyState>=2&&Math.abs(video.currentTime-video.duration*.65)<.1);
              video.onerror=()=>resolve(false);
              video.src='media/last-show.mp4';
            })`);
            app.exit(played?0:38);
          }catch{app.exit(38);}
        },400);
      },400);
    }
  });
  if(!checking) game.once('ready-to-show',()=>{game.show();game.focus();});
  else setTimeout(()=>app.exit(36),45000);
  await game.loadURL(origin);
}
if(!checking&&!app.requestSingleInstanceLock())app.quit();
else {
  app.on('second-instance',()=>{if(game){if(game.isMinimized())game.restore();game.show();game.focus();}});
  app.whenReady().then(open).catch(err=>{console.error(err);app.exit(37);});
}
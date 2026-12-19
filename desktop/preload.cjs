const {contextBridge,ipcRenderer}=require('electron');

// Only expose the window actions used by the game. The world has no Node API.
contextBridge.exposeInMainWorld('reverieDesktop',{
  fullscreen:()=>ipcRenderer.invoke('window:fullscreen'),
  toggle:()=>ipcRenderer.invoke('window:toggle'),
  listen:fn=>ipcRenderer.on('window:change',(_event,value)=>fn(value)),
  whenInactive:fn=>ipcRenderer.on('window:deactivate',()=>fn()),
  ready:()=>ipcRenderer.send('game:ready'),
  quit:()=>ipcRenderer.send('window:quit')
});

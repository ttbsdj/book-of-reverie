import * as T from 'three';
import './updates.js';
import { tex } from './geometry.js';
import { loadArt } from './materials.js';
import { createRenderer } from './render.js';
import { makeRoom, titlePose, onDesk, onPlate } from './room.js';
import { makeGarden } from './garden.js';
import { makeForest, makeTreeRoom } from './forest.js';
import { makeStation } from './tide-station.js';
import { makeTunnel } from './time-tunnel.js';
import { makeAtlantis } from './atlantis.js';
import { makeHarbour } from './harbour.js';
import { makeTheatre } from './theatre.js';
import { makePress } from './press.js';
import { makeDawn } from './dawn.js';
import { makeCinema } from './cinema.js';
import { playStoryFilm } from './story-film.js';
import { previewBook,previewScene,storyMenu } from './story-preview.js';
import { journal } from './handbook.js';
import { sea,districts } from './sea-progress.js';
import { TideEvents } from './tide-events.js';
import { Archive } from './archive.js';
import { Opening, bookRest } from './opening.js';
import { Pilot, useTarget } from './explore.js';
import { MouseLook } from './mouse-look.js';
import { ForestRites } from './forest-rites.js';
import { Soundscape } from './audio.js';
import { $, Interface, loadPrefs, storage } from './ui.js';
import { fresh, restore, step, AREAS } from './story.js';
import { chapterStart, visitedAreas } from './chapters.js';
import {voyage} from './river.js';
import { tourAreas,tourStart } from './tour.js';
import { clamp, range } from './motion.js';

class Game {
  constructor(){
    this.phase='loading';this.modal=null;
    this.time=0;this.menuTime=0;this.last=0;this.transition=null;
    this.state=fresh();this.saved=__STORY_PREVIEW__?null:restore(storage.read('save'));
    this.filmUnlocked=!__TOUR_PREVIEW__&&!__STATION_PREVIEW__&&storage.read('story-film')==='true';
    this.chapters=[];
    if(__TOUR_PREVIEW__)this.chapters=tourAreas();
    else if(!__STATION_PREVIEW__){
      let last;
      try{last=JSON.parse(storage.read('chapters'));}catch{}
      this.chapters=visitedAreas(this.saved,last);
      if(this.chapters.length&&this.chapters.at(-1)!==last)storage.write('chapters',this.chapters.at(-1));
    }
    this.opts=loadPrefs();
    this.audio=new Soundscape();
    this.audioSync();
    this.canvas=$('world');
    this.ui=new Interface(this.opts,(a,area)=>this.action(a,area),key=>this.setting(key));
    this.rites=new ForestRites(this);
    this.events=new TideEvents(this);
    this.archive=new Archive(this);
    this.cam=new T.PerspectiveCamera(66,innerWidth/innerHeight,.035,80);
    this.pilot=new Pilot(this.cam);
    this.keyboardLook=false;
    this.previewMode=!window.reverieDesktop && !(__TEST__ && location.search.includes('locktest'));
    this.trial=false;
    this.mouse=new MouseLook(this.canvas,
      (dx,dy)=>{
        if(!this.modal&&this.phase==='play')this.pilot.look(dx,dy,this.opts.sensitivity);
      },
      ()=>this.loseFocus(),
      ()=>this.requireMouse());
    this.w=null;this.opening=null;
    this.lastResize=0;
    this.frame=stamp=>{
      if(!this.last)this.last=stamp;
      const dt=Math.max(.0001,Math.min(.083,(stamp-this.last)*.001));
      this.last=stamp;
      if(!document.hidden)this.advance(dt);
      window.requestAnimationFrame(this.frame);
    };
  }
  async start() {
    this.display=createRenderer(this.canvas);
    this.resize();
    await loadArt(GAME_ART);
    $('theBooth').src=tex.porthole.image.src;
    this.room=makeRoom();
    this.bind();
    this.menu();
    this.tick(0);
    window.reverieDesktop?.ready();
    if(__TEST__){
      window.game=this;
      if(location.search.includes('manual')){
        window.runFor=(seconds,draw=true)=>{
          for(let t=0;t<seconds-1e-6;t+=1/60)this.advance(Math.min(1/60,seconds-t),false);
          if(draw)this.draw();
        };
        return;
      }
    }
    requestAnimationFrame(this.frame);
  }
  resize() {
    this.cam.aspect=innerWidth/Math.max(1,innerHeight);this.cam.updateProjectionMatrix();
    this.display.resize(innerWidth,innerHeight,this.opts.quality);
    if(this.w && this.modal)this.draw();
  }
  audioSync(){
    this.audio.muted=this.opts.muted;this.audio.volume=this.opts.volume/100;
    this.audio.music=this.opts.music;this.audio.set();
  }
  setting(key) {
    this.audioSync();
    storage.write('prefs',this.opts);
    if(key==='quality')this.resize();
    if(key==='volume' || key==='music')this.audio.start();
  }
  bind(){
    const doc=document, canvas=this.canvas;
    window.addEventListener('resize',()=>this.resize());
    doc.addEventListener('visibilitychange',()=>{
      this.last=0;
      if(doc.hidden) {
        this.loseFocus();this.audio.pause();
      }else if((!this.modal||this.modal==='rites')&&this.audio.ctx)this.audio.start();
    });
    window.addEventListener('blur',()=>this.loseFocus());
    window.reverieDesktop?.whenInactive(()=>this.loseFocus());
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();this.loseFocus();
      this.ui.error('画面连接已中断，请重新加载。');
    });
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    // The window preview intentionally leaves the system cursor free.
    if(this.previewMode){
      let last=null;
      const clear=()=>{last=null;};
      canvas.addEventListener('mouseleave',clear);
      window.addEventListener('blur',clear);
      canvas.addEventListener('mousemove',e=>{
        if(this.modal||this.phase!=='play'){clear();return;}
        if(last)this.pilot.look(e.clientX-last.x,e.clientY-last.y,this.opts.sensitivity*1.35);
        last={x:e.clientX,y:e.clientY};
      });
    }
    canvas.addEventListener('mousedown',e=>{
      if(this.modal||e.button!==0)return;
      e.preventDefault();
      if(this.phase==='spring'){this.endSpring();return;}
      if(this.phase==='passage'){this.finishPassage(true);return;}
      if(this.phase==='event'){this.events.next();return;}
      if(this.phase==='intro'){
        if(this.mouse.failed)this.capture();
        this.opening.advance(this.time);return;
      }
      if(this.phase!=='play')return;
      if(!this.previewMode&&!this.locked&&!this.keyboardLook){this.capture();return;}
      useTarget(this,'click');
    });
    doc.addEventListener('keydown',e=>{
      if((e.altKey && e.code==='Enter') || e.code==='F11'){
        if(!window.reverieDesktop && document.fullscreenEnabled){
          e.preventDefault();
          if(!e.repeat)this.action('fullscreen');
        }
        return;
      }
      const dive=this.phase==='play'&&!this.modal&&this.state.area==='ocean'&&/^(Control(Left|Right)|Key[WASDEH]|Space|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code);
      if(e.isComposing||(e.ctrlKey&&!dive)||e.metaKey||e.altKey)return;
      if(dive&&e.ctrlKey)e.preventDefault();
      if(__STORY_PREVIEW__&&e.code==='KeyP'&&!e.repeat&&this.phase!=='title'&&this.phase!=='loading'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
        e.preventDefault();this.menu();previewBook(this);return;
      }
      if(e.code==='Escape'){
        if(e.repeat)return;
        if(this.modal==='activity'&&this.activity?.escape?.()){e.preventDefault();return;}
        if(this.modal)this.action('back');
        else if(this.active())this.openModal('pause');
        return;
      }
      if(this.modal==='rites'){this.rites.key(e);return;}
      if(this.modal==='archive'){this.archive.key(e);return;}
      if(this.modal==='activity'){this.activity?.key?.(e);return;}
      if(this.modal || !this.active())return;
      if(['Tab','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code))e.preventDefault();
      if(e.repeat)return;
      if(this.phase==='event'){
        if(e.code==='Space'||e.code==='Enter')this.events.next(e.code==='Space');
      }else if(this.phase==='passage'){
        if(e.code==='Space'||e.code==='Enter')this.finishPassage(true);
      }else if(this.phase==='spring'){
        if(e.code==='Space'||e.code==='Enter')this.endSpring();
      }else if(this.phase==='intro'){
        if(e.code==='Space')this.opening.advance(this.time,true);
        else if(e.code==='Enter')this.opening.advance(this.time);
      }else if(this.phase==='play'){
        if(e.code==='KeyJ'){e.preventDefault();journal(this);return;}
        if(this.w.quest?.key?.(this,e)){e.preventDefault();return;}
        if(e.code==='KeyE')useTarget(this,'E');
        else if(e.code==='KeyH'&&this.w.quest?.hint)this.w.quest.hint(this);
        else if(e.code==='KeyH'&&this.state.area==='forest'&&this.state.shards!==31){
          this.pilot.senseUntil=this.time+8;this.audio.play('hello');
          this.ui.feedback(this.opts.guides?'星光会指向最近的目标':'可在游戏设置中开启目标指引',this.time);
        }
        else if(e.code==='Enter')useTarget(this,'click');
        else {
          // A room change clears movement. Recover a modifier held across
          // the transition, without making the player walk automatically.
          const keys=this.pilot.keys;
          if(e.shiftKey&&/^Key[WASD]$/.test(e.code)&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight'))keys.add('Shift');
          keys.add(e.code);
        }
      }
    });
    doc.addEventListener('keyup',e=>{
      if(this.modal==='activity')this.activity?.keyup?.(e);
      this.pilot.keys.delete(e.code);
      if(e.code==='ShiftLeft'||e.code==='ShiftRight')this.pilot.keys.delete('Shift');
    });
  }
  get locked(){return this.mouse.locked;}
  requireMouse(){
    // A blocked embedded preview may still play the whole opening. Never
    // silently run camera control with a cursor that can leave the window.
    if(this.phase==='play'&&!this.modal&&!this.keyboardLook)this.openModal('capture');
  }
  capture() {
    this.keyboardLook=false;
    if(!this.previewMode)this.mouse.capture();
  }
  active(){return ['intro','play','spring','passage','transfer','event'].includes(this.phase);}
  loseFocus(){
    this.pilot.clear();
    if(this.modal==='activity')this.activity?.blur?.();
    if(this.modal==='film')$('featureFilm').pause();
    if(!this.modal&&this.active())this.openModal('pause');
  }
  openModal(panel){
    if(this.modal==='activity'&&panel!=='activity'){
      this.activity?.destroy?.();this.activity=null;
      document.body.classList.remove('in-activity');
    }
    if(this.modal==='rites'&&panel!=='rites')this.rites.close();
    if(this.modal==='archive'&&panel!=='archive')this.archive.close();
    if(panel==='pause'&&this.phase==='play'&&this.state.area==='tunnel')this.save();
    this.modal=panel;
    const brief=this.phase==='intro'?'晨光卧室 · 开场':this.state.area==='ocean'?districts[sea(this.state).zone]:AREAS[this.state.area].name;
    this.ui.modal(panel,this.trial?brief+'　·　不保存进度':brief);
    if(panel){
      this.pilot.clear();this.mouse.release();
    }else this.last=0;
  }
  showActivity(activity){
    this.openModal('activity');this.activity=activity;
    document.body.classList.add('in-activity');
    activity.show();
  }
  closeActivity(){
    if(this.modal!=='activity')return;
    this.openModal(null);if(!this.keyboardLook)this.capture();
  }
  action(a,area) {
    if(this.phase==='loading')return;
    if(a==='film'){
      if(this.phase==='title'&&!this.modal&&this.filmUnlocked)playStoryFilm(this);
      return;
    }
    if(this.modal==='film'){
      if(a==='back')$('leaveFilm').click();
      if(a==='fullscreen')this.toggleFullscreen();
      return;
    }
    this.audio.start();
    if(a!=='audio'&&a!=='play'&&a!=='restart')this.audio.play('ui');
    if(__STORY_PREVIEW__&&this.phase==='title'&&!this.modal){
      if(a==='play'){previewBook(this);return;}
      if(a==='trial'){previewScene(this,-1);return;}
    }
    switch(a){
      case 'audio':
        if(!this.opts.volume){this.opts.volume=48;this.opts.muted=false;}
        else this.opts.muted=!this.opts.muted;
        this.setting('muted');this.ui.syncPrefs();
        break;
      case 'fullscreen':this.toggleFullscreen();break;
      case 'quit':window.reverieDesktop?.quit();break;
      case 'controls':case 'settings':this.openModal(a);break;
      case 'new':this.openModal('confirm');break;
      case 'riverEncore':{
        if(this.phase!=='title'||this.modal!=='chapters'||!this.canRevisitRiver())break;
        const former=this.audio.ocean;this.audio.ocean=true;this.audio.set();
        this.showActivity(voyage(this,true,()=>{
          this.audio.ocean=former;this.audio.set();
          this.openModal(null);this.draw();this.action('chapters');
          $('riverEncore').focus({preventScroll:true});
        }));
        break;
      }
      case 'chapters':
        if(this.phase!=='title'||__STATION_PREVIEW__)break;
        $('riverEncore').hidden=!this.canRevisitRiver();
        this.ui.chapters(this.chapters,this.saved);
        this.openModal('chapters');break;
      case 'back':
        if(this.modal==='activity'){this.closeActivity();break;}
        if(this.modal==='rites'){this.rites.leave();break;}
        if(this.modal==='archive'){this.archive.leave();break;}
        if(['pause','ending','chapter','ticket'].includes(this.modal)){this.action('resume');}
        else this.openModal(this.active()?'pause':null);
        break;
      case 'resume':this.openModal(null);this.capture();break;
      case 'woods':this.openModal(null);this.capture();this.transfer('woods');break;
      case 'trial':case 'replay':
        if(this.phase!=='title'||__STATION_PREVIEW__)break;
        if(a==='trial')area='forest';
        else if(this.modal!=='chapters'||!this.chapters.includes(area))break;
        this.trial=true;
        $('replayHint').hidden=a!=='replay';
        if(area==='room'){this.begin();break;}
        this.openModal(null);this.capture();
        this.state=__TOUR_PREVIEW__?tourStart(area):chapterStart(area);
        this.setWorld(this.state.area);this.enterWorld(true,true);
        this.audio.play('start');break;
      case 'keyboard':
        this.keyboardLook=true;this.openModal(null);
        this.ui.tipUntil=this.time+14;
        break;
      case 'menu':this.menu();break;
      case 'restart':this.saved=null;storage.write('save',null);this.begin();break;
      case 'play':
        if(this.saved){
          this.openModal(null);
          this.state={...this.saved};
          this.setWorld(this.state.area);
          this.capture();
          this.enterWorld(false,true);this.audio.play('hello');
        }else this.begin();
        break;
    }
  }
  canRevisitRiver(){
    return !__STATION_PREVIEW__&&!__STORY_PREVIEW__&&
      (!!(this.saved?.sea?.seals&2)||this.chapters.includes('harbour'));
  }
  toggleFullscreen(){
    if(window.reverieDesktop)window.reverieDesktop.toggle();
    else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  }
  save(){
    if(this.trial)return;
    this.saved={...this.state};storage.write('save',this.saved);
    if(!__STATION_PREVIEW__&&!this.chapters.includes(this.saved.area)){
      this.chapters=visitedAreas(this.saved,this.chapters.at(-1));
      storage.write('chapters',this.chapters.at(-1));
    }
  }
  change(action) {
    const next=step(this.state,action);
    if(next===this.state)return false;
    this.state=next;
    this.save();
    if(action!=='pluck'&&action!=='offer')this.ui.goal(next);
    return true;
  }
  setWorld(name) {
    const s=this.state;
    if(name==='garden'&&!this.garden)this.garden=makeGarden();
    if(name==='forest'&&!this.forest)this.forest=makeForest();
    if(name==='house'&&!this.house)this.house=makeTreeRoom();
    if(name==='station'&&!this.station)this.station=makeStation();
    if(name==='tunnel'&&!this.tunnel)this.tunnel=makeTunnel();
    if(name==='harbour'&&!this.harbour)this.harbour=makeHarbour();
    if(name==='theatre'&&!this.theatre)this.theatre=makeTheatre();
    if(name==='snow'&&!this.snow)this.snow=makeTheatre(true);
    if(name==='press'&&!this.press)this.press=makePress();
    if(name==='dawn'){
      if(s.leaf.screening)this.cinema??=makeCinema();
      else this.dawn??=makeDawn();
    }
    if(name==='ocean'){
      this.seas??={};
      const district=sea(s).zone;
      this.ocean=(this.seas[district]??=makeAtlantis(district));
    }
    this.pilot.flower?.removeFromParent();this.pilot.picking=null;
    this.w?.quest?.exit?.();
    this.w=name==='dawn'&&s.leaf.screening?this.cinema:this[name];
    this.w.quest?.reset?.(s);
    this.display.shadows();
    this.audio.garden=name==='garden';this.audio.forest=name==='forest';
    this.audio.page=name;
    this.audio.rain=name==='harbour'&&s.leaf.rain;
    this.audio.hush=name==='snow'&&s.leaf.quiet;
    this.audio.station=name==='station';this.audio.tunnel=name==='tunnel';this.audio.ocean=name==='ocean';this.audio.set();
    if(name!=='station'&&this.audio.lost){this.audio.lost=null;this.audio.set();}
    this.w.flight=null;
    if(name==='room'){
      bookRest(this.w);
      this.w.door.open=s.door?1:0;
      this.w.door.unlock=AREAS.room.complete(s)?1:0;
      this.w.apple.position.copy(s.apple==='plated'?onPlate:onDesk);
      this.w.apple.scale.setScalar(1);this.w.apple.quaternion.identity();
      this.w.lampOn=true;this.w.toggleLamp(true);this.w.lampLight.intensity=1.7;
      this.w.globeSpeed=0;
      this.w.wardrobe.restore(s);
    }else if(name==='garden')for(const b of this.w.bells)b.rungAt=-10;
    else if(name==='forest')this.w.restore(s);
    else if(name==='station')this.w.rift.set(s.rift?1:0);
    else if(name==='tunnel'){
      this.w.unlock(s.vault?1:0);
      if(this.w.guideBook)this.w.guideBook.root.visible=false;
    }
  }
  menu(){
    this.rites.clear();
    this.archive.reset();
    this.phase='title';this.openModal(null);this.mouse.release();this.keyboardLook=false;
    this.menuTime=0;this.trial=false;this.state=fresh();this.setWorld('room');this.opening=null;
    this.arrival=null;this.transition=null;
    $('replayHint').hidden=true;
    this.ui.screen('title',this.saved);
    // Only a completed main save counts. Also import pre-film saves, without
    // tying the reward to the player's next run or the chosen final cut.
    if(!this.filmUnlocked&&!__TOUR_PREVIEW__&&!__STATION_PREVIEW__&&
       this.saved?.area==='dawn'&&this.saved.leaf?.finished===true){
      this.filmUnlocked=true;storage.write('story-film',true);
    }
    $('storyFilm').hidden=!this.filmUnlocked;
    if(__TOUR_PREVIEW__){
      $('trial').hidden=true;
      $('selectChapter').classList.add('tour-select');
      $('selectChapter').lastChild.textContent='全关卡试玩';
      if(!this.saved)$('saveLabel').textContent='窗口试玩　·　全部地点已开放';
    }
    if(__STATION_PREVIEW__){
      $('trial').hidden=true;
      $('selectChapter').hidden=true;
      $('playCaption').textContent=this.saved?'继续第二关':'从车站开始';
      if(!this.saved)$('saveLabel').textContent='第二关　·　独立试玩';
    }
    if(__STORY_PREVIEW__)storyMenu(this);
    this.pilot.clear();
  }
  begin() {
    this.openModal(null);
    if(__STATION_PREVIEW__){
      this.state=chapterStart('station');
      this.capture();this.setWorld('station');this.enterWorld(true,true);this.save();this.audio.play('start');
      return;
    }
    this.state=fresh();this.setWorld('room');this.phase='intro';
    this.ui.screen('intro');this.capture();
    document.querySelector('#intro .movie-skip').innerHTML='<kbd>空格</kbd>跳过开场';
    this.opening=new Opening(this.w,this.cam,this.ui,this.audio,()=>{
      this.opening=null;this.enterWorld(false,true);this.save();
    },this.opts.motion);
    this.fx=this.opening.tick(0,this.time);
  }
  enterWorld(viaDoor=false,tips=false) {
    this.phase='play';this.pilot.spawn(this.w,viaDoor,this.arrival,this.state);this.arrival=null;
    if(this.w.name==='tunnel'&&!this.state.blessed){this.events.start('fall');return;}
    this.ui.enter(this.state,this.time,tips||this.keyboardLook,viaDoor&&(!this.state.complete||!!this.state.leaf||['station','ocean'].includes(this.state.area)));
    this.pilot.tick(this,.00001);
    this.w.quest?.arrive?.(this,viaDoor);
    this.fx={};
    if(this.mouse.failed)this.requireMouse();
  }
  awakenSpring(){
    this.audio.play('spring');
    this.phase='spring';this.springTime=0;this.pilot.clear();
    this.ui.screen('spring');$('springFade').style.opacity='0';
    if(!this.opts.motion)this.endSpring();
  }
  spring(dt){
    const t=this.springTime+=dt,c=this.cam;
    if(t>=5.6){this.endSpring();return;}
    const u=range(t,.28,5.45);
    $('springFade').style.opacity=String(t<.33?range(t,0,.33):1-range(t,.33,.82)+range(t,5.14,5.6));
    if(t>=.33){
      c.position.set(2.35-4.05*u,1.85-.22*u-.17*Math.sin(u*Math.PI),4.12-.18*u+.12*Math.sin(u*Math.PI));
      c.lookAt(0,1.76+.26*range(t,.36,2.2),0);
      c.fov=62-3*u;c.updateProjectionMatrix();
    }
    this.audio.water(3,true);this.w.book.tick(this.time,{magic:.56,bob:1});
  }
  endSpring(){
    this.phase='play';this.cam.fov=66;this.cam.updateProjectionMatrix();
    this.ui.enter(this.state,this.time,false);this.pilot.tick(this,.00001);
    this.ui.feedback('许愿泉苏醒了，去找圣坛上的魔法书吧',this.time,3.8);
    if(this.opts.motion&&this.springTime>=5.6){
      $('curtain').animate([{backgroundColor:'#fff6dd',opacity:1},{backgroundColor:'#fff6dd',opacity:0}],{duration:360});
    }
    if(this.mouse.failed)this.requireMouse();
  }
  watchPassage(){
    if(!this.opts.motion)return;
    this.phase='passage';this.pilot.clear();
    this.ui.screen('passage');
    this.reveal={start:this.time,eye:this.cam.position.clone(),orientation:this.cam.quaternion.clone()};
  }
  passage(){
    const r=this.reveal,t=this.time-r.start,c=this.cam;
    // Ease away from the swinging leaves, without passing through the frame.
    const k=range(t,.02,1.3),u=range(t,1.3,4.2);
    c.position.set(2.99,1.505,1.04+.17*u).lerp(r.eye,1-k);
    c.lookAt(3.052,1.35,2.67);c.quaternion.slerp(r.orientation,1-k);
    c.fov=66+11*k-5*u;c.updateProjectionMatrix();
    this.w.book.tick(this.time,{magic:.5,bob:1});
    if(t>=4.2&&this.w.wardrobe.ready)this.finishPassage(false);
  }
  finishPassage(skip){
    this.phase='play';this.reveal=null;
    if(skip)this.w.wardrobe.restore(this.state);
    const c=this.cam,p=this.pilot;
    p.pos.set(2.99,1.618,1.21);
    c.position.copy(p.pos);c.lookAt(3.052,1.35,2.67);c.fov=66;c.updateProjectionMatrix();
    p.yaw=c.rotation.y;p.pitch=c.rotation.x;
    this.ui.enter(this.state,this.time,false);p.tick(this,.00001);
    if(this.mouse.failed)this.requireMouse();
  }
  transfer(action){
    if(this.phase!=='play'||step(this.state,action)===this.state)return;
    this.pilot.clear();this.phase='transfer';
    this.transition={action,elapsed:0,switched:false};
    this.ui.screen('transfer');$('transfer').style.opacity='0';
    $('transfer').classList.toggle('by-sea',action?.type==='sail'||['passage','home','descend','cross','backtime'].includes(action));
    this.audio.play(action==='descend'?'plunge':action?.type==='sail'||['passage','cross','backtime'].includes(action)?'crossing':'start');
  }
  travel(dt) {
    const t=this.transition;t.elapsed+=dt;
    const now=t.elapsed;
    $('transfer').style.opacity=String(range(now,0,.611)*(1-range(now,1.016,1.885)));
    if(!t.switched){
      if(t.action==='descend'&&this.opts.motion){
        const r=this.w.rift;
        this.cam.position.lerp(this.cam.position.clone().set(r.x,-1.8,r.z),Math.min(1,dt*(2+now*6)));
        this.cam.rotation.x+=(-1.5-this.cam.rotation.x)*Math.min(1,6*dt);
      }else this.cam.translateZ(-.553*dt);
      if(now>.648){
        t.switched=true;this.change(t.action);this.setWorld(this.state.area);
        this.arrival=t.action;this.pilot.spawn(this.w,true,t.action,this.state);this.last=0;
      }
    }
    this.w.book?.tick(this.time,{magic:.57});
    if(now>1.89){this.transition=null;this.enterWorld(true,false);}
  }
  advance(dt,draw=true){
    if(!this.modal)return this.tick(dt,draw);
    if(this.modal==='activity'){this.activity?.tick?.(dt,draw);return;}
    // Only the owl moves while talking. The game clock, pilot and quest
    // timers stay paused as they do in the other dialogue panels.
    if(this.modal==='rites'&&this.rites.lines){
      this.w.tickKeeper(this.time+(this.rites.elapsed+=dt),dt,this.state);
      if(draw)this.draw();
    }
  }
  tick(dt,draw=true) {
    this.time+=dt;this.audio.tick();
    this.fx={};
    switch(this.phase){
      case 'title':
        this.menuTime+=dt;
        titlePose(this.w,this.cam,this.menuTime,this.opts.motion?1:0);
        this.fx={dof:3.26,focal:1.869};break;
      case 'intro':{
        const fx=this.opening.tick(dt,this.time);
        if(this.phase==='intro')this.fx=fx;
        break;
      }
      case 'play':
        this.pilot.tick(this,dt);break;
      case 'event':this.events.update(dt);break;
      case 'spring':this.spring(dt);break;
      case 'passage':this.passage();break;
      case 'transfer':this.travel(dt);break;
    }
    for(const update of this.w.updates)update(this.time,dt,this.state);
    if(draw)this.draw();
  }
  draw(){
    if(this.modal==='activity'&&this.activity?.draw){this.activity.draw();return;}
    this.w.beforeDraw?.(this);
    this.display.render(this.w.scene,this.cam,this.fx);
  }
}

const game=new Game();
game.start().catch(error=>{
  console.error(error);
  game.ui.error('游戏未能启动。请使用支持 WebGL 2 的新版 Chrome 或 Edge，开启硬件加速后再试。');
});
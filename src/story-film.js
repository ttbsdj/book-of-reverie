import { $ } from './ui.js';

const stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');

// Start from the actual title click so the browser permits playback with
// sound. A new session owns its listeners, including any late play() result.
export function playStoryFilm(game){
  const screen=$('cinemaPlayer'),movie=$('featureFilm');
  const seek=$('filmProgress'),volume=$('filmVolume'),sound=$('filmSound');
  const toggle=$('toggleFilm'),notice=$('filmFeedback'),retry=$('retryFilm');
  const lifetime=new AbortController();
  const on=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{signal:lifetime.signal,capture});
  const resumeAudio=game.audio.ctx?.state==='running';
  let hideTimer;
  game.openModal('film');
  game.audio.pause();
  screen.showModal();
  movie.volume=game.opts.volume/100;
  movie.muted=game.opts.muted;

  function finish(){
    if(lifetime.signal.aborted)return;
    lifetime.abort();
    clearTimeout(hideTimer);
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
    screen.close();
    game.openModal(null);
    if(resumeAudio&&!document.hidden)game.audio.start();
    $('storyFilm').focus({preventScroll:true});
  }
  function reveal(){
    clearTimeout(hideTimer);
    screen.classList.remove('quiet');
    if(!movie.paused&&notice.hidden){
      hideTimer=setTimeout(()=>{
        if(screen.querySelector('button:focus-visible,input:focus-visible,:active')===null)
          screen.classList.add('quiet');
      },2400);
    }
  }
  function state(){
    const label=movie.paused?'播放':'暂停';
    toggle.title=label+' (空格)';
    toggle.setAttribute('aria-label',label);
    $('filmGlyph').setAttribute('d',movie.paused?'M6 3L21 12 6 21Z':'M5 4h5v16H5zm9 0h5v16h-5z');
    reveal();
  }
  function progress(){
    const length=Number.isFinite(movie.duration)?movie.duration:0;
    seek.disabled=!length;
    seek.max=length;
    seek.value=movie.currentTime;
    const now=stamp(movie.currentTime);
    $('filmElapsed').textContent=now;
    $('filmDuration').textContent=length?stamp(Math.round(length)):'--:--';
    seek.setAttribute('aria-valuetext',now);
  }
  function audio(){
    const silent=movie.muted||!movie.volume;
    $('filmSpeaker').setAttribute('href',silent?'#mute':'#speaker');
    volume.value=silent?0:Math.round(movie.volume*100);
    const label=silent?'打开声音':'静音';
    sound.setAttribute('aria-label',label);
    sound.title=label+' (M)';
  }
  function mute(){
    if(movie.volume===0){movie.volume=.48;movie.muted=false;}
    else movie.muted=!movie.muted;
  }
  function failed(){
    if(lifetime.signal.aborted)return;
    $('filmNote').textContent=window.reverieDesktop
      ?'无法播放《留两个座》，请检查游戏文件是否完整。'
      :'无法播放《留两个座》，请完整解压试玩包，保留与游戏相邻的 media 文件夹。';
    notice.hidden=false;
    retry.hidden=false;
    state();
  }
  function play(){
    movie.play().catch(error=>{
      if(lifetime.signal.aborted||error.name==='AbortError')return;
      if(error.name==='NotAllowedError'){
        $('filmNote').textContent='点击画面或按空格开始播放';
        notice.hidden=false;state();
      }else failed();
    });
  }
  function begin(){
    notice.hidden=true;
    retry.hidden=true;
    movie.src=__FEATURE_PATH__;
    movie.focus({preventScroll:true});
    progress();audio();state();
    play();
  }
  function pauseOrPlay(){
    if(movie.error)begin();
    else if(movie.paused)play();
    else movie.pause();
  }
  on(movie,'ended',finish);
  on(movie,'error',failed);
  on(movie,'play',state);
  on(movie,'playing',()=>{notice.hidden=true;state();});
  on(movie,'pause',state);
  on(movie,'timeupdate',progress);
  on(movie,'durationchange',progress);
  on(movie,'volumechange',audio);
  on(movie,'click',pauseOrPlay);
  on(toggle,'click',pauseOrPlay);
  on(seek,'input',()=>{movie.currentTime=seek.valueAsNumber;reveal();});
  on(volume,'input',()=>{movie.muted=false;movie.volume=volume.valueAsNumber/100;});
  on(sound,'click',mute);
  on($('filmFull'),'click',()=>movie.focus({preventScroll:true}));
  on(retry,'click',begin);
  on($('leaveFilm'),'click',finish);
  on(screen,'cancel',e=>{e.preventDefault();finish();});
  on(screen,'pointermove',reveal);
  on(screen,'pointerup',reveal);
  on(screen,'focusin',reveal);
  // Switching fullscreen or clicking a non-focusable title can leave focus
  // on the document. Keep shortcuts active for the lifetime of this dialog.
  on(document,'keydown',e=>{
    if(!screen.open||$('updates').open)return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    reveal();
    if(e.code==='Escape'){
      e.preventDefault();e.stopPropagation();finish();return;
    }
    if(e.code==='Space'||(e.code==='Enter'&&e.target===movie)){
      if(e.target.matches('button:focus-visible'))return;
      e.preventDefault();
      if(!e.repeat)pauseOrPlay();
    }else if(e.code==='KeyM'&&!e.repeat)mute();
    else if(e.code==='KeyF'&&!e.repeat)game.toggleFullscreen();
    else if(e.target!==volume&&['ArrowLeft','ArrowRight'].includes(e.code)&&Number.isFinite(movie.duration)){
      e.preventDefault();
      movie.currentTime=Math.min(movie.duration,Math.max(0,movie.currentTime+(e.code==='ArrowRight'?5:-5)));
    }
  },true);
  begin();
}

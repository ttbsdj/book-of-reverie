import {tex} from './geometry.js';
import {sheet} from './folio-world.js';

export const trainTime='小满，你到底几点的车啊？';

// Both cuts are complete. Editing is local until export, including on a rewatch.
export function lastCut(g,replay=null){
  let keep=g.state.leaf.interview;
  sheet(g,'林小满的剪辑台　 /　片尾四秒',`
    <figure class="rushes">
      <img alt="放映室里，爸爸又朝镜头旁的我看了过来。">
      <span>昨天　 /　 放映室　 ·　 第三条</span><figcaption>「${trainTime}」</figcaption>
    </figure>
    <p>我请爸对着镜头，给电影院留几句话。<br>拍了三遍。每回他一问起车票，我就按停，叫他再来一次。</p>
    <div class="cut-track"><div>开往海底的火车<i></i></div><b id="cutTail" aria-live="polite"></b></div>
    <footer><div role="group" aria-label="选择片尾">
      <button id="withoutInterview">留四秒黑场</button>
      <button id="withInterview">接上这句采访</button>
    </div><button id="exportFilm" class="golden">${replay?'放映这一版':'导出，去电影院'}</button></footer>`,(find,root)=>{
    find('img').src=tex.interview.image.src;
    const save=find('#exportFilm'),drop=find('#withoutInterview'),insert=find('#withInterview');
    function update(){
      insert.setAttribute('aria-pressed',String(keep===true));
      drop.setAttribute('aria-pressed',String(keep===false));
      save.disabled=keep===undefined;
      root.dataset.cut=keep===undefined?'raw':keep?'keep':'black';
      find('#cutTail').textContent=keep===undefined?'选一个片尾':keep?'爸爸的采访　04″':'黑场　04″';
    }
    function select(v){
      if(keep!==v)g.audio.play(v?'place':'page');
      keep=v;update();
    }
    insert.onclick=()=>select(true);drop.onclick=()=>select(false);
    save.onclick=()=>{
      if(keep===undefined)return;
      g.change({type:'splice',interview:keep});
      g.audio.play('punch');
      if(replay){g.openModal(null);replay();return;}
      g.closeActivity();g.transfer('cinema');
    };
    update();
    return {key(e){
      if(e.repeat)return;
      if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();select(e.code==='ArrowRight');}
      if(e.code==='KeyE'||e.code==='Enter'&&document.activeElement===root){e.preventDefault();save.click();}
    }};
  },'last-cut');
}

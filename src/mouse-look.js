// Lock the cursor at the OS level through Chromium. Only consume relative
// mousemove, never screen coordinates, pointermove duplicates or edge timers.
export class MouseLook {
  constructor(canvas,onMove,onLost,onDenied) {
    this.canvas=canvas;
    this.doc=canvas.ownerDocument;
    this.onLost=onLost;this.onDenied=onDenied;
    this.wanted=false;this.captured=false;
    this.pending=false;this.failed=false;
    this.generation=0;
    this.doc.addEventListener('pointerlockchange',()=>this.changed());
    this.doc.addEventListener('pointerlockerror',()=>{
      // Modern requests report errors via the returned promise as well.
      // An error event from a rejected raw request can arrive AFTER a retry.
      if(this.legacy && this.pending)this.denied(this.generation);
    });
    this.doc.addEventListener('mousemove',e=>{
      if(!this.wanted||!this.locked)return;
      const x=e.movementX,y=e.movementY;
      if(Number.isFinite(x)&&Number.isFinite(y)&&(x||y))onMove(x,y);
    },true);
  }
  get locked(){return this.doc.pointerLockElement===this.canvas;}
  changed(){
    if(this.locked){
      if(!this.wanted){this.doc.exitPointerLock();return;}
      this.captured=true;this.pending=this.failed=false;
    }else if(this.captured){
      this.release();
      this.onLost();
    }
  }
  denied(id){
    if(id!==this.generation||!this.wanted||this.locked||!this.pending)return;
    this.failed=true;this.pending=false;
    this.onDenied();
  }
  async capture(){
    if(this.locked){
      this.wanted=true;this.changed();return;
    }
    if(this.pending)return;
    const id=++this.generation;
    this.wanted=this.pending=true;this.failed=this.legacy=false;
    if(!this.canvas.requestPointerLock){this.denied(id);return;}
    // A normal lock is also unbounded. It works on systems that do not
    // support raw (unaccelerated) deltas. Both requests use the same gesture.
    for(const raw of [true,false]){
      try{
        const promise=raw?this.canvas.requestPointerLock({unadjustedMovement:true})
                         :this.canvas.requestPointerLock();
        if(!promise){this.legacy=true;return;}
        await promise;
        if(id===this.generation && this.locked)this.changed();
        return;
      }catch(err){
        if(id!==this.generation||!this.wanted)return;
        if(!raw||err?.name==='NotAllowedError'||err?.name==='SecurityError')break;
      }
    }
    this.denied(id);
  }
  release(){
    ++this.generation;
    this.wanted=this.pending=this.failed=this.captured=this.legacy=false;
    if(this.locked)this.doc.exitPointerLock();
  }
}

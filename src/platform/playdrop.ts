// Isolated to the PlayDrop build. The normal player has no host dependency.
// https://www.playdrop.ai/create/learn/lifecycle
type Size={width:number,height:number}
type Corners={topLeft:Size,topRight:Size}|null
type Host={
  readonly language:string
  readonly audioAllowed:boolean
  readonly isPaused:boolean
  readonly reservedCorners:Corners
  ready():void
  error(message:string):void
  onPause(cb:()=>void):()=>void
  onResume(cb:()=>void):()=>void
  onReservedCornersChange(cb:(rect:Corners)=>void):()=>void
  onAudioAllowedChange(cb:(allowed:boolean)=>void):()=>void
  onAudioPolicyChange(cb:(state:{enabled:boolean,volume?:number})=>void):()=>void
}
declare global {
  // esbuild substitutes this constant before removing unused platform code.
  const __PLAYDROP__:boolean
  interface Window {
    playdrop?:{init():Promise<{host:Host}>}
  }
}

export class PlayDropSession {
  private host?:Host
  private signalled=false
  private allowed=false
  private volume=1
  private output?:GainNode
  paused=false
  language='en'
  onPauseChange?:()=>void

  // A gain after both local buses keeps the host mute independent of the
  // user's sound switch and the current horn envelope.
  destination(ctx:AudioContext){
    if(!this.output||this.output.context!==ctx){
      this.output=ctx.createGain()
      this.applyAudio()
      this.output.connect(ctx.destination)
    }
    return this.output
  }
  private applyAudio(){
    if(!this.output)return
    // Establish the initial level even before the first audio render quantum.
    this.output.gain.value=this.paused||!this.allowed?0:this.volume
  }
  private pause(value:boolean){
    this.paused=value
    this.applyAudio()
    this.onPauseChange?.()
  }
  private corners(rect:Corners){
    const style=document.documentElement.style
    let top=0
    for(const [side,size] of [['left',rect?.topLeft],['right',rect?.topRight]] as const){
      const w=Math.max(0,size?.width||0),h=Math.max(0,size?.height||0)
      style.setProperty('--host-'+side,(w&&h?Math.ceil(w)+5:0)+'px')
      if(w&&h)top=Math.max(top,Math.ceil(h)+5)
    }
    style.setProperty('--host-top',top+'px')
  }
  async connect(){
    if(!window.playdrop){
      // A local, isolated preview has no host audio policy.
      if(window.parent===window)this.allowed=true
      return
    }
    const {host}=await window.playdrop.init()
    this.host=host
    try{this.language=host.language||'en'}catch{/* Hosts predating the language API. */}
    this.allowed=host.audioAllowed
    this.pause(host.isPaused)
    this.corners(host.reservedCorners)
    host.onReservedCornersChange(rect=>this.corners(rect))
    host.onPause(()=>this.pause(true))
    host.onResume(()=>this.pause(false))
    host.onAudioAllowedChange(allowed=>{this.allowed=allowed;this.applyAudio()})
    host.onAudioPolicyChange(({enabled,volume})=>{
      this.allowed=enabled
      this.volume=typeof volume==='number'&&Number.isFinite(volume)?Math.max(0,Math.min(1,volume)):1
      this.applyAudio()
    })
  }
  ready(){
    if(this.signalled)return
    this.signalled=true
    this.host?.ready()
  }
  fail(){
    this.host?.error('The model railway could not start. Please reload the game.')
  }
}

// A plain object is allocated only inside the hosted build. Node scripts
// which import the UI dictionaries do not need any browser globals.
export const platform=typeof __PLAYDROP__!=='undefined'&&__PLAYDROP__?new PlayDropSession():undefined

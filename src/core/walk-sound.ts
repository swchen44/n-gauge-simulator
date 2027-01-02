import {clamp,rng} from './geometry.ts'

// Distance is measured along the actual boardwalk. Seeking in the preview
// or reversing the walk must not queue a backlog of impacts.
export type ListenerOnFoot={
  path:{kind:'grove'|'sunrise'|'street'|'college'|'square'|'aurorawalk'|'stallwalk'|'ferry',length:number}
  progress:number
  moving:boolean
}
export class TrailSound {
  private ctx:AudioContext
  private mix:GainNode
  private source:AudioBufferSourceNode
  private breeze:BiquadFilterNode
  private stream:GainNode
  private noise:AudioBuffer
  private rand=rng(3145)
  private motor?:{shaft:OscillatorNode,level:GainNode}
  private previous?:number
  private nextCall=0
  constructor(ctx:AudioContext,dest:AudioNode,air:AudioBuffer,noise:AudioBuffer){
    this.ctx=ctx
    this.noise=noise
    this.mix=ctx.createGain()
    this.mix.gain.value=0
    this.mix.connect(dest)
    this.source=ctx.createBufferSource()
    this.source.buffer=air;this.source.loop=true
    this.breeze=ctx.createBiquadFilter()
    this.breeze.type='bandpass'
    this.breeze.Q.value=.741
    this.source.connect(this.breeze).connect(this.mix)
    this.stream=ctx.createGain()
    this.stream.gain.value=0
    const wash=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
    wash.type='bandpass';wash.frequency.value=1780;wash.Q.value=.79
    pan.pan.value=.48
    this.source.connect(wash).connect(this.stream).connect(pan).connect(this.mix)
    this.source.start()
    this.nextCall=ctx.currentTime+1.97
  }
  private step(n:number,wood:boolean,snow=false){
    const {ctx,rand:r}=this,t=ctx.currentTime
    const heel=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
    heel.buffer=this.noise;heel.playbackRate.value=r(.34,.51)
    pan.pan.value=n%2?.127:-.127
    filter.type='lowpass';filter.frequency.value=snow?r(1340,2100):r(597,842);filter.Q.value=.85
    gain.gain.value=r(1.72,2.31)
    heel.connect(gain).connect(filter).connect(pan).connect(this.mix)
    if(snow){
      filter.frequency.exponentialRampToValueAtTime(420,t+.18)
      heel.playbackRate.value=r(.59,.78)
      gain.gain.value*=.69
    }
    heel.start(t)
    // A short planked resonance, pitched slightly differently on each tread.
    const thud=ctx.createOscillator(),decay=ctx.createGain()
    thud.frequency.value=wood?r(154,196):r(84,116)
    decay.gain.setValueAtTime(.0001,t)
    decay.gain.exponentialRampToValueAtTime(wood?.42:.207,t+.009)
    decay.gain.exponentialRampToValueAtTime(.0001,t+(wood?.29:.137))
    thud.connect(decay).connect(pan)
    thud.start(t);thud.stop(t+.31)
  }
  private call(){
    // A distant, synthetic two- or three-note phrase. No samples.
    const {ctx,rand:r}=this,pan=ctx.createStereoPanner(),base=r(1730,2560)
    pan.pan.value=r(-.81,.86);pan.connect(this.mix)
    let t=ctx.currentTime
    for(let j=0,n=r()>.53?3:2;j<n;j++){
      const bird=ctx.createOscillator(),gain=ctx.createGain(),len=r(.081,.19)
      const hz=base*r(.8,1.18)
      bird.frequency.setValueAtTime(hz,t)
      bird.frequency.exponentialRampToValueAtTime(hz*r(1.11,1.33),t+len*.416)
      bird.frequency.exponentialRampToValueAtTime(hz*r(.77,1.14),t+len)
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(r(.044,.104),t+len*.21)
      gain.gain.exponentialRampToValueAtTime(.0001,t+len)
      bird.connect(gain).connect(pan)
      bird.start(t);bird.stop(t+len+.01)
      t+=len+r(.055,.22)
    }
    this.nextCall=t+r(3.62,7.14)
  }
  update(listener:ListenerOnFoot){
    const {path,progress,moving}=listener,forest=path.kind==='grove',now=this.ctx.currentTime
    const arctic=path.kind==='aurorawalk'
    const boat=path.kind==='ferry',city=path.kind==='street'||path.kind==='square'||path.kind==='stallwalk'||boat
    const wind=clamp(.48+.31*Math.sin(now*1.21)+.21*Math.sin(now*.57))
    this.mix.gain.setTargetAtTime(moving?.087+.046*wind:0,now,moving?.152:.028)
    this.breeze.frequency.setTargetAtTime((forest?308:boat?114:193)+wind*(boat?49:214),now,.27)
    const creek=Math.exp(-((progress-.376)**2)/.029)
    this.stream.gain.setTargetAtTime(forest?.19+creek*.52:boat?.15+.14*Math.sin(Math.PI*progress):.046,now,.23)
    if(boat){
      if(!this.motor){
        const shaft=this.ctx.createOscillator(),level=this.ctx.createGain()
        // A quiet putter from the submerged propeller, with harmonics
        // audible on small speakers and no recorded samples.
        shaft.setPeriodicWave(this.ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,.62,.48,.39,.27,.08,.14])))
        level.gain.value=0
        shaft.connect(level).connect(this.mix)
        shaft.start()
        this.motor={shaft,level}
      }
      const q=clamp((Math.min(progress,1-progress)-.097)*2.95)
      this.motor.shaft.frequency.setTargetAtTime(34+q*21+.68*Math.sin(now*7.2),now,.108)
      this.motor.level.gain.setTargetAtTime(.12+.21*q,now,.14)
    }
    const foot=Math.floor(path.length*progress/7.75)
    if(!boat&&moving&&progress<1&&this.previous!==undefined&&Math.abs(foot-this.previous)===1)
      this.step(foot,forest||progress>.73,arctic&&progress<.73)
    this.previous=foot
    if(!arctic&&!city&&moving&&now>this.nextCall)this.call()
  }
  leave(){
    const now=this.ctx.currentTime
    this.mix.gain.setTargetAtTime(0,now,.023)
    this.motor?.shaft.stop(now+.172)
    this.source.stop(now+.172)
    this.source.onended=()=>this.mix.disconnect()
  }
}

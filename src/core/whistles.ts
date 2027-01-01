import type { Stock,Voice } from './types.ts'
import { clamp } from './geometry.ts'

// Original, deliberately different whistle voicings. Frequencies, the
// wind noise and the valve timing are artistic settings, not recordings.
type Recipe={
  pipes:number[],spectrum:number[],attack:number,air:number,
  sag:number,flutter:number,fall:number,time:number,delay?:number
}
export const reeds:Record<Voice,Recipe>={
  steam:   {pipes:[285,339,427,507,576],spectrum:[1,.31,.09,.17,.08,.02],   attack:.132,air:.44,sag:.16, flutter:11,fall:.13,time:1.19},
  steamlet:{pipes:[514,688],            spectrum:[1,.13,.19,.11,.07],       attack:.083,air:.33,sag:.084,flutter:9, fall:.1,time:.81},
  chime:   {pipes:[371,468,558],        spectrum:[1,.33,.24,.19,.09,.04],   attack:.029,air:.064,sag:.03,flutter:3, fall:.042,time:.84,delay:.026},
  air:     {pipes:[316,422],            spectrum:[.91,.65,.42,.2,.22,.16,.13,.04],attack:.04,air:.18,sag:.061,flutter:5,fall:.074,time:.72},
  reed:    {pipes:[453,466],            spectrum:[.89,.68,.42,.13,.13,.07], attack:.019,air:.055,sag:.014,flutter:4,fall:.021,time:.54},
  electric:{pipes:[329,413],            spectrum:[1,.17,.37,.12,.08,.08],   attack:.023,air:.034,sag:.022,flutter:2,fall:.039,time:.66},
  bullet:  {pipes:[515,650,777],        spectrum:[1,.18,.07,.04],           attack:.056,air:.091,sag:.041,flutter:3,fall:.049,time:.86,delay:.039},
  warbonnet:{pipes:[311,392,466],spectrum:[.73,.99,.5,.32,.42,.29,.11,.18,.1],attack:.083,air:.23,sag:.043,flutter:4.6,fall:.082,time:1.16},
  diesel:  {pipes:[247,310,368,436],    spectrum:[.8,.82,.43,.24,.28,.21,.14,.16,.11],attack:.048,air:.17,sag:.063,flutter:5,fall:.065,time:.94},
  bell:    {pipes:[587,881],            spectrum:[1,.18,.09,.04,.027],     attack:.028,air:.017,sag:.009,flutter:2,fall:.031,time:.57,delay:.118},
  shunter: {pipes:[384],                spectrum:[.92,.51,.19,.23,.16,.13,.09],attack:.034,air:.121,sag:.052,flutter:8,fall:.089,time:.47}
}
export type Whistle={family:Voice,hz:number,until:number,release:(force?:boolean)=>void}
export function soundHorn(ctx:AudioContext,output:AudioNode,noise:AudioBuffer,m:Stock,hold:boolean,pan=0,gain=1):Whistle{
  const family=m.voice??'electric',recipe=reeds[family]
  const {pipes,spectrum,attack,air,sag,flutter,fall,time,delay}=recipe
  const tuning=m.pitch??1
  const zero=ctx.currentTime+.009
  const wave=ctx.createPeriodicWave(new Float32Array(spectrum.length+1),new Float32Array([0,...spectrum]))
  const out=ctx.createGain(),volume=.19*gain
  const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-.86,.86)
  out.connect(stereo).connect(output)
  // Early wall reflection and a quiet answer from the opposite valley.
  const damp=ctx.createBiquadFilter();damp.frequency.value=1540
  out.connect(damp)
  for(const [gap,amount] of [[.082,.101],[.184,.133],[.361,.069],[.563,.029]]){
    const d=ctx.createDelay(.6);d.delayTime.value=gap
    const g=ctx.createGain();g.gain.value=amount
    damp.connect(d).connect(g).connect(stereo)
  }
  out.gain.setValueAtTime(0,zero)
  out.gain.linearRampToValueAtTime(volume*.54,zero+.012)
  out.gain.linearRampToValueAtTime(volume,zero+.012+attack)
  const nodes:AudioScheduledSourceNode[]=[]
  const airSource=ctx.createBufferSource()
  airSource.loop=true;airSource.buffer=noise;nodes.push(airSource)
  const airPipe=ctx.createBiquadFilter();airPipe.type='bandpass'
  airPipe.frequency.value=1190*tuning;airPipe.Q.value=.54
  const wind=ctx.createGain()
  wind.gain.setValueAtTime(air*1.56,zero)
  wind.gain.setTargetAtTime(air*.55,zero+.027,.061)
  airSource.connect(airPipe).connect(wind).connect(out);airSource.start(zero)
  const oscillators=pipes.map((f,i)=>{
    const onset=zero+.019+i*(delay??.008)
    const horn=ctx.createOscillator(),level=ctx.createGain()
    nodes.push(horn)
    horn.setPeriodicWave(wave)
    const hz=f*tuning
    horn.frequency.setValueAtTime(hz*(1-sag*(1-.059*i)),onset)
    horn.frequency.exponentialRampToValueAtTime(hz*(1+.09*sag),onset+attack)
    horn.frequency.exponentialRampToValueAtTime(hz,onset+attack+.079)
    const peak=(1-i*.086)/Math.sqrt(pipes.length)
    level.gain.setValueAtTime(0,onset)
    level.gain.linearRampToValueAtTime(peak,onset+.016+attack*.63)
    if(family==='bell')level.gain.setTargetAtTime(peak*.47,onset+.064,.169)
    horn.connect(level).connect(out)
    const beat=ctx.createOscillator(),depth=ctx.createGain()
    nodes.push(beat)
    beat.frequency.value=4.28+.49*i
    depth.gain.value=flutter*(1+.13*i)
    beat.connect(depth).connect(horn.detune)
    horn.start(onset);beat.start(onset)
    return {horn,hz}
  })
  const token:Whistle={family,hz:pipes[0]*tuning,until:1e8,release(force=false){
    const cutoff=force?Math.max(ctx.currentTime+.015,zero):Math.max(zero+time*.68,ctx.currentTime+.01)
    fade(cutoff,force)
  }}
  function fade(end:number,force=false){
    if(end>=token.until)return
    token.until=end
    const ramp=force?.018:.062+fall*.77
    out.gain.cancelScheduledValues(end)
    out.gain.setValueAtTime(volume,end)
    out.gain.exponentialRampToValueAtTime(.00005,end+ramp*1.39)
    for(const {horn,hz} of oscillators){
      horn.frequency.cancelScheduledValues(end)
      horn.frequency.setValueAtTime(hz,end)
      horn.frequency.exponentialRampToValueAtTime(hz*(1-fall),end+ramp)
    }
    for(const n of nodes)n.stop(end+ramp*1.42+.015)
  }
  fade(zero+(hold?5.8:time))
  return token
}

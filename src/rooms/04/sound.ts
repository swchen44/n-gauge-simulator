import {rng,smooth} from '../../core/geometry.ts'
import type {Railway} from '../../core/operation.ts'
import type {CameraRig} from '../../render/camera.ts'
import {tidalState} from './tide.ts'

// Share the game's noise sample and mixer. Wind over the grass and a short
// wash on the riprap have different contours and stereo positions.
export class SeaSound{
  private ctx:AudioContext
  private bus:GainNode
  private channels:{loop:AudioBufferSourceNode,band:BiquadFilterNode,level:GainNode}[]=[]
  private random=rng(4621)
  private callAt=0
  calls=0
  constructor(ctx:AudioContext,out:AudioNode,noise:AudioBuffer){
    this.ctx=ctx
    this.bus=ctx.createGain();this.bus.gain.value=0;this.bus.connect(out)
    for(const [rate,pan,cut,q] of [[.586,-.267,265,.76],[.911,.32,982,.51],[1.04,-.51,1680,.61]]){
      const loop=ctx.createBufferSource(),band=ctx.createBiquadFilter(),level=ctx.createGain()
      const position=ctx.createStereoPanner()
      position.pan.value=pan
      loop.buffer=noise;loop.loop=true;loop.playbackRate.value=rate
      band.type='bandpass';band.frequency.value=cut;band.Q.value=q
      level.gain.value=0
      loop.connect(band).connect(level).connect(position).connect(this.bus)
      loop.start(0,this.random(0,noise.duration))
      this.channels.push({loop,band,level})
    }
    this.callAt=ctx.currentTime+3.85
  }
  private mew(now:number,pan:number,pitch:number){
    const voice=this.ctx.createOscillator(),gain=this.ctx.createGain(),pos=this.ctx.createStereoPanner()
    voice.type='triangle';pos.pan.value=pan
    voice.frequency.setValueAtTime(pitch*.817,now)
    voice.frequency.exponentialRampToValueAtTime(pitch*1.428,now+.083)
    voice.frequency.exponentialRampToValueAtTime(pitch*1.31,now+.197)
    voice.frequency.exponentialRampToValueAtTime(pitch*.779,now+.47)
    gain.gain.setValueAtTime(0,now)
    gain.gain.linearRampToValueAtTime(.011,now+.096)
    gain.gain.exponentialRampToValueAtTime(.0001,now+.48)
    voice.connect(gain).connect(pos).connect(this.bus)
    voice.start(now);voice.stop(now+.52)
  }
  update(r:Railway,c:CameraRig){
    const now=this.ctx.currentTime,{x,y,z}=c.stage.camera.position
    const inland=smooth(724,1750,Math.abs(x)),returnLine=smooth(-462,-545,z)
    const near=(1-inland)*(1-returnLine)*(1-smooth(260,2260,y))
    const partial=c.mode==='window'||c.mode==='cab'
    this.bus.gain.setTargetAtTime((.043+.955*near)*(partial?.46:1),now,.28)
    const tide=tidalState(r).level
    const phase=now*1.073+Math.sin(now*.535)*.49+.156*Math.sin(now*1.757)
    const strength=(1+Math.sin(phase))*.5
    const gust=.67+Math.sin(now*.71)*.127+Math.cos(now*1.352)*.099
    const [air,surf,foam]=this.channels
    air.level.gain.setTargetAtTime(.118*gust,now,.233)
    air.band.frequency.setTargetAtTime(125+gust*225,now,.18)
    surf.level.gain.setTargetAtTime((.018+.072*strength)*(.442+.56*tide),now,.163)
    surf.band.frequency.setTargetAtTime(443+strength*573,now,.175)
    foam.level.gain.setTargetAtTime(.029*tide*strength**2,now,.084)
    if(now>this.callAt&&near>.31&&c.stage.night<.6){
      const pos=this.random(-.751,.723),pitch=this.random(885,1124)
      this.mew(now,pos,pitch)
      if(this.random()>.54)this.mew(now+.49,pos*.97,pitch*.915)
      this.callAt=now+this.random(17.941,38.75)
      this.calls++
    }
  }
  leave(){
    this.bus.disconnect()
    for(const channel of this.channels)channel.loop.stop()
    this.channels=[]
  }
}

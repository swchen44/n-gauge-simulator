import {SeaSound} from '../rooms/04/sound.ts'
import {TrailSound,type ListenerOnFoot} from './walk-sound.ts'
import { clamp,rng } from './geometry.ts'
import { bridgeDeck,exhaustBeat,railSection,resonance } from './wheel-sound.ts'
import { isInside,type Car,type Railway,type Train } from './operation.ts'
import type { Stock } from './types.ts'
import { soundHorn,type Whistle } from './whistles.ts'
import { platform } from '../platform/playdrop.ts'
import type { CameraRig } from '../render/camera.ts'

const ramp=(p:AudioParam,v:number,now:number,t=.037)=>p.setTargetAtTime(v,now,t)
const attenuate=(d:number)=>1/(1+(d/476)**1.83)
function tone(ctx:AudioContext,dest:AudioNode,hz:number,v:number,span:number,delay=0){
  const n=ctx.currentTime+delay
  const osc=ctx.createOscillator(),env=ctx.createGain()
  osc.frequency.value=hz
  env.gain.setValueAtTime(.00001,n)
  env.gain.exponentialRampToValueAtTime(Math.max(.00002,v),n+.0035)
  env.gain.exponentialRampToValueAtTime(.00001,n+span)
  osc.connect(env).connect(dest)
  osc.start(n);osc.stop(n+span+.015)
}
function randomBuffer(ctx:AudioContext,duration:number,decay=0) {
  const r=rng(839022)
  const b=ctx.createBuffer(1,Math.floor(duration*ctx.sampleRate),ctx.sampleRate)
  const data=b.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=r(-1,1)*Math.exp(-j/data.length*decay)
  return b
}
type SoundBank={noise:AudioBuffer,clack:AudioBuffer,air:AudioBuffer}
class Voice {
  ctx:AudioContext
  output:StereoPannerNode
  main:GainNode
  source:GainNode
  resonator:BiquadFilterNode
  motor:OscillatorNode
  motorGain:GainNode
  traction:OscillatorNode
  tractionGain:GainNode
  noise:AudioBufferSourceNode
  band:BiquadFilterNode
  hiss:GainNode
  delay:DelayNode
  feedback:GainNode
  echo:GainNode
  bar:GainNode
  buffer:SoundBank
  train:Train
  joints:string[]=[]
  door=0
  beat=0
  constructor(ctx:AudioContext,dest:AudioNode,t:Train,bank:SoundBank){
    this.ctx=ctx;this.train=t;this.buffer=bank
    const gain=(v=0)=>{const g=ctx.createGain();g.gain.value=v;return g}
    this.main=gain();this.output=ctx.createStereoPanner()
    this.source=gain(1);this.source.connect(this.main)
    this.main.connect(this.output).connect(dest)
    this.motor=ctx.createOscillator();this.motor.type='triangle'
    this.motorGain=gain();this.motor.connect(this.motorGain).connect(this.source);this.motor.start()
    this.traction=ctx.createOscillator();this.traction.type='sine'
    this.tractionGain=gain();this.traction.connect(this.tractionGain).connect(this.source);this.traction.start()
    this.noise=ctx.createBufferSource()
    this.noise.buffer=bank.noise;this.noise.loop=true
    this.hiss=gain()
    this.band=ctx.createBiquadFilter();this.band.type='bandpass';this.band.Q.value=.82
    this.noise.connect(this.band).connect(this.hiss).connect(this.source);this.noise.start()
    this.resonator=ctx.createBiquadFilter()
    this.resonator.type='bandpass';this.resonator.frequency.value=148;this.resonator.Q.value=6.6
    this.bar=gain()
    this.noise.connect(this.resonator).connect(this.bar).connect(this.source)
    this.delay=ctx.createDelay(.3)
    this.delay.delayTime.value=.089
    this.feedback=gain(.41);this.echo=gain()
    const damper=ctx.createBiquadFilter();damper.frequency.value=1650
    this.source.connect(this.delay).connect(damper).connect(this.feedback).connect(this.delay)
    damper.connect(this.echo).connect(this.main)
    this.door=t.door
    this.beat=exhaustBeat(t)
  }
  transient(air:boolean,gain:number,rate:number,when=0){
    const ctx=this.ctx,node=ctx.createBufferSource(),env=ctx.createGain()
    node.buffer=air?this.buffer.air:this.buffer.clack;node.playbackRate.value=rate
    env.gain.value=gain
    node.connect(env).connect(this.source)
    node.start(ctx.currentTime+when)
  }
  update(t:Train,state:Car[],cam:CameraRig,stats:RoomSound['events']){
    const ctx=this.ctx,now=ctx.currentTime,eye=cam.stage.camera.position
    const selected=cam.rail.active===t
    const close=selected&&(cam.mode==='window'||cam.mode==='cab')
    let closest=1e8,pan=0,count=0
    let bridge=0,tunnel=0
    let material:keyof typeof resonance|undefined
    if(this.train!==t){
      this.joints=[];this.door=t.door;this.train=t
      this.beat=exhaustBeat(t)
    }
    for(const [index,body] of state.entries()){
      const car=t.stock.vehicles?.[index]
      const {x,y,z}=body.pose
      const d=Math.hypot(x-eye.x,z-eye.z,y+11-eye.y)
      if(d<closest){
        closest=d
        const e=cam.stage.camera.matrixWorld.elements
        pan=((x-eye.x)*e[0]+(z-eye.z)*e[2])/Math.max(170,d)
      }
      if(isInside(t,body.s))tunnel++
      // A rigid frame can have a leading axle ahead of three drivers.
      // Ordinary cars still take their axle spacing from the trucks.
      const frame=car?.drivers?.centers,axles=car?.axles??2
      const n=frame?.length??2*axles
      for(let i=0;i<n;i++){
        const bogie=i<n/2?-1:1
        const wheel=axles===1?0:(i%axles)*2/(axles-1)-1
        const offset=frame?.[i]??(bogie*body.pitch+wheel*(car?.wheelbase??t.stock.wheelbase)/2)
        const s=body.s+offset*t.orientation
        const deck=bridgeDeck(t,s)
        if(deck){
          material=deck
          bridge+=1/n
        }
        const seg=railSection(t,s)
        const prev=this.joints[count]
        this.joints[count++]=seg
        if(prev && prev!==seg && t.v>1 && d<2310){
          const g=(.024+.062*clamp(t.v/74))*attenuate(Math.max(0,d-closest))
          const rate=1+.073*wheel+.038*bogie
          this.transient(false,g,rate)
          tone(ctx,this.source,(deck?resonance[deck].clack:267)*rate,g*(deck?1.14:.61),deck?resonance[deck].tail:.099)
          stats.joints++
        }
      }
    }
    const speed=t.v/110,rolling=Math.sqrt(speed)
    const family=t.stock.voice,tuning=t.stock.pitch??1
    const steam=family==='steam'||family==='steamlet'
    const diesel=family==='diesel'||family==='warbonnet'||family==='shunter'||t.stock.vehicles?.[0].shell==='stadler'
    const pitch=(diesel?55+1.08*t.v+38*clamp((t.requested-t.v)/17):70+2.13*t.v)*tuning
    const body=cam.mode==='window'&&selected
    const drive=clamp((t.requested-t.v)/17)
    const harmonic=t.stock.lengths.length>2?1.57:2.09
    const wet=clamp(1.74*tunnel/state.length)
    const metal=clamp(.71*bridge)
    if(material){
      stats.bridgeFrames++
      stats[material]++
      const profile=resonance[material]
      ramp(this.resonator.frequency,profile.hz,now)
      ramp(this.resonator.Q,profile.q,now)
    }
    if(tunnel>0)stats.tunnelFrames++
    ramp(this.output.pan,close?0:clamp(pan,-.9,.9),now,.074)
    ramp(this.main.gain,(close?1.02:.74)*attenuate(closest)*(1-(close?.025:.63)*wet),now)
    ramp(this.motor.frequency,pitch*(body?.68:1),now)
    ramp(this.motorGain.gain,steam?.014*rolling:diesel?.019+(.042+.035*drive)*rolling:(.042+.021*drive)*rolling,now)
    ramp(this.traction.frequency,diesel?pitch*2.01:(284+t.v*5.26)*harmonic*tuning,now)
    ramp(this.tractionGain.gain,steam?0:diesel?.008+.021*rolling:rolling*(.003+.012*drive)*(body?1.37:1),now)
    if(steam){
      // Four exhaust strokes per wheel revolution. The wheel itself is
      // driven by the same signed distance as the rods and crank pins.
      const beat=exhaustBeat(t)
      if(t.v>1&&beat!==this.beat){
        const power=rolling*(.11+.14*drive)
        // At economy frame rates two or three quarter-turns may land in
        // one update. Spread them out, dropping stale beats on a seek.
        const gap=beat-this.beat,n=Math.abs(gap)>3?1:Math.abs(gap)
        for(let k=0;k<n;k++){
          const phase=beat-(n-k-1)*Math.sign(gap),delay=k*.094/n
          this.transient(true,power,1.63+.12*(phase&1)+.63*rolling,delay)
          tone(ctx,this.source,84+17*rolling,power*.39,.172,delay)
          stats.exhaust++
        }
      }
      this.beat=beat
    }
    ramp(this.band.frequency,(body?330:685)+570*speed,now)
    ramp(this.hiss.gain,(.117+drive*.032+speed*.057)*rolling,now)
    ramp(this.noise.playbackRate,.73+speed*.49,now)
    ramp(this.echo.gain,wet*(close?.97:.46),now)
    ramp(this.bar.gain,material?resonance[material].gain*metal*rolling:0,now,.059)
    if(this.door>.88&&t.door<=.88){
      this.transient(true,.063,1)
      this.transient(false,.159,.65,.43)
      tone(ctx,this.source,164,.061,.164,.44)
      stats.doorClose++
    }
    if(this.door===0&&t.door>.85){
      this.transient(true,.044,.82)
      stats.doorOpen++
    }
    this.door=t.door
  }
  release(){
    const now=this.ctx.currentTime
    ramp(this.main.gain,0,now)
    this.motor.stop(now+.13);this.noise.stop(now+.13);this.traction.stop(now+.13)
    this.motor.onended=()=>{this.feedback.disconnect();this.output.disconnect()}
  }
}
export class RoomSound {
  ctx?:AudioContext
  master?:GainNode
  buffers?:SoundBank
  voices=new Map<string,Voice>()
  private trail?:TrailSound
  private sea?:SeaSound
  analyser?:AnalyserNode
  trumpet?:GainNode
  whistle?:Whistle
  private hold=false
  private sequence=0
  enabled=false
  volume=1
  blocked=false
  bell=0
  events={joints:0,bridgeFrames:0,steel:0,wood:0,stone:0,tunnelFrames:0,doorClose:0,doorOpen:0,bells:0,horns:0,exhaust:0}
  private leaveAmbience(){
    this.trail?.leave()
    this.trail=undefined
    this.sea?.leave();this.sea=undefined
  }
  leave(){
    this.leaveAmbience()
    this.sequence++
    this.hold=false
    this.whistle?.release(true)
    this.whistle=undefined
    for(const voice of this.voices.values())voice.release()
    this.voices.clear()
    this.bell=0
  }
  async set(on:boolean){
    if(on && !this.ctx){
      const ctx=this.ctx=new AudioContext()
      this.buffers={noise:randomBuffer(ctx,2.67),clack:randomBuffer(ctx,.056,6.2),air:randomBuffer(ctx,.53,3)}
      const master=this.master=ctx.createGain()
      master.gain.value=0
      const compressor=ctx.createDynamicsCompressor()
      compressor.threshold.value=-16;compressor.ratio.value=4
      this.analyser=ctx.createAnalyser()
      this.trumpet=ctx.createGain()
      this.trumpet.connect(compressor)
      master.connect(compressor).connect(this.analyser).connect(
        typeof __PLAYDROP__!=='undefined'&&__PLAYDROP__?platform!.destination(ctx):ctx.destination)
    }
    if(!this.ctx)return
    if(on)await this.ctx.resume()
    this.enabled=on
    if(this.trumpet)this.trumpet.gain.value=on?this.volume:0
    if(!on){
      this.leaveAmbience()
      this.sequence++
      this.whistle?.release(true)
      this.master!.gain.value=0
      await this.ctx.suspend()
    }
  }
  chime(star=false){
    if(!this.enabled||this.blocked||this.ctx?.state!=='running'||!this.master)return
    if(star){
      for(const [i,hz] of [659,988,1318,1661].entries())tone(this.ctx,this.master,hz,.048,1.27,.112*i)
    }else{
      for(const [f,p,t] of [[164.8,.127,3.68],[329.6,.134,3.46],[395,.077,2.76],[493.8,.061,2.03],[661.1,.047,1.87],[1084,.026,1.11]])
        tone(this.ctx,this.master,f,p,t)
    }
  }
  async horn(stock:Stock,held=false,train?:Train){
    const epoch=++this.sequence
    this.hold=held
    if(!this.enabled||this.ctx?.state!=='running')await this.set(true)
    if(epoch!==this.sequence||!this.enabled)return
    const voice=train&&this.voices.get(train.route.id)
    const pan=voice?.output.pan.value??0,level=voice?.main.gain.value
    this.whistle?.release()
    this.whistle=soundHorn(this.ctx!,this.trumpet!,this.buffers!.noise,stock,this.hold,
      pan,level===undefined?1:.51+.49*clamp(level))
    this.events.horns++
  }
  release(){
    if(this.hold)this.whistle?.release()
    this.hold=false
  }
  update(rail:Railway,camera:CameraRig,walker?:ListenerOnFoot){
    if(!this.enabled||!this.ctx||!this.master)return
    const now=this.ctx.currentTime
    const muted=rail.paused||document.hidden||this.blocked
    ramp(this.master.gain,muted?0:.71*this.volume,now,.023)
    ramp(this.trumpet!.gain,document.hidden||this.blocked?0:this.volume,now)
    // The train mix is silent on the path. The horn bus follows the
    // user's volume and the host audio gate independently of rail time.
    if(walker&&!document.hidden&&!this.blocked){
      this.trail??=new TrailSound(this.ctx,this.trumpet!,this.buffers!.noise,this.buffers!.clack)
      this.trail.update(walker)
    }else if(this.trail)this.leaveAmbience()
    if(muted)return
    if(rail.layout.id==='04'){
      this.sea??=new SeaSound(this.ctx,this.master,this.buffers!.noise)
      this.sea.update(rail,camera)
    }else if(this.sea){this.sea.leave();this.sea=undefined}
    for(const [id,voice] of this.voices)if(!rail.trains.has(id)){
      voice.release();this.voices.delete(id)
    }
    for(const [id,t] of rail.trains){
      const state=camera.pose(id)
      if(!state)continue
      if(!this.voices.has(id))this.voices.set(id,new Voice(this.ctx,this.master,t,this.buffers!))
      this.voices.get(id)!.update(t,state,camera,this.events)
    }
    const alarm=rail.crossings.find(f=>f.alarm)
    if(alarm && now>=this.bell){
      const eye=camera.stage.camera.position
      const a=attenuate(Math.hypot(eye.x-alarm.x,eye.y,eye.z-alarm.z))
      tone(this.ctx,this.master,769,.061*a,.44)
      tone(this.ctx,this.master,1521,.026*a,.36)
      tone(this.ctx,this.master,1972,.015*a,.31,.009)
      this.bell=now+.316;this.events.bells++
    }
  }
}

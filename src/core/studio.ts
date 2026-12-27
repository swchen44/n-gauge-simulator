import { clamp,mod,smooth,type V3 } from './geometry.ts'
import type { Layout } from './types.ts'

export const rates=[1,60,120,240,360] as const
export const defaultRate=60
export const phases=['sunrise','daytime','sunset','twilight','midnight'] as const
export type Phase=typeof phases[number]
export const qualities=['autoQuality','eco','balanced','high'] as const
export type Quality=typeof qualities[number]
export type Profile=Exclude<Quality,'autoQuality'>
export type Speed=typeof rates[number]
export type Cap=0|24|30|60
export type Lamp='autoLamp'|'onLamp'|'offLamp'
export type Depth={strength:number,focus?:number}
type Lenses=Record<string,Depth>
type Saved={
  minute:number,flow:boolean,speed:Speed,dawn:number,set:number,noon:number,duskDelay:number,nightAt:number,
  brightness:number,ceiling:number,warmth:number,
  lights:Lamp,quality:Quality,cap:Cap,blur:number,scenes:Lenses,roomLenses?:Record<string,Lenses>,volume:number
}
export type RoomLight={
  night:number,sun:V3,direct:V3,sky:V3,glow:number,brightness:number,ceiling:number,warmth:number,phase:Phase,unlit:boolean
}
const number=(v:unknown,lo:number,hi:number,fallback:number)=>
  typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):fallback
export function timeText(minute:number){
  const m=Math.floor(mod(minute+1e-7,1440))
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export function minutes(text:string|null){
  const match=text?.match(/^([01]?\d|2[0-3]):([0-5]\d)$/)
  if(match)return Number(match[1])*60+Number(match[2])
}
export function depthKey(view:string){
  return view||'orbit'
}
const validScene=(k:string)=>/^[a-z][a-z0-9-]{0,40}$/.test(k)&&!Object.hasOwn(Object.prototype,k)
function readLenses(saved?:Lenses):Lenses{
  const scenes:Lenses=Object.create(null)
  if(saved&&typeof saved==='object'){
    for(const [k,v] of Object.entries(saved)){
      if(!validScene(k)||!v||typeof v!=='object'||!Number.isFinite(v.strength))continue
      const depth:Depth={strength:Math.round(clamp(v.strength,0,240))}
      if(v.focus!==undefined&&Number.isFinite(v.focus))depth.focus=clamp(v.focus,1,10000)
      scenes[k]=depth
    }
  }
  return scenes
}
export const settingsKey='layout.studio.v1'
export class Studio {
  minute=720
  flow=true
  speed:Speed=defaultRate
  dawn=330
  set=1080
  noon=720
  duskDelay=45
  nightAt=1260
  brightness=100
  ceiling=0
  warmth=0
  lights:Lamp='autoLamp'
  quality:Quality='autoQuality'
  cap:Cap=0
  blur=100
  private primary:Lenses=readLenses()
  private lenses:Record<string,Lenses>=Object.create(null)
  scenes:Lenses=this.primary
  // Global camera preferences and the clock travel with the visitor.
  // A millimetre focus distance belongs to the specific physical table.
  useRoom(id:string){
    this.scenes=id==='01'?this.primary:(this.lenses[id]??=readLenses())
  }
  volume=100
  saved=true
  constructor(raw?:string|null){
    if(!raw)return
    let s:Partial<Saved>
    try{s=JSON.parse(raw)}catch{return}
    if(!s||typeof s!=='object')return
    this.minute=mod(number(s.minute,0,1440,720),1440)
    if(typeof s.flow==='boolean')this.flow=s.flow
    if(s.speed&&rates.includes(s.speed))this.speed=s.speed
    this.dawn=Math.round(number(s.dawn,180,540,330))
    this.set=Math.round(number(s.set,900,1260,1080))
    this.noon=Math.round(number(s.noon,540,900,720))
    this.duskDelay=Math.round(number(s.duskDelay,15,105,45))
    this.nightAt=Math.round(number(s.nightAt,950,1439,1260))
    this.brightness=number(s.brightness,0,150,100)
    this.ceiling=number(s.ceiling,0,100,0)
    this.warmth=number(s.warmth,-100,100,0)
    if(s.lights==='onLamp'||s.lights==='offLamp')this.lights=s.lights
    if(s.quality&&qualities.includes(s.quality))this.quality=s.quality
    if(s.cap===24||s.cap===30||s.cap===60)this.cap=s.cap
    this.volume=number(s.volume,0,100,100)
    this.blur=Math.round(number(s.blur,0,240,100))
    this.primary=this.scenes=readLenses(s.scenes)
    for(const [id,map] of Object.entries(s.roomLenses??{}))
      if(/^\d{2}$/.test(id)&&id!=='01')this.lenses[id]=readLenses(map)
  }
  static read(){
    try{return new Studio(localStorage.getItem(settingsKey))}
    catch{const s=new Studio();s.saved=false;return s}
  }
  save(){
    try{localStorage.setItem(settingsKey,this.serialize());this.saved=true}
    catch{this.saved=false}
  }
  serialize(){
    const {minute,flow,speed,dawn,set,noon,duskDelay,nightAt,brightness,ceiling,warmth,lights,quality,cap,blur,volume}=this
    const s:Saved={minute,flow,speed,dawn,set,noon,duskDelay,nightAt,brightness,ceiling,warmth,lights,quality,cap,blur,scenes:this.primary,volume}
    if(Object.keys(this.lenses).length)s.roomLenses=this.lenses
    return JSON.stringify(s)
  }
  limits(phase:Phase):[number,number]{
    const limits:Record<Phase,[number,number]>={
      sunrise:[180,540],daytime:[Math.max(540,this.dawn+90),Math.min(900,this.set-90)],
      sunset:[900,1260],twilight:[this.set+15,this.set+105],midnight:[this.set+this.duskDelay+40,1439]
    }
    return limits[phase]
  }
  at(phase:Phase){
    const value={sunrise:this.dawn,daytime:this.noon,sunset:this.set,twilight:this.set+this.duskDelay,midnight:this.nightAt}[phase]
    return clamp(value,...this.limits(phase))
  }
  schedule(phase:Phase,minute:number){
    if(!Number.isFinite(minute))return
    const here=phases.find(k=>Math.abs(this.at(k)-this.minute)<.001)
    const value=clamp(Math.round(minute),...this.limits(phase))
    if(phase==='sunrise')this.dawn=value
    if(phase==='daytime')this.noon=value
    if(phase==='sunset')this.set=value
    if(phase==='twilight')this.duskDelay=value-this.set
    if(phase==='midnight')this.nightAt=value
    if(here)this.minute=this.at(here)
  }
  advance(seconds:number,paused=false){
    // Use active foreground elapsed time, not the clamped physics step.
    if(!paused&&this.flow&&seconds>0&&Number.isFinite(seconds))
      this.minute=mod(this.minute+seconds*this.speed/60,1440)
  }
  seek(text:string){const value=minutes(text);if(value!==undefined)this.minute=value}
  query(params:URLSearchParams){
    const q=params.get('quality')
    if(q&&qualities.includes(q as Quality))this.quality=q as Quality
    if(params.has('night')||params.get('view')==='night'){this.flow=false;this.minute=this.at('midnight')}
    const time=params.get('time')
    if(time&&phases.includes(time as Phase))this.minute=this.at(time as Phase)
    else if(time)this.seek(time)
    if(time)this.flow=false
    const rate=Number(params.get('flow')) as Speed
    if(rates.includes(rate)){this.speed=rate;this.flow=true}
    else if([5,10,20,50].includes(rate)){this.speed=defaultRate;this.flow=true}
    else if(params.get('flow')==='0')this.flow=false
    if(params.has('dof'))this.blur=Math.round(number(Number(params.get('dof')),0,240,this.blur))
  }
  depth(view:string):Depth{
    const key=depthKey(view)
    return this.scenes[key]??{strength:this.blur}
  }
  light(room?:Layout['light']):RoomLight{
    const m=this.minute
    // Preserve a neutral midday and a continuous transition even with a
    // shortened day. Anchor the blue hour between sunset and full night.
    const noon=this.at('daytime'),dusk=this.at('twilight')
    const nearRise=m<noon
    let d=nearRise?m-this.dawn:this.set-m
    if(d>0)d*=Math.max(1,186/(nearRise?noon-this.dawn:this.set-noon))
    if(m>this.set)d=m<=dusk?-45*(m-this.set)/this.duskDelay:
      -45-65*(m-dusk)/(this.at('midnight')-dusk)
    const day=smooth(-68,95,d)
    const night=1-day
    const gold=smooth(-55,6,d)*(1-smooth(8,138,d))
    const blue=smooth(-98,-43,d)*(1-smooth(-39,30,d))
    const blush=nearRise?.61:1
    const phase:Phase=d< -74?'midnight':d< -19?'twilight':d<65?nearRise?'sunrise':'sunset':'daytime'
    const direct:V3=[1+gold*(.51+.34*blush),1-gold*(.18+.166*blush),1-gold*(.46+.26*blush)]
    const sky:V3=[1+gold*.073-blue*.25,1-gold*.215-blue*.07,1-gold*.176+blue*.47+(nearRise?gold*.1:0)]
    // Daylight through a side window moves across the ceiling fill. Keep
    // the room's authored key direction at noon and under the night lights.
    const low=smooth(-92,6,d)*(1-smooth(20,184,d))
    const sun:V3=[-.63+(nearRise?1.95:-.91)*low,1-.36*low,.37+(nearRise?.13:-.56)*low]
    // Fade in each room's photographed daylight rig without moving the
    // warm horizon light or tinting the night lighting controls.
    if(room){
      const mix=day*(1-low),baseline=[-.63,1,.37]
      for(let i=0;i<3;i++){
        sun[i]+=(room.sun[i]-baseline[i])*mix
        direct[i]*=1+((room.keyColor?.[i]??1)-1)*mix
        sky[i]*=1+((room.skyColor?.[i]??1)-1)*mix
      }
    }
    return {night,phase,sun,direct,sky,glow:this.lights==='autoLamp'?night:this.lights==='onLamp'?1:0,
      brightness:this.brightness/100,ceiling:this.ceiling/100,warmth:this.warmth/100,unlit:this.lights==='offLamp'}
  }
}

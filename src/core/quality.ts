import type { Cap,Profile,Quality } from './studio.ts'

export const budgets={
  eco:{ratio:1,pixels:480000,shadow:1024,near:0,samples:0,reflections:0,lens:0,cap:30,pointLights:6,geometry:2},
  balanced:{ratio:1.14,pixels:1440000,shadow:2048,near:1280,samples:0,reflections:2048,lens:1,cap:60,pointLights:12,geometry:1},
  high:{ratio:1.5,pixels:4560000,shadow:4096,near:3072,samples:4,reflections:4096,lens:2,cap:60,pointLights:24,geometry:0}
} as const
export function ratioFor(quality:Profile,width:number,height:number,dpr:number,maxTexture=16384){
  const b=budgets[quality]
  return Math.min(b.ratio,dpr,Math.sqrt(b.pixels/Math.max(width*height,1)),maxTexture/Math.max(1,width,height))
}

export type Device={touch:boolean,mobile:boolean,cores:number,memory:number,width:number,height:number,maxTexture?:number}
export function recommended(device:Device):Profile{
  const {touch,mobile,cores,memory,width,height,maxTexture=4096}=device
  const small=Math.min(width,height)<=500
  if(maxTexture<4096||mobile&&small||touch&&small||cores>0&&cores<=4||memory>0&&memory<=4)return 'eco'
  return touch||mobile||cores>0&&cores<=6?'balanced':'high'
}

export class PerformancePlan{
  profile:Profile
  quality:Quality
  cap:Cap
  frames=0
  fps=0
  private since=0
  private next=0
  private settling=0
  private slow=0
  private baseline:Profile
  constructor(quality:Quality,cap:Cap,device:Device){
    this.quality=quality;this.cap=cap
    this.baseline=recommended(device)
    this.profile=quality==='autoQuality'?this.baseline:quality
  }
  assess(maxTexture:number){
    if(maxTexture<4096){
      this.baseline='eco'
      if(this.quality==='autoQuality')this.profile='eco'
    }
  }
  select(quality:Quality){
    this.quality=quality
    this.profile=quality==='autoQuality'?this.baseline:quality
    this.reset()
  }
  reset(){
    this.since=0;this.next=0;this.frames=0;this.fps=0;this.slow=0;this.settling=2
  }
  get limit(){return this.cap||budgets[this.profile].cap}
  due(now:number){
    // Keep fractional deadlines. On 60 Hz displays a 24 Hz limit uses
    // alternating two and three refresh intervals without long-term drift.
    if(now<this.next-1)return false
    const ms=1000/this.limit
    this.next=(this.next&&now-this.next<ms?this.next:now)+ms
    return true
  }
  sample(now:number){
    if(!this.since){this.since=now;return false}
    this.frames++
    const duration=now-this.since
    if(duration<1000)return false
    this.fps=this.frames*1000/duration
    this.since=now;this.frames=0
    if(this.settling>0){this.settling--;return false}
    if(this.quality!=='autoQuality'||this.profile==='eco')return false
    // Ignore background throttling and occasional first-use stalls. Change
    // at most twice per session. Returning to Auto starts a new measurement.
    const threshold=Math.min(this.profile==='high'?39:29,this.limit*.80)
    this.slow=this.fps<threshold?this.slow+1:0
    if(this.slow<3)return false
    this.profile=this.profile==='high'?'balanced':'eco'
    this.slow=0;this.settling=2
    return true
  }
}

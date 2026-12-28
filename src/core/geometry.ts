// Millimetres. Positive Z is toward the public (station) edge. A positive
// angle turns the local +X axis clockwise on a plan with +Z pointing down.
export type V3 = [number, number, number]
export type Bilingual = [string, string]
// A positive incline lifts the local +X end. Angles are in radians. The
// longitudinal coordinate s remains plan chainage, including inside a helix.
export type Pose = { x: number, y: number, z: number, a: number, incline?:number }
export type Profile=(s:number)=>{height:number,slope:number}
export type Section = {
  sku: string, length: number, radius: number, sweep: number, name?: string,
  /** A turnout has two paths, but one physical (and purchasable) unit. */
  shared?: boolean
  /** Leave a level headshunt in the opposite direction, sharing its approach. */
  reverseStart?:boolean
  /** Portion of the alignment crossing a separately modelled bridge. */
  deck?:[number,number]
  deckType?:'wood'|'stone'|'steel'
}
export type Piece = Section & { origin: Pose, s: number, id: string, profile?:Profile }
export const PI = Math.PI, TAU = PI * 2, deg = PI / 180
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(x, b))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mod = (x: number, p: number) => ((x % p) + p) % p
export const diff = (x: number, p = TAU) => mod(x + p/2, p) - p/2
export const smooth = (a: number,b: number,x: number) => {
  const t = clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
export function rng(seed: number) {
  return (lo=0,hi=1) => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0
    return lo+(hi-lo)*seed/4294967296
  }
}
export const pos = (p: Pose): V3 => [p.x,p.y,p.z]
export function offset(p: Pose, u=0, v=0, w=0): V3 {
  const c=Math.cos(p.a),s=Math.sin(p.a)
  if(p.incline){
    const cp=Math.cos(p.incline),sp=Math.sin(p.incline),x=u*cp-v*sp
    return [p.x+x*c-w*s,p.y+u*sp+v*cp,p.z+x*s+w*c]
  }
  return [p.x+u*c-w*s,p.y+v,p.z+u*s+w*c]
}
export function line(sku:string,length:number,name?:string): Section {
  return {sku,length,name,radius:0,sweep:0}
}
export function curve(sku:string,radius:number,degrees:number,name?:string): Section {
  const sweep=degrees*deg
  return {sku,radius,sweep,name,length:Math.abs(sweep)*radius}
}
export function onPiece(p:Piece, t:number): Pose {
  const o = p.origin
  if(p.profile){
    const {height,slope}=p.profile(p.s+t)
    const r=p.radius*Math.sign(p.sweep),a=r?o.a+t/r:o.a
    return {x:o.x+(r?r*(Math.sin(a)-Math.sin(o.a)):Math.cos(a)*t),
      z:o.z+(r?r*(Math.cos(o.a)-Math.cos(a)):Math.sin(a)*t),y:height,a,incline:Math.atan(slope)}
  }
  if (!p.radius) return {x:o.x+Math.cos(o.a)*t,y:o.y,z:o.z+Math.sin(o.a)*t,a:o.a}
  const r=p.radius*Math.sign(p.sweep), a=o.a+t/r
  return {x:o.x+r*(Math.sin(a)-Math.sin(o.a)),z:o.z+r*(Math.cos(o.a)-Math.cos(a)),y:o.y,a}
}
export class Path {
  id:string
  pieces:Piece[]=[]
  length=0
  minR=Infinity
  start:Pose
  end:Pose
  loop:boolean
  constructor(id:string,origin:Pose,sections:Section[],loop=true) {
    this.id=id
    this.start=this.end=origin
    this.loop=loop
    for(const sec of sections){
      if(sec.reverseStart)this.end={...this.end,a:this.end.a+PI}
      const p={...sec,origin:this.end,s:this.length,id:id+'-'+String(this.pieces.length+1).padStart(3,'0')}
      this.pieces.push(p)
      this.length+=p.length
      this.end=onPiece(p,p.length)
      if(p.radius)this.minR=Math.min(this.minR,p.radius)
    }
    if(loop && (this.gap>1e-6 || Math.abs(diff(this.end.a-origin.a))>1e-8))
      throw new Error('Open circuit '+id+' '+this.gap+' mm')
  }
  get gap(){return Math.hypot(this.end.x-this.start.x,this.end.z-this.start.z,this.end.y-this.start.y)}
  // Attach the elevation law after laying out the horizontal alignments.
  // Distinct turns of a helix can have exactly the same plan coordinates.
  grade(profile:Profile){
    for(const p of this.pieces){
      p.profile=profile
      p.origin=onPiece(p,0)
    }
    this.start=this.pieces[0].origin
    const final=this.pieces.at(-1)!
    this.end=onPiece(final,final.length)
    if(this.loop&&(this.gap>1e-6||Math.abs((this.start.incline??0)-(this.end.incline??0))>1e-8))
      throw Error('Open vertical alignment '+this.id)
    return this
  }
  at(s:number):Pose {
    if(this.loop)s=mod(s,this.length)
    const ps=this.pieces
    let l=0,r=ps.length
    while(l+1<r) {
      const i=(l+r)>>1
      if(ps[i].s>s)r=i
      else l=i
    }
    return onPiece(ps[l],s-ps[l].s)
  }
  named(name:string) {
    const p=this.pieces.find(p=>p.name===name)
    if(!p)throw Error(this.id+' missing '+name)
    return p
  }
  project(x:number,z:number,y?:number) {
    let d=Infinity, s=0
    for(const p of this.pieces){
      const o=p.origin
      let t=(x-o.x)*Math.cos(o.a)+(z-o.z)*Math.sin(o.a)
      if(p.radius){
        const r=p.radius*Math.sign(p.sweep)
        const u=(z-o.z)*Math.cos(o.a)-(x-o.x)*Math.sin(o.a)
        t=Math.atan2(t*Math.sign(r),Math.abs(r)-u*Math.sign(r))*r
      }
      const a=clamp(t,0,p.length),q=onPiece(p,a)
      const dx=x-q.x, dz=z-q.z, error=dx*dx+dz*dz+(y===undefined?0:(y-q.y)**2)
      if(error<d){s=p.s+a;d=error}
    }
    return {d:Math.sqrt(d),s}
  }
  samples(step=12){
    return this.pieces.flatMap(p=>{
      const n=Math.ceil(p.length/step)
      return Array.from({length:n},(_,i)=>onPiece(p,p.length*i/n))
    }).concat(this.end)
  }
}

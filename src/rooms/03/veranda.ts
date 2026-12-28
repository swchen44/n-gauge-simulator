import {PI,lerp,type V3} from '../../core/geometry.ts'
import {M,tint,type Shop} from '../../render/workshop.ts'

export const timber=0x824428,iron=0x383939,cream=0xf4ebd1
export const height=4.8
const sides=[-1,1]

// A shared set of station joinery. Figures and floor finishes use a
// common datum at the walking surface rather than the track centre.
export function benchSeat(g:Shop,x:number,y:number,z:number,a=0,wood=0xa26235){
  g.at([x,y,z],a,()=>{
    g.shadow(0,.08,0,19,6,.68)
    for(const sign of sides){
      const x=sign*6.27
      for(const m of sides)g.beam([x,0,m*1.3],[x,2.8,m*1.1],.34,iron,M.steel)
      g.beam([x,2,-1.06],[x,5.9,-1.76],.31,iron,M.steel)
      g.box(x,2.55,0,.46,.37,3.4,iron,M.steel)
      g.tube([x,4.2,-1.38],[x,4.2,1.1],.31,iron,M.steel)
      g.tube([x,4.2,1.1],[x,2.74,1.1],.34,iron,M.steel)
    }
    for(let i=-1;i<2;i++){
      g.box(0,2.93,i,15.4,.37,.9,tint(wood,.98+.08*i),M.wood)
      g.box(0,4.72+i*.89,-1.26-.16*i,15.4,.78,.28,wood,M.wood,[-.18,0,0])
    }
  })
}
export function stationClock(g:Shop,x:number,y:number,z:number,a=0,scale=1){
  g.at([x,y,z],a,()=>g.scale(scale,scale,scale,()=>{
    g.box(0,0,-.33,5.95,6.12,1.27,timber,M.wood)
    g.shape('dial',0,0,.36,5.7,.36,5.7,0x906730,M.zinc,[PI/2,0,0])
    g.shape('dial',0,0,.56,5.31,.12,5.31,0xfff8d7,M.clock,[PI/2,0,0])
    for(let j=0;j<12;j++){
      const s=j*PI/6
      g.box(Math.sin(s)*2.22,Math.cos(s)*2.22,.671,j%3?.125:.207,j%3?.38:.51,.083,0x1f2830,M.dark,[0,0,-s])
    }
    g.cyl(0,0,.97,.36,.17,0xd29851,M.zinc,[PI/2,0,0])
  }))
}
export function railing(g:Shop,a:V3,b:V3,step=12,wood=0x69432b,h=7.3,metal=false){
  const len=Math.hypot(b[2]-a[2],b[0]-a[0])
  if(len<.1)return
  const n=Math.max(1,Math.round(len/step)),bar=metal?.34:.84,mode=metal?M.steel:M.wood
  function p(i:number,y:number):V3{return [lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)+y,lerp(a[2],b[2],i/n)]}
  for(let i=0;i<=n;i++){
    g.box(...p(i,h*.5-.42),bar*1.36,h+1.04,bar*1.36,wood,mode)
    if(!i)continue
    if(!metal){
      g.beam(p(i-1,1.2),p(i,h-.72),bar*.69,tint(wood,1.18),mode)
      g.beam(p(i-1,h-.72),p(i,1.2),bar*.69,tint(wood,1.07),mode)
    }
  }
  for(const y of (metal?[.95,2.72,4.68]:[.97]))g.beam(p(0,y),p(n,y),bar*.74,tint(wood,.81),mode)
  g.beam(p(0,h),p(n,h),bar*1.15,tint(wood,1.29),mode,bar*1.35)
}
export function stationBoard(g:Shop,x:number,y:number,z:number,a:number,zh:string,en:string,alt:number,poles=true,w=23){
  g.at([x,y,z],a,()=>{
    if(poles)for(const d of sides){
      g.box(w*.39*d,7.5,0,.67,15,.67,0x4d4132,M.steel)
      g.box(w*.39*d,1.4,0,1.37,2.8,1.4,0x999079,M.concrete)
    }
    const h=poles?12.7:0
    g.box(0,h,0,w+.6,7.51,1.22,0x573924,M.wood)
    g.box(0,h+3.99,0,w+1.69,.51,1.86,0x693b24,M.wood)
    for(const s of sides)g.sign(0,h,s*.642,w,6.98,Array.from(zh).join(' '),{size:108,bg:'#fff1cf',ink:'#2b2722',border:'#b29465',secondary:en+'  ∙  '+alt+' m'},s===1?0:PI,1)
  })
}
export function instructions(g:Shop,x:number,y:number,z:number,a:number,zh:string,en:string,w=25){
  g.at([x,y,z],a,()=>{
    g.box(0,0,0,w+.53,5.76,.94,0x3e3125,M.steel)
    g.sign(0,0,.491,w,5.3,zh,{size:99,bg:'#193532',ink:'#ffedc2',secondary:en},0,1)
  })
}

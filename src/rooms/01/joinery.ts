import {Shop,M,tint} from '../../render/workshop.ts'
import { PI, type V3 } from '../../core/geometry.ts'

export const timber=0x69462e, darkWood=0x432f24, linen=0xe1d6b8, slate=0x555c60
export const sides=[-1,1]
export const mincho='"Yu Mincho","Noto Serif CJK JP","PMingLiU",serif'
// The front of a building faces the viewer's side of the long edge (+Z).
export function facadeWindow(g:Shop,x:number,y:number,z:number,w:number,h:number,bars:number,frame:number,lit=0,shoji=false) {
  g.box(x,y,z,w,h,.51,frame,M.wood)
  const col=lit? [0x383738,0xb29369,0x887358,0xd1bf8d,0x9ca6a1][lit] : shoji?0xaaa592:0x222c30
  g.box(x,y,z+.296,w-.85,h-.84,.11,col,lit?M.window:(shoji?M.plaster:M.polished))
  for(let n=1;n<bars;n++)g.box(x-w/2+n*w/bars,y,z+.49,n%3?.26:.52,h,.38,frame,M.wood)
  for(const posY of shoji?[.27,0,-.27]:[.255])
    g.box(x,y+h*posY,z+.49,w,.35,.41,frame,M.wood)
  g.box(x,y-h*.5-.15,z+.48,w+1,.64,1.68,tint(frame,1.11),M.wood)
}
export function gable(g:Shop,y:number,w:number,d:number,rise:number,c:number,trim=timber,hip=0,fine=true){
  const rough=1.826,l=Math.hypot(rise,d*.5)
  const a=w/2,b=d/2
  for(const s of sides){
    g.face([[-a,y,b*s],[a,y,b*s],[a-hip,y+rise,0],[-a+hip,y+rise,0]],c,M.kawara,[[0,0],[w,0],[w-hip,l],[hip,l]])
    g.box(0,y-.65,b*s,w+.7,1.57,1.64,tint(c,.71),M.zinc)
    g.tube([-a,y+.03,b*s],[a,y+.03,b*s],.82,tint(c,1.2),M.zinc)
    g.box(0,y-1.55,(b-.96)*s,w-1,.66,1.41,tint(trim,.66),M.wood)
    if(fine){
      for(let i=-a+rough;i<a;i+=rough){
        g.tube([i,y+.033,b*s],[i,y+rise*.046,(b-b*.046)*s],.464,tint(c,1.13),M.roof)
      }
      g.tube([-a+.16,y-.38,(b+.48)*s],[a-.16,y-.38,(b+.48)*s],.67,tint(c,.74),M.zinc)
    }
    if(hip){
      g.face([[a*s,y,-b],[a*s,y,b],[(a-hip)*s,y+rise,0]],c,M.kawara,[[0,0],[d,0],[b,Math.hypot(rise,hip)]])
      g.box(a*s,y-.58,0,1.43,1.37,d,tint(c,.71),M.zinc)
    }else{
      const x=(a-3.43)*s
      g.face([[x,y-1,-b],[x,y-1,b],[x,y+rise,0]],linen,M.plaster)
      g.box(x,y+rise*.43,0,.94,rise*.9,1.12,trim,M.wood)
      g.box(x,y,0,1.14,1.2,d-3,trim,M.wood)
      for(const q of sides)g.box(x,y+.22*rise,q*d*.2,1.01,rise*.56,1.04,trim,M.wood)
    }
    for(const q of sides)g.beam([s*a,y+.24,q*b],[s*(a-hip),y+rise+.25,0],1.28,c,M.roof)
  }
  if(fine)for(const s of sides) {
    const x=(a-hip+.49)*s
    g.cyl(x,y+rise+1.11,0,2.56,.83,tint(c,.83),M.zinc,[0,0,PI/2])
    g.cyl(x+s*.36,y+rise+1.11,0,1.77,.57,c,M.steel,[0,0,PI/2])
    g.cyl(x+s*.63,y+rise+1.11,0,.72,.39,tint(c,1.26),M.zinc,[0,0,PI/2])
  }
  g.box(0,y+rise+.57,0,w-hip*2+1.9,1.49,2.34,tint(c,.94),M.roof)
  g.tube([-a+hip-1.12,y+rise+1.43,0],[a-hip+1.12,y+rise+1.43,0],.91,tint(c,1.24),M.zinc)
}
export function awning(g:Shop,x:number,y:number,z:number,w:number,d:number,c:number,trim?:number){
  g.box(x,y,z,w,.86,d,c,M.satin,[.22,0,0])
  g.box(x,y-d*.12-.68,z+d*.47,w,1.69,.47,c,M.satin)
  if(trim)for(let i=-w*.5+1.28;i<w*.5;i+=3.11){
    g.box(x+i,y+.48,z,1.44,.17,d,trim,M.paint,[.22,0,0])
    g.box(x+i,y-d*.12-.68,z+d*.47+.3,1.44,1.76,.21,trim)
  }
}
export function fence(g:Shop,x:number,y:number,z:number,w:number,h:number,c=0xaaa191,yaw=0,interval=7) {
  g.at([x,y,z],yaw,()=>{
    const n=Math.ceil(w/interval)
    for(let i=0;i<=n;i++)g.box(i*w/n-w/2,h/2,0,1.06,h,1.06,c,M.concrete)
    for(let i=0;i<3;i++)g.box(0,h*(.22+i*.31),0,w,.8,.7,tint(c,.9),M.concrete)
  })
}
export function bank(g:Shop,p:V3,w:number,h:number,yaw:number,c=0x888375,stone=0) {
  const n=Math.ceil(w/(stone?10:25)),m=Math.max(1,Math.ceil(h/(stone?5:14)))
  g.at(p,yaw,()=>{
    g.box(0,h*.5,-1.84,w,h,3.47,tint(c,.59),M.concrete)
    for(let i=0;i<m;i++){
      const k=n+(i%2)
      for(let j=0;j<k;j++){
        const col=tint(c,.86+.26*(.5+Math.sin(i*889+j*234)*.5))
        g.box((j+.5)*w/k-w/2,(i+.5)*h/m,0,w/k-.24,h/m-.29,1.07,col,stone?M.rock:M.concrete)
      }
    }
    g.box(0,h+.19,0,w+.1,.99,3.03,tint(c,1.13),M.concrete)
  })
}
export function cooler(g:Shop,p:V3,rot:number){
  g.at(p,rot,()=>{
    g.box(0,2.47,0,6.87,4.92,2.49,0xe2dfce,M.paint)
    g.cyl(-.9,2.56,1.28,3.34,.23,0x464a49,M.zinc,[PI/2,0,0])
    for(let j=0;j<9;j++)g.box(-.9,1.01+j*.39,1.49,3.5,.16,.13,0xc1c6c2,M.zinc)
    g.box(2.07,3.71,1.24,1.37,.6,.2,0x537076)
    g.tube([3.41,1.53,0],[4.41,.72,-1.89],.41,0xb5a999)
  })
}

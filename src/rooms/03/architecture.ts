import type {Stage} from '../../render/stage.ts'
import {M,tint,type Shop} from '../../render/workshop.ts'
import {PI,type V3} from '../../core/geometry.ts'
import {timber,iron,cream,stationClock} from './veranda.ts'

const sides=[-1,1]
export function gable(g:Shop,x:number,y:number,z:number,w:number,d:number,rise:number,colour=0x423f3b,trim=0x71422a,fill=0x925336,ribs=false){
  const slope=Math.hypot(d/2,rise),angle=Math.atan2(rise,d/2),th=.93
  g.at([x,y,z],0,()=>{
    for(const s of sides){
      g.at([0,rise*.5,d*.25*s],[angle*s,0,0],()=>{
        g.box(0,-.73,0,w,.96,slope,trim,M.wood)
        const top:V3[]=[[-w*.5,0,-slope/2],[-w*.5,0,slope/2],[w*.5,0,slope/2],[w*.5,0,-slope/2]]
        g.face(top,colour,ribs?M.zinc:M.kawara,[[0,0],[0,slope*s],[w,slope*s],[w,0]])
        for(const k of sides)g.box(k*w*.5,-.4,0,1.14,1.84,slope+.43,trim,M.wood)
        if(ribs)for(let i=-w/2+1;i<w/2;i+=3.9)g.box(i,.097,0,.23,.33,slope,tint(colour,1.18),M.zinc)
        g.box(0,-.27,s*slope*.5,w+1.22,1.82,th,trim,M.wood)
        g.box(0,-.94,s*(slope*.5+.68),w+.26,.86,1.14,tint(colour,.89),M.zinc)
      })
      if(fill)g.face([[s*(w/2-3),-.71,-d/2],[s*(w/2-3),-.71,d/2],[s*(w/2-3),rise-.41,0]],fill,M.timberWall)
      for(const k of sides)g.beam([s*(w/2-.9),-.68,k*(d/2+.28)],[s*(w/2-.9),rise-.26,0],1.82,trim,M.wood)
    }
    g.tube([-w/2-.92,rise,0],[w/2+.92,rise,0],1.94,tint(colour,1.14),M.zinc)
  })
}

export function lattice(g:Shop,x:number,y:number,z:number,w:number,h:number,c=0x86593c,n=3,m=2,lit=false){
  g.box(x,y,z,w+1.11,h+1.14,.51,c,M.wood)
  g.box(x,y,z+.291,w,h,.22,lit?0xffcf85:0x375456,lit?M.glow:M.window)
  for(let i=1;i<n;i++)g.box(x+w*(i/n-.5),y,z+.49,.325,h,.29,c,M.wood)
  for(let i=1;i<m;i++)g.box(x,y+h*(i/m-.5),z+.49,w,.312,.27,c,M.wood)
  g.box(x,y-h/2-.66,z+.33,w+1.79,.68,1.18,tint(c,1.09),M.wood)
}
export function door(g:Shop,x:number,z:number,c:number,lit=true,w=11.6,h=14.2){
  g.box(x,h*.5,z,w+.72,h+.36,.45,tint(c,.54),M.timberWall)
  for(const s of sides){
    const xx=x+w*.248*s
    g.box(xx,h*.5,z+.38,w*.471,h-.23,.52,tint(c,1.15),M.wood)
    lattice(g,xx,h*.61,z+.69,w*.41-1,h*.62,c,2,3,lit)
    g.box(x+s*.54,6.25,z+1.22,.17,1.89,.29,0xdfb867,M.zinc)
    g.box(xx,h*.129,z+.73,w*.4,h*.177,.16,c,M.wood)
  }
}
export function rainPipe(g:Shop,x:number,y:number,z:number,side:number,distance=3.9,c=0x74736b){
  g.tube([x,y,z+distance],[x,y-2.79,z],.61,c,M.zinc)
  g.tube([x,y-2.94,z],[x,.7,z],.63,c,M.zinc)
  for(const h of [2.7,y-3.83])g.cyl(x,h,z,.84,.36,iron,M.steel)
  g.tube([x,.71,z],[x+side,.29,z],.68,c,M.zinc)
}
export function post(g:Shop,x:number,h:number,z:number,c:number,w=1.28){
  g.box(x,h/2,z,w,h,w,c,M.wood)
  g.box(x,1.1,z,w+.79,2.2,w+.79,0x80776b,M.concrete)
  for(let i=0;i<2;i++)g.box(x,h-1.33+.74*i,z,w+.41+.48*i,.72,w+.43+.48*i,tint(c,1.19),M.wood)
}
export function lantern(g:Shop,stage:Stage,x:number,y:number,z:number,label='福',colour=0xbb3921){
  g.tube([x,y+2,z],[x,y+4,z],.11,iron,M.steel)
  g.oval(x,y,z,3.62,4.46,3.64,colour,M.glow)
  for(const d of sides){
    g.cyl(x,y+d*2.02,z,1.89,.58,0x241f1d,M.zinc)
    g.cyl(x,y+d*1.49,z,2.83,.15,0xe6b454,M.zinc)
  }
  for(let i=-3;i<4;i++)g.cyl(x,y+i*.34,z,3.64*Math.sqrt(1-(i*.34/2.23)**2),.046,tint(colour,.71),M.wood)
  g.tube([x,y-3.6,z],[x,y-2.16,z],.46,0xd9a64e,M.cord,'cone')
  g.sign(x,y,z+1.847,1.97,2.08,label,{ink:'#ffe4b2',transfer:true,size:43},0)
  stage.light(g.world(x,y-.49,z),15.4)
}
export function depotHouse(g:Shop,stage:Stage,name:string,en:string,w:number,d:number,colour=0x864d2e,c=0x643d26,roof=0x494541,masonry=false){
  const h=20.24,f=d/2
  g.box(0,9.7,0,w,19.82,d,colour,masonry?M.plaster:M.timberWall)
  g.box(0,.68,0,w+1,1.62,d+1,0x887f71,M.concrete)
  g.box(0,h-.45,0,w+.38,2.1,d+.93,c,M.wood)
  gable(g,0,h,0,w+7.9,d+10,d*.267,roof,c,colour)
  for(const s of sides){
    g.at([s*w*.5,0,0],-PI/2*s,()=>{
      lattice(g,0,10,.25,d*.49,7.82,c,3,2)
      g.box(0,h+.17,0,d+.83,.94,1.68,c,M.wood)
    })
    for(const k of sides)g.box(w*.5*s,10,(f-.22)*k,1.18,20,1.49,c,M.wood)
    const n=Math.max(1,Math.round((w-17)/29)),dx=(w*.5-8)/n
    for(let i=0;i<n;i++){
      const x=(8+dx*(i+.5))*s
      lattice(g,x,9.85,f+.13,dx-3.76,8.47,c,Math.ceil(dx/4.8),2,s===1&&i===0)
      if(i!==0)g.box(x-dx/2*s,9.93,f+.5,1.26,19.85,1.49,c,M.wood)
    }
    rainPipe(g,s*(w*.5-.73),19.78,f+1,s,4.4,masonry?0x928b7b:tint(c,.91))
    for(const q of sides)g.beam([s*(w*.5-2.84),14.86,f+.25],[s*(w*.5-2.84),19.3,f+q*4.86],.89,c,M.wood)
  }
  door(g,0,f+.13,c)
  if(name){
    const width=Math.min(w-2,Math.max(22,5*name.length+8))
    g.box(0,17.2,f+.99,width+1.35,5.72,.95,c,M.wood)
    g.sign(0,17.2,f+1.49,width,5.07,name,{bg:masonry?'#443024':'#e4bc7f',ink:masonry?'#f6d388':'#3c2519',secondary:en,size:84},0,1)
    if(w>65){
      stationClock(g,-w*.5+6,14.9,f+1.26,0,.8)
      g.sign(w*.5-6.4,7.98,f+1.2,5.16,6.77,'時刻表',{size:51,bg:'#f4edd7',ink:'#252e35',border:'#a78e79',secondary:'TRAINS'})
    }
  }
  stage.light(g.world(0,12,f+6),24)
  g.box(0,18.91,f+3.31,8.71,.54,.79,cream,M.lamp)
}

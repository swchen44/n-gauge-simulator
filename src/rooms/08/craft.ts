import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {person,type Action} from '../01/figures.ts'
export const S=[-1,1],H=PI/2
export const teak=0x8b5031,lightwood=0xc0915b,brown=0x523627,cream=0xf0dfb8,red=0xb73028,
  green=0x157263,blue=0x227aab,navy=0x203b5b,steel=0x778080,iron=0x343337,brass=0xd39635,bronze=0xb5803f
export const plaster=[0xedd7aa,0x91b7a3,0xe1b5aa,0x82a7bc,0xebd295,0xddd3b4,0xb9b296,0xc6c8bd]
export const fabric=[0x067360,0x135ea6,0xb22921,0x0f807d,0xc58220,0x274679,0x487744,0xc04d36]
export const thai='Leelawadee UI, Thonburi, Noto Sans Thai, Tahoma, sans-serif'
export function flag(g:Shop,x:number,y:number,z:number,n=1,yaw=0){
  g.at([x,y,z],yaw,()=>{
    g.cyl(0,-8*n,0,.29*n,18*n,steel,M.steel)
    g.oval(0,1.22*n,0,.56*n,.61*n,.56*n,brass,M.steel)
    for(let j=0;j<6;j++)for(let i=0;i<5;i++){
      const at=(u:number,v:number):V3=>[u*1.54*n,(-v+.31*Math.sin(u*1.12)-u*.091)*n,n*(.51*Math.sin(u*1.7))]
      g.face([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],[red,cream,navy,navy,cream,red][j],M.awning)
    }
  })
}
export function visitor(g:Shop,p:V3,a=0,action:Action='wait',shirt?:number,hat=false){
  return g.kit('mk-vendor',p,[4.56,11.9,4.7],()=>{
    // Seed each figure in world space without moving its catalogue base.
    const [x,,z]=g.world(),q=(x+z*.37)*.049
    g.at([-q,0,0],0,()=>person(g,[q,0,0],0,action,shirt,undefined,undefined,true))
    if(hat){
      const y=action==='sit'?9.06:11.14
      g.shape('cone',0,y,0,4.35,1.12,4.35,0xd6a85c,M.thatch)
      g.cyl(0,y-.58,0,4.51,.13,0x936233,M.wood)
      g.cyl(0,y+.26,0,2.58,.19,teak,M.wood)
    }
  },a)
}
// Pitched roof with a deep fascia, shadowed soffit and ridge roll.
export function roof(g:Shop,x:number,y:number,z:number,w:number,d:number,rise:number,c:number,trim=cream,yaw=0,ribs=false){
  g.at([x,y,z],yaw,()=>{
    const run=d/2,a=Math.atan2(rise,run),len=Math.hypot(run,rise)
    for(const k of S){
      g.box(0,rise/2,k*run/2,w,1.13,len,c,M.pantile,[a*k,0,0])
      g.box(0,-.31,k*run,w+.31,1.68,.74,trim,M.wood)
      for(const j of S)g.beam([w/2*j,0,k*run],[w/2*j,rise,0],1.26,trim,M.wood,1.34)
      const t=k*w/2
      g.face([[t,-.4,-run],[t,rise,0],[t,-.4,run]],tint(trim,.74),M.timberWall)
      if(ribs)for(let n=2;n<w-1;n+=3.4)
        g.beam([n-w/2,rise+.64,0],[n-w/2,.65,k*run],.38,tint(c,1.18),M.zinc,.34)
    }
    g.tube([-w/2-1,rise+.3,0],[w/2+1,rise+.3,0],1.54,trim,M.zinc)
  })
}
export function slats(g:Shop,x:number,y:number,z:number,w:number,h:number,c:number){
  g.box(x,y,z,w,h,.57,iron,M.dark)
  for(const k of S){
    g.box(x+k*w*.5,y,z+.32,.67,h+.36,.72,c,M.wood)
    g.box(x,y+k*h*.5,z+.32,w+.62,.68,.81,c,M.wood)
  }
  for(let j=0;j<8;j++)g.box(x,y+h*((j+.5)/8-.5),z+.56,w-.51,h*.122,.63,tint(c,j%2?.94:1),M.wood,[-.35,0,0])
}
export function balustrade(g:Shop,w:number,y:number,z:number,c:number,height=6.18){
  for(const dy of [.92,height])g.box(0,y+dy,z,w,.41,.52,c,M.zinc)
  const n=Math.ceil(w/2.61)
  for(let j=0;j<=n;j++)g.box((j/n-.5)*w,y+height/2,z,j%6?.23:.56,height,.45,c,M.zinc)
}
export function lantern(g:Shop,x:number,y:number,z:number,c=red,n=1){
  g.cyl(x,y+2.42*n,z,.09*n,2.28*n,iron,M.dark)
  g.oval(x,y,z,2.44*n,3.34*n,2.44*n,c,M.ricePaper)
  for(const s of S)g.cyl(x,y+s*1.58*n,z,1.2*n,.39*n,bronze,M.steel)
  g.cyl(x,y-2.33*n,z,.46*n,1.32*n,brass,M.awning)
}
export function garland(g:Shop,p:V3,n=1,turn=0){
  g.at(p,turn,()=>{
    for(let j=0;j<17;j++){
      const q=j/8-1
      g.shape('bead',q*n*1.65,-n*Math.sqrt(1.02-q*q)*3.17,.13,n*.79,n*.84,n*.65,j%4===0?0xfff1cb:j%4===1?0xf5831c:0xffbd23,M.awning)
    }
    for(const d of S)g.shape('cone',d*.41*n,-3.85*n,.19,.69*n,1.55*n,n*.65,d<0?red:cream,M.awning)
  })
}
export function signboard(g:Shop,x:number,y:number,z:number,w:number,h:number,label:string,bg='#154f46',ink='#fff3cb',light=0){
  g.box(x,y,z,w+.55,h+.51,.8,0x543c2d,M.wood)
  g.sign(x,y,z+.42,w,h,label,{bg,ink,border:ink,size:61,font:thai,weight:700},0,light)
}

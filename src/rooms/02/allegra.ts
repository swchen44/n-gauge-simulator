import {PI} from '../../core/geometry.ts'
import type {Stock} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {aluminium,black,seal,sideOn,signs as sides,rounded,type Fittings} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {bays,chassis,gangway,rowOfWindows,passengerRoom,milk,smoke,nickel,frame} from './saloon.ts'
import {allegraRoof} from './abe-roof.ts'
import {allegraFace} from './abe-face.ts'
import {allegraDesk} from './abe-cab.ts'
import {centreDoor,doorSpan,frontBays,middleBays,wideWindow} from './abe-plan.ts'
import {lowSight,pictograms} from './abe-floor.ts'

const body=0xcb2732,lower=0x94232b

export function unit(g:Shop,m:Stock,i:number,lamp:Fittings,riders:Rider[]){
  const v=m.vehicles![i],z=v.width*.5,l=v.length*.5-2.8,center=i===1,d=v.direction
  const a=i===2?-l+10.82:-l,b=i===0?l-10.82:l
  const door=center?centreDoor:0
  const panes=(center?middleBays:frontBays).flatMap(([l,r,n])=>bays(n,l,r,.972))
    .map(p=>({...p,x:p.x*d})).sort((a,b)=>a.x-b.x)
  const seats=panes.filter(p=>!center||p.x<0||p.x>wideWindow[1]).flatMap(p=>[p.x-2.85,p.x+2.85])
  g.at([-1.7*d*Number(!center),0,0],0,()=>g.scale(center?1:.945,1,1,()=>chassis(g,v)))
  const dx=(a+b)/2,w=b-a
  passengerRoom(g,m,i,riders,'unit',seats,a+3.21,b-3.21)
  for(const s of sides){
    if(center){
      for(const [l,r] of [[a,wideWindow[0]],[wideWindow[1],b]])g.box((l+r)/2,9.62,s*(z-.47),r-l,6.95,.93,body,M.coach)
      lowSight(g,s,z,body)
    }else g.box(dx,9.62,s*(z-.47),w,6.95,.93,body,M.coach)
    g.box(dx,7.02,s*(z-.41),w,1.97,.86,lower,M.satin)
    g.box(dx,8.55,s*(z-.23),w,.76,.54,milk,M.coach)
    g.box(dx,21.7,s*(z-.49),w,2.23,.98,body,M.coach)
    // Recessed group windows with raised surrounds.
    const glass=(left:number,right:number)=>{
      const open=panes.filter(p=>p.x>left&&p.x<right)
      const start=open[0].x-open[0].w*.5-.46,end=open.at(-1)!.x+open.at(-1)!.w*.5+.46
      const low=center&&left>door
      if(low){
        rowOfWindows(g,s,z,start,wideWindow[1],9.942,20.79,[open[0]],black,smoke,0xa5a7a5,.39)
        rowOfWindows(g,s,z,wideWindow[1],end,12.94,20.79,open.slice(1),black,smoke,0xa5a7a5,.39)
      }else rowOfWindows(g,s,z,start,end,12.94,20.79,open,black,smoke,0xa5a7a5,.39)
      for(const [a,b] of [[left,start],[end,right]])g.box((a+b)/2,16.88,s*(z-.47),b-a,7.93,.94,body,M.coach)
      for(const y of [12.94,20.79]){
        const lo=y<13&&low?wideWindow[1]:start
        g.box((lo+end)*.5,y,s*z,end-lo,.29,.23,black,M.lacquer)
      }
      // On the end cars the drop light is the pane nearest the cab
      // in each group. Mirror the frame with the cab at the other end.
      const pane=low||!center&&d>0?open.at(-1)!:open[0],u=pane.x
      g.box(u,17.03,s*z,pane.w,.192,.14,seal,M.steel)
      g.box(u,17.119,s*(z+.046),pane.w-.49,.036,.064,0x939699,M.steel)
      g.box(u,17.044,s*(z-.227),1.017,.237,.12,seal,M.zinc)
    }
    const dl=center?doorSpan:6.96
    glass(a,door-dl*.5)
    glass(door+dl*.5,b)
    if(!center){
      g.box(21.77*d,21.57,s*z,24.63,.71,.21,0xf6bb31,M.coach)
      g.box(38.82*d,14.67,s*z,4.43,11.29,.23,lower,M.coach)
      g.box(38.82*d,14.67,s*(z+.09),3.93,10.94,.28,body,M.coach)
      rounded(g,38.82*d,16.68,s*(z+.27),2.88,6.71,.61,smoke,M.lacquer,sideOn(s))
      rounded(g,38.82*d,16.68,s*(z+.31),2.27,6.15,.52,0x314956,M.lampLens,sideOn(s))
      for(const t of sides)g.cyl(38.82*d+t*2.24,14.19,s*(z+.24),.15,9.81,aluminium,M.steel)
      g.sign(34.21*d,10.82,s*(z+.08),8.84,1.42,'3506',{transfer:true,ink:'#fcf5dd',size:46},sideOn(s))
      g.sign(19.82*d,8.57,s*(z+.081),13.33,.67,'Anna von Planta',{bg:'#f5eddc',ink:'#2b2a2a',font:'Georgia',size:38},sideOn(s))
    }
    // Recesses through both sides of the shell. The glass is continuous
    // with the opening seen by a passenger in the centre vestibule.
    const leaves=center?sides:[0]
    for(const t of leaves){
      const x=door+t*dl*.25,w=dl/leaves.length
      for(const [y,h] of [[9.656,7.173],[20.456,1.336]]){
        g.box(x,y,s*(z-.309),w,h,1.071,milk,M.coach)
        g.box(x,y,s*(z-.957),w,h,.34,0xd7d6cd,M.plaster)
      }
      for(const k of sides){
        const u=x+k*(w+3.48)*.25
        g.box(u,16.52,s*(z-.309),(w-3.48)*.5,6.569,1.071,milk,M.coach)
        g.box(u,16.52,s*(z-.957),(w-3.48)*.5,6.569,.34,0xd7d6cd,M.plaster)
        g.box(x+k*1.607,16.52,s*(z-.407),.307,6.593,1.322,smoke,M.satin)
        g.box(x,16.52+k*3.141,s*(z-.419),3.511,.321,1.371,smoke,M.satin)
        g.box(x+k*1.524,16.52,s*(z-1.112),.171,6.452,.087,nickel,M.steel)
      }
      g.box(x,16.52,s*(z+.079),3.026,6.326,.097,0x23354a,M.glass)
      for(const k of sides)g.box(x+k*w*.5,13.694,s*(z-.429),.173,14.956,1.534,seal,M.satin)
      g.cyl(x+1.89,13.63,s*(z+.28),.51,.19,0xf1be3e,M.steel,[PI/2,0,0])
    }
    for(const t of sides){
      g.sign(door+t*(center?7.69:6.62),18.56,s*(z+.12),2.21,2.81,t===d&&!center?'1':'2',{transfer:true,ink:'#f9f5ec',font:'Arial',size:48},sideOn(s))
      g.box(t*25.16,6.84,s*(z+.07),14.86,.99,.19,frame,M.zinc)
    }
    if(center){
      g.sign(door-10.767,16.566,s*(z+.099),1.918,6.38,'Bi 3506 symbols',{transfer:true,ink:'#f6f6e9',art:pictograms,size:172},sideOn(s))
      g.box(4.857,13.218,s*z,8.478,.989,.171,0x94232b,M.coach)
      g.box(4.857,13.218,s*(z+.092),7.708,.708,.09,0x212629,M.lampLens)
    }
    g.sign((center?-37.324:-34.519*d),7.033,s*(z+.196),10.12,.684,v.code,
      {transfer:true,ink:'#32191b',font:'Arial',size:36},sideOn(s))
    const line=center?34.67:-24*d
    g.sign(line,11.03,s*(z+.1),center?20.043:23.23,1.95,center?'RhB    Viafier retica':s===1?'RhB    Rhätische Bahn':'RhB    Ferrovia retica',{transfer:true,ink:'#fff8ef',size:51},sideOn(s))
    g.box(door,6.06,s*(z-.02),dl,.36,1.03,nickel,M.steel)
    if(center||s!==d)gangway(g,l,s,v.width,15.06,lower)
  }
  g.at([0,0,0],d===1?0:PI,()=>{
    allegraRoof(g,center)
    if(!center){
      allegraFace(g,l,z,d>0?lamp.front:lamp.back)
      allegraDesk(g,riders,i)
    }
  })
}

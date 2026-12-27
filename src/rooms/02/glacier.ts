import type {V3} from '../../core/geometry.ts'
import type {Stock} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {aluminium,black,seal,brass,sideOn,signs as sides,glass,css,type Fittings} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {bays,chassis,crown,gangway,rowOfWindows,passengerRoom,crimson,milk,smoke,nickel,frame} from './saloon.ts'

const roof=0x969b9f

// A Swiss cross is painted as two strokes so it stays sharp at macro range.
function cross(g:Shop,x:number,y:number,z:number,w:number,s:number){
  g.box(x,y,s*z,w,w*.295,.062,milk,M.coach)
  g.box(x,y,s*z,w*.295,w,.067,milk,M.coach)
}
export function panorama(g:Shop,m:Stock,i:number,lamp:Fittings,riders:Rider[]){
  const v=m.vehicles![i],z=v.width*.5,l=v.length*.5-2.81,first=i===1
  const panes=bays(first?5:6,-44.43,44.43,.95)
  const seats=panes.flatMap(({x})=>[x-(first?4.09:3.57),x+(first?4.09:3.57)])
  chassis(g,v)
  passengerRoom(g,m,i,riders,'panorama',seats,-45.61,45.61)
  for(const s of sides){
    // One painted band from skirt to eaves, with diagonal stripes at the vestibules.
    g.box(0,8.74,s*(z-.38),l*2,2.01,.76,crimson,M.coach)
    g.box(0,11.29,s*(z-.38),l*2,3.25,.76,milk,M.coach)
    g.box(0,13.12,s*(z-.38),90.12,.62,.76,smoke,M.lacquer)
    g.box(0,20.89,s*(z-.38),90.12,.52,.76,smoke,M.lacquer)
    rowOfWindows(g,s,z,-45.06,45.06,13.15,20.93,panes,smoke,black,0x737a80,.22)
    for(const a of sides){
      const u=(l+45.06)*.5*a
      g.box(u,17,s*(z-.45),l-45.06,8.33,.92,milk,M.coach)
      const end=a===1?l:-l
      const p=(x:number,y:number):V3=>[x*a,y,s*(z+.04)]
      g.face([p(46.38,7.9),p(53.51,7.9),p(59.39,21.14),p(52.26,21.14)],crimson,M.coach)
      g.box(end-a*.21,15.02,s*(z-.32),.53,14.1,.81,smoke,M.satin)
    }
    const dx=-54.19
    for(const d of sides){
      const x=dx+d*2.87
      g.box(x,14.12,s*(z+.105),.15,12.2,.09,smoke,M.steel)
      g.box(x+.39,12.66,s*(z+.22),.28,1.21,.29,nickel,M.steel)
    }
    g.box(dx,17.1,s*(z+.11),4.95,5.59,.13,smoke,M.lacquer)
    g.box(dx,17.1,s*(z+.19),4.47,5.12,.16,0x284254,M.windshield)
    g.box(dx,7.51,s*(z+.01),6.37,.44,.77,nickel,M.steel)
    g.box(dx,6.76,s*(z-.14),5.91,.36,.87,black,M.zinc)
    g.sign(-47.73,16.47,s*(z+.106),1.99,2.53,first?'1':'2',{transfer:true,ink:'#292b2c',font:'Arial'},sideOn(s))
    g.sign(20*s,11.39,s*(z+.052),25.23,2.1,'GLACIER  EXPRESS',{transfer:true,ink:'#28292b',font:'Arial',weight:800,size:58},sideOn(s))
    g.sign(-28*s,8.65,s*(z+.042),11.33,1.21,v.code,{transfer:true,ink:'#fef4e3',size:36},sideOn(s))
    cross(g,54,16.04,z+.079,1.93,s)
    g.box(0,21.08,s*(z-.51),89.87,.35,.91,black,M.lacquer)
    // Sloped panoramic roof panes continue upwards past a thin glazing bar.
    const slope=(x:number,t:number):V3=>[x,21.12+t*3.44,s*(z-.12-t*4.93)]
    const strip=(a:number,b:number,c:number,mat:number)=>{
      const quad=[slope(a,0),slope(b,0),slope(b,1),slope(a,1)]
      g.face(s>0?quad:quad.reverse(),c,mat)
    }
    let last=-45.06
    for(const {x,w} of panes){
      strip(last,x-w*.5,smoke,M.lacquer)
      strip(x-w*.5,x+w*.5,glass,M.glass)
      for(const d of sides)g.tube(slope(x+d*w*.5,0),slope(x+d*w*.5,1),.19,seal,M.zinc)
      last=x+w*.5
    }
    strip(last,45.06,smoke,M.lacquer)
    for(const a of sides){
      strip(a<0?-l:45.06,a<0?-45.06:l,a<0?crimson:milk,M.coach)
      const x=a*l
      g.face([[x,21,s*(z-.03)],[x,24.56,s*3.89],[x,21,0]],frame,M.zinc)
    }
    g.tube(slope(-l,1),slope(l,1),.27,aluminium,M.steel)
  }
  crown(g,-l,l,3.97,24.47,.38,0xb9bcbc)
  for(const s of sides){
    const u=s*(45.06+l)*.5
    g.box(u,14.49,0,l-45.03,13.54,2*z-1.2,frame,M.seat)
    g.box(u,22.16,0,l-45.06,3.85,8.14,frame,M.zinc)
    g.box(u,25.03,0,7.54,.61,5.21,roof,M.zinc)
    for(let k=-3;k<=3;k++)g.box(u+k*.8,25.4,0,.21,.13,4.07,seal,M.steel)
    gangway(g,l,s,v.width,13.68,smoke,s<0&&!first?lamp.back:undefined)
  }
}

export function busbar(g:Shop,x0:number,x1:number,z:number,y:number,n=4){
  const c=0x915441
  for(let j=0;j<n;j++){
    const x=x0+(x1-x0)*j/(n-1)
    g.cyl(x,y+.99,z,.81,2.32,smoke,M.zinc)
    for(let k=0;k<4;k++)g.cyl(x,y+.39+k*.42,z,1.49,.26,0x9b745a,M.satin)
    g.cyl(x,y+1.97,z,.61,.41,brass,M.steel)
  }
  g.tube([x0,y+2.16,z],[x1,y+2.16,z],.23,c,M.steel)
}

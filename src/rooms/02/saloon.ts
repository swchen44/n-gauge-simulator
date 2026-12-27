import {PI,rng,type V3} from '../../core/geometry.ts'
import type {Stock,Vehicle} from '../../core/types.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {person} from './travellers.ts'
import {aluminium,glass,black,seal,rubber,brass,sideOn,along,signs as sides,lens,faceOn,css,type Bulb} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {armchair,armrest,saloonTrim,dining} from './interior.ts'
import {woodLining,unitLining,greenLining} from './racks.ts'
import {lowSaloon} from './abe-floor.ts'

export const crimson=0xc52229,milk=0xf4f1e7,smoke=0x1d2429,nickel=0xa09f97,frame=0x3c4144
const oak=0x996237,cream=0xe0d3b0
export type Bay={x:number,w:number}
export function bays(n:number,lo:number,hi:number,gap:number):Bay[]{
  const q=(hi-lo)/n
  return Array.from({length:n},(_,i)=>({x:lo+q*(i+.5),w:q-gap}))
}
export function chassis(g:Shop,v:Vehicle){
  const l=v.length-5.56,z=v.width*.5,p=v.pivot,mid=p-v.wheelbase-10
  g.box(0,7.34,0,l,1.12,v.width-1.16,frame,M.dark)
  g.box(0,6.61,0,mid+.96,1.06,v.width-2.01,smoke,M.satin)
  for(const s of sides){
    g.box(0,7.24,s*(z-.42),l-.11,1.04,.49,frame,M.zinc)
    g.box(0,7.58,s*(z-.33),l,.31,.57,nickel,M.steel)
    g.tube([-p*.47,6.55,s*(z-1.24)],[p*.47,6.55,s*(z-1.24)],.36,seal,M.steel)
    const count=Math.max(2,Math.round(mid/11))
    for(let j=0;j<count;j++){
      const w=mid/count-.84,x=mid*((j+.5)/count-.5)
      if((j+s+2)%4===0){
        g.cyl(x,4.5,s*4.37,3.31,w,frame,M.zinc,along)
        for(const a of sides)g.cyl(x+a*w*.3,4.5,s*4.37,3.58,.54,nickel,M.steel,along)
        continue
      }
      g.box(x,4.88,s*4.32,w,3.8,4.48,0x4b5051,M.zinc)
      g.box(x,4.92,s*6.57,w-.41,3.12,.25,0x626664,M.zinc)
      if(j%2)for(let n=0;n<5;n++)g.box(x,3.9+n*.48,s*6.71,w*.81,.18,.09,seal,M.dark)
      else for(const a of sides)g.box(x+a*w*.34,5.45,s*6.78,.44,.89,.31,nickel,M.steel)
    }
  }
}

// Extrude a succession of cross-sections along the car. The end caps are
// part of the sheet, so oblique shots see a solid rolled edge.
export function crown(g:Shop,a:number,b:number,width:number,h:number,rise:number,col:number){
  const ring=(x:number,t:number):V3=>[x,h+rise*Math.sin(t),width*Math.cos(t)]
  const normal=(t:number):V3=>[0,Math.sin(t),rise/width*Math.cos(t)]
  for(let i=0;i<20;i++){
    const p=i*PI/20,q=p+PI/20
    g.face([ring(a,p),ring(b,p),ring(b,q),ring(a,q)],col,M.zinc,undefined,[normal(p),normal(p),normal(q),normal(q)])
    for(const x of [a,b])g.face([[x,h,0],ring(x,p),ring(x,q)],col,M.zinc)
  }
  for(const s of sides)g.tube([a,h,s*width],[b,h,s*width],.28,nickel,M.steel)
}

export function gangway(g:Shop,x:number,s:number,width:number,h:number,c:number,tail?:Bulb[]){
  g.at([0,0,0],s<0?PI:0,()=>{
    g.box(x-.14,7.57+h*.5,0,.41,h,width,c,M.coach)
    g.box(x+.53,14.38,0,1.13,13.69,9.6,smoke,M.dark)
    for(let k=0;k<4;k++)g.box(x+.28+k*.35,14.46,0,.17,14.1,10.2,frame,M.dark)
    g.box(x+1.55,14.41,0,.11,13.22,8,seal,M.zinc)
    g.box(x+1.66,16.51,0,.16,5.29,5.91,0x364348,M.lampLens)
    if(tail)for(const a of sides)lens(g,tail,x+.21,10.45,a*(width*.5-1.48),1.27,1.27,'tail')
  })
}

// Glazing has an opening in the wall, including the inside return and the
// inner sill. No transparent sheet over a solid panel in the seated view.
export function rowOfWindows(g:Shop,s:number,z:number,a:number,b:number,y0:number,y1:number,
    panes:Bay[],post:number,trim:number,lining:number,rim=.28){
  const y=(y0+y1)*.5,h=y1-y0
  function pier(l:number,r:number){
    if(r-l<.008)return
    const x=(l+r)*.5
    g.box(x,y,s*(z-.41),r-l,h+.02,.82,post,M.lacquer)
    g.box(x,y,s*(z-.86),r-l,h,.14,lining,M.interior)
  }
  let last=a
  for(const {x,w} of panes){
    const l=x-w/2,r=x+w/2
    pier(last,l)
    for(const d of sides){
      g.box(x+d*(w-rim)*.5,y,s*(z-.3),rim,h,.71,trim,M.steel)
      g.box(x,y+d*(h-rim)*.5,s*(z-.32),w,rim,.77,trim,M.steel)
    }
    g.box(x,y0,s*(z-.81),w,.17,.91,lining,M.seat)
    g.box(x,y,s*(z-.14),w-.34,h-.31,.088,glass,M.glass)
    last=r
  }
  pier(last,b)
}

type Layout='panorama'|'unit'|'historic'|'green'
export function passengerRoom(g:Shop,m:Stock,i:number,riders:Rider[],plan:Layout,rows:number[],a:number,b:number){
  const v=m.vehicles![i],z=v.width/2,old=plan==='historic',panorama=plan==='panorama',vintage=plan==='green'
  const first=panorama&&i===1||vintage&&i===2
  const central=(a+b)*.5,w=b-a,carpet=old?0x846143:first?0x634039:0x615e5c
  const inside=old?cream:0xe4dfce
  const lowered=v.saloon?.well
  if(lowered)lowSaloon(g,a,b,z)
  else{
    g.box(central,8.94,0,w,2.1,2*z-1.31,carpet,old?M.wood:M.seat)
    if(panorama)g.box(central,10.006,0,w,.07,15.82,0x524137,M.tartan)
    else g.box(central,10.006,0,w,.07,3.58,old?0x603b25:vintage?0x592f27:0x6c6965,M.upholstery)
  }
  const ceiling=plan==='panorama'?7.74:z*2-1.27,cy=plan==='panorama'?24.23:old?21.613:21.68
  g.box(central,cy,0,w,.44,ceiling,inside,M.plaster)
  for(const s of sides){
    if(lowered)continue
    g.tube([a,10.37,s*1.83],[b,10.37,s*1.83],.16,nickel,M.steel)
    for(const [lo,hi] of plan==='unit'?[[a,-8.823],[8.823,b]]:[[a,b]]){
      g.box((lo+hi)*.5,11.62,s*(z-.83),hi-lo,3.43,.26,old?oak:inside,old?M.coachWood:M.plaster)
      g.box((lo+hi)*.5,13.38,s*(z-.95),hi-lo,.34,.62,old?0x693917:0x908470,M.seat)
    }
    if(old)for(const h of [10.72,11.51,12.29])g.box(central,h,s*(z-.99),w,.12,.13,0x572d16,M.wood)
  }
  if(panorama)saloonTrim(g,a,b,rows,first)
  else if(old)woodLining(g,z,a,b,rows,i,v.shell==='bernina')
  else if(vintage)greenLining(g,z,a,b,rows,i)
  else unitLining(g,z,a,b,i,v.direction)
  const rand=rng(4432+i*31+v.length)
  const places:{x:number,z:number,d:number,order:number}[]=[]
  for(const [j,x] of rows.entries()){
    const red=old&&v.sku==='bb-motor'&&x>12
    const d=red&&x>23?-1:old?1:j%2?-1:1
    const premium=first||plan==='unit'&&i!==1&&x*v.direction>0
    for(const s of sides){
      const double=!(premium&&s<0),zs=double?[3.4,6.33]:[5.61]
      g.box(x,11.49,s*4.88,2.52,2.89,2.28,frame,M.seat)
      g.box(x,10.25,s*4.88,3.36,.26,3.16,nickel,M.steel)
      g.box(x,12.57,s*(double?4.85:5.62),3.47,.34,double?5.75:3.02,old?0x5e351b:frame,M.seat)
      for(const q of zs){
        const z=q*s
        const vacant=Math.abs(x-v.seat!.x)<6.9
        if(!vacant&&q>4&&x>a+3&&x<b-3)places.push({x,z,d,order:rand()})
        if(red){
          if(q>5){
            const c=s*4.819
            g.shape('seatPad',x,13.191,c,3.808,.781,5.463,0xa33026,M.velvet)
            g.shape('recline',x-d*1.968,15.139,c,.673,4.624,5.585,oak,M.coachWood,[0,0,d*.137])
            g.shape('recline',x-d*1.51,15.144,c,.802,4.479,5.409,0xa63125,M.velvet,[0,0,d*.137])
            g.cyl(x-d*2.279,17.476,c,.163,5.553,brass,M.steel,[PI/2,0,0])
          }
        }else if(old){
          for(let k=0;k<5;k++){
            const top=13.34+k*.71
            g.box(x-d*(1.69+k*.096),top,z,.41,.62,2.86,tint(oak,k%2?.89:1.1),M.coachWood,[0,0,d*.13])
            g.box(x+d*(k*.72-1.34),12.95,z,.68,.26,2.86,tint(oak,k%2?1:.86),M.coachWood)
          }
          for(const t of sides)g.box(x-d*2.12,14.69,z+t*1.16,.39,4,.21,0x684126,M.wood,[0,0,d*.13])
          // Two ferrules fix the handle to the last wooden slat.
          for(const t of sides){
            g.tube([x-2.103,16.224,z+t*.919],[x-2.174,16.859,z+t*.919],.14,brass,M.steel)
            g.cyl(x-2.122,16.543,z+t*.919,.241,.119,brass,M.steel)
          }
          g.tube([x-2.174,16.835,z-1.043],[x-2.174,16.835,z+1.043],.174,brass,M.steel)
          g.sign(x-2.28,15.45,z,1.067,.463,String(j*4+(s<0?1:3)+(q>5?1:0)),
            {ink:'#291c0a',bg:'#c69857',border:'#805321',font:'Georgia',size:28},[0,-PI/2,.127])
        }else armchair(g,x,z,d,j,panorama,premium,vintage)
      }
      const az=s*(double?1.99:4.16)
      if(old){
        g.box(x,13.59,az,.62,1.63,.19,frame,M.satin)
        g.box(x,14.48,az,3.66,.29,.32,oak,M.seat)
      }else armrest(g,x,s,az,d)
    }
  }
  if(panorama)for(let j=0;j<rows.length;j+=2){
    const x=(rows[j]+rows[j+1])/2
    for(const s of sides)dining(g,x,s,first,Math.abs(x-v.seat!.x)<6||j===2&&s>0)
  }
  // Repaint one seated moulding for each ABe driving cab on display.
  const passengers=v.sku==='bb-motor'?3:old||plan==='unit'&&i!==1?4:5
  for(const [k,{x,z,d}] of places.sort((a,b)=>a.order-b.order).slice(0,passengers).entries()){
    const yaw=-d*PI/2
    const part=person(g,[x,old?9.83:10.04,z],yaw,(k+i)%4?'sit':'read')
    part.key=g.source.key+'-rider'+k+'-'+i
    part.moving=true
    riders.push({part,car:i,at:part.pos,yaw})
  }
}

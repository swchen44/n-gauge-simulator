import type {Stock} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {signs as sides,black,sideOn,rounded,across,type Fittings} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {chassis,crown,gangway,passengerRoom,rowOfWindows,frame,milk,nickel,smoke} from './saloon.ts'
import {ewLayout} from './ew-layout.ts'

const bottle=0x19352e,olive=0x0d221b,gold=0xe5bb5d,cream=0xdbc494,body=M.coach
function rhb(g:Shop,x:number,y:number,s:number,z:number){
  g.sign(x,y,s*(z+.121),7.336,1.807,'RhB EW-I',{
    transfer:true,ink:'#e4bd68',size:54,art:(c,w,h)=>{
      c.scale(w/182,h/43);c.fillStyle='#fff';c.strokeStyle='#fff'
      c.fillRect(2,30,135,6)
      c.beginPath();c.moveTo(45,30);c.lineTo(63,9);c.lineTo(179,9);c.lineWidth=5;c.stroke()
      c.fillRect(130,16,47,5)
      c.font='bold 20px Arial';c.fillText('RhB',76,27,49)
    }
  },sideOn(s))
}
function print(g:Shop,x:number,y:number,s:number,z:number,w:number,h:number,text:string){
  g.sign(x,y,s*(z+.127),w,h,text,{transfer:true,ink:'#edd387',size:43,font:'Arial'},sideOn(s))
}
// Folded pair, narrow vertical drop lights, edge rubbers and brass locks.
function entry(g:Shop,x:number,z:number,s:number){
  g.box(x,14.384,s*z,5.952,13.653,.131,black,M.satin)
  for(const t of sides){
    const u=x+1.327*t
    g.box(u,14.385,s*(z+.115),2.44,13.246,.163,0xb99e6c,M.lacquer)
    g.box(u,14.425,s*(z+.189),2.198,13.077,.066,cream,M.lacquer)
    rounded(g,u,17.524,s*(z+.251),1.424,5.831,.586,olive,M.satin,sideOn(s))
    rounded(g,u,17.524,s*(z+.284),1.172,5.451,.492,0x293538,M.lampLens,sideOn(s))
    g.box(u+.381*t,17.48,s*(z+.314),.073,4.314,.058,0x737980,M.steel)
    g.cyl(x+t*2.609,13.721,s*(z+.286),.142,6.21,nickel,M.steel)
    for(const y of [10.733,12.339,20.62])g.cyl(x+t*2.421,y,s*(z+.262),.136,.145,0x817154,M.zinc,across)
  }
  g.box(x-.39,13.455,s*(z+.301),.532,.133,.162,0x907342,M.steel)
  g.box(x,7.563,s*(z+.121),5.855,.236,.636,nickel,M.steel)
  for(let k=0;k<3;k++){
    g.box(x,4.28+k*1.143,s*(z-.683),5.381,.277,1.616,frame,M.zinc)
    g.box(x,4.365+k*1.143,s*(z+.132),5.368,.135,.156,nickel,M.steel)
  }
  for(const a of sides)g.box(x+2.339*a,5.969,s*(z-1.061),.342,3.622,.511,smoke,M.zinc)
}
function pressedRoof(g:Shop,l:number,z:number,van:boolean){
  const top=21.644,h=2.309,r=z+.085
  crown(g,-l,l,r,top,h,0x959997)
  const half=l-(van?8.332:9.061)
  for(let k=-3;k<=3;k++){
    const along=k*1.568,y=top+h*Math.sqrt(1-(along/r)**2)
    g.tube([-half,y+.013,along],[half,y+.013,along],.199,0xc0bfba,M.zinc)
  }
  for(const x of van?[-30.4,29.827]:[-30.18,-7.213,9.67,32.741]){
    g.box(x,24.006,0,2.454,.394,1.732,nickel,M.steel)
    g.box(x,24.218,0,2.261,.304,1.634,0xb8b9b3,M.zinc)
    for(const s of sides)g.box(x+s*1.024,24.101,0,.317,.527,1.473,0x858783,M.zinc, [0,0,-s*.41])
  }
}

// D 4220 has one wide sliding door in the centre. At the left is a
// parcel bay, at the right a smaller compartment and a folding end door.
function baggage(g:Shop,l:number,z:number){
  g.box(0,8.813,0,l*2,2.02,z*2-.86,0x534032,M.seat)
  g.box(0,21.538,0,l*2,.354,z*2-.37,milk,M.seat)
  g.box(26.731,15.386,0,7.578,12.465,z*2-1.53,0x705240,M.interior)
  for(const t of [18.741,34.416])g.box(t,15.32,0,.232,11.999,z*2-.411,0x764e32,M.wood)
  for(const s of sides){
    const panes=[{x:-24.15,w:7.087},{x:-3.991,w:4.851},{x:2.438,w:4.851},{x:14.621,w:7.019},{x:27.11,w:7.938}]
    rowOfWindows(g,s,z,-l,l,14.216,20.471,panes,bottle,0x121f1a,0x724e2d,.295)
    g.box(0,11.035,s*(z-.41),2*l,6.38,.82,bottle,body)
    g.box(0,21.089,s*(z-.41),2*l,1.243,.82,bottle,body)
    for(const {x,w} of panes){
      if(Math.abs(x)<18)continue
      for(const t of sides){
        g.box(x+t*(w-.398)*.5,17.344,s*(z+.053),.215,6.047,.134,nickel,M.steel)
        g.box(x,17.344+t*2.937,s*(z+.059),w-.488,.207,.141,nickel,M.steel)
      }
      g.box(x,x<0?18.72:17.331,s*(z+.077),w-.33,.235,.146,nickel,M.steel)
    }
    for(const x of [-7.989,6.517,20.814]){
      g.box(x,14.368,s*(z+.069),.167,13.084,.143,olive,M.lacquer)
      for(const y of [10.731,16.897])g.cyl(x,y,s*(z+.182),.26,1.064,black,M.steel)
    }
    g.box(-.736,11.243,s*(z+.075),14.317,5.932,.179,0x1b3931,body)
    for(const x of [-7.601,-.751,6.017])g.box(x,17.361,s*(z+.093),.447,6.483,.184,bottle,M.lacquer)
    g.box(-.762,21.042,s*(z+.231),15.171,.223,.364,olive,M.lacquer)
    g.box(6.465,8.37,s*(z+.13),28.692,.217,.367,0x394136,M.steel)
    g.box(-.748,7.697,s*(z-.006),14.976,.32,.976,0x413d33,M.zinc)
    g.box(-.748,7.854,s*(z+.318),14.201,.105,.181,nickel,M.steel)
    for(const x of [-7.376,5.632]){
      g.box(x,12.74,s*(z+.219),.529,1.566,.131,olive,M.satin)
      g.cyl(x,12.74,s*(z+.365),.141,1.524,0x62593b,M.steel)
    }
    for(const x of [-6.768,26.61])g.sign(x,13.141,s*(z+.224),.969,.968,'✦',{bg:'#122b24',ink:'#dac072',border:'#d4ba78',size:33},sideOn(s))
    entry(g,38.837,z,s)
    rhb(g,-23.688,10.657,s,z)
    print(g,s>0?-36.514:27.216,9.109,s,z,9.371,.891,'RhB     D 4220')
    print(g,-31.706,9.109,s,z,1.927,.558,'R  1980')
    // Hand-sorted mailbags, cases and straps below the glazing.
    for(let j=0;j<6;j++){
      const x=-33.434+j*5.71
      g.box(x,11.469,4.863*s,4.993,3.37,3.754,(j%2?0x986133:0xa07741),M.wood)
      for(const t of sides)g.box(x+1.29*t,11.408,4.865*s,.236,3.618,3.87,0x604729,M.wood)
      if(j%2)g.shape('seatPad',x,14.427,4.527*s,4.614,2.464,3.651,0x8a5f3c,M.upholstery)
    }
  }
}

function coach(g:Shop,m:Stock,i:number,l:number,z:number,riders?:Rider[]){
  const first=i===2,{rows,panes,start,end}=ewLayout(first)
  if(riders)passengerRoom(g,m,i,riders,'green',rows,start,end)
  else{
    g.box(0,9,0,l*2,1.97,2*z-1.17,0x573f37,M.seat)
    g.box(0,21.67,0,l*2,.43,2*z-1.17,milk,M.interior)
    for(const x of rows)for(const s of sides)g.box(x,14.37,s*4.76,1.21,5.68,5.94,0x713933,M.seat)
  }
  for(const s of sides){
    g.box(0,10.578,s*(z-.41),2*l,5.625,.82,bottle,body)
    g.box(0,21.015,s*(z-.41),2*l,1.336,.82,bottle,body)
    rowOfWindows(g,s,z,start,end,13.39,20.35,panes,bottle,0x101817,0x766249,.303)
    // Moulded corners of the rubber surrounds.
    for(const {x,w} of panes)for(const d of sides)for(const a of sides)
      g.box(x+d*(w*.5-.433),16.866+a*3.046,s*(z+.037),.756,.326,.166,0x101c19,M.lacquer,[0,0,-d*a*.785])
    if(first)g.box(0,20.942,s*(z+.048),98.712,.491,.101,gold,body)
    g.box(0,13.138,s*(z+.052),98.644,.317,.121,0xddd7b7,M.lacquer)
    for(const d of sides){
      const p=d>0?end:-start,x=d*(l-4.441)
      g.box(d*(l+p)*.5,16.875,s*(z-.41),l-p,6.989,.82,bottle,body)
      entry(g,x,z,s)
      if(first||d<0){
        const u=45.301*d
        rounded(g,u,16.934,s*(z+.069),4.132,6.164,.691,olive,M.dark,sideOn(s))
        rounded(g,u,16.934,s*(z+.119),3.723,5.714,.571,0xe3decb,M.satin,sideOn(s))
        rounded(g,u,16.934,s*(z+.156),3.736,5.738,.56,0x516469,M.glass,sideOn(s))
        g.box(u,18.568,s*(z+.184),3.417,.178,.134,nickel,M.steel)
      }
      print(g,d*45.01,11.318,s,z,1.942,1.857,first?'1':'2')
      print(g,d*45.01,9.981,s,z,3.648,.483,d*s>0?'NICHTRAUCHER':'RAUCHER')
    }
    rhb(g,0,10.923,s,z)
    print(g,-s*33.76,9.116,s,z,5.71,1.079,m.vehicles![i].code)
    print(g,-s*39.393,9.174,s,z,3.301,.598,'RhB    CH')
  }
}
export function greenCars(g:Shop,m:Stock,i:number,lamp?:Fittings,riders?:Rider[]){
  const v=m.vehicles![i],l=v.length*.5-2.81,z=v.width*.5,van=v.shell==='van4220'
  chassis(g,v)
  if(van)baggage(g,l,z)
  else coach(g,m,i,l,z,riders)
  for(const s of sides){
    g.box(0,8.179,s*z,2*l,.283,.194,black,M.satin)
    g.box(0,21.679,s*z,2*l,.398,.23,olive,M.satin)
    gangway(g,l,s,v.width,14.04,bottle,s===-1&&i===m.lengths.length-1?lamp?.back:undefined)
  }
  pressedRoof(g,l,z,van)
}

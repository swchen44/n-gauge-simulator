import {PI} from '../../core/geometry.ts'
import type {Stock} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {aluminium,black,seal,sideOn,signs as sides,along,type Fittings} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {chassis,crown,passengerRoom,rowOfWindows,smoke,nickel,frame} from './saloon.ts'
import {berninaBow,berninaRows,berninaWindows,endWalls} from './bernina-plan.ts'
import {berninaCab} from './bernina-cab.ts'

const ochre=0xf5b02d,body=0xf7b627,umbar=0x432419
const iron=0x323333,weathered=0x838483,ceramic=0x843b19,brass=0xc29b50

function diamond(g:Shop,x:number){
  // Two parallel linkages carry a common twin contact strip.
  g.box(x,25.68,0,13.86,.52,6.11,seal,M.zinc)
  for(const s of sides){
    for(const q of sides){
      const z=q*2.33
      g.cyl(x+s*5.32,24.9,z,1.06,1.74,nickel,M.steel)
      for(let i=0;i<3;i++)g.cyl(x+s*5.32,24.37+i*.38,z,1.62,.23,ceramic,M.satin)
      g.tube([x+s*3.04,25.98,z],[x+s*7.89,29.62,z],.39,frame,M.steel)
      g.tube([x+s*7.89,29.62,z],[x+s*.49,33.44,q*1.92],.31,smoke,M.steel)
      g.tube([x+s*6.94,29.19,z],[x+s*.21,33.03,q*1.91],.162,frame,M.steel)
      g.tube([x+s*1.4,26.19,z],[x-s*2.94,26.69,z],.19,nickel,M.steel)
      for(let k=-3;k<=3;k++)g.cyl(x+s*(.81+k*.34),26.43-k*.03,z,.59,.156,frame,M.zinc,along)
      g.tube([x+s*.55,33.74,4.04*q],[x+s*.55,32.48,5.52*q],.25,frame,M.steel)
    }
    g.tube([x+s*7.89,29.62,-2.56],[x+s*7.89,29.62,2.56],.71,seal,M.steel)
    g.tube([x+s*.55,33.74,-4.04],[x+s*.55,33.74,4.04],.32,nickel,M.steel)
    g.tube([x+s*7.61,29.82,-2.21],[x+s*.53,33.15,1.94],.13,seal,M.steel)
  }
  g.box(x,33.29,0,1.54,.46,4.18,black,M.zinc)
}

function rooftop(g:Shop,l:number,z:number){
  g.box(0,21.62,0,l*2,.468,z*2+.423,0x514f4a,M.zinc)
  crown(g,-l-.368,l+.368,z+.386,21.768,2.376,0xb5b4ab)
  // Single collector facing the first-class end. A long tray carries
  // starting and braking resistors on the rest of the arched roof.
  for(const s of sides){
    g.box(0,24.878,3.942*s,67.739,.252,.435,nickel,M.zinc)
    g.box(.124,25.038,4.023*s,66.838,.085,.402,aluminium,M.steel)
    for(let j=-8;j<=8;j++){
      const x=j*4.141
      g.cyl(x,24.05,3.941*s,.287,1.611,weathered,M.steel)
      g.cyl(x,23.84,3.941*s,.611,.229,0x85847e,M.zinc)
    }
    g.tube([25.333,25.334,s*3.238],[-35.621,25.334,s*3.238],.177,0x6c5342,M.steel)
  }
  diamond(g,berninaBow)
  g.box(-10.901,25.043,0,47.621,.259,7.773,iron,M.steel)
  g.box(-35.237,25.854,0,3.958,1.799,5.946,nickel,M.zinc)
  for(let i=0;i<10;i++){
    const x=-30.693+i*4.423
    g.box(x,25.832,0,4.012,1.435,5.86,frame,M.zinc)
    for(let k=-3;k<=3;k++){
      const u=x+k*.552
      g.box(u,26.29,0,.126,1.302,6.256,0x797367,M.steel)
    }
    g.box(x,27.011,0,4.063,.222,6.574,weathered,M.zinc)
    for(const s of sides){
      for(const h of [25.412,26.073,26.639])g.box(x,h,3.022*s,3.891,.084,.257,nickel,M.steel)
      g.cyl(x+1.66,25.2,3.53*s,.227,.72,iron,M.steel)
    }
  }
  for(const x of [13.236,15.466]){
    g.cyl(x,25.428,0,1.313,1.817,iron,M.steel)
    for(let j=0;j<4;j++)g.cyl(x,24.788+j*.49,0,1.699,.221,ceramic,M.lacquer)
    g.cyl(x,26.428,0,.784,.319,brass,M.steel)
  }
  g.tube([13.133,26.551,0],[15.497,26.551,0],.241,brass,M.steel)
}

// A one-colour decal in the tall, curved lettering of the yellow cars.
// The narrow capitals and split bowls are drawn in the model's own atlas.
export function berninaMark(c:CanvasRenderingContext2D,w:number,h:number){
  c.scale(w/290,h/64);c.lineJoin='round';c.lineWidth=6.47;c.strokeStyle='#fff'
  c.stroke(new Path2D('M7 51V5Q37 3 37 15Q37 25 9 26Q39 26 39 37Q39 49 7 51M81 8L51 6V49L81 47M52 26H76M94 47V9Q123 8 123 18Q123 29 95 28Q109 26 125 47M138 46V11L167 46V11M182 10V47M198 46V9L229 48V7M243 49Q249 9 263 6L271 5L283 53M249 30L278 31'))
}

function decals(g:Shop,s:number,z:number){
  const color='#732e1a',rot=sideOn(s)
  const ink={transfer:true,ink:color,font:'Georgia',size:45}
  g.sign(1.1,10.981,s*(z+.121),9.408,2.041,'Bernina 30',{transfer:true,art:berninaMark,ink:color,size:68},rot)
  g.sign(1.1,9.395,s*(z+.107),7.343,.434,'Pontresina   •   Tirano',ink,rot)
  for(const t of sides){
    const x=t<0?-25.91:29.024
    g.sign(x,10.952,s*(z+.099),1.591,1.762,t<0?'II':'I',ink,rot)
    g.sign(x,9.508,s*(z+.099),5.847,.438,'Rhätische Bahn',ink,rot)
    const q=t<0?-12.856:14.245
    g.box(q,10.661,s*(z+.046),.231,5.741,.177,umbar,M.zinc)
    g.box(q-.095,10.636,s*(z+.141),.091,5.721,.073,0xc58b35,M.steel)
  }
  if(s<0){
    g.box(-19.13,11.883,-z-.167,6.457,1.979,.336,weathered,M.steel)
    g.sign(-19.131,11.887,-z-.348,6.213,1.786,'Veltlin',
      {ink:'#4c2621',bg:'#e5d4bf',secondary:'PONTRESINA   •   TIRANO',border:'#665343',font:'Georgia',size:60},rot)
  }
}

function bodywork(g:Shop,s:number,z:number){
  const [a,b]=endWalls,x=(a+b)/2,len=b-a
  const glass=berninaWindows(s)
  g.box(x,10.634,s*(z-.426),len,5.767,.842,body,M.coach)
  g.box(x,21.049,s*(z-.424),len,1.333,.849,body,M.coach)
  rowOfWindows(g,s,z,a,b,13.49,20.428,glass,body,umbar,0x996137,.196)
  g.box(x,7.926,s*z,len,.371,.186,0x70401b,M.coach)
  g.box(x,13.336,s*z,len,.206,.343,umbar,M.lacquer)
  g.box(x,13.222,s*(z+.052),len,.075,.221,ochre,M.steel)
  g.box(x,21.331,s*z,len,.153,.23,0x96632e,M.zinc)
  for(const {x,w} of glass){
    // Round over the four rolled corners of each metal surround.
    for(const t of sides)for(const k of sides){
      const u=x+t*(w*.5-.291),v=16.959+3.161*k
      g.box(u,v,s*(z-.061),.572,.36,.432,umbar,M.lacquer,[0,0,t*k*.784])
    }
    g.box(x,16.313,s*(z-.02),w-.24,.133,.157,0x9a815e,M.steel)
    g.box(x,16.281,s*(z+.074),w-.4,.073,.075,0xd3c9b0,M.steel)
    g.box(x,20.627,s*(z+.016),w+.061,.161,.191,ochre,M.zinc)
  }
  const vent=s>0?6.574:5.427
  g.box(vent,16.946,s*z,3.828,6.453,.139,0xbd832b,M.coach)
  for(let i=-6;i<=6;i++)g.box(vent,16.924+i*.472,s*(z+.088),3.631,.356,.219,ochre,M.coach,[.448*s,0,0])
  if(s<0)g.box(11.503,16.899,s*(z-.55),3.382,6.678,.233,0xa8aa94,M.interior)
  decals(g,s,z)
}

export function bernina(g:Shop,m:Stock,lamp:Fittings,riders:Rider[]){
  const v=m.vehicles![0],z=v.width*.5,l=v.length*.5-2.85
  chassis(g,v)
  passengerRoom(g,m,0,riders,'historic',berninaRows,...endWalls)
  rooftop(g,l,z)
  for(const s of sides){
    bodywork(g,s,z)
    g.at([0,0,0],s===1?0:PI,()=>berninaCab(g,s,l,z,s>0?lamp.front:lamp.back,riders))
  }
  // Small lavatory between classes, next to the frosted pane.
  g.box(8.453,15.612,-5.713,10.784,11.143,3.641,0x744521,M.coachWood)
  g.box(8.474,15.717,-3.913,7.11,10.863,.265,0x996134,M.coachWood)
  g.box(8.515,17.192,-3.706,4.818,4.159,.182,0xcabe99,M.interior)
  g.sign(8.512,17.51,-3.598,2.861,1.53,'WC',{bg:'#575d49',ink:'#f3e7bc',font:'Georgia',size:44},0,1)
  g.cyl(5.627,14.202,-3.613,.121,1.67,brass,M.steel)
  g.oval(5.607,14.611,-3.494,.432,.413,.442,brass,M.steel)
}

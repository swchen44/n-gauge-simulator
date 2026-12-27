import {scraps} from './fittings.ts'
import {PI,TAU,type V3} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {person} from './travellers.ts'
import {sides,brass,iron,walnut,linen,dark} from './craft.ts'

export function cafe(g:Shop,x:number,z:number,h:number,j:number){
  const c=j%2?0x9a2f21:0x245b4c
  g.kit('cafe',[x,h,z],[18,16.8,18],()=>{
    g.cyl(0,3.19,0,.71,6.38,iron,M.steel)
    g.cyl(0,6.37,0,8.36,.64,0xd1b994,M.wood)
    g.cyl(0,10.52,0,.44,12.1,brass,M.zinc)
    for(let i=0;i<10;i++){
      const rim=(n:number):V3=>[8.74*Math.sin(n*TAU/10),13.87,8.74*Math.cos(n*TAU/10)]
      const tone=i%2?linen:c
      g.face([rim(i),rim(i+1),[0,16.78,0]],tone,M.paper)
      g.beam(rim(i),rim(i+1),.49,tone,M.paper)
    }
    for(const t of sides){
      g.box(0,3.27,6.18*t,3.98,.55,3.11,walnut,M.wood)
      g.box(0,5.52,7.54*t,3.84,4.46,.51,c,M.wood)
      for(const u of sides)for(const k of sides)g.box(1.56*k,1.61,t*6.18+1.16*u,.35,3.24,.37,iron,M.steel)
      g.cyl(1.4*t,6.89,1.89*t,2.17,.29,linen,M.satin)
      g.cyl(1.4*t,7.42,1.89*t,1.13,.95,linen,M.satin)
      g.cyl(1.4*t,7.94,1.89*t,.86,.081,0x3f2a23,M.dark)
    }
    if(j%3)person(g,[0,0,-5.86],.04,'sit')
  }).materials=scraps.cafe()
}

const bottle=0x2b4939
function teacup(g:Shop,x:number,z:number,china:number,s:number){
  g.at([x,5.26,z],s*.44,()=>{
    g.shape('turning',0,.095,0,1.44,.19,1.44,linen,M.satin)
    g.shape('goblet',0,.538,0,.813,.768,.813,china,M.satin)
    g.cyl(0,.908,0,.631,.057,0x4e2819,M.dark)
    for(const d of [-1,1])g.tube([.31*s,.57+.192*d,0],[.49*s,.615+.127*d,0],.086,china)
    g.tube([.49*s,.49,0],[.49*s,.745,0],.086,china)
    g.tube([-.08,-.009,.54],[.27*s,.3,.66],.078,brass,M.steel)
  })
}

// Two of the ten corner-table groups in Lütke 61103. The tableware and
// menu are spot-painted additions. The people remain separate purchases.
export function booth(g:Shop,x:number,z:number,i:number){
  const item=g.kit('61103',[x,0,z],[13.6,6.76,11.14],()=>{
    const paint=i?bottle:0x68382e
    g.shadow(0,.073,0,18,14,.72)
    for(const side of sides){
      g.box(5.04*side,1.49,0,3.11,2.83,10.72,0x43332a,M.wood)
      g.box(side*5.016,2.789,0,3.57,.445,10.83,0x9d6b41,M.wood)
      g.box(side*6.38,4.527,0,.716,4.23,10.74,paint,M.wood)
      g.box(side*6.35,6.57,0,.849,.3,10.99,0xaa8755,M.wood)
      g.box(side*5.861,5.05,0,.49,2.24,10.54,paint,M.upholstery)
      for(let j=-2;j<=2;j++)g.cyl(side*5.543,5.14,j*2.07,.21,.16,brass,M.zinc,[0,0,PI/2])
      g.box(0,2.55,.71+side*1.64,2.47,5.04,.685,dark,M.wood)
      g.box(0,.29,.71+side*1.64,4.13,.31,1.44,iron,M.steel)
      g.box(side*1.884,5.239,.26,2.017,.057,2.77,paint,M.paper)
      if(i||side===1)teacup(g,side*1.791,.21,side===1?0x9c3223:linen,side)
      else g.cyl(side*1.791,5.29,.21,1.25,.07,linen,M.satin)
    }
    g.box(0,1.42,-4.29,7.13,2.84,1.75,walnut,M.wood)
    g.box(0,3.23,-5.11,12.13,6.41,.68,paint,M.wood)
    g.box(0,2.779,-4.16,7.24,.52,2.26,0x9d6b41,M.wood)
    g.box(0,4.831,.53,6.89,.51,5.38,walnut,M.wood)
    g.box(0,5.124,.53,6.99,.192,5.48,0xe9e0cd,M.satin)
    g.cyl(0,5.34,2.14,1.91,.193,linen,M.satin)
    for(let j=-1;j<=1;j++)g.oval(j*.384,5.661,2.141+.167*Math.cos(j*2.2),.63,.53,.834,j===0?0xb14923:0xc48a44,M.paint)
    for(const s of sides)g.box(0,6.027,-1.61+s*.236,1.324,1.676,.092,0xf4e1b9,M.paper,[s*-.29,0,0])
    g.box(0,6.1,-1.321,1.13,.23,.05,0x8e2921,M.paint,[-.29,0,0])
    person(g,[-4.62,.222,.987],-PI*.509,i?'sit':'coffee',i?0x355968:0x975230,
      i?undefined:['在眺望台等車喝咖啡','Coffee between trains at Belvedere'])
    if(i)person(g,[4.62,.222,.261],PI*.518,'sit',0x885145)
  },0,1,undefined,'B-table-'+(i+1))
  item.inspection={id:'inspect',name:['眺望台咖啡座','Belvedere café'],eye:g.world(x+(i?-3:5),12.74,z+22.8),
    target:g.world(x,5.47,z),fov:33.4,aperture:.038}
}

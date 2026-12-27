import {blades,switchRails} from './points.ts'
import {sleepers,bufferAllowance} from './trackbed.ts'
import { Shop, M, type Item, tint } from './workshop.ts'
import { PI, offset, pos, onPiece, rng, type Piece } from '../core/geometry.ts'
import type { Railway } from '../core/operation.ts'
import type { Stage } from './stage.ts'
const rust=0x735541
const sides=[-1,1]
const isBridge=(p:Piece)=>p.name==='truss'||p.name?.startsWith('girder')
const bridgeColor=0xc43e26
const black=0x302e28

function sweep(g:Shop,p:Piece,u:number,v:number,w:number,h:number,c:number,m:number,end=p.length,start=0) {
  const n=Math.max(1,Math.ceil((end-start)/(p.radius?6.3:p.profile?16:250)))
  for(let i=0;i<n;i++){
    const t=start+(end-start)*i/n,f=start+(end-start)*(i+1)/n
    const a=onPiece(p,t),b=onPiece(p,f)
    // Store longitudinal distance plus rail-head offset or web height in mm.
    const coord=(x:number,y:number)=>m===M.rust?y:m===M.rail?Math.sign(x)*(Math.abs(x)-4.775):x
    let l=coord(u,v),r=coord(u+w,v+h),s0=p.s+t,s1=p.s+f
    if(m===M.crushed){
      // Encode sleeper phase and actual shoulder distance. The normal map
      // needs both for contact shadows, even on a steep, curved section.
      const n=Math.ceil(p.length/4.62),k=Math.round(p.s/4.62)
      s0=k+n*t/p.length;s1=k+n*f/p.length
      const edge=(z:number)=>Math.sign(z)*(Math.min(8.62,Math.abs(z))+1.446*Math.max(0,Math.abs(z)-8.62))
      l=edge(l);r=edge(r)
    }
    g.face([offset(a,0,v,u),offset(b,0,v,u),offset(b,0,v+h,u+w),offset(a,0,v+h,u+w)],c,m,
      [[s0,l],[s1,l],[s1,r],[s0,r]])
  }
}
function rail(g:Shop,p:Piece,d:number,start=0,end=p.length,first=true,last=true) {
  // 9.00 mm clear inside the heads, 0.55 mm head and 2.03 mm code 80 rail.
  const stop=end-(last?.041:0),begin=start+(first?.041:0)
  sweep(g,p,d-.197,0,.394,0,0xbeb8a6,M.rail,stop,begin)
  for(const q of sides){
    sweep(g,p,d+q*.197,0,q*.078,-.067,0xeee8d9,M.rail,stop,begin)
    sweep(g,p,d+q*.275,-.067,0,-.32,0x957d68,M.rail,stop,begin)
    sweep(g,p,d+q*.275,-.387,-q*.14,-.218,0x876955,M.rust,stop,begin)
    sweep(g,p,d+q*.135,-.605,0,-1.11,rust,M.rust,stop,begin)
    sweep(g,p,d+q*.135,-1.715,.45*q,-.178,0x7b5946,M.rust,stop,begin)
    sweep(g,p,d+q*.585,-1.893,0,-.137,0x493a30,M.rust,stop,begin)
    if(q<0?!first:!last)continue
    const join=onPiece(p,q<0?begin:stop)
    g.along(join,()=>{
      g.box(0,-.199,d,.003,.393,.55,0x65584a,M.rust)
      g.box(0,-1.08,d,.003,1.55,.26,0x392c21,M.rust)
    })
  }
}
function buffer(g:Shop) {
  // Moulded extension behind the last sleeper. Its length is not traversable.
  const d=bufferAllowance
  g.box(d*.5,-4.97,0,d,4.648,16.96,0x85786a,M.ballast)
  g.box(d*.5,-7.19,0,d,.247,24.68,0x5d574b,M.rust)
  for(const s of sides){
    g.face([[0,-2.643,8.47*s],[d,-2.643,8.47*s],[d,-7.29,12.5*s],[0,-7.29,12.5*s]],0x817568,M.ballast)
    g.face([[d,-7.29,8.45*s],[d,-2.652,8.45*s],[d,-7.29,12.5*s]],0x76695b,M.ballast)
  }
  g.box(6.429,.617,0,14.376,6.343,17.33,0x918d80,M.concrete)
  g.box(4.441,5.244,0,9.881,4.213,17.31,0xa19f90,M.concrete)
  // The sloped back and the triangular infills are one concrete casting.
  g.face([[9.366,7.38,-8.657],[9.366,7.38,8.657],[13.618,3.78,8.657],[13.618,3.78,-8.657]],0x989282,M.concrete)
  for(const s of sides){
    g.face([[9.357,3.763,8.654*s],[9.357,7.383,8.654*s],[13.631,3.763,8.654*s]],0x938f84,M.concrete)
    for(const x of [2.046,7.485])for(const y of [-.62,4.587])
      g.cyl(x,y,8.675*s,.541,.122,0x746d60,M.concrete,[PI/2,0,0])
    for(let j=0;j<4;j++)
      g.box(12.649-j*.92,4.452+j*.78,5.782*s,1.212,.052,1.35,tint(0x958e80,j%2?.973:1.038),M.concrete,[0,0,-.698])
  }
  g.box(4.461,7.626,0,10.333,.613,17.731,0xc0b8a5,M.concrete)
  g.box(-.653,4.106,0,1.189,2.799,15.861,0x594133,M.wood)
  for(const s of sides)for(const y of [3.531,4.681])g.cyl(-1.32,y,s*6.43,.468,.551,0x847459,M.steel,[0,0,PI*.5])
  g.box(2.875,9.32,0,.716,4.011,4.188,0xeae6d7,M.satin)
  g.box(3.31,9.482,0,.44,4.42,4.547,0x626457,M.zinc)
  g.box(3.618,9.121,0,.411,4.427,.393,0x7d7966,M.zinc)
  for(const q of sides)g.beam([2.404,7.821,1.86*q],[2.404,11.081,-1.86*q],.611,0x1e1e23)
}
function crossingRoad(g:Shop,p:Piece) {
  g.along(onPiece(p,p.length/2),()=>{
    // The concrete slab extends past the roadway. Raised triangular guides
    // taper into the two flangeways on each side of the timberless crossing.
    g.box(0,-4.171,0,123.963,6.212,24.987,0x989590,M.concrete)
    for(const s of sides) {
      g.box(0,-1.29,s*9.41,123.903,2,7.058,0x9c9a93,M.concrete)
      g.box(0,-1.305,s*14.273,38.41,1.976,3.19,0x998f82,M.concrete)
      g.box(s*15.21,-.315,0,.59,.08,6.94,0xe4dcc5)
      for(let i=-9;i<=9;i++)g.box(i*2.08,-.263,s*10.816,.073,.041,9.777,0x645a4f)
      for(const q of sides){
        const v=s*6.372
        g.box(41*q,-.261,8.651*s,28.814,.093,.143,0x616056,M.zinc)
        g.beam([19.423*q,-.08,v],[36.732*q,-.511,s*7.886],.487,0x76756a,M.satin,.529)
        g.beam([19.36*q,-.201,s*3.34],[39.092*q,-1.079,s*.932],.658,0x6a685f,M.zinc,.879)
        g.box(q*54.541,-.846,s*2.186,14.579,1.626,2.708,0x807d71,M.concrete)
      }
      for(let i=-7;i<=7;i++)g.box(i*5.691,-.498,s*5.062,.875,.431,2.073,0x393935,M.clip)
    }
    g.box(0,-1.56,0,119.66,2.34,7.12,0x8e8b7e,M.concrete)
    for(let i=-7;i<=7;i++)g.box(i*2.64,-.373,0,.088,.056,7,0x554e48)
  })
}
function track(g:Shop,p:Piece,source:Item) {
  const bridge=isBridge(p)
  const r=rng(503+Math.floor(p.s*78))
  const shared=p.shared??false
  g.use(source,()=>{
    if(!bridge){
      const dy=shared?-.09:0
      sweep(g,p,-8.5,-2.65+dy,17,0,0x817469,M.ballast)
      sweep(g,p,-3.06,-2.63+dy,6.12,0,0x695747,M.ballast)
      for(const s of sides)sweep(g,p,s*8.5,-2.65+dy,s*4,-4.66,0x74665a,M.ballast)
    }
    const {count,centre}=sleepers(p)
    for(let i=0;i<count&&p.name!=='crossing';i++){
      const t=centre(i),pt=onPiece(p,t)
      if(shared && t<155)continue
      const reverse=p.id.startsWith('A')
      const lead=reverse?p.length-t:t
      const d=p.name==='turnout'&&lead<=154?(reverse?-1:1)*(718-Math.sqrt(718**2-lead**2)):0
      const base=offset(pt,0,bridge?-3.02:-2.66,-.5*d)
      const col=tint(bridge?0x453a30:0x513e32,r(.786,1.153))
      const atJoint=!d&&!bridge&&(i===0||i===count-1)
      g.box(...base,atJoint?1.563:1.767,bridge?1.99:1.26,atJoint?7.644:16.68+Math.abs(d),col,M.tie,pt.a)
      if(atJoint)continue
      for(const s of sides){
        const anchor=offset(pt,0,-1.97,4.775*s)
        g.box(...anchor,1.39,.194,2.04,0x413532,M.clip,pt.a)
        if(Math.abs(pt.x)<1603&&Math.abs(pt.z)>856 || bridge||p.sku==='20-202'){
          g.box(...offset(pt,0,-1.69,5.64*s),.71,.44,.43,0x54453d,M.clip,pt.a)
          g.box(...offset(pt,0,-1.69,3.91*s),.59,.42,.35,0x5b4840,M.clip,pt.a)
          if(Math.abs(pt.x)<563||p.name==='turnout'){
            g.box(...offset(pt,.044,-1.436,5.54*s),.44,.13,.42,0x88755f,M.clip,pt.a)
            g.box(...offset(pt,0,-1.51,4.075*s),.45,.15,.5,0x715c4c,M.clip,pt.a)
          }
        }
      }
    }
    if(shared)switchRails(g,p,rail)
    for(const s of sides){
      if(!shared&&p.name!=='turnout')rail(g,p,4.775*s)
      const join=onPiece(p,0)
      if(!shared){
        g.box(...offset(join,0,-1.28,4.775*s),5.32,1.26,.84,0x9d8e74,M.clip,join.a)
        g.box(...offset(join,0,-1.759,4.775*s),5.6,.34,1.28,0x75614e,M.clip,join.a)
        for(const q of sides){
          g.box(...offset(join,0,-1.49,4.775*s+q*.51),4.84,.187,.185,0xb4a28a,M.clip,join.a)
          for(const x of [-1.75,1.75])g.box(...offset(join,x,-1.12,4.775*s+q*.46),.26,.44,.132,0x564a3d,M.clip,join.a)
        }
      }
    }
    if(p.name==='crossing')crossingRoad(g,p)
    if(p.name==='buffer')g.along(onPiece(p,p.length),()=>buffer(g))
    if(bridge)g.along(onPiece(p,p.length/2),()=>{
      for(const s of sides) {
        g.box(0,-1.32,s*2.99,p.length-.14,1.46,.71,0x362f27,M.rust)
        g.box(0,-.63,s*2.99,p.length-.14,.21,.92,0x5a5043,M.clip)
        g.box(0,-1.94,s*2.99,p.length-.14,.21,1.16,0x24221d,M.clip)
      }
      if(p.name==='truss')truss(g)
      else girder(g,p.id[0]==='A'?-1:1)
    })
  })
}
function girder(g:Shop,side:number) {
  // 20-461 has a service walk on one side. Place the two pairs of walks
  // facing inwards, with the separate mast brackets on the outside.
  const c=0x2b5d50,hi=0x437765,shade=0x1c3e39
  for(const s of sides){
    g.box(0,-8.33,s*6.18,123.65,8.77,1.18,c,M.paint)
    for(const y of [-12.77,-4.33]){
      g.box(0,y,s*6.18,123.83,.864,3.6,y>-8?hi:c,M.paint)
      g.box(0,y-.411,s*6.18,123.79,.25,3.37,shade,M.paint)
    }
    for(let i=-7;i<=7;i++){
      g.box(i*8.63,-8.51,s*7.17,.46,7.87,1.19,hi,M.paint)
      for(const y of [-11.75,-5.38])
        g.box(i*8.63,y,s*7.72,1.64,.71,.33,c)
    }
    for(let i=-3;i<=3;i++){
      const x=i*17.26
      if(s===1)g.box(x,-7.59,0,1.14,6.84,10.63,c)
      if(i<3)g.beam([x,-10.97,-5.88*s],[x+17.26,-10.97,5.88*s],.77,c)
    }
  }
  for(let i=-9;i<=9;i++){
    const x=i*6.73
    g.box(x,.11,side*14.13,.447,8.81,.448,c,M.paint)
    g.box(x,-4.24,side*10.02,.82,.7,8.7,shade)
    g.beam([x,-9,side*6.34],[x,-4,side*13.9],.651,c)
  }
  for(const y of [4.45,2.38,.25])g.box(0,y,side*14.13,121.65,.39,.44,y>4?hi:c,M.paint)
  for(let n=0;n<5;n++)g.box(0,-3.53,side*(8.95+n*1.14),122,.77,1.073,n%2?0x356657:0x3d6a5c)
  for(let n=-1;n<=1;n++)g.box(n*33,-8.26,-side*6.89,2.78,1.15,.085,0xb7bd96)
}
function truss(g:Shop) {
  // Frame spacing and section profiles estimated from the moulded bridge
  // (reference K008). Only the longitudinal track length is a catalogue value.
  const c=bridgeColor,hi=0xdd4c30,shade=0x943825
  const h=42.4,w=15.75,foot=-3.72,pitch=24.35
  for(const s of sides) {
    const z=s*w
    g.box(0,-4.9,5.44*s,247.86,2.08,2.91,c)
    g.box(0,-5.99,5.44*s,247.86,.396,3.78,shade)
    for(const [posY,length] of [[foot,247.89],[h,pitch*8+2.34]]){
      g.box(0,posY,z,length,2.77,1.96,c)
      g.box(0,posY+1.46,z,length,.41,3.04,hi)
      g.box(0,posY-1.46,z,length,.41,3.04,shade)
    }
    const web=(u:number,v:number,width:number)=>{
      g.beam([u,foot,z],[v,h,z],width,c,M.paint,1.68)
      for(const q of sides){
        const off=z+q*s*.914
        g.beam([u,foot,off],[v,h,off],width+.29,q>0?hi:shade,M.paint,.259)
      }
    }
    function joint(x:number,top:boolean,major:boolean) {
      const y=top?h-.417:foot+.61,b=major?4.77:3.41
      g.box(x,y,z,b,major?3.99:3.18,3.13,c)
      for(const i of sides)for(const j of sides){
        g.cyl(x+i*(b/2-.716),y+j*1.033,z+s*1.576,.411,.144,shade,M.paint,[PI/2,0,0])
        g.cyl(x+i*(b/2-.716),y+j*1.033,z+s*1.65,.32,.053,hi,M.paint,[PI/2,0,0])
      }
    }
    for(let i=-4;i<=4;i++){
      const x=i*pitch
      web(x,x,1.48)
      if(i%2===0)for(const k of sides)web(x+k*pitch,x,1.72)
      joint(x,true,i%2===0)
      joint(x,false,i%2!==0)
    }
    joint(121.2*s,false,true)
    for(const u of sides) {
      g.box(u*120,-5.48,z*.61,7.58,2.8,16.94,c)
      g.box(u*120,-7.6,z*.662,6.79,1.47,6.94,0x686862,M.zinc)
    }
  }
  for(let i=-5;i<=5;i++){
    const x=i*pitch
    g.box(x,-4.77,0,2.35,2.93,w*2,c)
    if(i===-5||i===5)continue
    g.box(x,h,0,1.961,2.61,w*2,c)
    for(const s of sides){
      if(i<4)g.beam([x,h+s*.28,-w*s],[x+pitch,h+s*.28,w*s],.89,c,M.paint,1.19)
      g.beam([x,h-5.46,w*s],[x,h,10.12*s],.84,c)
      if(Math.abs(i)===4)g.box(x,h-.41,10.1*s,1.41,2.03,1.31,shade)
    }
  }
  for(const s of sides)g.sign(s*(4*pitch+1.05),h-.188,0,10.74,2.28,'水 瀬 川 橋 梁',
    {bg:'#343b36',ink:'#faf5dd'},[0,s*PI/2,0])
}
// Continuous flex rail. A bridge has its own cells and supports. Its ties
// are lengthened and exposed, with check rails inside the running rails.
export function flexBed(g:Shop,p:Piece,part:Item,first=true,last=true) {
  const deck=p.deck,rand=rng(744+Math.floor(p.s*2.52))
  g.use(part,()=>{
    const ballast=(start:number,end:number)=>{
      if(end-start<.2)return
      const strip=(z:number,y:number,dz:number,dy:number,c:number)=>
        sweep(g,p,z,y,dz,dy,c,M.crushed,end,start)
      strip(-8.62,-2.49,17.24,0,0x8a837a)
      strip(-13.4,-7.43,26.8,0,0x524335)
      for(const k of sides){
        strip(k*8.62,-2.49,k*.72,-.26,0x908b82)
        strip(k*9.34,-2.75,k*3.41,-4.24,0x87827b)
        strip(k*12.75,-6.99,k*.65,-.44,0x756e60)
      }
    }
    if(deck){
      ballast(0,deck[0])
      ballast(deck[1],p.length)
    }else ballast(0,p.length)
    for(const k of sides){
      rail(g,p,4.775*k,0,p.length,first,last)
      if(deck)for(const [y,w,h,c] of [[-1.2,.65,1,0x5a3b27],[-.49,.81,.21,0x87705b]]){
        const z=k*2.96-w*.5
        sweep(g,p,z,y,w,0,c,M.rust,deck[1],deck[0])
        for(const q of [z,z+w])sweep(g,p,q,y,0,-h,c,M.rust,deck[1],deck[0])
      }
    }
    const n=Math.ceil(p.length/4.62)
    for(let i=0;i<n;i++){
      const t=(i+.5)*p.length/n,a=onPiece(p,t)
      const gap=deck&&t>=deck[0]&&t<=deck[1]
      const rot=a.incline?[0,-a.a,a.incline] as [number,number,number]:a.a
      g.box(...offset(a,0,gap?-3.13:-2.82),1.74,gap?2.1:1.48,gap?19.4:16.8,
        tint(gap?0x3e322a:0x312f2b,rand(.81,1.21)),M.stainedTie,rot)
      for(const k of sides){
        g.shape('flexSeat',...offset(a,0,-2.08,k*4.775),1,1,1,0x72503c,M.fastening,rot)
      }
    }
  })
}
export type Update=(r:Railway,dt:number)=>void
export function buildTrack(stage:Stage,g:Shop,rail:Railway,updates:Update[]) {
  for(const c of rail.layout.circuits){
    let point:Item|undefined
    for(const path of [c.path,...(c.siding?[c.siding.path]:[])]){
      for(const p of path.pieces) {
        const span=p.length+(p.name==='buffer'?bufferAllowance:0)
        const pose=onPiece(p,span/2)
        const part=p.shared?point!:stage.catalog.add(p.sku,pos(pose),[span,p.name==='truss'?53:isBridge(p)?18:p.name==='buffer'?18.98:7.3,p.name==='truss'?35:25],1,pose.a,undefined,p.id)
        if(path===c.path&&c.tunnel.some(([a,b])=>p.s<b&&p.s+span>a))part.underCover=true
        if(p.name==='turnout'){
          point=part;blades(stage,c,part,updates)
        }
        track(g,p,part)
      }
    }
  }
}

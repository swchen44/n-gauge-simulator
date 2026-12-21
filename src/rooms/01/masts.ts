import {M,Shop,tint} from '../../render/workshop.ts'
import {PI,type Bilingual,type Path,type V3} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'
import {supports,wireHeight,type Support} from './wireplan.ts'
import {sides} from './joinery.ts'
const pale=0xb9b9a9,iron=0x777b74,lead=0x363830,ins=0xe1ddc6

function mast(g:Shop,path:Path,q:Support,i:number,variant:boolean) {
  const {arm,heading,mount,base,steel}=q,dir=Math.sign(arm)
  const bridge=mount==='girder',deck=mount==='platform',ground=path.at(q.s).y-base[1]
  const foot=bridge?-17.8:deck?5.98:-7.3
  const support=q.hanger[1]-q.contact[1]+wireHeight
  const h=51.73,low=foot+(bridge?0:2.6)
  const extend=Math.max(0,Math.abs(q.offset)-17.36)
  const note:Bilingual|undefined=bridge?['附屬吊架，固定於鈑梁','Included outrigger fixed to girder']:
    deck?['月台鑽孔套接，支臂加長','Socket through platform with extended arm']:
    mount==='abutment'?['橋台，承力索降低','Abutment with lowered messenger']:extend>.6?
    ['彎道柱位外移，依樣板延長底座與支臂','Curve clearance. Extend foot and arm to the template.']:undefined
  const col=steel?0x828884:0x87877d
  const item=g.kit(steel?'23-058-1':'23-059-1',base,[3.78,h-foot,4.15],()=>g.at([0,ground,0],0,()=>{
    if(bridge){
      for(const y of [-16.89,-12.6]){
        g.box(0,y,dir*4.31,2.72,.77,9.26,col,M.zinc)
        for(const s of sides)g.box(s*1.51,y+.44,dir*4.31,.325,1.31,9.36,pale,M.zinc)
      }
      for(const s of sides)g.beam([s*1.44,-16.71,.44*dir],[s*1.44,-12.41,7.32*dir],.61,iron,M.zinc)
    }else{
      if(!deck)g.box(0,foot+.28,dir*(6.08+extend*.5),4.61,.61,16.22+extend,0x8b8c7e,M.concrete)
      g.box(0,foot+1.71,0,4.11,3.02,4.2,0x959387,M.concrete)
      g.box(0,foot+3.24,0,3.48,.26,3.44,0x74756d,M.concrete)
      for(const k of sides)g.box(k*1.17,foot+3.47,-1.32,.54,.4,.48,0x645e54,M.zinc)
    }
    if(steel) {
      // Open lattice on all four faces. A small gap remains between the
      // crossed bracing and each raised flange on the outside.
      const n=Math.round((h-low)/2.89),pitch=(h-low)/n
      for(const a of sides)for(const b of sides)g.box(a*.866,(low+h)/2,b*.864,.32,h-low,.36,col,M.zinc)
      for(const q of sides){
        for(let j=0;j<n;j++){
          const p=j%2?.88:-.88,y=low+j*pitch
          g.beam([p,y,q*.83],[-p,y+pitch,q*.83],.302,tint(col,q>0?1.08:.86),M.zinc)
          g.beam([q*.81,y,-p],[q*.81,y+pitch,p],.274,col,M.zinc)
        }
      }
      for(const y of [low+1,12.15,32.64,41.75,h-.41])g.box(0,y,0,2.31,.851,2.24,iron,M.zinc)
      g.box(0,h,0,2.136,.52,2.154,pale,M.zinc)
    }else {
      g.cyl(0,(low+h)*.5,0,1.35,h-low,col,M.concrete)
      for(const y of [low+.51,34,support,50.1])g.cyl(0,y,0,1.574,.63,0x62645c,M.zinc)
    }
    g.box(0,h-1.21,0,.57,.67,8.88,iron,M.zinc)
    for(const s of sides){
      g.cyl(0,h-2.43,3.77*s,.27,2.49,lead,M.zinc)
      for(const y of [1.92,2.48,3.03])g.cyl(0,h-y,3.77*s,.903,.21,ins,M.satin)
    }
    const nose=variant?1.421:1.14,heel=variant?.104:.096
    const rise=support+1.94
    const pin=wireHeight+1.19,knee=variant?.66:.821
    g.beam([0,rise,0],[0,rise,arm*1.08],.474,col,M.zinc)
    g.beam([0,pin-1.05,0],[0,rise-.07,arm*knee],.596,iron,M.zinc)
    g.tube([0,rise,arm*(variant?1.08:knee)],[0,pin,arm*nose],.378,iron,M.zinc)
    g.beam([0,pin,arm*heel],[0,pin,arm*nose],.362,pale,M.zinc)
    g.tube([0,pin,arm*(variant?1.19:.843)],[0,wireHeight,arm],.237,col,M.zinc)
    g.cyl(0,support+1.14,arm,.233,2.61,iron,M.zinc)
    for(let j=0;j<3;j++){
      g.cyl(0,support+.33+j*.51,arm,1.082,.231,ins,M.satin)
      g.cyl(0,rise,dir*(1.91+j*.46),1.037,.214,0xcfcab3,M.satin,[PI/2,0,0])
    }
    g.tube([0,wireHeight-.02,arm],[0,wireHeight+.29,arm],.487,0x686258,M.clip)
    if((i%7===2||mount==='end')&&!deck&&!bridge){
      // A small tension wheel and stack of cast counterweights.
      const a=-dir
      g.cyl(0,42.41,2.73*a,4.62,.52,pale,M.zinc,[0,0,PI/2])
      g.cyl(0,42.41,2.73*a,3.87,.61,0x66685d,M.zinc,[0,0,PI/2])
      g.cyl(0,42.41,2.73*a,.97,.93,0xc2bfae,M.zinc,[0,0,PI/2])
      for(let k=0;k<9;k++)g.box(0,13.65+.73*k,3.83*a,1.88,.687,2.61,0x969387,M.zinc)
      for(const x of sides)g.tube([x*.685,20,3.82*a],[x*.685,42.27,4.68*a],.216,iron,M.zinc)
      g.box(0,12.06,2.55*a,1.14,.51,4.34,iron,M.zinc)
    }
  }),heading,1,note)
  // Splice two cheeks at the base and a pair of braces from 0.5 mm sheet.
  if(extend>.6)item.materials=[{sku:'shed',qty:(extend+5)*12/1e6}]
  item.variant=variant?'long':'short'
  return item
}

function span(g:Shop,a:Support,b:Support){
  const tunnel=a.mount==='portal'&&b.mount==='portal'
  const truss=a.mount==='abutment'&&b.mount==='abutment'
  const d=Math.hypot(b.contact[0]-a.contact[0],b.contact[2]-a.contact[2])
  const n=Math.ceil(d/30),sag=Math.min(truss?1.29:2.35,d*d*.000065)
  const arc=(i:number):V3=>{
    const t=i/n,p=a.hanger,q=b.hanger
    return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t]
  }
  const mid=a.contact.map((v,i)=>(v+b.contact[i])/2) as V3
  const angle=Math.atan2(b.contact[2]-a.contact[2],b.contact[0]-a.contact[0])
  const part=g.catalog.add('wire',mid,[d,tunnel?.38:8,1],d*(tunnel?1:2)/1000,angle)
  g.use(part,()=>{
    g.tube(a.contact,b.contact,.117,0x615a49,M.cable)
    if(tunnel)return
    const color=0x615d51
    for(let i=0;i<n;i++){
      const p=arc(i)
      g.tube(p,arc(i+1),.117,color,M.cable)
      if(i>0){
        g.tube(p,[p[0],a.contact[1],p[2]],.107,0x7e7e70,M.cable)
        g.box(p[0],a.contact[1]+.146,p[2],.584,.21,.21,0x786953,M.clip,angle)
      }
    }
    if(a.mount==='portal'||b.mount==='portal'){
      const q=a.mount==='portal'?a:b
      g.cyl(...q.hanger,1.15,.91,0x736150,M.zinc)
      g.cyl(q.contact[0],q.hanger[1]+.32,q.contact[2],.39,7.31,iron,M.zinc)
    }
  })
}
export function buildOverhead(g:Shop,circuits:Circuit[]){
  const balance={lattice:0,concrete:0}
  for(const c of circuits)for(const path of [c.path,...(c.siding?[c.siding.path]:[])]){
    const list=supports(c,path)
    for(const [i,s] of list.entries()){
      if(s.mount!=='shared'&&s.mount!=='portal'){
        const k=s.steel?'lattice':'concrete'
        mast(g,path,s,i,balance[k]++%2===0)
      }
      if(path.loop||i+1<list.length)span(g,s,list[(i+1)%list.length])
    }
  }
}

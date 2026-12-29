import {PI,onPiece,offset,pos,type Piece} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {flexBed} from '../../render/rails.ts'
import {rear,circuits,cuts,feedAt,chain,railSKU,roads,spacing,straight} from './tracks.ts'

const sides=[-1,1]
// Sweep each board to the exact ends of its neighbouring sections. The
// station, viaduct, river and college have their own structural decks.
const midline=spacing/2
function approaches(g:Shop){
  for(const p of circuits[0].path.pieces){
    const spans=p.s===0?[[0,chain(610)],[chain(4485),straight]]:
      !p.radius&&Math.abs(p.origin.z-rear)<.01?[[0,1305],[1965,straight]]:[[0,p.length]]
    for(const [a,b] of spans){
      const n=Math.ceil((b-a)/(p.radius?9:225)),mid=onPiece(p,(a+b)*.5)
      const base=g.catalog.add('bc-riser',offset(mid,0,-35,midline),[b-a,57,46+spacing],1,mid.a)
      g.use(base,()=>{
        for(let i=0;i<n;i++){
          const l=onPiece(p,a+(b-a)*i/n),r=onPiece(p,a+(b-a)*(i+1)/n)
          const slab=(z:number,y:number,d:number,h:number,c:number,m:number)=>
            g.face([offset(l,0,y,z),offset(r,0,y,z),offset(r,0,y+h,z+d),offset(l,0,y+h,z+d)],c,m)
          slab(-23,-7.43,46+spacing,0,0x897762,M.concrete)
          const depth=mid.z< -770?72:57
          for(const k of sides){
            const edge=k>0?spacing:0
            slab(edge+k*23,-7.43,0,-4.52,0xc9b493,M.ashlar)
            slab(edge+k*23,-11.95,-k*2,0,0xbca98e,M.concrete)
            slab(edge+k*21,-11.95,0,-depth,0x89523c,M.brick)
          }
        }
        const count=Math.ceil((b-a)/77)
        for(let i=0;i<count;i++){
          const point=onPiece(p,a+(b-a)*(i+.5)/count)
          for(const k of sides){
            g.box(...offset(point,0,-39,midline+(21+midline)*k),7.12,54,5,0xa06e56,M.brick,point.a)
            g.box(...offset(point,0,-15,midline+(21+midline)*k),9.23,4,6.9,0xb29b7d,M.ashlar,point.a)
          }
        }
      })
    }
  }
}
function returnBridge(g:Shop){
  g.kit('bc-backbridge',[340,-35,rear-midline],[660,85,54+spacing],()=>{
    g.box(0,23.04,0,660,9.1,45+spacing,0x8e6250,M.brick)
    for(let i=0;i<=6;i++){
      const x=-330+110*i
      g.box(x,-12,0,15.2,65,45.72+spacing,0x94563b,M.brick)
      g.box(x,-34.3,0,18,22,51+spacing,0x9a876c,M.ashlar)
      g.box(x,-18.37,0,18,3.46,47+spacing,0xcbb28a)
      for(const s of sides){
        g.cyl(x,-6,s*(21+midline),9.54,55,0xa86749,M.brick)
        g.cyl(x,19.6,s*(21+midline),11.33,4,0xb8a27e,M.ashlar)
        g.box(x,30.3,s*(22.6+midline),8.66,12,8,0x975038,M.brick)
        g.box(x,36.3,s*(22.6+midline),10.4,1.74,9.41,0xb5a685,M.ashlar)
      }
      if(i===6)break
      // One continuous rail bed on the rear crossing, six open arches.
      for(let j=0;j<24;j++){
        const dx=(j-11.5)*3.96,y=-18+33.6*Math.sqrt(1-(dx/47.62)**2)
        g.box(x+55+dx,10+y/2,0,4.04,20-y,45.06+spacing,0x83513e,M.brick)
        for(const s of sides)g.box(x+55+dx,y+2.37,s*(22.85+midline),3.93,5.44,1.61,j%2?0xc5946c:0xceab83)
      }
      for(const s of sides){
        g.box(x+55,23,s*(21+midline),110,2.11,6,0xd1b692,M.ashlar)
        g.box(x+55,29,s*(21+midline),110,9.81,3.54,0x85543c,M.brick)
        g.box(x+55,34,s*(21+midline),110,1.3,5,0xbfaa89)
      }
    }
  })
}
export function permanentWay(g:Shop){
  approaches(g)
  returnBridge(g)
  for(const {id,blank,path,start,end} of cuts){
    const a=path.at((start+end)/2),len=end-start
    const part=g.catalog.add(railSKU,pos(a),[len,7.43,26.8],len/1000,a.a,
      [id+' · 第 '+blank+' 支 · '+len.toFixed(1)+' mm',id+' · #'+blank+' · '+len.toFixed(1)+' mm'],id)
    part.underCover=!path.loop||start<chain(1660)||end>chain(3250)&&start<chain(3520)
    for(const p of path.pieces){
      const l=Math.max(p.s,start),r=Math.min(p.s+p.length,end)
      if(r-l<.001)continue
      const piece:Piece={...p,id,s:l,length:r-l,origin:onPiece(p,l-p.s),sweep:p.sweep*(r-l)/p.length}
      if(path.loop&&l<chain(3170)&&r>chain(2510))
        piece.deck=[Math.max(l,chain(2510))-l,Math.min(r,chain(3170))-l]
      flexBed(g,piece,part,l===start,r===end)
    }
    if(path.loop?feedAt(path,start):!start)continue
    const seam=path.at(start)
    g.kit('bc-joint',offset(seam,0,-1.55),[9,1,11],()=>{
      for(const k of sides)g.box(0,0,k*4.775,9,.73,1.27,0x947355,M.steel)
    },seam.a)
  }
  for(const p of roads)for(const k of sides){
    const stop=p.at(k>0?10:p.length-10)
    g.kit('bc-buffer',pos(stop),[19,10,18],()=>{
      for(const side of sides){
        g.beam([-8,-2,4.775*side],[4,6.7,4.775*side],1.11,0x504238,M.steel)
        g.beam([8,-2,4.775*side],[4,6.7,4.775*side],1.21,0x544433,M.steel)
        g.cyl(6.3,6.4,4.775*side,2.9,.52,0x342e2b,M.steel,[0,0,PI*.5])
      }
      g.box(4.5,6.45,0,2.97,3,17,0xb5301d,M.wood)
      g.box(6.02,6.46,0,.13,1.97,4.54,0xf9f4d8)
    },k>0?0:PI)
  }
}

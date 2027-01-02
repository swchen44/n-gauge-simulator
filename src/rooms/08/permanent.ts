import {onPiece,offset,pos,type Piece} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {flexBed} from '../../render/rails.ts'
import {a,cuts,sku,bridgeLeft,bridgeRight} from './tracks.ts'
const signs=[-1,1]
const spans=[bridgeLeft-a.x,a.rear+a.x+a.run-bridgeRight]
const span=bridgeRight-bridgeLeft
// U-shaped sleeve around the rail foot. The inward lips grip both
// profiles below the flangeway. The centre embossing is a fitting mark.
function joiner(g:Shop){
  const nickel=0xb4b3a9
  g.box(0,-.36,0,9,.15,1.32,nickel,M.steel)
  for(const side of signs){
    g.box(0,-.04,side*.604,8.86,.62,.151,nickel,M.steel)
    g.box(0,.274,side*.497,8.5,.146,.392,0xcecbbb,M.steel,[side*.31,0,0])
    for(const x of [-3,0,3])
      g.box(x,-.04,side*.69,x?.41:.211,.48,.073,0x918b80,M.zinc)
  }
}
export function permanent(g:Shop){
  for(const {id,stockNo,path,start,end} of cuts){
    const mid=path.at((start+end)/2),len=end-start
    const part=g.catalog.add(sku,pos(mid),[len,7.43,26.8],len/1000,mid.a,
      [id+' · 第 '+stockNo+' 支 · '+len.toFixed(1)+' mm',id+' · #'+stockNo+' · '+len.toFixed(1)+' mm'],id)
    for(const p of path.pieces){
      const l=Math.max(p.s,start),r=Math.min(p.s+p.length,end)
      if(r-l<.001)continue
      const piece:Piece={...p,id,s:l,length:r-l,origin:onPiece(p,l-p.s),sweep:p.sweep*(r-l)/p.length}
      if(path===a.path)for(const bridge of spans)if(l<bridge+span&&r>bridge)
        piece.deck=[Math.max(l,bridge)-l,Math.min(r,bridge+span)-l]
      flexBed(g,piece,part,l===start,r===end)
    }
    const joint=path.at(start)
    for(const k of signs)g.kit('mk-joint',offset(joint,0,-1.52,k*4.775),[9,1,1.4],()=>joiner(g),joint.a)
  }
}

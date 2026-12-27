import {mod,onPiece,type Piece,type Path} from '../../core/geometry.ts'
import {circuits,installed,stick} from './tracks.ts'

// Chainages are horizontal. 4.775 mm is the rendered rail head centre
// relative to the centreline. At reverse curves reserve the longer rail
// on BOTH bends to allow for rail slip, then add 2 mm for cutting.
export const saw=2,headCentre=4.775
const runs=[
  {start:275.25,count:14,pitch:730,first:1},
  {start:318.5,count:4,pitch:0,first:14},
  {start:706.25,count:10,pitch:0,first:18},
  {start:651,count:10,pitch:733,first:28}
]
// Start offsets keep all joints back from bridge decks and tunnel mouths.
// The A and D closures are cut from opposite ends of the 37th stick.
export type Cut={
  id:string,line:string,stick:number,start:number,end:number,span:number,
  length:number,left:number,right:number,blank:number,mid:number,pieces:Piece[]
}

export function subPieces(path:Path,start:number,length:number){
  const parts:Piece[]=[]
  const end=start+length
  for(const lap of [0,path.length]){
    if(end<=lap)break
    for(const p of path.pieces){
      const x=Math.max(0,start-p.s-lap),y=Math.min(p.length,end-p.s-lap)
      if(y-x<1e-7)continue
      const piece:Piece={...p,s:p.s+x,length:y-x,origin:onPiece(p,x),sweep:p.sweep*(y-x)/p.length}
      piece.deck=undefined
      if(p.deck&&y>p.deck[0]&&x<p.deck[1])
        piece.deck=[Math.max(0,p.deck[0]-x),Math.min(y,p.deck[1])-x]
      parts.push(piece)
    }
  }
  return parts
}

export const cuts:Cut[]=circuits.flatMap(({path:p,id},i)=>{
  const {start:s,count,pitch,first}=runs[i],step=pitch||p.length/count
  return Array.from({length:count},(_,k)=>{
    const last=k===count-1,start=mod(s+k*step,p.length),span=last?p.length-k*step:step
    const pieces=subPieces(p,start,span)
    const length=installed(p,start,start+span)
    const d=pieces.reduce((a,v)=>a+v.sweep,0)*headCentre
    const outer=pieces.reduce((a,v)=>a+Math.abs(v.sweep),0)*headCentre
    const blank=Math.ceil(length+outer+saw)
    return {
      id:id+'-'+String(k+1).padStart(2,'0'),line:id,stick:last&&pitch?37:first+k,
      start,end:mod(start+span,p.length),length,span,mid:mod(start+span*.5,p.length),
      left:length+d,right:length-d,blank,pieces
    }
  })
})
export const cutPlan=Array.from({length:37},(_,i)=>{
  const set=cuts.filter(c=>c.stick===i+1)
  const rest=stick-set.reduce((sum,c)=>sum+c.blank,0)
  if(!set.length||rest<0)throw Error('Invalid flex track blank '+(i+1))
  return {stick:i+1,set,rest}
})
export const netTrack=cuts.reduce((sum,c)=>sum+c.length,0)
export const trackAllowance=cuts.reduce((sum,c)=>sum+(c.blank-c.length),0)/1000

// The seam where the horizontal path wraps around is within an uncut
// length of flex track on all four lines. The sound follows the joiners.
for(const c of circuits)c.railCuts=cuts.filter(q=>q.line===c.id)
  .map(({start,id})=>({start,id})).sort((a,b)=>a.start-b.start)

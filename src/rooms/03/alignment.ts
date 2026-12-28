import {Path,line,curve,offset,onPiece,type Piece} from '../../core/geometry.ts'
import {at,folds,tails,path,position,lead,flex,stockLength,crescent,route} from './tracks.ts'

// Four hand-built points. The 147 mm curved leg starts at the split.
// Both branches, including the frog, belong to ONE installation.
export const split=147,straightLength=426*Math.sin(split/426)
export const toes=folds.map(s=>s-lead)
export const yards=[
  new Path('B',{x:-1858,y:10,z:750,a:0},[line(flex,935,'depot')],false),
  new Path('C',{x:-1310,y:10,z:707,a:0},[line(flex,390,'workshop')],false),
  new Path('D',{x:-933,y:position('fenqihu').y,z:398,a:0},[line(flex,462,'passing')],false),
  new Path('E',{x:-888,y:position('fenqihu').y,z:430,a:0},[line(flex,398,'coal')],false)
]
for(let i=0;i<2;i++){
  const a=at('zhushan',.389),p=path.at(a),d=38*(1+i),[x,y,z]=offset(p,0,0,d)
  yards.push(new Path('Z'+i,{x,y,z,a:p.a},[curve(flex,crescent-d,14.68,'arrival')],false))
}

export type Cut={line:Path,start:number,end:number,key:string,length:number,stock:number,allow:number,sections:Piece[]}
export function partial(p:Piece,a:number,b:number):Piece{
  const origin=onPiece(p,a-p.s),length=b-a
  const segment:Piece={...p,s:a,origin,length,sweep:p.sweep*length/p.length,deck:undefined}
  if(p.deck){
    const lo=p.s+p.deck[0],hi=p.s+p.deck[1]
    if(a<hi&&b>lo)segment.deck=[Math.max(0,lo-a),Math.min(length,hi-a)]
  }
  return segment
}
function measure(q:Path,a:number,b:number){
  const n=Math.ceil((b-a)/6),ds=(b-a)/n
  let len=0,outer=0
  for(let i=0;i<n;i++){
    const m=a+(i+.5)*ds
    len+=ds/Math.cos(q.at(m).incline||0)
  }
  const sections=q.pieces.filter(p=>p.s<b-1e-6&&p.s+p.length>a+1e-6)
    .map(p=>partial(p,Math.max(a,p.s),Math.min(b,p.s+p.length)))
  for(const p of sections)outer+=Math.abs(p.sweep)*4.775
  return {length:len,allow:2+outer,sections}
}
// Assign the cut list to 29½ inch stock, including extra for the outside
// rail and one saw cut. Reuse short stock ends on the sidings and buffers.
export const cuts:Cut[]=[]
function cut(q:Path,a:number,b:number){
  while(b-a>1e-6){
    const d=measure(q,a,b)
    let stop=b
    if(d.length+d.allow>stockLength){
      let lo=a+100,hi=Math.min(b,a+stockLength)
      while(hi-lo>.008){
        const mid=(lo+hi)/2,v=measure(q,a,mid)
        if(v.length+v.allow<=stockLength)lo=mid
        else hi=mid
      }
      stop=Math.min(lo,b-70)
    }
    const key=q.id+'-'+String(1+cuts.filter(c=>c.line===q).length).padStart(3,'0')
    cuts.push({line:q,key,start:a,end:stop,stock:0,...measure(q,a,stop)})
    a=stop
  }
}
let start=0
for(const s of folds){
  cut(path,start,s-lead-straightLength)
  cut(path,s-lead,s)
  start=s+lead+split
}
cut(path,start,path.length)
for(const q of [...tails,...yards])cut(q,0,q.length)
// Wheel clicks use the actual stick ends. Reversing over a shared lead
// traverses the same physical stick twice, with a point at either exit.
route.railCuts=cuts.filter(c=>c.line===path).map(c=>({id:c.key,start:c.start}))
for(const [i,s] of folds.entries()){
  const id='SW-'+(i+1)
  route.railCuts.push({start:toes[i]-straightLength,id},{start:s+lead,id})
}
route.railCuts.sort((a,b)=>a.start-b.start)
export const stockUsed:number[]=[]
for(const c of [...cuts].sort((a,b)=>b.length+b.allow-a.length-a.allow)){
  const d=c.length+c.allow
  let i=stockUsed.findIndex(used=>used+d<=stockLength+1e-6)
  if(i<0){i=stockUsed.length;stockUsed.push(0)}
  stockUsed[i]+=d;c.stock=i+1
}
export const trackAllowance=(stockLength*stockUsed.length-cuts.reduce((n,q)=>n+q.length,0))/1000

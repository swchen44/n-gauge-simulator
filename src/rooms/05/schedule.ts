import {deg,mod,type Pose} from '../../core/geometry.ts'
import {csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {headings} from '../02/schedule.ts'
import {boards,cuts,depth,feedAt,railLevel,railSKU,stockLength,width} from './tracks.ts'

export const byCut=new Map(cuts.map(q=>[q.id,{key:q.id,line:q.path,start:q.start,end:q.end,
  stock:q.blank,length:q.end-q.start,allow:q.outer-(q.end-q.start)+1}]))
export const cutNote=['左後角為原點，軌頂高於街面 64 mm。每段預留外軌增量與 1 mm 鋸路，試排後再裁。','Origin at back left. Railheads are 64 mm above street level. Allow for the outer rail and a 1 mm saw cut. Dry fit before cutting.'] as const
const round=(n:number)=>Number(n.toFixed(3))
const position=(p:Pose)=>[p.x+width/2,p.z+depth/2,p.y+railLevel,mod(p.a/deg,360)].map(round)
export function cutCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const headers=[t('stick'),'PECO '+railSKU+' · mm',t('piece'),t('centre')+' mm',
    tr(['外軌長','Outer rail'],l)+' mm',t('kerf')+' mm',t('blank')+' mm',t('remnant')+' mm',t('join'),t('shape'),
    ...['start','end'].flatMap(k=>['X mm','Z mm','Y mm','θ °'].map(d=>t(k)+' '+d)),
    tr(['加工與備註','Fabrication and notes'],l)]
  const rows=boards.flatMap(b=>b.list.map(({path:p,id,start,end,outer},i)=>{
    const joint=p.loop?feedAt(p,start)?.id??'bc-joint':start?'bc-joint':'bc-buffer'
    const shape=p.pieces.flatMap(piece=>{
      const d=Math.min(piece.s+piece.length,end)-Math.max(piece.s,start)
      if(d<=0)return []
      return [piece.radius?'R'+piece.radius+' '+round(d*Math.sign(piece.sweep)/(piece.radius*deg))+'°':'L'+round(d)]
    }).join(' / ')
    return [b.id,stockLength,id,round(end-start),round(outer),1,round(outer+1),i===b.list.length-1?round(b.remaining):'',
      joint,shape,...position(p.at(start)),...position(p.at(end)),tr(cutNote,l)]
  }))
  return csv([headers,...rows])
}

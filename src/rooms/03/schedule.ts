import {deg,mod,onPiece,type Pose} from '../../core/geometry.ts'
import {csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {headings} from '../02/schedule.ts'
import {cuts,stockUsed} from './alignment.ts'
import {stockLength,width,depth} from './tracks.ts'
import {atJoint} from './wiring.ts'

export const byCut=new Map(cuts.map(q=>[q.key,q]))
export const cutNote=['桌面左後角起算。X 向右，Z 向前，Y 為模型軌頂高度。預切長含外軌餘量和 2 mm 鋸路。共用段計一次。道岔另製，試排後再裁。','Measure from the back left. X runs right, Z towards you. Y is model rail height. Blanks include outer-rail allowance and a 2 mm saw cut. Count shared tracks once. Make points separately and test before cutting.'] as const
const round=(n:number)=>Number(n.toFixed(3))
const position=(p:Pose)=>[p.x+width/2,p.z+depth/2,p.y,mod(p.a/deg,360),100*Math.tan(p.incline??0)].map(round)
export function cutCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const headers=[t('stick'),'Atlas 2500 · mm',t('piece'),t('rail')+' mm',t('kerf')+' mm',t('blank')+' mm',
    t('remnant')+' mm',t('join'),t('shape'),
    ...['start','end'].flatMap(k=>['X mm','Z mm','Y mm','θ °','%'].map(d=>t(k)+' '+d)),
    tr(['加工與備註','Fabrication and notes'],l)]
  const rows=stockUsed.flatMap((used,i)=>{
    const group=cuts.filter(q=>q.stock===i+1)
    return group.map((q,j)=>{
      const joint=atJoint.get(q.key),last=q.sections.at(-1)!
      // Never use the departing bearing for an incoming switchback cut.
      return [i+1,stockLength,q.key,round(q.length),round(q.allow),round(q.length+q.allow),
        j===group.length-1?round(stockLength-used):'',!joint?'':joint.feed?'2539 × 1 · '+joint.feed:'2535 × 2',
        q.sections.map(s=>s.radius?'R'+s.radius+' '+round(s.sweep/deg)+'°':'L'+round(s.length)).join(' / '),
        ...position(q.line.at(q.start)),...position(onPiece(last,last.length)),tr(cutNote,l)]
    })
  })
  return csv([headers,...rows])
}

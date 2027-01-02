import {deg,mod,type Pose} from '../../core/geometry.ts'
import {csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {headings} from '../02/schedule.ts'
import {cuts,depth,feeders,sku,blank,width,roads,marketS,marketCount,crossS,a,bridgeLeft,bridgeRight} from './tracks.ts'

export const byCut=new Map(cuts.map(q=>[q.id,{key:q.id,line:q.path,start:q.start,end:q.end,
  stock:q.stockNo,length:q.end-q.start,allow:q.outer-(q.end-q.start)+1}]))
export const cutNote=['左後角為原點，軌頂為零。預留曲線外軌與每段 1 mm 鋸路，先試排再裁切。','Measure from the back left at rail height. Allow for bends and 1 mm per cut. Test before trimming.'] as const
const round=(n:number)=>Number(n.toFixed(3))
const position=(p:Pose)=>[p.x+width/2,p.z+depth/2,p.y,mod(p.a/deg,360),100*Math.tan(p.incline??0)].map(round)
export function cutCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const headers=[t('stick'),'PECO '+sku+' · mm',t('piece'),t('centre')+' mm',
    tr(['外軌長','Outer rail'],l)+' mm',t('kerf')+' mm',t('blank')+' mm',t('remnant')+' mm',t('join'),
    tr(['饋電點','Feeder'],l),tr(['被遮蓋','Covered'],l),t('shape'),
    ...['start','end'].flatMap(k=>['X mm','Z mm','Y mm','θ °','%'].map(d=>t(k)+' '+d)),
    tr(['加工與備註','Fabrication and notes'],l)]
  const rows=cuts.map(({path:p,id,start,end,outer,stockNo,remnant})=>{
    const feed=feeders.find(f=>f.cut.id===id)
    const shape=p.pieces.flatMap(piece=>{
      const d=Math.min(piece.s+piece.length,end)-Math.max(piece.s,start)
      if(d<=0)return []
      return [piece.radius?'R'+piece.radius+' '+round(d*Math.sign(piece.sweep)/(piece.radius*deg))+'°':'L'+round(d)]
    }).join(' / ')
    return [stockNo,blank,id,round(end-start),round(outer),1,round(outer+1),round(remnant),
      'mk-joint × 2',feed?.id??'','',shape,...position(p.at(start)),...position(p.at(end)),tr(cutNote,l)]
  })
  return csv([headers,...rows])
}

export const profileTitle=['軌頂高程表','Rail height profile'] as const
export const feederTitle=['饋電線長表','Feeder lengths'] as const
export function stakes(r:typeof roads[number]){
  const {path,route}=r
  const marks=new Map<number,string>([[route.stop!.s,route.stop!.title[1]],[r.pier,route.otherStops![0].title[1]]])
  if(path.id==='A'){
    marks.set(crossS,'MK-X')
    for(let i=0;i<marketCount;i++)marks.set(marketS(i),'MK-S'+String(i+1).padStart(2,'0')+' L / R')
    for(const x of [bridgeLeft,bridgeRight]){
      marks.set(x-a.x,'MK-K1')
      marks.set(a.rear+a.x+a.run-x,'MK-K2')
    }
  }
  const values=new Set([...Array.from({length:Math.ceil(path.length/50)},(_,j)=>j*50),path.length,
    ...r.cuts.map(c=>c.start),...path.pieces.map(p=>p.s),...marks.keys()])
  return [...values].sort((a,b)=>a-b).map(s=>{
    const cut=r.cuts.filter(c=>c.start<=s).at(-1)!
    const point=path.at(s)
    const pin=feeders.find(f=>f.cut.path===path&&f.cut.start===s)
    const mark=[cut.start===s?'mk-joint':'',pin?.id,marks.get(s)].filter(Boolean).join(' / ')
    return {s,cut,point,mark}
  })
}
export function profileCSV(l:Lang){
  const headers=[tr(['線別','Line'],l),tr(headings.piece,l),'s mm','X mm','Z mm','Y mm','θ °','%',tr(['位置編號','Location ID'],l),tr(['加工與備註','Fabrication and notes'],l)]
  return csv([headers,...roads.flatMap(r=>stakes(r).map(({cut,s,point,mark})=>
    [r.path.id,cut.id,round(s),...position(point),mark,tr(cutNote,l)]))])
}
export function feederCSV(l:Lang){
  const headers=[tr(['線別','Line'],l),tr(['饋電點','Feeder'],l),tr(headings.piece,l),'X mm','Z mm','Y mm',
    tr(headings.centre,l)+' mm',tr(feederTitle,l)+' (+10%) mm',tr(['加工與備註','Fabrication and notes'],l)]
  return csv([headers,...feeders.map(f=>[
    f.cut.path.id,f.id,f.cut.id,...position(f.p).slice(0,3),
    round(f.length),Math.ceil(f.length*1.1),tr(['兩股線成對計長，含一成餘裕。','Paired length including ten percent slack.'],l)
  ])])
}

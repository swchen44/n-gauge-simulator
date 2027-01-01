import {deg,mod,type Pose} from '../../core/geometry.ts'
import {csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {headings} from '../02/schedule.ts'
import {boards,cuts,depth,feeders,sku,blank,width,roads,bridgeLength,narvik} from './tracks.ts'

export const byCut=new Map(cuts.map(q=>[q.id,{key:q.id,line:q.path,start:q.start,end:q.end,
  stock:q.stockNo,length:q.end-q.start,allow:q.outer-(q.end-q.start)+1}]))
export const cutNote=['左後角為原點，軌頂高以納爾維克為零。外軌預留曲線、坡度與每段 1 mm 鋸路。試排後再修剪。','Measure from the back left. Rail height is relative to Narvik. Allow for bends, grade and 1 mm per cut. Test before trimming.'] as const
const round=(n:number)=>Number(n.toFixed(3))
const position=(p:Pose)=>[p.x+width/2,p.z+depth/2,p.y,mod(p.a/deg,360),100*Math.tan(p.incline??0)].map(round)
export function cutCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const headers=[t('stick'),'PECO '+sku+' · mm',t('piece'),t('centre')+' mm',
    tr(['外軌長','Outer rail'],l)+' mm',t('kerf')+' mm',t('blank')+' mm',t('remnant')+' mm',t('join'),
    tr(['饋電點','Feeder'],l),tr(['被遮蓋','Covered'],l),t('shape'),
    ...['start','end'].flatMap(k=>['X mm','Z mm','Y mm','θ °','%'].map(d=>t(k)+' '+d)),
    tr(['加工與備註','Fabrication and notes'],l)]
  const rows=boards.flatMap(b=>b.list.map(({path:p,id,start,end,outer,cover},i)=>{
    const feed=feeders.find(f=>f.path===p&&f.s===start)
    const shape=p.pieces.flatMap(piece=>{
      const d=Math.min(piece.s+piece.length,end)-Math.max(piece.s,start)
      if(d<=0)return []
      return [piece.radius?'R'+piece.radius+' '+round(d*Math.sign(piece.sweep)/(piece.radius*deg))+'°':'L'+round(d)]
    }).join(' / ')
    return [b.id,blank,id,round(end-start),round(outer),1,round(outer+1),i===b.list.length-1?round(b.remaining):'',
      'of-joint × 2',feed?.id??'',cover?'✓':'',shape,...position(p.at(start)),...position(p.at(end)),tr(cutNote,l)]
  }))
  return csv([headers,...rows])
}

export const profileTitle=['軌頂高程表','Rail height profile'] as const
export const feederTitle=['饋電線長表','Feeder lengths'] as const
// Mark a point at each joint, grade transition, arc, pier and portal as
// well as at 50 mm intervals. The last point closes onto the first one.
export function stakes(r:typeof roads[number]){
  const {path,bridge,route,levels}=r
  const stations=route.id==='A'?[narvik,r.k]:[]
  const values=new Set([
    ...Array.from({length:Math.ceil(path.length/50)},(_,j)=>j*50),path.length,...levels,
    ...r.cuts.map(c=>c.start),...path.pieces.map(p=>p.s),...stations,...route.tunnel!.flat(),
    ...[0,1,2,3].map(j=>bridge+bridgeLength*j/3)
  ])
  return [...values].sort((a,b)=>a-b).map(s=>{
    const cut=r.cuts.filter(c=>c.start<=s).at(-1)!
    const point=path.at(s)
    const pin=feeders.find(f=>f.path===path&&f.s===s)
    const pier=[0,1,2,3].find(j=>s===bridge+bridgeLength*j/3)
    const mark=[cut.start===s?'of-joint':'',pin?.id,pier===undefined?'':'OF-P'+path.id+(pier+1),
      ...route.tunnel!.map(([a,b],i)=>s===a||s===b?i?'of-bore':'of-gallery':''),
      stations.includes(s)?s===narvik?'NARVIK':'KATTERAT':''].filter(Boolean).join(' / ')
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
    f.path.id,f.id,cuts.find(q=>q.path===f.path&&q.start===f.s)!.id,...position(f.p).slice(0,3),
    round(f.length),Math.ceil(f.length*1.1),tr(['兩股線成對計長，含一成餘裕。','Paired length including ten percent slack.'],l)
  ])])
}

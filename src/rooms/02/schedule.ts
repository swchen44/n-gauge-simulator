import {deg,mod,type Bilingual,type Path} from '../../core/geometry.ts'
import {csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {circuits,width,depth,stick} from './tracks.ts'
import {cuts,cutPlan,saw} from './cuts.ts'
import {feeds} from './wiring.ts'
import {frames} from './trestles.ts'
import {bedThick,bedWidth,cap,panelStock,shoe,thick,leg,sole} from './risers.ts'
import {beds} from './beds.ts'
import {bridgePlans,postHeight,postWidth,shoeHeight} from './bridgeplan.ts'
import {tileAt,tileName} from './template.ts'

const round=(v:number)=>Number(v.toFixed(2))
export const byCut=new Map(cuts.map(q=>[q.id,q]))

function stake(p:Path,s:number){
  const point=p.at(s)
  return [point.x+width/2,point.z+depth/2,point.y,mod(point.a/deg,360),100*Math.tan(point.incline??0)].map(round)
}
const dimensions=['X mm','Z mm','Y mm','θ °','%']
export const headings:Record<string,Bilingual>={
  beds:['路基裁切表','Roadbed cutting list'],
  sheets:['路基裁切圖','Roadbed patterns'],
  blankSize:['毛料尺寸','Blank size'],
  bedNote:['板上 X、Z 為毛料左上角，另列桌上兩端的軌頂座標。坡道彎曲量為估算，先留邊試裝。','Sheet X and Z locate the top left of the blank. End coordinates refer to the railhead on the table. Graded bends are approximate. Leave a margin for a trial fit.'],
  onStock:['板上','On sheet'],
  centre:['中心線長','Centreline length'],
  sheetSize:['整板','Whole sheet'],
  piers:['橋腳定位表','Bridge footing list'],
  postNote:['X、Z 為底座中心。L 是直柱淨長，另計墊腳、橫梁及承座。先試裝。','X and Z locate the foot centre. L is the upright only. Fit the shoe, crosshead and bearing separately. Test before cutting.'],
  cantilever:['偏置柱與斜撐','Offset post with brace'],block:['石砌墊塊','Stone block'],straight:['直柱','Upright'],
  frames:['支架裁料表','Riser cutting list'],post:['柱長','Post length'],support:['橫梁','Crosshead'],
  foot:['底座','Foot'],origin:['左後角','Back left corner'],axis:['軌道中心','Track centre'],
  test:['每組一根橫梁。雙柱列出兩個底座。估算值，需試裝。','One crosshead per frame. Two feet are shown for twin posts. Estimates require a trial fit.'],
  piece:['裁切段','Cut ID'],stick:['原料編號','Stock length no.'],blank:['預切長','Blank length'],
  rail:['軌道淨長','Installed length'],left:['左軌','Left rail'],right:['右軌','Right rail'],
  kerf:['切割預留','Cut allowance'],join:['起點接軌片','Joiner at start'],
  shape:['線形（長度或半徑 mm，右彎為正角）','Alignment (length or radius in mm, positive angles turn right)'],
  start:['起點','Start'],end:['終點','End'],remnant:['原料剩餘','Stock left'],
  plan:['可撓軌裁切表','Flex track cutting list'],
  note:['由左後角起算，X 向右，Z 向前，Y 以谷底軌頂為零。左右依起點往終點判斷。彎軌需現場試排後修整。','Measure from the back left. X runs right and Z towards you. Y is above the valley railhead. Left and right face the end of each cut. Fit bends before trimming.']
}

export function bedCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const header=['ID',t('start')+' A4',t('end')+' A4',t('start')+' ID',t('end')+' ID',
    t('sheetSize')+' mm',t('onStock')+' X mm',t('onStock')+' Z mm',t('blankSize')+' mm','m²',
    t('centre')+' mm','W × D mm','R · ID','Atlas 2500','W · Atlas 2539',
    ...['start','end'].flatMap(k=>dimensions.map(d=>t(k)+' '+d)),tr(['加工與備註','Fabrication and notes'],l)]
  const rows=beds.map(q=>{
    const p=q.line.path
    const tile=(s:number)=>{const a=p.at(s);return tileName(tileAt(a.x,a.z))}
    return [q.id,tile(q.start),tile(q.end),q.a,q.b,[panelStock.width,panelStock.height,bedThick].join(' × '),
      q.x,q.z,q.width+' × '+q.height,q.area,round(q.length),bedWidth+' × '+bedThick,
      q.near.map(v=>v.id).join(' / '),q.above.map(v=>v.id).join(' / '),q.taps.map(v=>'W-'+v.id).join(' / '),
      ...stake(p,q.start),...stake(p,q.end),t('bedNote')]
  })
  return csv([header,...rows])
}

export function pierCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const header=['ID','A4','A–D','S','X mm','Z mm','θ °',t('foot')+' Y mm',t('foot')+' mm',
    t('post')+' L mm','L × W × D mm','Y mm',tr(['加工與備註','Fabrication and notes'],l),t('origin')]
  const rows=bridgePlans.flatMap(({span,supports})=>supports.map(p=>{
    const [x,y,z]=p.foot
    const foot=shoeHeight(p),h=round(postHeight(p))
    return [p.id,tileName(tileAt(x,z)),span.route.id,span.id,round(x+width/2),round(z+depth/2),
      round(mod(p.yaw/deg,360)),y,foot?[p.length,p.width,foot].join(' × '):'—',
      h,[h,p.length,postWidth(p)].join(' × '),round(p.top),t(p.kind==='post'?'straight':p.kind),t('postNote')]
  }))
  return csv([header,...rows])
}

export function riserCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const xy=(label:string)=>['X','Z'].map(axis=>label+' '+axis+' mm')
  const header=['ID','s mm',t('origin')+' · '+t('foot')+' Y mm',
    ...xy(t('axis')),'%','θ °',t('support')+' θ °',
    t('support')+' mm',t('support')+' Y mm',t('post')+' mm',t('foot')+' mm',
    ...xy(t('foot')+' 1'),...xy(t('foot')+' 2'),'m² (+12%)',tr(['加工與備註','Fabrication and notes'],l)]
  const point=([x,,z]:number[])=>[round(x+width/2),round(z+depth/2)]
  const rows=frames.map(r=>{
    const p=r.rail
    return [r.id,round(r.s),sole,...point([p.x,p.y,p.z]),round(100*Math.tan(p.incline??0)),round(mod(p.a/deg,360)),round(mod(r.yaw/deg,360)),
      [r.right-r.left,cap,thick].join(' × '),round(r.top),[round(r.post),leg,thick].join(' × '),[34,shoe,thick].join(' × '),
      ...point(r.feet[0]),...(r.feet[1]?point(r.feet[1]):['','']),Number(r.area.toFixed(7)),t('test')]
  })
  return csv([header,...rows])
}
export function cutCSV(l:Lang){
  const t=(k:string)=>tr(headings[k],l)
  const headers=[t('stick'),'Atlas 2500 · mm',t('piece'),t('rail')+' mm',t('left')+' mm',t('right')+' mm',
    t('kerf')+' mm',t('blank')+' mm',t('remnant')+' mm',t('join'),t('shape'),
    ...['start','end'].flatMap(k=>dimensions.map(d=>t(k)+' '+d)),tr(['加工與備註','Fabrication and notes'],l)]
  const rows=cutPlan.flatMap(group=>group.set.map((cut,i)=>{
    const p=circuits.find(c=>c.id===cut.line)!.path
    // Show a shared stick's remainder only once, after its final cut.
    return [group.stick,round(stick),cut.id,round(cut.length),round(cut.left),round(cut.right),saw,cut.blank,
      i===group.set.length-1?round(group.rest):'',feeds.has(cut.id)?'2539 × 1':'2535 × 2',
      cut.pieces.map(s=>s.radius?'R'+s.radius+' '+round(s.sweep/deg)+'°':'L'+round(s.length)).join(' / '),
      ...stake(p,cut.start),...stake(p,cut.end),t('note')]
  }))
  return csv([headers,...rows])
}

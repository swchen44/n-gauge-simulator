import {clamp,deg,onPiece,type Path,type Pose} from '../../core/geometry.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {gridStep} from '../../core/locations.ts'
import {back,front,slices} from './outline.ts'
import {circuits,width,depth,tunnels,spans,portalId} from './tracks.ts'
import {cuts,headCentre} from './cuts.ts'
import {frames,byFrame} from './trestles.ts'
import {feeds} from './wiring.ts'
import {bedWidth,sole,thick} from './risers.ts'
import {beds,byBed} from './beds.ts'
import {bridgePlans,bridgesByKey,postHeight,spanLimits} from './bridgeplan.ts'
import {bentByKey,timberBySite} from './carpentry.ts'

export const labels={
  sheet:['原寸紙樣','Full-size template'],
  plan:['軌道放樣','Track template'],
  feet:['底板與柱腳','Base and feet'],
  all:['四線合圖','All four lines'],
  joined:['整格 4 張','All 4 sheets in cell'],
  one:['印這張','Print this sheet'],
  pick:['點圖選位置','Choose a tile on the map'],
  fit:['橫向 A4，比例 100%，關閉符合頁面。先量 100 mm 標尺，對準角落十字，再用實品試排。','Use landscape A4 at 100% with no scaling. Check the 100 mm ruler and align the corner crosses. Test with real parts.'],
  origin:['原點在左後角，X 向右、Z 朝前。','From back left, X right and Z forward.'],
  scale:['先量標尺，再試排實物。','Check ruler and dry-fit parts.'],
  rails:['軌頂 Y 以山谷線為零。','Y above the valley railhead.'],
  horizontal:['平面投影，坡道另量斜長。','Plan view. Fit slopes in place.'],
  holes:['柱腳位置，請核對支架表。','Check feet against the riser list.']
} as const

export const tileSize=gridStep(width)/2
export type Tile={col:number,row:number}
export type Layer={line:string,base:boolean}
export const columns=width/tileSize,rows=depth/tileSize
export const tileAt=(x:number,z:number):Tile=>({
  col:clamp(Math.floor((x+width/2)/tileSize),0,columns-1),
  row:clamp(Math.floor((z+depth/2)/tileSize),0,rows-1)
})
export const blockName=({col,row}:Tile)=>String.fromCharCode(65+(col>>1))+String(1+(row>>1))
export const tileName=(q:Tile)=>blockName(q)+'-'+(1+q.col%2+2*(q.row%2))
export const inCell=(q:Tile)=>[0,1,2,3].map(i=>({col:(q.col&~1)+i%2,row:(q.row&~1)+(i>>1)}))

export function templateAt(key:string,route:string){
  const frame=byFrame.get(key),bed=byBed.get(key)
  const cut=cuts.find(c=>c.id===key||'J-'+c.id===key||'W-'+c.id===key)
  const gate=tunnels.find((_,i)=>portalId(i)===key||i%2===0&&'Bore-'+(i/2+1)===key)
  const bent=bentByKey.get(key),bridge=bridgesByKey.get(key)??timberBySite.get(key)?.plan
  const foot=key.startsWith('Base-')?bridge?.supports[0].foot:undefined
  const line=frame?.line.id??bed?.line.id??cut?.line??gate?.route.id??bridge?.span.route.id??route
  const path=(circuits.find(c=>c.id===line)??circuits[0]).path
  const p=bent?.p??path.at(cut?.start??bed?.start??gate?.s??bridge?.span.from??0)
  const [x,,z]=frame?.feet[0]??foot??[p.x,0,p.z]
  return {...tileAt(x,z),line,base:!!frame||!!foot||key.startsWith('W-')}
}

export const n=(x:number)=>+x.toFixed(4)
export const mm=(x:number)=>+x.toFixed(1)
export const sheetInk='#163f39'
const ink=sheetInk,faint='#99a5a2',clay='#a93b28'
const pair=(p:Pose,d:number)=>n(p.x+width/2-d*Math.sin(p.a))+' '+n(p.z+depth/2+d*Math.cos(p.a))
const pose=(p:Pose)=>`translate(${pair(p,0)}) rotate(${n(p.a/deg)})`

// Both the 1:10 atlas and the A4 templates use circular SVG segments,
// never a trace of the screen map. Positive lateral offsets are to the
// right in the direction of increasing horizontal chainage.
export function trace(p:Path,start=0,end=p.length,offset=0){
  if(end<=start)return ''
  let d='M'+pair(p.at(start),offset)
  for(let lap=Math.floor(start/p.length);lap<=Math.floor(end/p.length);lap++){
    for(const q of p.pieces){
      const base=q.s+lap*p.length
      const u=Math.max(0,start-base),v=Math.min(q.length,end-base)
      if(v-u<1e-6)continue
      const t=onPiece(q,v),r=q.radius-Math.sign(q.sweep)*offset
      d+=(q.radius?` A${n(r)} ${n(r)} 0 ${v-u>Math.PI*q.radius?1:0} ${q.sweep>0?1:0} `:' L')+pair(t,offset)
    }
  }
  return d
}
const edge=slices(4)
export const contour='M'+[...edge.map(x=>[x,front(x)]),...edge.reverse().map(x=>[x,back(x)])]
  .map(([x,z])=>n(x+width/2)+' '+n(z+depth/2)).join('L')+'Z'

export const drawPath=(d:string,c:string,w:number,dash='')=>
  `<path fill="none" stroke="${c}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''} d="${d}"/>`
const rule=(x:number,z:number,u:number,v:number,c=ink,w=.21,dash='')=>
  drawPath(`M${n(x)} ${n(z)}L${n(u)} ${n(v)}`,c,w,dash)
const rect=(x:number,y:number,w:number,h:number,c:string,fill='none',pen=.23)=>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" stroke="${c}" stroke-width="${pen}" fill="${fill}"/>`
const text=(x:number,y:number,title:string,size=3,fill=ink,bold=400,anchor='start')=>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${bold}" fill="${fill}" text-anchor="${anchor}">${title}</text>`
export function smallMap({col,row}:Tile,{line}:Layer){
  let inner=`<path d="${contour}" fill="#f7f5ed" stroke="#59756d" stroke-width="7"/>`
  for(const {path,id,color} of circuits)
    inner+=drawPath(trace(path),!line||line===id?color:'#9eaca5',!line||line===id?14:6)
  for(let i=0;i<=columns;i++)inner+=rule(i*tileSize,0,i*tileSize,depth,faint,i%2?2:6)
  for(let i=0;i<=rows;i++)inner+=rule(0,i*tileSize,width,i*tileSize,faint,i%2?2:6)
  inner+=rect(col*tileSize,row*tileSize,tileSize,tileSize,clay,'#df794d68',15)
  return inner
}

const cross=(x:number,z:number,w=4,c=ink)=>
  rule(x-w,z,x+w,z,c)+rule(x,z-w,x,z+w,c)
const routes=circuits.map(({path})=>path.samples(2))
type Note={id:string,y:number,p:Pose,color:string,lead:number,major:boolean}
export function panel(tile:Tile,layer:Layer){
  const {line,base}=layer,X=tile.col*tileSize,Z=tile.row*tileSize
  const contains=(x:number,z:number,edge=0)=>
    x+width/2>=X-edge&&x+width/2<X+tileSize+edge&&z+depth/2>=Z-edge&&z+depth/2<Z+tileSize+edge
  const lines=circuits.filter(c=>!line||line===c.id)
  const notes:Note[]=[]
  // Reserve the two railheads even where they belong to another storey.
  // On the base drawing the feet and feeder centres take priority.
  const avoid:{x:number,z:number,w:number}[]=[]
  const reserve=(x:number,z:number,w:number)=>avoid.push({x:x+width/2-X,z:z+depth/2-Z,w})
  const add=(p:Pose,id:string,color:string,lead:number,major=true)=>{
    if(contains(p.x,p.z))notes.push({p,id,y:p.y,color,lead,major})
  }
  let plan=drawPath(contour,ink,.61)
  // The sub-roadbed ends at the decks, including a split deck across
  // the origin of the castle line. Keep a rail where the bed is absent.
  for(const {path:p,id,color,tunnel} of lines){
    if(!base){
      for(const u of routes[circuits.findIndex(c=>c.id===id)])if(contains(u.x,u.z,14))
        reserve(u.x,u.z,6.49)
      const intervals=spans.filter(b=>b.route.path===p).sort((a,b)=>a.from-b.from)
      for(const z of [-bedWidth/2,bedWidth/2]){
        let start=0
        for(const b of intervals){
          if(start<b.from)plan+=drawPath(trace(p,start,b.from,z),faint,.225,'3 1')
          start=b.to
        }
        plan+=drawPath(trace(p,start,p.length,z),faint,.225,'3 1')
      }
      for(const [a,b] of tunnel)plan+=drawPath(trace(p,a,b),color,.86,'1.6 2')
      for(const k of [-1,1])plan+=drawPath(trace(p,0,p.length,k*headCentre),ink,.55)
    }
    plan+=drawPath(trace(p),color,.265,base?'5 2':'')
    for(let s=0;s<p.length;s+=25){
      const u=p.at(s)
      if(!contains(u.x,u.z,15))continue
      const h=s%100===0?7:2
      plan+=`<g transform="${pose(u)}">${rule(0,-h,0,h,color,s%100===0?.267:.166)}`
      if(s%100===0){
        plan+=`<path d="M-1.3 -1.2L1.3 0 -1.3 1.2Z" fill="${color}"/>`
        if(!base)add(u,id+' '+s,color,12,false)
      }
      plan+='</g>'
    }
    for(const cut of cuts){
      if(cut.line!==id)continue
      const p0=p.at(cut.start)
      if(!contains(p0.x,p0.z,13))continue
      const feeder=feeds.has(cut.id)
      if(!base){
        plan+=`<g transform="${pose(p0)}">${rule(0,-9,0,9,clay,.523)}`
        for(const d of [-headCentre,headCentre]){
          plan+=rect(-1.133,d-1.125,2.266,2.25,clay,feeder?clay:'white',.51)
        }
        plan+='</g>'
        add(p0,cut.id+(feeder?' *':''),clay,17)
      }else if(feeder){
        reserve(p0.x,p0.z,4)
        plan+=`<g transform="${pose(p0)}"><circle r="3.4" fill="none" stroke="${clay}" stroke-width=".4"/>${cross(0,0,4.578,clay)}</g>`
        add(p0,'W-'+cut.id,clay,15)
      }
    }
  }
  if(!base)for(const bed of beds){
    if(line&&line!==bed.line.id)continue
    const u=bed.line.path.at(bed.start)
    if(!contains(u.x,u.z,18))continue
    const c='#665289',d=bedWidth/2
    plan+=`<g transform="${pose(u)}">${rule(0,-d,0,d,c,.321,'2 1')}`
    for(const k of [-1,1])plan+=`<path fill="${c}" d="M1 ${k*11}h5l-5 ${k*3}Z"/>`
    plan+='</g>'
    add(u,bed.id,c,21)
  }
  if(!base)for(const [i,t] of tunnels.entries()){
    if(line&&t.route.id!==line)continue
    const u=t.route.path.at(t.s)
    if(!contains(u.x,u.z,37))continue
    plan+=`<g transform="${pose(u)}">${rule(0,-31,0,31,ink,.47,'2 1')}${rule(0,-31,t.sign*6,-31)}${rule(0,31,t.sign*6,31)}</g>`
    add(u,portalId(i),ink,25)
  }
  if(!base)for(const end of spanLimits){
    if(line&&line!==end.line.id)continue
    const u=end.line.path.at(end.s)
    if(!contains(u.x,u.z,23))continue
    const c='#875516'
    plan+=`<g transform="${pose(u)}">${rule(0,-17,0,17,c,.474)}`
    for(const d of [-1,1])plan+=`<path fill="${c}" d="M0 ${d*14}h${end.sign*6}l${-end.sign*6} ${d*4}Z"/>`
    plan+='</g>'
    add(u,end.id,c,24)
  }
  if(base)for(const {span,supports} of bridgePlans){
    if(line&&span.route.id!==line)continue
    for(const pier of supports){
      const {foot:[x,,z],yaw:a,width:w,length:h,id}=pier
      if(!contains(x,z,20))continue
      const p={x,z,y:postHeight(pier),a},color='#875516'
      for(let u=-w/2+4;u<w/2;u+=5)reserve(x-Math.sin(a)*u,z+Math.cos(a)*u,h/2+1)
      plan+=`<g transform="${pose(p)}">${rect(-h/2,-w/2,h,w,color,'none',.465)}${cross(0,0,3,color)}
        ${rule(-h/2,-w/2,h/2,w/2,color,.23)}${rule(-h/2,w/2,h/2,-w/2,color,.23)}</g>`
      add(p,id,color,22)
    }
  }
  if(base)for(const r of frames){
    if(line&&r.line.id!==line)continue
    const color=r.line.color
    for(const [k,[x,y,z]] of r.feet.entries()){
      if(!contains(x,z,27))continue
      const p:Pose={x,y,z,a:r.yaw}
      for(let u=-12;u<=12;u+=6)reserve(x-Math.sin(r.yaw)*u,z+Math.cos(r.yaw)*u,10.92)
      plan+=`<g transform="${pose(p)}">${rect(-thick/2,-17,thick,34,color,'none',.4)}${cross(0,0,6,ink)}
        ${rule(0,-17,0,17,color,.127,'2 2')}${rule(-thick/2,0,thick/2,0,color,.127,'2 2')}</g>`
      add({...p,y:r.post},r.id+(r.feet.length>1?String.fromCharCode(97+k):''),color,23.5)
    }
  }
  const tags:{x:number,z:number,w:number,id:string,blocked:boolean}[]=[]
  let lettering=''
  for(const {id,p,color,lead,major} of notes.sort((a,b)=>Number(b.major)-Number(a.major))){
    // Prefer either shoulder of the track. If a joint lies at the page
    // edge, lead its label back into the same quadrant of the grid.
    const x=p.x+width/2-X,z=p.z+depth/2-Z,w=id.length*1.962+2.8
    let best=Infinity,cx=x,cz=z,blocked=false
    for(const h of [lead,lead+5,lead+11,lead+22,lead+35])for(const delta of [0,.35,-.35,.7,-.7,1.02,-1.02,1.39,-1.39])for(const sign of [1,-1]){
      const u=clamp(x-Math.sin(p.a+delta)*sign*h,2+w/2,tileSize-2-w/2)
      const v=clamp(z+Math.cos(p.a+delta)*sign*h,4,tileSize-4)
      const dist=Math.abs((v-z)*Math.cos(p.a)-(u-x)*Math.sin(p.a))
      let cost=Math.max(0,lead-dist)*2+h+Math.abs(delta)*2
      if(cost>=best)continue
      const overlap=tags.some(q=>Math.abs(q.z-v)<6&&Math.abs(q.x-u)<(w+q.w)/2+1)
      const covered=avoid.some(q=>{
        const dx=Math.max(0,Math.abs(u-q.x)-w/2),dz=Math.max(0,Math.abs(v-q.z)-2.7)
        return dx*dx+dz*dz<q.w*q.w
      })
      cost+=(overlap?2400:0)+(covered?800:0)
      if(cost<best){best=cost;cx=u;cz=v;blocked=overlap||covered}
    }
    tags.push({x:cx,z:cz,w,id,blocked})
    if(major||Math.hypot(cx-x,cz-z)>lead+5||Math.abs((cz-z)*Math.sin(p.a)+(cx-x)*Math.cos(p.a))>5.1)
      plan+=rule(x+X,z+Z,cx+X,cz+Z,color,major?.184:.122)
    lettering+=rect(cx+X-w/2,cz+Z-2.46,w,4.92,major?color:'none','#fffffff5',.185)
    lettering+=text(cx+X,cz+Z+1.101,id,3.086,color,major?700:500,'middle')
  }
  return {plan:plan+lettering,notes,tags}
}

// The 381 mm square is split into four 190.5 mm quadrants, leaving a
// border on A4. Axis ticks, trim marks and a 100 mm test rule are vectors.
export function a4(tile:Tile,layer:Layer,l:Lang=0){
  const {base,line}=layer,{col,row}=tile,X=col*tileSize,Z=row*tileSize
  const {plan,notes}=panel(tile,layer)
  const t=(k:keyof typeof labels)=>tr(labels[k],l)
  const id=tileName(tile),mask='map'+id+(base?'feet':'rails')+line
  const left=9.75,right=left+tileSize
  const data=(x:number)=>n(x).toFixed(1)
  const scroll=(s:string,y:number)=>
    `<text x="209" y="${y}" font-size="3.06" fill="${ink}"${s.length>42?' textLength="76" lengthAdjust="spacingAndGlyphs"':''}>${s}</text>`
  let page=`<defs><clipPath id="${mask}"><rect x="8.4" y="8.4" width="193.2" height="193.2"/></clipPath></defs>
    <g clip-path="url(#${mask})"><g transform="translate(${n(left-X)} ${n(left-Z)})">${plan}</g></g>`
  page+=rect(left,left,tileSize,tileSize,faint,'none',.125)
  for(const x of [left,right])for(const z of [left,right])page+=cross(x,z,3.16,ink)
  for(const u of [tileSize*.25,tileSize*.5,tileSize*.75]){
    for(const x of [left,right]){
      page+=cross(x,left+u,1.728,faint)+cross(left+u,x,1.728,faint)
    }
  }
  page+=rule(205,left,205,right,faint,.27)
  page+=text(209,14,'F A L K E N T A L     /     N° 02',3.19,ink,700)
  page+=text(209,24,id,8.2,clay,700)+text(286,23.6,(line||'ABCD')+'   ·   1∶1',4.97,ink,700,'end')
  page+=rule(209,27,286,27,ink,.493)
  page+=text(209,32.856,t(base?'feet':'plan'),3.907,ink,700)+text(286,32.856,'A4   ·   100%',3.37,ink,500,'end')
  page+=`<g transform="translate(209 36) scale(${77/width})">${smallMap(tile,layer)}</g>`
  page+=text(209,80,'X   '+data(X)+' – '+data(X+tileSize),3.02,ink,700)
  page+=text(286,80,'Z   '+data(Z)+' – '+data(Z+tileSize),3.02,ink,700,'end')
  page+=rect(209,82,77,6,ink,ink)
  const heading=base?'L mm':'Y mm'
  for(const [s,x] of [['ID',211],['X mm',247],['Z mm',266],[heading,284]] as const)page+=text(x,86.13,s,2.88,'#fff',600,s==='ID'?'start':'end')
  for(const [i,{id,p,y,color}] of notes.entries()){
    const pitch=Math.min(5.163,54.6/notes.length),v=92.645+i*pitch
    if(i%2)page+=rect(209,v-4.039,77,pitch-.01,'none','#f1f3ed')
    page+=text(211,v,id,3.027,color,700)
    for(const [s,x] of [[data(p.x+width/2),247],[data(p.z+depth/2),266],[id.startsWith('W-')?'—':data(y),284]] as const)
      page+=text(x,v,s,3.027,ink,500,'end')
  }
  page+=rule(209,147.6,286,147.6,ink,.361)
  page+=text(209,153,base?'W   ·   Atlas 2539      /      Y '+sole+' mm':'*   Atlas 2539      /      9 mm    ·    Code 80',3.179,clay,700)
  page+=scroll(t('origin'),159)+scroll(t(base?'holes':'rails'),164.1)
  page+=scroll(t('horizontal'),169.2)+scroll(t('scale'),174.3)
  page+=text(209,184,base?'R   18 × 34 mm   ·   S   CSV   ·   L ↓':'s   →',2.84,ink,600)
  if(base)page+=text(286,184,'Z +    ↓      X +    →',3,ink,500,'end')
  else for(let i=0;i<=2;i++){
    const xx=225+i*25
    page+=text(xx,184,String(i*25),3.094,ink,600,'middle')+rule(xx,185.571,xx,188.43,ink,.245)
  }
  page+=rule(base?209:225,187,base?286:275,187)
  page+=text(209,193,'1∶1    /    A4    •    297 × 210 mm',3.77,ink,600)
  page+=text(209,199,'3048 × 1524 mm     /     '+blockName(tile)+'    ·    '+(1+col%2+2*(row%2))+' / 4',3.125)
  page+=rule(54,202.62,154,202.62,ink,.244)+rule(7.437,54,7.437,154,ink,.244)
  for(let i=0;i<=10;i++){
    const k=i===0||i===10?1.52:i%5===0?1.167:.689
    page+=rule(54+10*i,202.62-k,54+10*i,202.62+k)
    page+=rule(7.437-k,54+10*i,7.437+k,54+10*i)
  }
  page+=text(157,203.3,'100 mm',2.79,ink,700)
  page+=text(44,203.3,id,2.91,clay,700,'end')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm" font-family="Arial, Microsoft JhengHei, sans-serif" role="img" aria-label="Falkental ${id} · 1∶1"><rect width="297" height="210" fill="#fff"/>${page}</svg>`
}

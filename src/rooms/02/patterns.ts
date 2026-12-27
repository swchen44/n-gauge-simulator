import {deg,type Bilingual} from '../../core/geometry.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {beds,type Bed} from './beds.ts'
import {bedThick,bedWidth,panelStock} from './risers.ts'
import {flatten} from './roadbed.ts'
import {tileName,tileAt,labels,sheetInk} from './template.ts'
import {headings} from './schedule.ts'

const red='#a93b28',ink=sheetInk,purple='#665289',quiet='#61736f'
const mm=(x:number)=>+x.toFixed(3)
const phrase=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const text=(x:number,y:number,value:string,size=3.4,color=ink,anchor='start',weight=500)=>
  `<text x="${mm(x)}" y="${mm(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${phrase(value)}</text>`
const path=(d:string,color:string,w:number,dash='')=>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"${dash?' stroke-dasharray="'+dash+'"':''}/>`
const box=(x:number,y:number,w:number,h:number,fill:string,c=ink,sw=.25)=>
  `<rect x="${mm(x)}" y="${mm(y)}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`
const points=(a:{x:number,z:number}[])=>a.map(({x,z})=>mm(x)+' '+mm(z)).join('L')
const scale=(x:number,z:number,rotate=false)=>{
  let d='M0 0h100'
  for(let i=0;i<=10;i++){
    const h=i%5?.85:1.78
    d+=`M${10*i} ${-h}v${2*h}`
  }
  return `<g transform="translate(${x} ${z}) rotate(${rotate?-90:0})">${path(d,ink,.24)}${text(50,-2.55,'100 mm',3.03,ink,'middle')}</g>`
}
const svg=(w:number,h:number,id:string,inside:string)=>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}" font-family="Arial, Microsoft JhengHei, sans-serif" role="img" aria-label="Falkental · ${id} · 1∶1"><rect width="${w}" height="${h}" fill="white"/>${inside}</svg>`

export const drafting={text,box,path,scale,svg}

// Purple crosshair = support centre. Its bar follows the cantilever,
// which can be skew to the rail. A feed ring locates a centre only.
export const key:Record<string,Bilingual>={
  pick:['點毛料選路基段','Pick a blank on the sheet'],
  print:['印整段','Print full strip'],
  here:['看安裝位置','Show installation'],
  sign:['R 支架　S 橋端　W 供電中心，孔徑另量','R riser   S bridge end   W feed centre. Check hole size.'],
  outline:['實線裁切，虛線對準軌道中心。','Cut the solid outline. Align the dashed centreline.'],
  test:['坡道為估算，保留修整空間。','Allow for a trial fit on grades.']
}

export function strip(q:Bed){
  const {axis,rim,width,height,spots}=flatten(q)
  if(width!==q.width||height!==q.height)throw Error('Refresh cutting pattern '+q.id)
  let s=box(0,0,width,height,'none','#9aa39f',.14)
    +path('M'+points(rim)+'Z',ink,.31)
    +path('M'+points(axis),quiet,.21,'7 1.4 1.6 1.4')
  for(const {x,z,a,id,skew} of spots){
    const feed=id.startsWith('W'),end=id===q.b,k=end?-1:1
    s+=`<g transform="translate(${mm(x)} ${mm(z)}) rotate(${mm(a/deg)})">`
    if(feed){
      s+=`<circle r="3.4" fill="none" stroke="${red}" stroke-width=".39"/>`
        +path('M-4 0h8M0 -4v8',red,.27)+text(0,9.4,id,3.1,red,'middle',700)
    }else{
      if(id!==q.a&&!end)s+=`<g transform="rotate(${mm(skew/deg)})">${path('M0 -12v24',purple,.34,'1 1')}</g>`
      s+=path(`M0 0h${k*2.3}M0 -1.55v3.1`,purple,.38)
        +text(k*3.1,-4.36,id,3.25,purple,end?'end':'start',700)
    }
    s+='</g>'
  }
  // Same location as the pencil mark on the underside.
  const mid=axis[Math.round((axis.length-1)*q.stamp/q.span)]
  s+=`<g transform="translate(${mm(mid.x)} ${mm(mid.z)}) rotate(${mm(mid.a/deg)})">`
    +text(-2.5,9.6,q.id,5.5,q.line.color,'middle',700)
    +path('M7.3 7.6h8m-2.35 -1.64l2.35 1.64 -2.35 1.64',q.line.color,.54)+'</g>'
  return s
}

export const stockSize=[panelStock.width,panelStock.height,bedThick].join(' × ')+' mm'
const fullWidth=255
export const pageCount=(q:Bed)=>Math.ceil(q.width/fullWidth)
export const stockUse=beds.reduce((v,q)=>v+q.area,0)
export const occupied=Math.max(...beds.map(q=>q.z+q.height))

// Pickable cutting diagram. The click targets include the full
// rectangles, so a narrow strip remains selectable on touch screens.
export function panelMap(active:Bed){
  return beds.map(q=>`<g data-blank="${q.id}"><title>${q.id} · ${q.width} × ${q.height} mm</title>`+
    box(q.x,q.z,q.width,q.height,q===active?'#e0a14a':q.line.color,'#fff',3)+'</g>').join('')
}

export function stockSVG(l:Lang=0){
  const {width:w,height:h}=panelStock
  const t=(k:string)=>tr(headings[k],l)
  const outlines=beds.map(q=>`<g id="${q.id}" transform="translate(${q.x} ${q.z})">${strip(q)}</g>`).join('')
  const y=occupied+44
  let keyline=text(12,y,'FALKENTAL   /   02      '+t('sheets')+'      ·      1∶1      /      '+stockSize,16,ink,'start',700)
  keyline+=text(w-12,y,beds.length+'   ·   '+mm(stockUse)+' m²      /      '+panelStock.sku,16,red,'end',600)
  keyline+=scale(12,y+26)+scale(28,y+157,true)
  keyline+=text(156,y+26,tr(key.sign,l),9.8,purple)
    +text(156,y+47,tr(key.outline,l)+'     '+tr(key.test,l),9.8,ink)
    +text(156,y+68,t('bedNote'),8.28,quiet)
  // Keep a clear area in the sheet index for notes and offcut planning.
  for(let i=0;i<beds.length;i++){
    const q=beds[i],x=42+Math.floor(i/16)*602,v=y+111+i%16*18
    if(i%16===0)keyline+=text(x,v-16,'ID      /      X, Z        ·      '+t('blankSize')+' mm       /       '+t('start')+' → '+t('end'),8.45,ink,'start',700)
    keyline+=text(x,v,q.id,10,q.line.color,'start',700)+text(x+64,v,q.x+', '+q.z,9,quiet)+text(x+188,v,q.width+' × '+q.height,9)
      +text(x+304,v,q.a+' → '+q.b,9,ink)
      +text(x+506,v,mm(q.length)+' mm',8.71,quiet,'end')
  }
  return svg(w,h,'5190648',outlines+keyline)
}

export function stripA4(q:Bed,index:number,l:Lang=0){
  const pages=pageCount(q),x=(q.width-pages*fullWidth)/2+index*fullWidth
  if(index<0||index>=pages)throw Error(q.id+' page '+index)
  const l0=21,r0=l0+fullWidth,t0=33,b0=165,cy=(t0+b0-q.height)/2
  const t=(k:string)=>tr(headings[k],l)
  const mask=q.id+'p'+index
  const u=q.line.path.at(q.start),tile=tileName(tileAt(u.x,u.z))
  const black=q.line.color
  let out=text(10,12,'F A L K E N T A L      /      N° 02',3.1,ink,'start',700)
    +text(91,12,t('sheets')+'   /   '+t('start')+'   '+tile,3.52,ink)
    +text(287,12,'1∶1    ·    A4    /    100%',3.62,ink,'end',700)
    +text(10,23.8,q.id,8.2,black,'start',700)
    +text(51,23.8,q.a+'   →   '+q.b,5.16,purple,'start',700)
    +text(117,23.8,t('centre')+'    '+mm(q.length)+' mm',4.22,ink,'start',600)
    +text(287,23.8,'A4     '+(index+1)+' / '+pages,5.76,red,'end',700)
    +path('M10 27H287',ink,.4)
  out+=`<defs><clipPath id="${mask}"><rect x="14" y="31" width="269" height="136"/></clipPath></defs>
    <g clip-path="url(#${mask})"><g transform="translate(${mm(l0-x)} ${mm(cy)})">${strip(q)}</g></g>`
  for(const u of [l0,r0]){
    out+=path(`M${u} ${t0}V${b0}`,'#a8b2a9',.155,'2 1.2')
    for(const z of [t0,b0])out+=path(`M${u-3.5} ${z}h7M${u} ${z-3.5}v7`,ink,.27)
  }
  out+=scale(13.5,149,true)+scale(176,198)
  const adj=(v:number)=>v>0&&v<=pages?q.id+'   /   '+v:''
  out+=text(l0+6,t0+1.12,adj(index),3.22,red)+text(r0-6,t0+1.12,adj(index+2),3.22,red,'end')
  out+=path('M10 171H287',ink,.364)
    +text(10,177,t('blankSize')+'    '+[q.width,q.height,bedThick].join(' × ')+' mm',3.5,ink,'start',700)
    +text(132,177,t('onStock')+'    X '+q.x+'    Z '+q.z+' mm',3.5,ink,'start',700)
    +text(287,177,bedWidth+' × '+bedThick+' mm   /   '+panelStock.sku,3.62,red,'end',700)
    +text(10,184,tr(key.sign,l),3.15,purple)
    +text(10,190.3,tr(key.outline,l)+'   '+tr(key.test,l),3.1,ink)
    +text(10,198,tr(labels.scale,l),3.25,quiet)
  const supports=q.near.map(f=>f.id).join('   ')
  out+=text(287,184,supports,3.01,quiet,'end',500)
  return svg(297,210,mask,out)
}

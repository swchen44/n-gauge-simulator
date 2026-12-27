import {type Bilingual,type V3} from '../../core/geometry.ts'
import {type Lang,tr} from '../../i18n/index.ts'
import {csv} from '../../core/purchase.ts'
import {headings} from './schedule.ts'
import {timberBySite,timberCut,lindenStock,type Bent,type Member,type BridgeWood} from './carpentry.ts'
import {linden,lindenLength,trim,blade} from './linden.ts'
import {drafting} from './patterns.ts'
import {sheetInk,tileName,tileAt} from './template.ts'
import {width,depth} from './tracks.ts'

export const lumber:Record<string,Bilingual>={
  drawing:['排架原寸圖','Bent template'],table:['木棧橋分料表','Trestle cutting list'],
  series:['印這座橋','Print this bridge'],up:['從起點看','From the start'],down:['從終點看','From the end'],
  net:['淨長','Net'],stock:['支號','Stick'],cut:['切割起點','Cut from'],id:['零件編號','Member ID'],
  cap:['頂梁','Cap'],sill:['底梁','Sill'],post:['立柱','Post'],brace:['橫斜撐','Bent brace'],
  tie:['繫條','Tie'],girt:['側梁','Girt'],wall:['側斜撐','Wall brace'],packer:['墊塊','Spacer'],
  stringer:['縱梁','Stringer'],edge:['邊梁','Edge beam'],walk:['步道板','Walkway board'],
  use:['用途','Use'],section:['截面','Section'],strip:['椴木條','Limewood'],
  notes:['加工與備註','Fabrication and notes'],
  rough:['預切長','Blank'],
  printAt:['橫向 A4，列印比例 100%，關閉符合頁面。','Print landscape A4 at 100%. Turn off fit to page.'],
  note:['淨長量兩端面中心。立柱端面切平，對準紙樣，試裝後修整。','Measure between end centres. Level the ends of the posts. Dry-fit against the template before trimming.'],
  saw:['每端預留 0.5 mm，進位至半毫米。兩段間另留 0.5 mm 鋸耗。','Allow 0.5 mm at each end. Round up to 0.5 mm. Leave another 0.5 mm for each saw cut.']
}
const txt=(k:string,l:Lang)=>tr(lumber[k]??headings[k],l)
const round=(v:number)=>+v.toFixed(4)
const coords=([x,y,z]:V3)=>[round(x+width/2),round(z+depth/2),round(y)]
export function lindenCSV(l:Lang=0){
  const t=(k:string)=>txt(k,l)
  const top=['SKU',t('section')+' mm',t('stock'),'L mm',t('id'),'ID',t('use'),'A4',
    t('cut')+' mm',t('end')+' mm',t('blank')+' mm',t('net')+' mm',t('kerf')+' mm',t('remnant')+' mm',
    'X1 mm','Z1 mm','Y1 mm','X2 mm','Z2 mm','Y2 mm','+ mm × 2',t('notes')]
  const cuts=lindenStock.flatMap(({sku,id,left,cuts})=>cuts.map(({part:q,start,end},i)=>{
    const [x,,z]=q.a
    return [sku,linden[sku].join(' × '),id,lindenLength,q.id,q.site,t(q.use),tileName(tileAt(x,z)),start,end,
      q.blank,round(q.length),blade,i+1===cuts.length?left:'',...coords(q.a),...coords(q.b),trim,t('saw')+' '+t('note')]
  }))
  return csv([top,...cuts])
}

const {text,box,path,scale,svg}=drafting
const ink=sheetInk,rust='#a44020',leaf='#3c7771',grey='#61736d',sky='#edf4ef',gold='#a17b38'
const code=(m:Member)=>m.id.slice(-2)
const number=(x:number)=>x.toFixed(2)
const rule=(x:number,y:number,x1:number,y1:number,color=grey,size=.18,dash='')=>
  path(`M${x} ${y}L${x1} ${y1}`,color,size,dash)

// Look along the track from the first abutment, or back from the last.
// The reverse drawing mirrors both the foot positions and the bracing.
function face(q:Bent,side:1|-1){
  let art=rule(-22,0,22,0,grey,.19,'1 .78')+rule(0,-1,0,q.depth+5,grey,.15,'2 .9')
  for(const d of [-1,1])art+=box(d*4.775-.336,0,.671,2.08,'#536660',ink,.081)
  art+=box(-9.7,2.08,19.4,2.1,'#e8e1ce',grey,.114)
  for(const c of [-5.814,-3.743,3.743,5.814])art+=box(c-1,4.18,2,4,'#edecde',grey,.088)
  for(const m of q.members){
    if(m.side&&m.side!==side)continue
    const [[w1,y1],[w2,y2]]=m.front!,x1=-side*w1,x2=-side*w2
    const dx=x2-x1,dy=y2-y1
    const tone=m.use==='brace'?rust:m.use==='post'?leaf:ink
    const half=linden[m.sku][1]*.5
    const bar=(x:number,y:number,s:number)=>{
      const u=m.use==='post'?x+s*half*m.length/dy:x+s*half*dy/m.length
      const v=m.use==='post'?y:y-s*half*dx/m.length
      return round(u)+' '+round(v)
    }
    const outline=[bar(x1,y1,1),bar(x2,y2,1),bar(x2,y2,-1),bar(x1,y1,-1)]
    art+=`<path d="M${outline.join('L')}Z" stroke="${tone}" stroke-width=".167" fill="${m.side?'#f8eccc':'#ebf1ea'}"/>`
    art+=rule(x1,y1,x2,y2,tone,.105,'1 .587')
    for(const [x,y] of [[x1,y1],[x2,y2]])art+=`<circle cx="${x}" cy="${y}" r=".219" fill="${tone}"/>`
    if(!m.side&&m.use!=='post'){
      art+=text(23.421,y1+.85,code(m),2.45,tone,'middle',700)
      art+=rule(Math.abs(x1)+.62,y1,21.29,y1,tone,.14)
    }
    if(m.side&&side===m.side){
      const v=y1+.672*dy,u=x1+.672*dx
      art+=text(-24,v+.88,code(m),2.44,tone,'middle',700)
      art+=rule(-21.834,v,m.use==='tie'?Math.min(x1,x2)-.61:u-.434,v,tone,.14)
    }
    if(m.use==='post'){
      art+=text(x2,y2+7.29,code(m),2.315,tone,'middle',700)
      art+=rule(x2,y2+3.32,x2,y2+4.807,tone,.14)
    }
  }
  return art
}

export function bentProfile(b:BridgeWood,active:Bent,interactive=false){
  const n=b.bents.length+1,w=106/n
  let s=box(0,0,106,22,'#fcfbf4','none',0)+rule(0,1,106,1,ink,.333)
  for(const q of b.bents){
    const x=q.index*w,h=q.depth*.164
    const col=q===active?rust:grey
    const p=box(x-.332,1,.664,h,col,col,.12)+rule(x-.423*w,1+h,x+.423*w,1+h,col,.34)
    s+=interactive?`<g data-stand="${q.site}">${p}${box(x-w*.5,0,w,22,'transparent','none',0)}</g>`:p
    if(q===active)s+=`<path d="M${x-1.22} ${2.449+h} h2.44 l-1.22 -1.069Z" fill="${rust}"/>`
  }
  return s
}

export function bentA4(q:Bent,l:Lang=0){
  const b=timberBySite.get(q.site)!,t=(k:string)=>txt(k,l)
  const p=q.p,codePrefix=b.id+'-T'+String(q.index).padStart(2,'0')
  const x=number(p.x+width/2),y=number(p.y),z=number(p.z+depth/2)
  const plate=tileName(tileAt(p.x,p.z))
  let a=box(9,9,279,13,ink,ink,.15)+text(13,17.914,'F A L K E N T A L    /    02',3.853,'#f0d395','start',700)
    +text(87,18.012,t('drawing'),5.468,'white','start',700)+text(284,18.174,q.site,7.109,'white','end',700)
    +text(10,28.27,`${b.plan.span.id}   /   ${b.plan.span.route.id}    ·    ${q.index} / ${b.bents.length}`,3.764,ink,'start',700)
    +text(123,28.27,'A4   '+plate,3.421,rust,'end',700)
    +text(134,28.27,`X  ${x}      Z  ${z}      Y  ${y}   mm`,3.764)
    +text(287,28.27,'N     /     1∶1      ·      mm',3.791,leaf,'end',700)
    +rule(9,31.26,288,31.26)
  for(const d of [-1,1] as const){
    const u=d<0?36.33:93.81
    a+=text(u,37.627,t(d<0?'up':'down'),3.642,ink,'middle',700)
    a+=`<g transform="translate(${u} 42.55)">${face(q,d)}</g>`
  }
  // Use the space under shorter frames for full-size blank gauges.
  // The coloured net bar ends at the centre of each eventual cut face.
  if(q.depth<77){
    const v=57.17+q.depth
    a+=rule(9,v,119,v,grey,.14)
      +text(10,v+4.662,t('blank')+'    1∶1    ·    '+t('net'),3.317,leaf,'start',600)
    const max=v+11+q.members.length*4.125<165?q.members.length:6
    for(const [i,m] of q.members.slice(0,max).entries()){
      const cy=v+9+i*4.125,w=linden[m.sku][1]
      a+=text(11,cy+.847,code(m),2.674,ink,'start',600)
        +box(18,cy-w/2,m.blank,w,sky,grey,.137)
        +rule(18+trim,cy,18+trim+m.length,cy,leaf,.341)
        +text(117,cy+.859,number(m.length)+' / '+m.blank.toFixed(1),2.617,ink,'end')
    }
  }
  a+=scale(124.742,147.065,true)
    +rule(9,166.253,127,166.253)+text(10,171.49,`${b.plan.span.id}    →    ${q.site}`,3.048,ink,'start',700)
    +text(118,171.49,'01    →    '+b.bents.length,2.896,grey,'end')
    +`<g transform="translate(12 173)">${bentProfile(b,q)}</g>`
  a+=box(132,34.01,156,7.28,ink,ink,.08)
  for(const [j,[u,label]] of ([
    [134,codePrefix],[155,'SKU'],[177,t('section')],[205,t('net')],[227,t('rough')],[248,t('stock')],[284,t('cut')]
  ] as const).entries())a+=text(u,38.95,label,2.845,'white',j>=3?'end':'start',600)
  let ay=41.29
  for(const [j,m] of q.members.entries()){
    const cut=timberCut.get(m.id)!
    a+=box(132,ay,156,5.808,j%2?sky:'white','none',0)
    const yy=ay+4.126
    a+=text(134,yy,code(m),3.348,ink,'start',700)
      +(m.side?text(144,yy,m.side===-1?'→':'←',3.253,rust,'start',700):'')
      +text(155,yy,m.sku,3.066)
      +text(177,yy,linden[m.sku].join('×'),3.074)
      +text(205,yy,number(m.length),3.151,ink,'end',600)
      +text(227,yy,m.blank.toFixed(1),3.151,leaf,'end',600)
      +text(248,yy,'#'+cut.stick,3.13,rust,'end',600)
      +text(284,yy,cut.start.toFixed(1),3.13,ink,'end')
    ay+=5.808
  }
  a+=rule(132,ay,288,ay,grey,.239)
    +text(132,165.37,'→  '+t('up')+'       ←  '+t('down'),3.083,rust,'start',700)
    +text(287,165.37,t('sill')+'    ↓ '+number(q.depth)+' mm',3.022,leaf,'end',700)
    +rule(132,169.01,288,169.01,grey,.239)
  for(const [j,value] of [t('note'),t('saw')].entries()){
    const length=[...value].reduce((n,ch)=>n+(ch.charCodeAt(0)>0x2500?1:.548),0)
    a+=text(132,174.344+j*6.247,value,Math.min(3.126,147/length))
  }
  a+=scale(134,195.48)+text(287,196.157,'A4    /    100 %',3.535,rust,'end',700)
  return svg(297,210,q.site,a)
}

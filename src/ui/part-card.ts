import { codeOf,tr } from '../i18n/index.ts'
import qrCode from 'qrcode-generator'
import { availability,categories,idOf,regions,type Row,type Lang } from '../core/bill.ts'
import type { Installation,Layout } from '../core/types.ts'
import { onWall,square,zone,squares,TableGrid } from '../core/locations.ts'
import { readable,type Cupboard } from '../core/purchase.ts'
import { uses } from '../rooms/01/uses.ts'
import type { Example } from '../rooms/01/finishes.ts'
import { icon } from './marks.ts'
import { cableLines } from './cables.ts'
import { messages,counter,type Key } from './text.ts'

const pine='#153c34',ink='#163a32',copper='#9a4827',muted='#506761',cream='#fbf8ef',gold='#f1ce8e'
const font='"Segoe UI", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif'
type Canvas=CanvasRenderingContext2D

function words(g:Canvas,x:number,y:number,text:string,size:number,color=ink,width=1100,weight=600,align:CanvasTextAlign='left'){
  g.font=weight+' '+size+'px '+font
  g.fillStyle=color
  g.textAlign=align;g.textBaseline='middle'
  g.fillText(text,x,y,width)
}
function lines(g:Canvas,x:number,y:number,text:string,width:number,height:number,size:number){
  const pieces=text.match(/[\w.,\-+()°×]+\s*|./gu)??[]
  let list:string[]=[]
  for(;;){
    list=['']
    g.font='500 '+size+'px '+font
    for(const piece of pieces){
      if(g.measureText(list.at(-1)+piece).width>width)list.push(piece.trimStart())
      else list[list.length-1]+=piece
    }
    if((list.length-1)*size*1.36<=height||size<=16)break
    size--
  }
  for(let i=0;i<list.length;i++)words(g,x,y+i*size*1.36,list[i],size,muted,width,500)
}
function box(g:Canvas,x:number,y:number,w:number,h:number,color:string){
  g.fillStyle=color;g.fillRect(x,y,w,h)
}
function qr(g:Canvas,x:number,y:number,caption:string,link:string){
  if(!link)return
  const code=qrCode(0,'M')
  code.addData(new URL(link).href);code.make()
  const n=code.getModuleCount(),u=Math.floor(222/(n+8)),pad=Math.floor((222-u*n)*.5)
  box(g,x,y,222,222,'#fff')
  g.fillStyle='#0b241e'
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(code.isDark(i,j))
    g.fillRect(x+pad+j*u,y+pad+i*u,u,u)
  words(g,x+111,y+244,caption,23,ink,222,600,'center')
}

function drawing(g:Canvas,layout:Layout,locations:Installation[],item:Installation){
  const [w,,d]=layout.table,scale=1030/w
  const left=85,top=690
  g.save()
  g.translate(left,top)
  const xy=(p:Installation)=>[(p.pos[0]+w/2)*scale,(p.pos[2]+d/2)*scale]
  box(g,0,0,w*scale,d*scale,'#e9eadc')
  const [x,y]=xy(item)
  const {cols,rows,step:mm}=new TableGrid(layout.table),step=mm*scale
  const onTable=!onWall(item)
  if(onTable)box(g,Math.max(0,Math.min(cols-1,Math.floor(x/step)))*step,Math.max(0,Math.min(rows-1,Math.floor(y/step)))*step,step,step,'#f6d593')
  if(layout.outline){
    g.beginPath()
    for(const [x,z] of layout.outline)g.lineTo((x+w/2)*scale,(z+d/2)*scale)
    g.closePath();g.strokeStyle=muted;g.lineWidth=2;g.stroke()
  }
  for(const route of layout.circuits){
    for(const path of [route.path,route.siding?.path]){
      if(!path)continue
      g.beginPath()
      for(const p of path.samples(12))g.lineTo((p.x+w/2)*scale,(p.z+d/2)*scale)
      g.strokeStyle='#a2aea2';g.lineWidth=4;g.stroke()
    }
    const p=route.path.at(route.stop.s)
    g.save();g.translate((p.x+w/2)*scale,(p.z+d/2)*scale);g.rotate(p.a)
    const length=route.stop.length*scale
    box(g,-length/2,-6,length,12,'#8c9b91')
    g.restore()
  }
  g.strokeStyle='#71867889';g.lineWidth=1.7
  for(let i=0;i<=cols;i++){
    const x=i*step
    if(i<cols)words(g,x+step/2,-23,String.fromCharCode(65+i),22,muted,step,700,'center')
    g.beginPath();g.moveTo(x,0);g.lineTo(x,d*scale);g.stroke()
  }
  for(let j=0;j<=rows;j++){
    const z=j*step
    if(j<rows)words(g,-25,z+step/2,String(j+1),22,muted,30,700,'center')
    g.beginPath();g.moveTo(0,z);g.lineTo(w*scale,z);g.stroke()
  }
  if(!onTable){
    box(g,x-item.size[0]*scale/2,-3,item.size[0]*scale,6,copper)
    g.restore()
    return
  }
  cableLines(g,layout,locations,item,([x,,z])=>[(x+w/2)*scale,(z+d/2)*scale],1.86)
  if(locations.length>140){
    for(const [name,ids] of squares(locations,w,d)){
      const x=(name.charCodeAt(0)-64.5)*step,y=(Number(name.slice(1))-.5)*step
      words(g,x,y,String(ids.length),32,pine,step-24,700,'center')
    }
  }else{
    for(const p of locations){
      const [u,v]=xy(p)
      g.fillStyle=copper;g.beginPath();g.arc(u,v,5.5,0,Math.PI*2);g.fill()
    }
  }
  g.beginPath();g.arc(x,y,13,0,Math.PI*2)
  g.strokeStyle='#fff';g.lineWidth=10;g.stroke()
  g.strokeStyle=pine;g.lineWidth=6;g.stroke()
  g.restore()
}

// The card freezes reference points at the moment of the click. Reading a
// shop link or setting a figure down should not require stopping a train.
export async function partCard(layout:Layout,row:Row,index:number,photo:string,stock:Cupboard,l:Lang){
  const places=row.locations.map(it=>({...it,pos:[...it.pos] as Installation['pos']}))
  const item=places[index],p=row.product
  const {owned,loose,buy:remaining}=stock.plan(row)
  const extra=readable(loose,p.unit,l)
  const t=(key:Key)=>tr(messages[key],l)
  const preview=new Image()
  preview.src=photo
  await preview.decode()
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=1698
  const g=canvas.getContext('2d')!
  box(g,0,0,1200,1698,cream)
  box(g,0,0,1200,119,pine)
  box(g,0,118,1200,6,'#bd8a42')
  words(g,63,41,tr(layout.title,l),25,gold,720,600)
  words(g,63,83,t('partCard')+'   /   '+tr(categories[p.cat],l),33,cream,780,700)
  words(g,1135,64,'N  '+layout.id+'    ·    1 : '+layout.scale,32,gold,360,600,'right')
  g.drawImage(preview,64,156,381,238)
  words(g,485,182,p.maker+'   '+idOf(p),35,copper,647,700)
  words(g,485,244,tr(p.title,l),45,ink,647,700)
  const handmade=p.availability==='handmade'
  words(g,485,302,handmade?p.size:p.ja,26,muted,647,500)
  lines(g,485,351,tr(p.contents,l),647,42,27)
  const value=readable(row.used,p.unit,l)
  const amounts=[
    [t('used'),value.quantity+' '+value.unit],[t('packCount'),p.pack?String(row.packs):'–'],
    [t(loose?'packLoose':'availablePacks'),p.pack?String(owned)+(loose?' + '+extra.quantity+' '+extra.unit:''):'–'],
    [t('need'),p.pack?String(remaining)+' '+counter(l,'packages',remaining):t(handmade?'handmade':'existing')]
  ]
  for(const [i,[label,n]] of amounts.entries()){
    const x=64+i*270
    box(g,x,430,262,118,i===3?pine:'#e8e9dc')
    words(g,x+22,463,label,23,i===3?gold:muted,225)
    words(g,x+22,507,n,37,i===3?cream:ink,222,700)
  }
  lines(g,65,584,tr(p.intro??uses[p.sku]??p.note,l),1068,35,25)
  const label=(item as Example).example?t('examples'):places.length>140?t('areaCounts'):t('onPlan')
  words(g,64,641,label+'  ·  '+places.length+' '+counter(l,'positions',places.length),22,ink,610)
  const [w,,d]=layout.table
  words(g,1136,641,layout.id==='02'?w+' × '+d+' mm    /    381 mm':w/1000+' × '+d/1000+' m    /    '+t('halfMetre'),22,muted,495,500,'right')
  drawing(g,layout,places,item)
  words(g,65,1254,square(item,w,d)+'    '+zone(item,l,w,d)+'    /    '+item.key,30,ink,1065,700)
  const mm=(v:number)=>Number(v.toFixed(1))
  const [x,y,z]=item.pos
  words(g,65,1302,t('edgeLeft')+' '+mm(x+layout.table[0]/2)+' mm      '+t('edgeBack')+' '+mm(z+layout.table[2]/2)+' mm      Y '+mm(y)+' mm',25,muted,1064)
  box(g,64,1342,1072,2,'#c4c9b7')
  words(g,65,1392,tr(regions[p.region],l)+'    '+p.checked,26,muted,560)
  words(g,65,1446,tr(availability[p.availability],l),29,ink,560,700)
  if(p.estimated)words(g,65,1496,t('estimated'),26,copper,560,700)
  lines(g,65,1547,p.pack?t('supplyCheck'):t(handmade?'handmadeNote':'existsNote'),562,53,23)
  if(handmade)lines(g,666,1392,tr(p.note,l),470,196,25)
  qr(g,666,1362,t('source'),p.source)
  qr(g,914,1362,t('retail'),p.outlet)
  box(g,0,1639,1200,59,pine)
  words(g,600,1667,t('anchorNote'),22,cream,1090,500,'center')

  const dialog=document.createElement('dialog')
  dialog.id='fieldCard'
  dialog.setAttribute('aria-label',t('partCard'))
  dialog.innerHTML=`<header><b>${t('partCard')}</b>
    <a download="N-${layout.id}-${p.sku.replace(/[^a-z0-9-]/gi,'_')}-${codeOf(l)}.png">${icon('export',17)}${t('savePNG')}</a>
    <button aria-label="${t('close')}">${icon('close')}</button></header>
    <figure><img alt="" tabindex="0" role="button" aria-pressed="false" aria-describedby="zoomNote"><figcaption id="zoomNote">${t('cardZoom')}</figcaption></figure>`
  const image=dialog.querySelector('img')!,link=dialog.querySelector('a')!
  image.src=link.href=canvas.toDataURL('image/png')
  image.alt=tr(p.title,l)+' · '+idOf(p)
  const area=dialog.querySelector('figure')!
  function zoom(x=.5,y=.5){
    const expanded=dialog.classList.toggle('expanded')
    image.setAttribute('aria-pressed',String(expanded))
    const view=area.getBoundingClientRect(),photo=image.getBoundingClientRect()
    const left=area.scrollLeft+photo.left-view.left+x*photo.width-area.clientWidth*.5
    const top=area.scrollTop+photo.top-view.top+y*photo.height-area.clientHeight*.5
    area.scrollTo(expanded?left:0,expanded?top:0)
  }
  dialog.querySelector('button')!.onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
    if(e.target===dialog)dialog.close()
    if(e.target===image){
      const a=image.getBoundingClientRect()
      if(e.detail)zoom((e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height)
      else zoom()
    }
  })
  image.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom()}
  }
  dialog.onclose=()=>dialog.remove()
  dialog.onkeydown=e=>e.stopPropagation()
  document.body.append(dialog)
  dialog.showModal()
}

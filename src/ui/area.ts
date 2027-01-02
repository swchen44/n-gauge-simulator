import { tr } from '../i18n/index.ts'
import {areaCSV,areaRows,layers,type AreaRow,type Layer} from '../core/area.ts'
import {categories,idOf,type Lang,type Row} from '../core/bill.ts'
import {charge,readable,type Cupboard} from '../core/purchase.ts'
import plan from '../rooms/01/plan.generated.json' with {type:'json'}
import thai from '../rooms/08/plan.generated.json' with {type:'json'}
import ofoten from '../rooms/07/plan.generated.json' with {type:'json'}
import mesa from '../rooms/06/plan.generated.json' with {type:'json'}
import london from '../rooms/05/plan.generated.json' with {type:'json'}
import sylt from '../rooms/04/plan.generated.json' with {type:'json'}
import forest from '../rooms/03/plan.generated.json' with {type:'json'}
import alpine from '../rooms/02/plan.generated.json' with {type:'json'}
import type {TableGrid} from '../core/locations.ts'
import {icon} from './marks.ts'
import {templateButton,templates} from './templates.ts'
import {messages,counter,esc,type Key} from './text.ts'

const names={deck:'areaDeck',bench:'areaBench',shared:'areaShared'} as const

export class AreaMap{
  code='F4'
  layer:Layer='deck'
  refresh?:(stock:Cupboard)=>void
  open(sheet:TableGrid,rows:Row[],stock:Cupboard,photos:Record<string,string>,l:Lang,locate:(entry:AreaRow)=>void,
    file:(csv:string,area:string)=>void,code?:string,layer?:string){
    if(document.getElementById('areaSheet'))return
    const {step,cols,rows:height}=sheet
    const columns='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0,cols)
    const room=sheet.d===1880?thai:sheet.d===2480?ofoten:sheet.d===2060?mesa:sheet.d===2200?london:sheet.d===1500?sylt:sheet.w===4000?forest:step===381?alpine:plan
    if(code&&code.length===2&&columns.includes(code[0].toUpperCase())&&+code[1]>0&&+code[1]<=height)this.code=code.toUpperCase()
    if(layer)this.layer=layers.find(k=>k===layer)??'deck'
    const t=(key:Key)=>tr(messages[key],l)
    const dialog=document.createElement('dialog')
    dialog.id='areaSheet'
    dialog.setAttribute('aria-labelledby','areaTitle')
    // Partial cells at the front and right edges must stay aligned to the
    // physical dimensions, including when displaying a magnified crop.
    const colSpan=sheet.w/step,right=(sheet.w%step)/step
    const rowSpan=sheet.d/step,last=(sheet.d%step)/step
    dialog.style.setProperty('--columns',String(colSpan));dialog.style.setProperty('--rows',String(rowSpan))
    const grid=Array.from({length:cols*height},(_,index)=>{
      const cell=columns[index%cols]+(1+Math.floor(index/cols))
      const edge=index===0?cell:index<cols?cell[0]:index%cols===0?cell[1]:''
      return `<button data-cell="${cell}" title="${cell}" aria-label="${cell}"><b>${cell}</b>${edge?'<i>'+edge+'</i>':''}</button>`
    }).join('')
    dialog.innerHTML=`<header>${icon('overhead',22)}<h2 id="areaTitle">${t('areaTitle')}</h2>
      <small>${t('areaLead')}</small><button data-map-close aria-label="${t('close')}" autofocus>${icon('close',21)}</button></header>
      <section class="areaWorkspace">
        <div class="areaTable">
          <div class="areaLayers">${layers.map(k=>`<button data-layer="${k}">${t(names[k])}</button>`).join('')}
            <button data-enlarge>${icon('magnify',18)}</button></div>
          <div class="areaField"><picture><img alt="${t('areaMapHint')}" draggable="false"></picture><div role="group" aria-label="${t('areaMapHint')}">${grid}</div>
            <button data-wide hidden><span><b></b>${t('fullArea')}</span></button></div>
          <div class="areaHelp"><b></b><p></p></div>
        </div>
        <div class="areaCatalogue">
          <div class="areaStatus"><strong></strong><span aria-live="polite"></span>
            <select aria-label="${t('areaFilter')}"><option value="">${t('all')}</option>
              ${Object.entries(categories).filter(([key])=>rows.some(r=>r.product.cat===key&&r.locations.some(p=>!p.moving)))
                .map(([key,label])=>`<option value="${key}">${tr(label,l)}</option>`).join('')}</select>
          </div>
          <div class="areaList"></div>
        </div>
      </section>
      <footer><p>${t('packCaution')}</p>
        ${step===381?templateButton(l):''}
        <button data-map-csv class="dark">${icon('export',16)}${t('areaList')} CSV</button></footer>`
    const list=dialog.querySelector<HTMLElement>('.areaList')!
    const field=dialog.querySelector<HTMLElement>('.areaField')!
    if(right)field.querySelector('div')!.style.gridTemplateColumns=
      `repeat(${cols-1},minmax(0,1fr)) minmax(0,${right}fr)`
    if(last)field.querySelector('div')!.style.gridTemplateRows=
      `repeat(${height-1},minmax(0,1fr)) minmax(0,${last}fr)`
    const photo=field.querySelector('img')!
    const enlarge=dialog.querySelector<HTMLButtonElement>('[data-enlarge]')!
    const wide=dialog.querySelector<HTMLButtonElement>('[data-wide]')!
    const filter=dialog.querySelector<HTMLSelectElement>('select')!
    const exportList=dialog.querySelector<HTMLButtonElement>('[data-map-csv]')!
    const allCells=[...dialog.querySelectorAll<HTMLButtonElement>('[data-cell]')]
    let visible:AreaRow[]=[]
    let zoom=false
    const magnify=()=>{
      const shared=this.layer==='shared'
      enlarge.disabled=shared
      enlarge.title=t(zoom?'fullArea':'zoomArea')
      enlarge.setAttribute('aria-label',enlarge.title)
      enlarge.setAttribute('aria-pressed',String(zoom))
      enlarge.innerHTML=icon(zoom?'overhead':'magnify',18)
      field.querySelector('div')!.hidden=shared||zoom
      field.classList.toggle('magnified',zoom)
      const col=columns.indexOf(this.code[0])
      photo.style.left=zoom?-Math.min(col,colSpan-1)*100+'%':''
      wide.style.setProperty('--area-left',right&&col===cols-1?75-right*50+'%':'25%')
      const row=Number(this.code[1])
      photo.style.top=zoom?-Math.min(row-1,rowSpan-1)*100+'%':''
      wide.style.setProperty('--area-offset',last&&row===height?(1-last)*100+'%':'0%')
      wide.hidden=!zoom
      wide.querySelector('b')!.textContent=this.code
    }
    const draw=()=>{
      const layer=this.layer,shared=layer==='shared'
      const template=dialog.querySelector<HTMLButtonElement>('[data-do=template]')
      if(template)template.hidden=shared
      for(const button of dialog.querySelectorAll<HTMLButtonElement>('[data-layer]')){
        button.setAttribute('aria-pressed',String(button.dataset.layer===layer))
      }
      const src=layer==='bench'?room.bench:room.photo
      if(photo.getAttribute('src')!==src)photo.src=src
      magnify()
      for(const b of allCells){
        const active=b.dataset.cell===this.code
        b.setAttribute('aria-pressed',String(active))
        b.tabIndex=active?0:-1
      }
      const x=columns.indexOf(this.code[0])*step,z=(Number(this.code[1])-1)*step
      dialog.querySelector('.areaHelp b')!.textContent=shared?t('areaShared'):
        `${this.code}　${t('edgeLeft')} ${x}–${Math.min(x+step,sheet.w)} mm　${t('edgeBack')} ${z}–${Math.min(z+step,sheet.d)} mm`
      dialog.querySelector('.areaHelp p')!.textContent=t(shared?'sharedNote':step===381?'alpineArea':right||last?'trimArea':'areaNote')
      const entries=areaRows(rows,this.code,this.layer,sheet)
      visible=entries.filter(({row})=>!filter.value||row.product.cat===filter.value)
      const n=visible.length
      dialog.querySelector('.areaStatus strong')!.textContent=shared?t('areaShared'):this.code
      dialog.querySelector('.areaStatus span')!.textContent=n+' '+counter(l,'cartUnits',n)
      exportList.disabled=!n
      list.innerHTML=visible.map(({row,indices,used},i)=>{
        const p=row.product,qty=readable(used,p.unit,l),packs=stock.remaining(row)
        const included=used>0&&indices.some(j=>!charge(p,row.locations[j]).qty)
        return `<button data-map-row="${i}" data-area-sku="${p.sku}">
          <img alt="" loading="lazy" decoding="async" src="${photos[p.sku]}">
          <span><small>${esc(p.maker+' '+idOf(p))}</small><b>${esc(tr(p.title,l))}</b>
            <small>${indices.length} ${counter(l,'positions',indices.length)} · ${used?t('areaUse')+' '+qty.quantity+' '+qty.unit:t('coveredShort')}
            ${included?' · '+t('areaIncluded'):''}</small></span>
          <span><small>${t('areaPack')}</small>
            <strong>${!p.pack?t(p.availability==='handmade'?'handmade':'existing'):packs?packs+' '+counter(l,'packages',packs):t('readyCount')}</strong>
          </span>${icon('next',15)}</button>`
      }).join('')||`<p>${t('areaEmpty')}</p>`
      list.scrollTop=0
    }
    const choose=(cell:string)=>{
      this.code=cell
      draw()
    }
    dialog.onclick=e=>{
      const b=(e.target as Element).closest('button')
      if(!b)return
      const d=b.dataset
      if(d.mapClose!==undefined)dialog.close()
      if(d.do==='template')templates(l,{col:columns.indexOf(this.code[0])*2,row:(+this.code[1]-1)*2,line:'',base:this.layer==='bench'})
      if(d.enlarge!==undefined||d.wide!==undefined){
        zoom=!zoom
        magnify()
        if(!zoom)allCells.find(b=>b.dataset.cell===this.code)?.focus({preventScroll:true})
      }
      if(d.cell)choose(d.cell)
      if(d.layer){
        zoom=false
        this.layer=d.layer as Layer
        filter.value=''
        draw()
      }
      if(d.mapRow!==undefined){
        dialog.close()
        locate(visible[Number(d.mapRow)])
      }
    }
    dialog.onkeydown=e=>{
      e.stopPropagation()
      const cell=(e.target as HTMLButtonElement).dataset.cell
      if(!cell||!e.key.startsWith('Arrow'))return
      e.preventDefault()
      const x=columns.indexOf(cell[0])+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)
      const y=Number(cell[1])+(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)
      if(x<0||x>=cols||y<1||y>height)return
      choose(columns[x]+y)
      allCells[(y-1)*cols+x].focus()
    }
    filter.onchange=draw
    exportList.onclick=()=>file(areaCSV(visible,this.code,this.layer,stock,l),
      this.layer==='shared'?'shared':this.layer+'-'+this.code)
    this.refresh=s=>{stock=s;const top=list.scrollTop;draw();list.scrollTop=top}
    dialog.addEventListener('close',()=>{this.refresh=undefined;dialog.remove()},{once:true})
    draw()
    document.body.append(dialog)
    dialog.showModal()
  }
}

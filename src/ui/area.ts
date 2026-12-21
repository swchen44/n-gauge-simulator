import { tr } from '../i18n/index.ts'
import {areaCSV,areaRows,layers,type AreaRow,type Layer} from '../core/area.ts'
import {categories,idOf,type Lang,type Row} from '../core/bill.ts'
import {charge,readable,type Cupboard} from '../core/purchase.ts'
import plan from '../rooms/01/plan.generated.json'
import {icon} from './marks.ts'
import {messages,counter,esc,type Key} from './text.ts'

const columns='ABCDEFGHIJ'
const names={deck:'areaDeck',bench:'areaBench',shared:'areaShared'} as const

export class AreaMap{
  code='F4'
  layer:Layer='deck'
  refresh?:(stock:Cupboard)=>void
  open(rows:Row[],stock:Cupboard,photos:Record<string,string>,l:Lang,locate:(entry:AreaRow)=>void,
    file:(csv:string,area:string)=>void,code?:string,layer?:string){
    if(document.getElementById('areaSheet'))return
    if(code&&/^[a-j][1-5]$/i.test(code))this.code=code.toUpperCase()
    if(layer)this.layer=layers.find(k=>k===layer)??'deck'
    const t=(key:Key)=>tr(messages[key],l)
    const dialog=document.createElement('dialog')
    dialog.id='areaSheet'
    dialog.setAttribute('aria-labelledby','areaTitle')
    const grid=Array.from({length:50},(_,index)=>{
      const cell=columns[index%10]+(1+Math.floor(index/10))
      const edge=index===0?cell:index<10?cell[0]:index%10===0?cell[1]:''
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
        <button data-map-csv class="dark">${icon('export',16)}${t('areaList')} CSV</button></footer>`
    const list=dialog.querySelector<HTMLElement>('.areaList')!
    const field=dialog.querySelector<HTMLElement>('.areaField')!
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
      photo.style.left=zoom?-columns.indexOf(this.code[0])*100+'%':''
      photo.style.top=zoom?-(Number(this.code[1])-1)*100+'%':''
      wide.hidden=!zoom
      wide.querySelector('b')!.textContent=this.code
    }
    const draw=()=>{
      const layer=this.layer,shared=layer==='shared'
      for(const button of dialog.querySelectorAll<HTMLButtonElement>('[data-layer]')){
        button.setAttribute('aria-pressed',String(button.dataset.layer===layer))
      }
      const src=layer==='bench'?plan.bench:plan.photo
      if(photo.getAttribute('src')!==src)photo.src=src
      magnify()
      for(const b of allCells){
        const active=b.dataset.cell===this.code
        b.setAttribute('aria-pressed',String(active))
        b.tabIndex=active?0:-1
      }
      const x=columns.indexOf(this.code[0])*500,z=(Number(this.code[1])-1)*500
      dialog.querySelector('.areaHelp b')!.textContent=shared?t('areaShared'):
        `${this.code}　${t('edgeLeft')} ${x}–${x+500} mm　${t('edgeBack')} ${z}–${z+500} mm`
      dialog.querySelector('.areaHelp p')!.textContent=t(shared?'sharedNote':'areaNote')
      const entries=areaRows(rows,this.code,this.layer)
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
            <strong>${!p.pack?t('existing'):packs?packs+' '+counter(l,'packages',packs):t('readyCount')}</strong>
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
      if(x<0||x>=10||y<1||y>5)return
      choose(columns[x]+y)
      allCells[(y-1)*10+x].focus()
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

import { allText,carName,counted,tr,optional } from '../i18n/index.ts'
import type { Lang } from '../core/bill.ts'
import type { CatalogueEntry,Stock,StockKind,Region } from '../core/types.ts'
import { canBoard,lengthOf,type Railway,type Train } from '../core/operation.ts'
import { icon } from './marks.ts'
import { messages,failures,type Key,esc } from './text.ts'
import { badge,dirIcon,dirKey } from './controls.ts'

export type Photographs=Record<number,string>
const categories:StockKind[]=['engine','set','coach','freight','service']
const short=(n:number)=>String(n).padStart(2,'0')
const clean=(s:string)=>s.normalize('NFKD').replace(/[\p{M}\p{P}\s]/gu,'').toLowerCase().replaceAll('台','臺')
export const coachName=(m:Stock,i:number,l:Lang)=>{
  const code=m.vehicles?.[i].code
  const crew=m.vehicles&&!m.vehicles.some(v=>v.seat)
  const position=crew?tr(messages.crew,l):carName(i+1,l)
  return position+(code?' · '+code:'')
}
export function trainLength(m:Stock){
  return (m.estimated?'≈ ':'')+Number(lengthOf(m).toFixed(1))+' mm'
}

export class Album{
  rail:Railway
  images:Photographs
  current:CatalogueEntry
  lang:Lang=0
  dir=1
  region:Region|'allRegions'|'favourites'='allRegions'
  kind:StockKind|'all'='all'
  query=''
  byYear=false
  stars=new Set<number>()
  private key:string
  private index=new Map<number,string>()
  private lineup=''
  private chosen?:{entry:number,seat:number}
  private thumbnails=new Map<number,string>()
  private scrollToSelection=false
  constructor(r:Railway,images:Photographs){
    this.rail=r;this.images=images
    this.current=r.layout.catalogue[0]
    this.key='layout.'+r.layout.id+'.stars'
    try{this.stars=new Set(JSON.parse(localStorage.getItem(this.key)??'[]'))}catch{/* Private browsing. */}
    for(const entry of r.layout.catalogue){
      const {id,stock,car,title,year,subtitle,region,kind}=entry
      const m=r.model(stock)
      this.index.set(id,clean([stock,...allText(title),...allText(subtitle),year,...allText(m.title),...allText(messages[region]),...allText(messages[kind]),
        m.vehicles?.[car]?.code,m.vehicles?.[car]?.sku,m.sku].join(' ')))
    }
  }
  t=(key:Key)=>tr(messages[key],this.lang)
  get stock(){return this.current.stock}
  get seat(){
    const m=this.rail.model(this.stock)
    const i=this.chosen?.entry===this.current.id?this.chosen.seat:this.current.car
    return canBoard(m,i)?i:m.window.car
  }
  get entries(){
    const query=clean(this.query)
    return this.rail.layout.catalogue.filter(e=>{
      if(this.region==='favourites'&&!this.stars.has(e.id))return false
      if(this.region!=='allRegions'&&this.region!=='favourites'&&this.region!==e.region)return false
      return (this.kind==='all'||this.kind===e.kind)&&this.index.get(e.id)!.includes(query)
    }).sort((a,b)=>{
      if(this.byYear)return (Number(a.year)||9999)-(Number(b.year)||9999)||a.id-b.id
      const rank=(e:CatalogueEntry)=>this.rail.layout.traffic.some(q=>q.stock===e.stock)?0:e.car?2:1
      return rank(a)-rank(b)||(rank(a)===1?(Number(a.year)||9999)-(Number(b.year)||9999):0)||a.id-b.id
    })
  }
  private reset(){this.query='';this.kind='all';this.region='allRegions'}
  open(train?:Train){
    if(train){
      const all=this.rail.layout.catalogue
      const entry=all.find(e=>e.stock===train.stock.id&&e.id===train.entry)??
        all.find(e=>e.stock===train.stock.id&&e.car===train.chosenCar)??all.find(e=>e.stock===train.stock.id)
      if(entry){
        this.current=entry
        this.chosen={entry:entry.id,seat:train.chosenCar}
      }
      this.dir=train.dir
    }
    if(!this.entries.includes(this.current))this.reset()
    this.scrollToSelection=true
  }
  choose(id:number,fresh=false){
    if(fresh||this.current.id!==id)this.chosen=undefined
    const e=this.rail.layout.catalogue.find(e=>e.id===id)
    if(e)this.current=e
  }
  private filterTag(){
    const t=this.t
    const typeLabels={all:t('allStock'),engine:t('engineShort'),coach:t('coachShort'),
      set:t('set'),freight:t('freight'),service:t('service')}
    return `<div class="searchAlbum">
      <label>${icon('search',16)}<input id="searchTrain" type="search" autocomplete="off" aria-label="${t('findTrain')}" placeholder="${t('shortFind')}" title="${t('findTrain')}" value="${esc(this.query)}"></label>
      <button data-album="starred" title="${t('favourites')}" aria-label="${t('favourites')}" aria-pressed="${this.region==='favourites'}">${icon('star',17)}</button>
      </div>
      <div class="narrow">
        <select id="collectionRegion" aria-label="${t('allRegions')}">${(['allRegions','CH','TW','JP','DE','GB','US','NO','SE','TH','workshop','favourites'] as const)
          .filter(k=>k==='allRegions'||k==='favourites'||this.rail.layout.catalogue.some(e=>e.region===k)).map(k=>
          `<option value="${k}" ${this.region===k?'selected':''}>${t(k)}</option>`).join('')}</select>
        <select id="collectionType" aria-label="${t('all')}">${(['all',...categories] as const).map(k=>
          `<option value="${k}" ${this.kind===k?'selected':''}>${typeLabels[k]}</option>`).join('')}</select>
      </div>
      <div class="order"><small id="archiveCount" aria-live="polite"></small>
        <button data-album="years" aria-pressed="${this.byYear}">${t('byYear')}${this.byYear?' ↑':''}</button></div>`
  }
  private thumbnail(img:HTMLImageElement){
    const id=Number(img.dataset.image)
    const url=this.thumbnails.get(id)
    if(url){img.src=url;return}
    // Prefilter the railings and wires once at 2x the displayed size.
    img.onload=()=>{
      img.onload=null
      if(!this.thumbnails.has(id)){
        const buffer=document.createElement('canvas')
        buffer.width=160;buffer.height=88
        const ctx=buffer.getContext('2d')
        if(!ctx)return
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(img,0,0,160,88)
        this.thumbnails.set(id,buffer.toDataURL('image/webp',.92))
      }
      img.src=this.thumbnails.get(id)!
    }
    img.src=this.images[id]
  }
  private rows(root:HTMLElement){
    const t=this.t,l=this.lang,entries=this.entries
    const holder=root.querySelector<HTMLElement>('.records')!
    const rows=entries.map(e=>{
      const {id,stock,car,region,title,year}=e
      const label=tr(title,l)
      const stamp=year==='—'?t(e.kind):year
      return `<button class="trainCard" data-entry="${id}" ${car?'':'data-stock="'+stock+'"'}
        aria-pressed="${id===this.current.id}" title="${esc(label)} · ${t('drag')}">
        <img alt="" width="76" height="46" draggable="false" data-image="${id}">
        <span><small>${stamp} · ${t(region)} ${this.stars.has(id)?'★':''}</small><b>${esc(label)}</b></span>
      </button>`
    })
    holder.innerHTML=rows.join('')||`<div class="noEntries"><p>${t(this.region==='favourites'&&!this.stars.size?'noStars':'noTrains')}</p><button data-album="reset">${t('resetFilters')}</button></div>`
    for(const img of holder.querySelectorAll<HTMLImageElement>('img'))this.thumbnail(img)
    root.querySelector('#archiveCount')!.textContent=t('index')+'  '+entries.length+' / '+this.rail.layout.catalogue.length
  }
  private highlight(root:HTMLElement,scroll:boolean){
    for(const b of root.querySelectorAll<HTMLElement>('.trainCard')){
      const picked=Number(b.dataset.entry)===this.current.id
      b.setAttribute('aria-pressed',String(picked))
      if(picked&&scroll)b.scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
  private reindex(root:HTMLElement,immediate=true){
    const list=this.entries
    if(list.length&&!list.includes(this.current))this.choose(list[0].id)
    this.rows(root)
    this.detail(root,true)
    if(immediate){
      const holder=root.querySelector('.records')!
      holder.scrollTo(0,0);this.highlight(root,true)
    }
  }
  paint(root:HTMLElement,l:Lang){
    this.lang=l
    root.innerHTML=`<div class="albums">
        <div class="filterAlbum">${this.filterTag()}</div>
        <div class="records"></div>
      </div>
      <div class="page"><article class="memoir"></article><aside class="dispatch"></aside></div>`
    root.querySelector<HTMLInputElement>('#searchTrain')!.oninput=e=>{
      this.query=(e.currentTarget as HTMLInputElement).value
      this.reindex(root)
    }
    for(const selector of ['#collectionRegion','#collectionType']){
      root.querySelector<HTMLSelectElement>(selector)!.onchange=e=>{
        const val=(e.currentTarget as HTMLSelectElement).value
        if(selector==='#collectionRegion')this.region=val as typeof this.region
        else this.kind=val as typeof this.kind
        root.querySelector('[data-album=starred]')!.setAttribute('aria-pressed',String(this.region==='favourites'))
        this.reindex(root)
      }
    }
    root.parentElement!.querySelector('[data-album=sort]')?.setAttribute('aria-pressed',String(this.byYear))
    root.querySelector<HTMLElement>('.page')!.onscroll=()=>this.jumpLabel(root)
    this.rows(root);this.detail(root)
    this.highlight(root,this.scrollToSelection)
    this.scrollToSelection=false
  }
  act(root:HTMLElement,d:DOMStringMap){
    const a=d.album
    if(a==='jump'){
      const page=root.querySelector<HTMLElement>('.page')!,detail=page.querySelector<HTMLElement>('.dispatch')!
      const y=detail.getBoundingClientRect().top-page.getBoundingClientRect().top
      page.scrollTop=y<page.clientHeight*.49?0:page.scrollTop+y
      this.jumpLabel(root);return
    }
    if(d.reserve!==undefined){this.reserve(root,Number(d.reserve));return}
    if(d.entry){this.choose(Number(d.entry),true);this.detail(root,true);this.highlight(root,false);return}
    if(d.dir){
      this.dir=Number(d.dir)
      for(const b of root.querySelectorAll<HTMLElement>('[data-dir]'))b.setAttribute('aria-pressed',String(Number(b.dataset.dir)===this.dir))
      return
    }
    const entries=this.entries,i=entries.indexOf(this.current)
    if((a==='prev'||a==='next')&&entries.length){
      this.choose(entries[(i+(a==='prev'?entries.length-1:1))%entries.length].id)
      this.detail(root,true);this.highlight(root,true);return
    }
    if(a==='star'){
      const id=this.current.id
      if(!this.stars.delete(id))this.stars.add(id)
      try{localStorage.setItem(this.key,JSON.stringify([...this.stars]))}catch{/* Remember until this tab closes. */}
      this.reindex(root,false);return
    }
    if(a==='years'||a==='sort')this.byYear=!this.byYear
    if(a==='starred')this.region=this.region==='favourites'?'allRegions':'favourites'
    if(a==='reset')this.reset()
    if(['years','sort','starred','reset'].includes(a!)){
      const list=this.entries
      if(list.length&&!list.includes(this.current))this.choose(list[0].id)
      this.scrollToSelection=true
      this.paint(root,this.lang)
    }
  }
  private reserve(root:HTMLElement,i:number){
    if(!canBoard(this.rail.model(this.stock),i))return
    this.chosen={entry:this.current.id,seat:i}
    const select=root.querySelector<HTMLSelectElement>('#seatChoice')!
    select.value=String(i)
    for(const el of root.querySelectorAll<HTMLElement>('[data-reserve]')){
      el.setAttribute('aria-pressed',String(Number(el.dataset.reserve)===i))
    }
  }
  private jumpLabel(root:HTMLElement){
    const btn=root.parentElement?.querySelector<HTMLButtonElement>('[data-album=jump]')
    if(!btn)return
    const page=root.querySelector<HTMLElement>('.page')!
    btn.disabled=!!page.hidden
    if(!btn.offsetWidth)return
    const top=page.querySelector('.dispatch')!.getBoundingClientRect().top-page.getBoundingClientRect().top
    const back=top<page.clientHeight*.49&&page.scrollTop>0
    const label=back?'↑ '+this.t('storyShortcut'):this.t('lineShortcut')+' ↓'
    if(btn.textContent!==label)btn.textContent=label
  }
  private detail(root:HTMLElement,reset=false){
    const panel=root.querySelector<HTMLElement>('.page')!
    panel.hidden=!this.entries.length
    if(panel.hidden){this.jumpLabel(root);return}
    const e=this.current,m=this.rail.model(this.stock),t=this.t,l=this.lang
    const {title,subtitle,story,region,kind,year,id,sources}=e
    const marked=this.stars.has(e.id),fav=t(marked?'removeFavourite':'addFavourite')
    const vehicle=m.vehicles?.[e.car]
    const models=[...new Set((m.vehicles?.map(v=>v.sku)??[m.sku]).map(id=>{
      const p=this.rail.layout.products.find(p=>p.sku===id)
      return p?.availability==='handmade'?t('handmade'):id
    }))]
    const links=sources.map((url,i)=>{
      const label=new URL(url).hostname.replace(/^www\./,'')
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(url)}">${label}${icon('link',12)}</a>`
    })
    const memoir=panel.querySelector<HTMLElement>('.memoir')!
    memoir.innerHTML=`<div class="folio">
          <button data-album="prev" title="${t('prev')}" aria-label="${t('prev')}">${icon('prev',16)}</button>
          <span>${t(region)} &nbsp; / &nbsp; ${t(kind)}</span>
          <b>Nº ${short(id)}</b>
          <button data-album="next" title="${t('next')}" aria-label="${t('next')}">${icon('next',16)}</button>
        </div>
        <button class="print" data-photo="${e.id}" aria-label="${t('feature')}" title="${t('photoDrag')}">
          <img draggable="false" width="640" height="352" alt="${esc(tr(title,l))}">
          <i>${icon('locate',16)}</i>
        </button>
        <div class="caption">
          <div><h3>${esc(tr(title,l))}</h3><h4>${esc(tr(subtitle,l))}</h4></div>
          <button data-album="star" aria-pressed="${marked}" title="${fav}" aria-label="${fav}">${icon('star',22)}</button>
        </div>
        <div class="story">
          ${year!=='—'?`<time>${year}</time>`:''}
          <p>${esc(tr(story,l))}</p>
        </div>
        <div class="readMore"><span>${t('article')}</span>${links.join('')}</div>
        <div class="sounding">
          <button data-do="listen">${icon('horn',17)}${t('listen')}</button>
          <span>${t(m.voice??'electric')}<small>${t('synthesized')}</small></span>
        </div>`
    memoir.querySelector('img')!.src=this.images[id]
    const dispatch=panel.querySelector<HTMLElement>('.dispatch')!
    const n=m.lengths.length
    dispatch.innerHTML=`<section class="ticket">
      <div class="lineTag">${t('formation')}<span>N &nbsp; ${m.scale===undefined&&vehicle?.shell==='puff'?'':('1:'+(m.scale??this.rail.layout.scale))}</span></div>
      <h4>${esc(tr(m.title,l))}</h4>
      <div class="dimensions">${n} ${counted(messages.carCount,l,n)}<i></i>${trainLength(m)}<i></i>R${m.minRadius}${m.estimated?' *':''}</div>
      <div class="formation" role="group" aria-label="${t('changeSeat')}" style="--livery:${m.livery}">${m.lengths.map((length,i)=>
        `<button data-reserve="${i}" aria-label="${esc(coachName(m,i,l))}" style="flex:${length}" class="${i===e.car?'featureCar':''}" aria-pressed="${i===this.seat}" title="${esc(coachName(m,i,l))}" ${canBoard(m,i)?'':'disabled'}></button>`).join('')}</div>
      <label class="reservation">${icon('window',15)}<span>${t('seating')}</span><select id="seatChoice" aria-label="${t('changeSeat')}">${m.lengths.map((_,i)=>canBoard(m,i)?
        `<option value="${i}" ${i===this.seat?'selected':''}>${esc(coachName(m,i,l))}</option>`:'').join('')}</select></label>
      </section>
      <div class="direction"><span>${t('direction')}</span>${[1,-1].map(dir=>`<button data-dir="${dir}" aria-pressed="${this.dir===dir}">${dirIcon(dir)}${t(dirKey(dir,this.rail.layout.id==='03'))}</button>`).join('')}</div>
      <h4>${t('available')}</h4>
      <div id="destinations"></div>
      <p class="tip">${t('photoDrag')} ${t('routeNote')}</p>
      <section class="modelNotes">
        <b>${t(m.custom?'custom':'details')} · ${models.join(' + ')}</b>
        <p>${esc(tr(m.detail,l))}</p>
        ${m.estimated?'<small>* '+t('estimated')+'</small>':''}
      </section>`
    const select=dispatch.querySelector<HTMLSelectElement>('#seatChoice')!
    select.onchange=()=>this.reserve(root,Number(select.value))
    if(reset){
      panel.scrollTop=memoir.scrollTop=dispatch.scrollTop=0
    }
    this.destinations(root,true)
    this.jumpLabel(root)
  }
  destinations(root:HTMLElement,force=false){
    const list=root.querySelector<HTMLElement>('#destinations')
    if(!list||root.querySelector<HTMLElement>('.page')?.hidden)return
    const t=this.t,l=this.lang,r=this.rail
    const routes=r.layout.circuits.map(c=>{
      const train=r.trains.get(c.id)
      const through=lengthOf(r.model(this.stock))+12>c.stop.length
      const error=r.check(c.id,this.stock,!!train,through)
      const same=train?.stock.id===this.stock
      const action:Key=error==='moving'?'brake':train?'swapShort':'placeShort'
      return {c,train,through,error,same,action}
    })
    const sig=routes.map(({c,train,action,error})=>[c.id,train?.stock.id,action,error,train?.dir,r.selected].join('_')).join()
    if(!force&&this.lineup===sig)return
    this.lineup=sig
    list.innerHTML=routes.map(({c,train,through,error,same,action})=>
      `<section class="destination ${train&&r.selected===c.id?'active':''}">
        <button data-train="${c.id}" title="${optional(train?.stock.title,l)??t('clear')}">${badge(c)}
        <span><b>${tr(c.name,l)}</b><small>${train?train.stock.id:t('clear')} · ${c.stop.length?c.stop.length+' mm':t('through')}</small></span></button>
        ${train&&!train.v?`<button data-store="${c.id}">${t('store')}</button>`:''}
        ${same?`<button class="dark" data-board="${c.id}">${t('board')}</button>`:''}
        ${!same||train?.v?`<button class="${error?'caution':'dark'}" data-place="${c.id}">${t(action)}${!train&&through?' · '+t('through'):''}</button>`:''}
        ${through?`<p>${t('noStop')}</p>`:''}
        ${error&&error!=='moving'?`<p>${tr(failures[error],l)}</p>`:''}
      </section>`).join('')
  }
}

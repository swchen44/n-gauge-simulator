import { codeOf,tr } from '../i18n/index.ts'
import { availability, categories, fmt, idOf, regions, units, type Bill, type Lang, type Row } from '../core/bill.ts'
import type { Category, Installation } from '../core/types.ts'
import { byWeightOrVolume,charge,Cupboard,foldCode,matchesProduct,placementCSV,readable,stockLimit } from '../core/purchase.ts'
import { TableGrid } from '../core/locations.ts'
import { areaLayer } from '../core/area.ts'
import { AreaMap } from './area.ts'
import type { CameraRig } from '../render/camera.ts'
import type { PaperView } from './paper-view.ts'
import type { Item } from '../render/workshop.ts'
import { uses } from '../rooms/01/uses.ts'
import { samples,sampleMap,type Example } from '../rooms/01/finishes.ts'
import photos from '../rooms/01/parts.generated.json'
import localPhotos from '../rooms/02/parts.generated.json'
import * as thai from '../rooms/08/schedule.ts'
import thaiPhotos from '../rooms/08/parts.generated.json' with {type:'json'}
import {byCut as polarCuts,cutCSV as polarCSV,cutNote as polarNote,profileTitle,feederTitle,profileCSV,feederCSV} from '../rooms/07/schedule.ts'
import {byCut as londonCuts,cutCSV as londonCSV,cutNote as londonNote} from '../rooms/05/schedule.ts'
import {byCut as forestCuts,cutCSV as forestCSV,cutNote} from '../rooms/03/schedule.ts'
import { byCut,headings,cutCSV,riserCSV,pierCSV,bedCSV } from '../rooms/02/schedule.ts'
import { byBed } from '../rooms/02/beds.ts'
import { divideStock,longStock,stockCSV,stockLabels } from '../rooms/02/cut-stock.ts'
import { patterns } from './patterns.ts'
import { bents } from './bents.ts'
import { bentByKey,timberBySite } from '../rooms/02/carpentry.ts'
import { lumber,lindenCSV } from '../rooms/02/bent-drawing.ts'
import { bridgesByKey } from '../rooms/02/bridgeplan.ts'
import { byFrame } from '../rooms/02/trestles.ts'
import { templateAt } from '../rooms/02/template.ts'
import { relatedSites } from '../rooms/02/assemblies.ts'
import { templates,templateButton } from './templates.ts'
import { messages, esc,counter,type Key } from './text.ts'
import { icon } from './marks.ts'
import { plan,closestLocation } from './plan.ts'
import { Locator } from './locator.ts'
import { partCard } from './part-card.ts'
import { ShoppingList } from './shopping.ts'
import { applyInventory,inventoryFile,stocked } from '../core/inventory.ts'
import { inventoryImport } from './inventory.ts'

import ofotenPhotos from '../rooms/07/parts.generated.json' with {type:'json'}
import mesaPhotos from '../rooms/06/parts.generated.json' with {type:'json'}
import londonPhotos from '../rooms/05/parts.generated.json' with {type:'json'}
import syltPhotos from '../rooms/04/parts.generated.json' with {type:'json'}
import forestPhotos from '../rooms/03/parts.generated.json' with {type:'json'}
const alpine={...photos,...localPhotos}
const forest={...photos,...forestPhotos}
const perPage=16
type Tab='siteTab'|'buyTab'|'infoTab'
type Filter='allItems'|'onlyBuy'|'onlyOwned'
const siteKey=(text:string)=>text.normalize('NFKC').trim().toLowerCase().replace(/[‐‑–—−]/g,'-')
export class PartsPanel {
  bill:Bill
  rig:CameraRig|PaperView
  locator:Locator
  sku=''
  index=0
  query=''
  cat:Category|''=''
  lang:Lang=0
  cupboard=new Cupboard()
  private saved=true
  private tab:Tab='siteTab'
  private filter:Filter='allItems'
  private locationQuery=''
  private page=0
  private listScroll=0
  private locationIds:number[]=[]
  private slotInput?:HTMLInputElement
  private lastMini=0
  private matches:Row[]=[]
  private review=new ShoppingList()
  private map=new AreaMap()
  private storageKey:string
  private grid:TableGrid
  private pictures:Record<string,string>
  private assemblies?:Map<string,Installation[]>
  private samples(sku:string){return this.rail.layout.id==='01'?samples(sku):undefined}
  private examples?:Row
  container?:HTMLElement
  constructor(bill:Bill,rig:CameraRig|PaperView,layer:HTMLElement){
    this.bill=bill;this.rig=rig
    this.storageKey='layout.packs.'+this.rail.layout.id
    this.grid=new TableGrid(this.rail.layout.table)
    this.pictures=this.rail.layout.id==='08'?{...photos,...thaiPhotos}:this.rail.layout.id==='07'?{...photos,...ofotenPhotos}:this.rail.layout.id==='06'?{...photos,...mesaPhotos}:this.rail.layout.id==='05'?{...photos,...londonPhotos}:this.rail.layout.id==='04'?{...photos,...syltPhotos}:this.rail.layout.id==='03'?forest:this.rail.layout.id==='02'?alpine:photos
    if(this.rail.layout.id==='03')this.map.code='A4'
    if(this.rail.layout.id==='04')this.map.code='F2'
    if(this.rail.layout.id==='05')this.map.code='C4'
    if(this.rail.layout.id==='08')this.map.code='C3'
    if(this.rail.layout.id==='07')this.map.code='C4'
    if(this.rail.layout.id==='06')this.map.code='D4'
    if(this.rail.layout.id==='02'){
      this.map.code='B4'
      this.assemblies=relatedSites(bill.records)
    }
    this.locator=new Locator(rig,layer,this)
    this.readStock()
    // A second window may be running either the room or the 2D guide.
    // Re-read the current value, since queued events can arrive in a batch.
    window.addEventListener('storage',e=>{
      if(e.key===this.storageKey||e.key===null)this.refreshStock()
    },{signal:rig.signal})
    window.addEventListener('pageshow',e=>{if(e.persisted)this.refreshStock()},{signal:rig.signal})
  }
  private readStock(){
    if(!this.saved)return false
    try{
      const source=localStorage.getItem(this.storageKey)
      if((source||'{}')===this.cupboard.serialize())return false
      this.cupboard=new Cupboard(source)
      return true
    }catch{this.saved=false;return false}
  }
  private refreshStock(){
    if(!this.readStock())return
    this.review.refresh?.(this.cupboard)
    this.map.refresh?.(this.cupboard)
    if(!this.container?.isConnected||!this.container.querySelector('.partHead'))return
    if(this.item)this.indicators()
    else this.rows(false)
  }
  private get measured(){return this.bill.rows.get(this.sku)}
  get current(){return this.examples??this.measured}
  get item(){return this.current?.locations[this.index] as (Item & Example)|undefined}
  t=(key:Key)=>tr(messages[key],this.lang)
  get image(){return this.pictures[this.sku]}
  private get list(){return this.container!.querySelector<HTMLElement>('.rows')!}
  private get rail(){return this.rig.rail}
  select(sku:string,part?:Installation){
    this.examples=undefined
    if(!this.sku&&this.container?.isConnected&&this.list)this.listScroll=this.list.scrollTop
    this.sku=sku
    const r=this.current,key=siteKey(this.query)
    if(r&&!r.used)this.sku=''
    this.index=r&&part?Math.max(0,r.locations.indexOf(part)):
      r&&key?Math.max(0,r.locations.findIndex(p=>p.key.toLowerCase()===key)):0
    this.locationQuery=''
    this.tab='siteTab';this.page=Math.floor(this.index/perPage)
    if(part){this.cat='';this.query='';this.filter='allItems'}
    if(!this.sku||part&&!this.rig.gate)this.locator.end()
    this.locator.group=undefined
    this.locator.area='';this.locator.dividing=false
    this.locator.marks='all'
  }
  choose(sku:string){
    const close=this.sku===sku
    this.select(close?'':sku)
    this.rows(true)
    if(this.item)this.locator.frame('overview')
    if(close)this.list.scrollTop=this.listScroll
  }
  openAt(value:string,sample:string|null=null){
    const token=foldCode(value)
    const row=this.bill.total.find(r=>foldCode(r.product.sku)===token||foldCode(idOf(r.product))===token)
    if(token&&row){
      this.choose(row.product.sku)
      const sites=this.samples(this.sku),i=Number(sample)-1
      if(sites&&sample!==null){
        if(sites[i])this.showExamples(true,'inspect',i)
        else this.showExamples(true)
      }
      return
    }
    const key=siteKey(value)
    const part=this.bill.records.find(p=>p.key.toLowerCase()===key)
    if(part&&this.bill.rows.get(part.sku)?.locations.includes(part)){
      this.select(part.sku,part);this.rows(true);this.locator.frame('above',true)
    }
  }
  browse(code?:string,layer?:string){
    this.map.open(this.grid,this.bill.total,this.cupboard,this.pictures,this.lang,({row,indices})=>{
      this.query='';this.cat='';this.filter='allItems'
      this.select(row.product.sku)
      this.index=indices[0]
      const shared=this.map.layer==='shared'
      this.locator.area=shared?'':this.map.code
      this.locator.group=indices
      this.paint(this.container!,this.lang)
      this.locator.frame(shared?'overview':indices.length>1?'range':'above')
      if(!shared&&indices.length>1)this.showList()
      this.update(true)
    },(data,name)=>this.file(data,'N-'+this.rail.layout.id+'-'+name+'-'+codeOf(this.lang)+'.csv'),code,layer)
  }
  private visit(index:number,mode:'inspect'|'above'|'solo',fromList=false){
    const row=this.current
    if(!row?.locations[index])return
    this.index=index
    if(this.locator.group&&!this.locator.group.includes(index)){
      this.locator.group=undefined;this.locator.area=''
    }
    this.tab='siteTab'
    if(!fromList){
      this.locationQuery=''
      this.page=Math.max(0,Math.floor((this.locator.group?.indexOf(index)??index)/perPage))
    }
    const placeScroll=fromList?this.list.scrollTop:0
    this.locator.frame(mode)
    this.rows(true)
    if(fromList)this.list.scrollTop=placeScroll
  }
  move(delta:number){
    if(!delta&&!this.examples&&this.samples(this.sku)){
      this.showExamples(true,'inspect')
      return
    }
    const group=this.locator.group,n=group?.length??this.current?.locations.length
    if(!n)return
    const mode=this.locator.mode
    const offset=((group?.indexOf(this.index)??this.index)+delta+n)%n
    this.visit(group?.[offset]??offset,!delta||mode==='inspect'?'inspect':mode==='solo'?'solo':'above')
  }
  private showExamples(enabled:boolean,frame:'overview'|'inspect'='overview',index=0){
    if(!this.measured)return
    this.examples=enabled&&this.samples(this.sku)?sampleMap(this.measured):undefined
    this.index=index;this.page=0;this.locationQuery=''
    this.locator.group=undefined;this.locator.area=''
    this.locator.frame(frame)
    this.rows(true)
  }
  private cluster(j:number){
    const group=this.locator.groups[j]
    if(!group)return
    if(group.members.length===1){this.visit(group.index,'above');return}
    this.locator.area=''
    this.locator.group=group.members.slice().sort((a,b)=>a-b)
    this.index=group.index
    this.locationQuery='';this.page=Math.floor(this.locator.group.indexOf(this.index)/perPage)
    this.tab='siteTab'
    this.rows(true)
    this.locator.frame('range')
    this.showList()
  }
  private chooseArea(code:string){
    const row=this.current
    if(!row)return
    if(!code){this.act({do:'showAll'});return}
    const zone=this.grid.squares(row.locations).get(code)
    if(!zone?.length)return
    this.locator.area=code
    this.locator.group=zone
    this.index=zone[0]
    this.page=0;this.locationQuery=''
    this.tab='siteTab'
    this.rows(true)
    this.locator.frame('range')
    this.showList()
  }
  private showList(){
    const node=this.list.querySelector<HTMLElement>('.locationSheet')
    if(node)this.reveal(node)
  }
  private reveal(node:HTMLElement){
    const tabs=this.list.querySelector<HTMLElement>('.partSwitch')
    this.list.scrollTop+=node.getBoundingClientRect().top-this.list.getBoundingClientRect().top-(tabs?.offsetHeight??0)-5
  }
  act(d:DOMStringMap){
    if(d.sku)this.choose(d.sku)
    if(d.gridCell)this.chooseArea(d.gridCell)
    if(d.related){
      const target=d.site?this.bill.rows.get(d.related)?.locations.find(t=>t.key===d.site):this.item
      if(!target)return
      this.select(d.related,target)
      if(d.site)this.locator.marks='one'
      this.paint(this.container!,this.lang)
      this.locator.frame(d.site&&target.sku===d.related?'inspect':'above')
    }
    if(d.filterParts){
      this.filter=d.filterParts as Filter;this.rows(true)
    }
    if(d.siteTab){
      this.tab=d.siteTab as Tab;this.rows(true)
      if(innerHeight<=550){
        const content=this.list.querySelector<HTMLElement>('.partSwitch + *')
        if(content)this.reveal(content)
      }
    }
    if(d.frame){
      if(d.frame==='inspect'&&!this.examples&&this.samples(this.sku)){this.showExamples(true,'inspect');return}
      if(d.frame==='overview'){this.locationQuery='';this.page=Math.floor(this.index/perPage)}
      this.locator.frame(d.frame as 'overview'|'inspect'|'above'|'solo')
      this.rows(true)
    }
    if(d.mark){
      this.locator.setMarks(d.mark as 'one'|'all'|'off')
      this.indicators();this.update(true)
    }
    if(d.pin!==undefined)this.cluster(Number(d.pin))
    if(d.location!==undefined)this.visit(Number(d.location),'above',true)
    if(d.sheetPage!==undefined){this.page=Number(d.sheetPage);this.places();this.showList()}
    if(d.countPack)this.setOwned(Number(d.countPack),true)
    switch(d.do){
      case 'byArea':this.browse();break
      case 'template':if(this.item)templates(this.lang,templateAt(this.item.key,this.rail.selected));break
      case 'bents':if(this.item)bents(this.lang,this.item.key,site=>this.act({related:'bent',site}));break
      case 'linden':this.file(lindenCSV(this.lang),'N-02-Trestles-'+codeOf(this.lang)+'.csv');break
      case 'patterns':if(this.item)patterns(this.lang,this.item.key,key=>{
        const i=this.current?.locations.findIndex(t=>t.key===key)
        if(i!==undefined&&i>=0){this.locator.marks='one';this.visit(i,'above')}
      });break
      case 'beds':this.file(bedCSV(this.lang),'N-02-Roadbeds-'+codeOf(this.lang)+'.csv');break
      case 'stockCut':if(this.measured&&longStock.has(this.sku))this.file(stockCSV(this.measured,this.lang),'N-02-'+this.sku+'-'+codeOf(this.lang)+'.csv');break
      case 'marketGrade':this.file(thai.profileCSV(this.lang),'N-08-profile-'+codeOf(this.lang)+'.csv');break
      case 'marketFeeds':this.file(thai.feederCSV(this.lang),'N-08-feeders-'+codeOf(this.lang)+'.csv');break
      case 'polarGrade':this.file(profileCSV(this.lang),'N-07-profile-'+codeOf(this.lang)+'.csv');break
      case 'polarFeeds':this.file(feederCSV(this.lang),'N-07-feeders-'+codeOf(this.lang)+'.csv');break
      case 'cuts':{
        const id=this.rail.layout.id
        const exportCuts=id==='08'?thai.cutCSV:id==='07'?polarCSV:id==='05'?londonCSV:id==='03'?forestCSV:cutCSV
        this.file(exportCuts(this.lang),'N-'+id+(id==='05'||id==='07'||id==='08'?'-PECO-SL-300F-':'-Atlas-2500-')+codeOf(this.lang)+'.csv')
        break
      }
      case 'risers':this.file(riserCSV(this.lang),'N-02-Risers-'+codeOf(this.lang)+'.csv');break
      case 'piers':this.file(pierCSV(this.lang),'N-02-Piers-'+codeOf(this.lang)+'.csv');break
      case 'nearby':if(this.item)this.browse(this.grid.square(this.item),areaLayer(this.item));break
      case 'examples':this.showExamples(!this.examples);break
      case 'clearParts':this.select('');this.cat='';this.query='';this.filter='allItems';this.paint(this.container!,this.lang);break
      case 'backParts':this.choose(this.sku);break
      case 'showList':this.tab='siteTab';this.rows(true);this.showList();break
      case 'partition':{
        this.locationQuery='';this.page=Math.floor(this.index/perPage)
        this.locator.frame('overview',true,!this.locator.dividing)
        this.rows(true);break
      }
      case 'showAll':this.locator.group=undefined;this.locationQuery='';this.page=Math.floor(this.index/perPage);this.locator.frame('overview');this.rows(true);break
      case 'card':{
        if(this.current)partCard(this.rail.layout,this.current,this.index,this.image,this.cupboard,this.lang)
          .catch(()=>{const warning=this.container?.querySelector<HTMLElement>('.cardError');if(warning)warning.hidden=false})
        break
      }
      case 'placements':if(this.measured)this.file(placementCSV(this.measured,this.lang,this.rail.layout.table),'N-'+this.rail.layout.id+'-'+this.sku.replace(/[^a-z0-9-]/gi,'_')+'-locations-'+codeOf(this.lang)+'.csv');break
      case 'orderSheet':{
        this.review.open(this.rail.layout,this.bill.total,this.cupboard,this.pictures,this.lang,
          rows=>this.download(this.lang,true,rows),sku=>{
            this.query='';this.cat='';this.filter='allItems'
            this.select(sku);this.paint(this.container!,this.lang);this.locator.frame('overview')
            this.update(true)
          })
        break
      }
      case 'saveCount':{
        const layout=this.rail.layout
        this.readStock()
        this.file(inventoryFile(layout,this.cupboard),'N-'+layout.id+'-stock.json','application/json')
        break
      }
      case 'loadCount':{
        const picker=document.createElement('input')
        picker.type='file';picker.accept='.json,application/json'
        picker.onchange=()=>{
          const f=picker.files?.[0]
          if(!f)return
          inventoryImport(f,this.rail.layout,this.lang,()=>{this.refreshStock();return this.cupboard},
            (from,selected)=>{
              applyInventory(this.cupboard,from,selected)
              this.saveStock()
              this.rows(true)
            })
        }
        picker.click()
        break
      }
      case 'shopping':this.download(this.lang,true);break
      case 'download':this.download(this.lang);break
      case 'inspect':case 'previous':case 'next':this.move(d.do==='next'?1:d.do==='previous'?-1:0);break
    }
  }
  private setOwned(n:number,relative=false){
    if(!this.current?.product.pack)return
    this.readStock()
    this.cupboard.set(this.sku,relative?n+this.cupboard.get(this.sku):n)
    this.saveStock()
  }
  private saveStock(){
    try{localStorage.setItem(this.storageKey,this.cupboard.serialize());this.saved=true}catch{this.saved=false}
    this.indicators()
  }
  paint(el:HTMLElement,l:Lang){
    this.lang=l;this.container=el
    const t=this.t
    el.innerHTML=`<div class="partHead">
      <div class="partTotals"><span>${t('fixed')} <b id="fixedCount">${this.bill.fixedBoxes}</b></span>
        <span>${t('stock')} <b id="stockCount">${this.bill.trainBoxes}</b></span>
        <span>${t('need')} <b id="cartTotal"></b> <span data-cart-unit></span></span></div>
      <div class="filters">
        <button data-do="backParts" title="${t('backParts')}" aria-label="${t('backParts')}">${icon('prev',18)}</button>
        <label>${icon('search',16)}<input id="find" type="search" enterkeyhint="search" autocomplete="off" placeholder="${t('quickFind')}" aria-label="${t('idHint')}" title="${t('idHint')}" value="${esc(this.query)}"></label>
        <select id="filter" aria-label="${t('all')}"><option value="">${t('all')}</option>${Object.entries(categories).map(([key,v])=>
          `<option value="${key}" ${key===this.cat?'selected':''}>${tr(v,l)}</option>`).join('')}</select>
        <button data-do="download" class="export" title="${t('fullBill')} CSV" aria-label="${t('fullBill')} CSV">${icon('export',16)}<span>CSV</span></button>
      </div><div class="partFacets"></div></div><div class="rows"></div>
      <footer class="shopping"><button data-do="orderSheet" aria-haspopup="dialog" title="${t('reviewCart')}">${icon('shop',17)} <b data-balance></b> ${icon('next',14)}</button>
      <button data-do="shopping" class="dark" title="${t('buyListFile')}">${icon('export',15)}${t('cart')} CSV</button></footer>`
    const find=el.querySelector<HTMLInputElement>('#find')!
    find.oninput=()=>{this.query=find.value;this.select('');this.rows(true)}
    find.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return
      const q=siteKey(this.query)
      if(!q)return
      const exact=this.matches.find(r=>r.locations.some(p=>p.sku===r.product.sku&&p.key.toLowerCase()===q))
      const sku=exact?.product.sku??this.matches.find(r=>foldCode(idOf(r.product))===foldCode(q))?.product.sku??
        (this.matches.length===1?this.matches[0].product.sku:undefined)
      if(sku){
        e.preventDefault();find.blur();this.select(sku)
        this.rows(true)
        this.locator.frame(exact?'above':'overview')
      }
    }
    el.querySelector<HTMLSelectElement>('#filter')!.onchange=e=>{
      this.cat=(e.target as HTMLSelectElement).value as Category|'';this.select('');this.rows(true)
    }
    this.rows(true)
  }
  rows(focus:boolean){
    const root=this.container!
    if(!root?.isConnected)return
    const t=this.t,l=this.lang,list=this.list,scroll=list.scrollTop
    const active=this.current
    if(active&&!active.used)this.select('')
    if(!this.item)this.index=0
    root.dataset.selected=this.item?'true':'false'
    root.dataset.tab=this.tab
    this.slotInput=undefined
    if(this.item&&active){
      list.innerHTML=`<article class="partRow picked">${this.detail(active)}</article>`
      const map=list.querySelector<HTMLCanvasElement>('#mini')
      if(map)map.onclick=e=>{
        const i=closestLocation(map,this.rail,active.locations,e.clientX,e.clientY)
        if(i>=0)this.visit(i,'above')
      }
      const own=this.slotInput=list.querySelector<HTMLInputElement>('#owned')??undefined
      if(own){
        own.onfocus=()=>own.select()
        own.oninput=()=>{if(own.value!==''&&Number.isFinite(own.valueAsNumber))this.setOwned(own.valueAsNumber)}
        own.onblur=()=>{own.value=String(this.cupboard.get(active.product.sku))}
        own.onkeydown=e=>{if(e.key==='Enter')own.blur()}
      }
      for(const box of list.querySelectorAll<HTMLInputElement>('input[data-loose]')){
        const id=box.dataset.loose!
        box.onfocus=()=>box.select()
        box.oninput=()=>{
          if(box.value===''||!Number.isFinite(box.valueAsNumber))return
          this.readStock()
          this.cupboard.setLoose(active.product,id,box.valueAsNumber)
          this.saveStock()
        }
        box.onblur=()=>{box.value=String(this.cupboard.loose(active.product,id))}
        box.onkeydown=e=>{if(e.key==='Enter')box.blur()}
      }
      const area=list.querySelector<HTMLSelectElement>('#areaChoice')
      if(area)area.onchange=()=>this.chooseArea(area.value)
      const field=list.querySelector<HTMLInputElement>('#spotQuery')
      if(field){
        field.oninput=()=>{this.locationQuery=field.value;this.page=0;this.places()}
        field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&this.locationIds.length){
          e.preventDefault();field.blur();this.visit(this.locationIds[0],'above',true)
        }}
      }
      this.places()
      this.locator.paint()
    }else{
      this.locator.end()
      const q=siteKey(this.query)
      const base=this.bill.total.filter(({product:p,locations})=>
        (!this.cat||this.cat===p.cat)&&(!q||matchesProduct(p,q)||p.maker.toLowerCase().concat(' ',idOf(p)).includes(q)||
        (this.assemblies||/[-@]/.test(q))&&locations.some(it=>it.key.toLowerCase()===q)))
      const groups={allItems:base,onlyBuy:base.filter(r=>this.cupboard.remaining(r)>0),
        onlyOwned:base.filter(r=>this.cupboard.hasStock(r))}
      this.matches=groups[this.filter]
      root.querySelector('.partFacets')!.innerHTML=(Object.keys(groups) as Filter[]).map(k=>
        `<button data-filter-parts="${k}" aria-pressed="${this.filter===k}">${t(k)} <small>${groups[k].length}</small></button>`).join('')
      let markup=''
      for(const [category,label] of Object.entries(categories)){
        const section=this.matches.filter(r=>r.product.cat===category)
        if(!section.length)continue
        markup+=`<h4>${tr(label,l)} <i>${section.length}</i></h4>`
        for(const row of section){
          const p=row.product,amount=readable(row.used,p.unit,l),n=this.cupboard.remaining(row)
          const stock=this.filter==='onlyOwned'?this.cupboard.plan(row):undefined
          markup+=`<article class="partRow"><button class="rowButton" aria-expanded="false" data-sku="${p.sku}">
            <img src="${this.pictures[p.sku]}" alt="" loading="lazy" decoding="async">
            <span><b>${esc(tr(p.title,l))}</b><small>${esc(p.maker)} ${esc(idOf(p))}</small>
              <small>${t('usedShort')} ${amount.quantity} ${amount.unit} · ${row.locations.length} ${counter(l,'positions',row.locations.length)}</small>
              ${stock?`<small class="ownedQty">${t('inventory')} ${stock.owned} ${counter(l,'packages',stock.owned)}${stock.loose?' + '+fmt(stock.loose)+' '+tr(units[p.unit],l):''}</small>`:''}</span>
            <strong class="${n?'':'ready'}">${!p.pack?t(p.availability==='handmade'?'handmade':'existing'):n?`<small>${t('qtyLabel')}</small>${n} ${counter(l,'packages',n)}`:t('readyCount')}</strong>${icon('next',14)}
          </button></article>`
        }
      }
      const hint=t('paper' in this.rig?'selectionHelp':'partsSearchHint')
      list.innerHTML=markup?`<p class="tip">${this.grid.step===381?hint.replace('A-024','A-02'):hint}</p>${markup}`:
        `<p class="tip">${t(this.filter==='onlyOwned'&&!q?'inventoryTip':'noneFound')}</p><button class="resetList" data-do="clearParts">${t('clearSearch')}</button>`
      list.insertAdjacentHTML('afterbegin',`<button class="byArea" data-do="byArea" aria-haspopup="dialog">${icon('overhead',18)}
        <b>${t('areaTitle')}</b><small>${this.grid.step===381?'381 × 381 mm':this.grid.d===2480?'50 × 50 / 40 × 48 cm':this.grid.d===2200?'50 × 50 / 50 × 20 cm':'50 × 50 cm'}</small>${icon('next',15)}</button>`)
      if(this.filter==='onlyOwned'){
        const n=stocked(this.rail.layout,this.cupboard).length
        list.insertAdjacentHTML('afterbegin',`<section class="stockTools">
          <b>${t('inventory')} · ${n} ${counter(l,'cartUnits',n)}</b>
          <p>${t(this.saved?'carryStock':'localOnly')}</p>
          <div><button data-do="saveCount" ${n?'':'disabled'}>${icon('export',16)}${t('saveCount')}</button>
          <button data-do="loadCount">${icon('import',16)}${t('loadCount')}</button></div></section>`)
      }
    }
    list.scrollTop=focus?0:scroll
    this.indicators()
    this.update(true)
  }
  private indicators(){
    const root=this.container!,row=this.current,t=this.t
    const left=this.cupboard.total(this.bill.total)
    function set(s:string,text:string){for(const el of root.querySelectorAll(s))el.textContent=text}
    set('#stockCount',String(this.bill.trainBoxes));set('#cartTotal',String(left))
    set('[data-cart-unit]',counter(this.lang,'packages',left))
    set('[data-balance]',left?t('qtyLabel')+' '+left+' '+counter(this.lang,'packages',left):t('readyCount'))
    const buy=root.querySelector<HTMLButtonElement>('[data-do=shopping]')!
    buy.disabled=!left
    root.querySelector<HTMLButtonElement>('[data-do=orderSheet]')!.disabled=!left
    if(!row)return
    const {owned:n,loose,buy:toBuy,spare,fields}=this.cupboard.plan(row)
    const unit=tr(units[row.product.unit],this.lang)
    set('[data-remaining]',row.product.pack?String(toBuy):'')
    set('[data-buy-unit]',counter(this.lang,'packages',toBuy))
    set('[data-stock-note]',t(this.saved?fields.length?'looseNote':'personalNote':'localOnly'))
    set('[data-loose-total]',loose?fmt(loose)+' '+unit:t('noLoose'))
    set('[data-after]',fmt(spare)+' '+unit)
    for(const [i,field] of fields.entries()){
      set('[data-extra="'+i+'"]',fmt(Math.max(0,(n+toBuy)*field.pack+field.loose-field.used))+' '+unit)
    }
    for(const b of root.querySelectorAll<HTMLButtonElement>('[data-count-pack]'))b.disabled=Number(b.dataset.countPack)<0?!n:n>=stockLimit
    const editing=(input:HTMLInputElement)=>document.hasFocus()&&document.activeElement===input
    if(this.slotInput&&!editing(this.slotInput))this.slotInput.value=String(n)
    for(const input of root.querySelectorAll<HTMLInputElement>('input[data-loose]')){
      if(!editing(input))input.value=String(this.cupboard.loose(row.product,input.dataset.loose))
    }
    for(const b of root.querySelectorAll<HTMLButtonElement>('[data-mark]'))b.setAttribute('aria-pressed',String(this.locator.marks===b.dataset.mark))
  }
  private detail(row:Row) {
    const {product:p}=row,l=this.lang,t=this.t,part=this.item!,n=row.locations.length
    const cell=(value:number)=>{
      const text=readable(value,p.unit,l)
      return `<strong title="${text.exact}">${text.quantity} <small>${text.unit}</small></strong>`
    }
    const origin=esc(p.maker)+' '+esc(idOf(p))
    const display=t(['land','power','trains'].includes(p.cat)||['wire','shed','greenhouse','23-001','T1345','24-410','5190648','81203','MBT08','122'].includes(p.sku)?'useSite':'modelDemo')
    const cells=`<div class="counts"><div>${t('used')}${cell(row.used)}</div>
      <div>${t('per')}${p.pack?cell(p.pack):'<strong>–</strong>'}</div>
      <div>${t('packCount')}<strong>${p.pack?row.packs:t(p.availability==='handmade'?'handmade':'existing')}</strong></div>
      <div>${t(this.tab==='buyTab'?'plannedSpare':'spare')}${p.pack?cell(row.spare):'<strong>–</strong>'}</div></div>`
    const tabs=`<div class="partSwitch">${(['siteTab','buyTab','infoTab'] as const).map(k=>
      `<button data-site-tab="${k}" aria-pressed="${this.tab===k}">${t(k==='siteTab'&&this.examples?'samplesTab':k)} ${k==='siteTab'?n:k==='buyTab'?'<span data-remaining></span>':''}</button>`).join('')}</div>`
    const hero=`<div class="productHead"><button data-part-photo="${p.sku}" title="${t('photoZoom')}" aria-label="${t('photoZoom')}">
        <img src="${this.pictures[p.sku]}" alt="${esc(tr(p.title,l))}">${icon('magnify',16)}</button><div>
        <small>${origin}</small><h3>${esc(tr(p.title,l))}</h3><p>${esc(tr(p.intro??uses[p.sku]??p.note,l))}</p></div></div>`
    const about=`<button class="productPrint" data-part-photo="${p.sku}" title="${t('photoZoom')}">
      <img src="${this.pictures[p.sku]}" alt="${esc(tr(p.title,l))}"><small>${display}</small></button>
      <p class="tip">${t('compareNote')}</p>`
    const ofoten=this.rail.layout.id==='07',market=this.rail.layout.id==='08'
    const railCut=p.sku==='SL-300F'?(market?thai.byCut:ofoten?polarCuts:londonCuts).get(part.key):this.rail.layout.id==='03'&&p.sku==='2500'&&forestCuts.get(part.key)
    const cut=this.rail.layout.id==='02'&&byCut.get(part.key),frame=byFrame.get(part.key)
    const printable=this.rail.layout.id==='02'&&(cut||frame||/^(?:(?:Portal|Bore)-\d+|[JW]-[ABCD]-\d+)$/.test(part.key))
    const bridge=bridgesByKey.get(part.key),bed=byBed.get(part.key)
    const trestle=timberBySite.get(part.key),bent=bentByKey.get(part.key)
    const wood=trestle?`<div class="cutRow">
      <button data-do="bents" aria-haspopup="dialog">${icon('print',16)}${tr(lumber.drawing,l)}</button>
      <button data-do="linden" title="${tr(lumber.saw,l)}">${icon('export',15)}${tr(lumber.table,l)} · CSV</button>
      ${bent?templateButton(l):''}<span>${bent?bent.site+' · ↓ '+bent.depth.toFixed(2)+' mm':trestle.id+' · '+trestle.plan.span.id}</span></div>`:''
    const gradeButton=`<button data-do="${market?'marketGrade':'polarGrade'}">${icon('export',15)}${tr(profileTitle,l)} · CSV</button>`
    const extra=market&&['mk-feed','mk-bus'].includes(p.sku)||ofoten&&['of-feed','of-bus'].includes(p.sku)?
      `<div class="cutRow"><button data-do="${market?'marketFeeds':'polarFeeds'}">${icon('export',15)}${tr(feederTitle,l)} · CSV</button></div>`:
      market&&['mk-span','mk-cross','mk-stall'].includes(p.sku)||ofoten&&['of-truss','of-pier','of-bore','of-gallery'].includes(p.sku)?`<div class="cutRow">${gradeButton}</div>`:''
    const schedule=railCut?`<div class="cutRow">
      <button data-do="cuts" title="${tr(market?thai.cutNote:ofoten?polarNote:p.sku==='SL-300F'?londonNote:cutNote,l)}">${icon('export',15)}${tr(headings.plan,l)} · CSV</button>
      ${market||ofoten?gradeButton:''}<span>${railCut.key}${!railCut.line.loop?' · '+tr(['無電展示軌','Unpowered display track'],l):''} · #${railCut.stock} · ${tr(headings.blank,l)} ${(railCut.length+railCut.allow).toFixed(2)} mm</span></div>`:bed?`<div class="cutRow">
      <button data-do="patterns" aria-haspopup="dialog">${icon('print',16)}${tr(headings.sheets,l)}</button>
      <button data-do="beds" title="${tr(headings.bedNote,l)}">${icon('export',15)}${tr(headings.beds,l)} · CSV</button>
      ${templateButton(l)}<span>${bed.id} · ${bed.width} × ${bed.height} mm</span></div>`:bridge?`<div class="cutRow">
      <button data-do="piers" title="${tr(headings.postNote,l)}">${icon('export',15)}${tr(headings.piers,l)} · CSV</button>
      ${templateButton(l)}<span>${bridge.key==='S3'?'S3 + S4':bridge.key} · ${bridge.span.id}</span></div>`:frame?`<div class="cutRow">
      <button data-do="risers" title="${tr(headings.test,l)}">${icon('export',15)}${tr(headings.frames,l)} · CSV</button>
      ${templateButton(l)}<span>${frame.id} · ${tr(headings.post,l)} ${frame.post.toFixed(1)} mm</span></div>`:cut&&p.sku==='2500'?`<div class="cutRow">
      <button data-do="cuts" title="${tr(headings.note,l)}">${icon('export',15)}${tr(headings.plan,l)} · CSV</button>
      ${templateButton(l)}<span>${cut.id} · #${cut.stick} · ${cut.blank} mm</span></div>`:
      printable?`<div class="cutRow">${templateButton(l)}<span>${part.key}</span></div>`:''
    const cutsOfStock=this.rail.layout.id==='02'&&longStock.has(p.sku)?divideStock(row):null
    const selection=cutsOfStock?.sticks.find(s=>s.picks.some(q=>q.item===part))
    const allocation=selection?`<div class="cutRow">
      <button data-do="stockCut" title="${tr(stockLabels.remark,l)}">${icon('export',15)}${tr(stockLabels.pattern,l)} · CSV</button>
      <span>#${selection.stock} · ${tr(stockLabels.remaining,l)} ${fmt(selection.left)} mm</span></div>`:''
    return `<section class="partDetail">${hero}${cells}${schedule}${extra}${wood}${allocation}${tabs}
      ${this.tab==='siteTab'?this.location(row,part):this.tab==='infoTab'?about+this.specs(row,part):this.purchase(row,part)}
      </section>`
  }
  private looseFields(row:Row){
    const {fields,loose}=this.cupboard.plan(row)
    if(!fields.length)return ''
    const t=this.t,l=this.lang,p=row.product,unit=tr(units[p.unit],l)
    const decimal=byWeightOrVolume(p)
    return `<details class="looseStock" ${loose?'open':''}>
      <summary>${t('looseStock')} <b data-loose-total></b></summary>
      ${p.components?`<p class="tip">${t('looseKit')}</p>`:''}
      ${fields.map((f,i)=>`<label><span>${f.id?esc(tr(f.title,l)):t('looseCount')}
        <small>${t('usedShort')} ${fmt(f.used)} ${unit} · ${t('spare')} <b data-extra="${i}"></b></small></span>
        <input type="number" inputmode="${decimal?'decimal':'numeric'}" data-loose="${esc(f.id)}" min="0"
          max="${stockLimit}" step="${decimal?'.001':'1'}" value="${f.loose}">
        <span>${unit}</span></label>`).join('')}
      ${p.components?`<div>${t('afterPurchase')} <b data-after></b></div>`:''}
    </details>`
  }
  private purchase(row:Row,part:Item){
    const t=this.t
    return (row.product.pack?`<div class="buyPlan"><div><label for="owned">${t('availablePacks')}</label>
      <div class="stockInput"><button data-count-pack="-1" aria-label="${t('stockDecrease')}">${icon('minus',16)}</button>
      <input type="number" inputmode="numeric" id="owned" min="0" max="${stockLimit}" step="1" value="${this.cupboard.get(this.sku)}">
      <button data-count-pack="1" aria-label="${t('stockIncrease')}">${icon('plus',16)}</button></div></div>
      <div><small>${t('need')}</small><b><strong data-remaining></strong> <span data-buy-unit></span></b></div></div>
      ${this.looseFields(row)}
      <p class="tip" data-stock-note></p>`:`<p class="tip">${t(row.product.availability==='handmade'?'handmadeNote':'existsNote')}</p>`)+`<div class="partFiles">
        <button data-do="card">${icon('camera',16)}${t('partCard')}</button>
        <button data-do="placements">${icon('export',15)}${t(this.samples(this.sku)?'areaFile':'filePositions')}</button>
      </div><p class="cardError" hidden>${t('photoError')}</p>`+this.specs(row,part,true)
  }
  private components(part:Installation){
    if(!this.assemblies)return ''
    const l=this.lang
    const link=(sku:string,target:Installation)=>{
      const row=this.bill.rows.get(sku)
      if(!row?.used||!row.locations.includes(target))return ''
      const p=row.product,{qty}=charge(p,target)
      if(!qty)return ''
      const amount=readable(qty,p.unit,l)
      const ref=target!==part?target.key:p.pack?p.maker+' '+idOf(p):''
      return `<button data-related="${esc(sku)}" data-site="${esc(target.key)}">
        <img alt="" src="${this.pictures[sku]}"><span>${esc(tr(p.title,l))}${ref?'<small>'+esc(ref)+'</small>':''}</span>
        <b title="${esc(amount.exact)}">${amount.quantity} ${amount.unit}</b>${icon('next',13)}</button>`
    }
    const sites=this.assemblies.get(part.key)?.map(t=>link(t.sku,t)).filter(Boolean)??[]
    const group=sites.join('')
    const supplies=[part.sku,...(part.materials??[]).map(q=>q.sku)].filter(k=>k!==this.sku).map(k=>link(k,part)).join('')
    if(!group&&!supplies)return ''
    const block=(label:string,rows:string,open:boolean)=>rows?
      `<details class="assembly" ${open?'open':''}><summary>${esc(label)}</summary>${rows}</details>`:''
    return block(tr(['一起安裝的配件','Matching parts at this site'],l)+' · '+sites.length,group,sites.length<=6)
      +block(tr(['這裡的用料，已計入總量','Materials here, included in totals'],l),supplies,this.tab!=='siteTab'||!group)
  }
  private specs(row:Row,part:Item,buy=false){
    const {product:p}=row,t=this.t,l=this.lang
    const heading=(label:Key,contents:string)=>`<div class="spec"><span>${t(label)}</span><div>${contents}</div></div>`
    const link=(key:Key,url:string)=>url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(key)} ${icon('link',13)}</a>`:''
    const more=part.materials?.map(m=>this.bill.rows.get(m.sku)!.product).filter(x=>x.sku!==p.sku)??[]
    if(p.sku!==part.sku)more.unshift(this.bill.rows.get(part.sku)!.product)
    const supply=`<div class="supplyInfo">${heading('supply',tr(regions[p.region],l)+(p.checked?' · '+p.checked:'')+'<br>'+tr(availability[p.availability],l))}
      ${p.estimated?`<strong class="estimate">${t('estimated')}</strong>`:''}
      <div class="links">${link('source',p.source)} ${link('retail',p.outlet)}</div></div>`
    return `${buy?supply:''}${p.availability==='handmade'?'':`<div class="jp" lang="${p.region==='JP'?'ja':p.region==='DE'?'de':'en'}">${esc(p.ja)}</div>`}
      ${heading('details',esc(p.size))}${heading('per',esc(tr(p.contents,l)))}
      ${row.details.length?heading('packDetails',row.details.map(it=>esc(tr(it.name,l))+' '+fmt(it.used)+' / '+fmt(it.spare)).join('<br>')+'<p>'+t('differentKit')+'</p>'):''}
      ${tr(p.note,l)?heading('materials',esc(tr(p.note,l))):''}${buy?'':supply}
      ${this.assemblies?this.components(part):more.length?`<div class="also">${t('material')} ${more.map(a=>`<button data-related="${a.sku}">${esc(tr(a.title,l))}</button>`).join('')}</div>`:''}
      ${part.moving&&!('paper' in this.rig)?`<button class="dark swap" data-do="collection">${icon('collection',17)}${t('collection')} · ${t('swap')}</button>`:''}
      ${p.pack?`<p class="tip">${t('supplyCheck')}</p>`:''}`
  }
  private location(row:Row,part:Item & Example){
    const {product:p}=row,t=this.t,l=this.lang,n=row.locations.length
    const group=this.locator.group
    const count=group?.length??n,ordinal=(group?.indexOf(this.index)??this.index)+1
    const alloc=charge(p,this.examples?this.measured!.locations[0]:part),surface=this.bill.rows.get(part.sku)!.product
    const cells=n>5?[...this.grid.squares(row.locations)].sort(([a],[b])=>a.localeCompare(b)):[]
    const grid=cells.length>1?`<select id="areaChoice" title="${t('gridPick')}" aria-label="${t('gridPick')}">
      <option value="">${t('anySquare')}</option>${cells.map(([code,items])=>
        `<option value="${code}" ${this.locator.area===code?'selected':''}>${code} · ${items.length}</option>`).join('')}</select>`:''
    const value=readable(alloc.qty,p.unit,l)
    const amount=alloc.qty?value.quantity+' '+value.unit:t('coveredShort')
    const examples=this.samples(p.sku)
    return `${examples?`<button class="sampleLink" data-do="examples" aria-pressed="${!!part.example}">
      ${icon(part.example?'overhead':'locate',17)}${t(part.example?'toArea':'examples')}${part.example?'':' · '+examples.length}${icon('next',14)}</button>`:''}
      <div class="where">
      <canvas title="${t('jumpMap')}" role="img" aria-label="${n} ${counter(l,'positions',n)}" id="mini"></canvas>
      <div class="site">
        <div class="cycle"><button data-do="previous" title="${t('prev')}" aria-label="${t('prev')}" ${count<2?'disabled':''}>${icon('prev',15)}</button>
        <button data-do="showList" title="${t(group?'clusterList':'fullList')}">${ordinal} / ${count}</button>
        <button data-do="next" title="${t('next')}" aria-label="${t('next')}" ${count<2?'disabled':''}>${icon('next',15)}</button></div>
        <button class="dark" data-do="inspect">${icon('locate',16)} ${t('paper' in this.rig?'above':'locate')}</button>
      </div></div>
      <div class="pinModes" role="group" aria-label="${t('pinMode')}">${([['all','allPins'],['one','pinOne'],['off','noPins']] as const).map(([k,key])=>
        `<button data-mark="${k}" ${this.locator.mode==='solo'?'disabled':''}>${t(key)}</button>`).join('')}</div>
      <div class="siteReadout">
      <b id="address"></b> <span>${t(part.example?'areaUsed':'amountHere')} ${amount}</span>
      <div class="partAddress"><b>${esc(part.key)}</b><span id="orientation"></span></div>
      <div class="benchDatum" title="${t('anchorNote')}"><span>${t('edgeLeft')} <b id="fromLeft"></b></span><span>${t('edgeBack')} <b id="fromBack"></b></span></div>
      <div class="coords" id="spatial"></div>
      <button class="neighbours" data-do="nearby" aria-haspopup="dialog">${icon('overhead',16)} ${t(areaLayer(part)==='shared'?'areaShared':'nearbyParts')} ${icon('next',13)}</button>
      ${!alloc.direct?`<span>${t('subUse')} <button class="host" data-related="${part.sku}">${esc(tr(surface.title,l))} ↗</button></span>`:''}
      ${alloc.variant?`<span>${esc(tr(alloc.variant.title,l))}</span>`:''}
      ${!alloc.qty?`<p class="placeNote">${t('qtyAtPoint')}</p>`:''}
      ${part.size[0]>=4000?`<p class="placeNote">${t(part.example?'exampleHint':'notVisible')}</p>`:''}
      ${part.note?`<p class="placeNote">${esc(tr(part.note,l))}</p>`:''}
      </div>
      ${this.components(part)}
      <div class="locationSheet">
        <div class="siteHeader"><h3>${t(this.locator.group?'clusterList':part.example?'examples':'fullList')}</h3>
          <b id="spotCount"></b>${this.locator.group?`<button data-do="showAll">${t('firstPlace')}</button>`:''}</div>
        ${n>5?`<div class="spotFilters">${grid}<label class="spotSearch">${icon('search',15)}<input type="search" id="spotQuery" placeholder="${t('locationLabel')}" aria-label="${t('locationLabel')}" value="${esc(this.locationQuery)}"></label></div>`:''}
        <div class="locations"></div><p class="tip">${t(this.grid.d===1880?'thaiSize':this.grid.d===2480?'ofotenSize':this.grid.d===2200?'londonSize':this.grid.d===1500?'syltSize':this.grid.step===381?'alpineSize':'tableSize')}</p>
      </div>`
  }
  private places(){
    const row=this.current,list=this.list.querySelector<HTMLElement>('.locations')
    if(!list||!row)return
    const q=foldCode(this.locationQuery),l=this.lang,t=this.t
    const indices=this.locator.group??row.locations.map((_,i)=>i)
    const found=this.locationIds=indices.filter(i=>{
      const p=row.locations[i]
      return p&&(!q||[p.key,this.grid.zone(p,0),this.grid.zone(p,1),this.grid.zone(p,l),this.grid.square(p),...(p.note??[]),p.note?tr(p.note,l):'',
        ...(charge(row.product,p).variant?.title??[]),tr(charge(row.product,p).variant?.title??['',''],l)].some(text=>foldCode(text).includes(q)))
    })
    const pages=Math.ceil(found.length/perPage)
    this.page=Math.max(0,Math.min(this.page,pages-1))
    this.list.querySelector('#spotCount')!.textContent=String(found.length)
    const start=this.page*perPage
    list.innerHTML=(found.slice(start,start+perPage).map(i=>{
      const part=row.locations[i],{qty,variant}=charge(row.product,part)
      const label=readable(qty,row.product.unit,l)
      return `<button data-location="${i}" aria-pressed="${i===this.index}">
        <i>${this.grid.square(part)}</i><span><b>${esc(this.grid.zone(part,l))}</b><small>${esc(part.key)}${variant?' · '+esc(tr(variant.title,l)):''}</small></span>
        <small>${this.examples?t('sampleLabel'):qty?label.quantity+' '+label.unit:t('coveredShort')}</small>${icon('next',13)}</button>`
    }).join('')||`<p class="tip">${t('noSite')}</p>`)+(pages>1?`<div class="pageNav">
      <button data-sheet-page="${this.page-1}" aria-label="${t('pageBack')}" ${!this.page?'disabled':''}>${icon('prev',16)}</button>
      <span>${this.page+1} / ${pages}</span>
      <button data-sheet-page="${this.page+1}" aria-label="${t('pageNext')}" ${this.page===pages-1?'disabled':''}>${icon('next',16)}</button>
      </div>`:'')
  }
  update(force=false,now=performance.now()){
    const row=this.current,part=this.item
    if(!row||!part||!this.container?.isConnected)return
    this.locator.tick(now)
    if(!force&&now<this.lastMini)return
    this.lastMini=now+195
    if(!force&&!part.moving&&!row.locations.some(it=>it.moving))return
    const canvas=this.container.querySelector<HTMLCanvasElement>('#mini')
    if(canvas)plan(canvas,this.rail,row.locations,this.index,this.locator.marks)
    const at=(s:string,text:string)=>{const el=this.container!.querySelector(s);if(el&&el.textContent!==text)el.textContent=text}
    at('#orientation',part.example?this.t('sampleLabel')+' '+(this.index+1):(((Math.round(part.yaw*1800/Math.PI)%3600+3600)%3600)/10).toFixed(1)+'°')
    const [w,,d]=this.rail.layout.table
    at('#fromLeft',(part.pos[0]+w/2).toFixed(1)+' mm')
    at('#fromBack',(part.pos[2]+d/2).toFixed(1)+' mm')
    at('#spatial','X Y Z   '+part.pos.map(q=>q.toFixed(1)).join(' · ')+' mm')
    at('#address',this.grid.square(part)+' · '+this.grid.zone(part,this.lang))
    if(!force){
      for(const b of this.container.querySelectorAll<HTMLElement>('[data-location]')){
        const p=row.locations[Number(b.dataset.location)]
        if(p?.moving){const el=b.querySelector('i')!;if(el.textContent!==this.grid.square(p))el.textContent=this.grid.square(p)}
      }
    }
  }
  download(l:Lang,cart=false,rows?:Row[]){
    const data=cart?this.cupboard.shopping(rows??this.bill.total,l):this.bill.csv(l)
    this.file(data,'N-'+this.rail.layout.id+(rows?'-selected-':cart?'-shopping-':'-')+codeOf(l)+'.csv')
  }
  private file(data:string,name:string,mime='text/csv'){
    const blob=new Blob([data],{type:mime+';charset=UTF-8;'})
    const a=document.createElement('a')
    const url=URL.createObjectURL(blob)
    a.href=url;a.download=name
    a.hidden=true;document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),10000)
  }
}

import { tr } from '../i18n/index.ts'
import type { Installation,Product,Category,Supply,Unit } from './types.ts'
import type { Bilingual } from './geometry.ts'

import type { Lang } from '../i18n/index.ts'
export type { Lang } from '../i18n/index.ts'
export const categories:Record<Category,Bilingual>={
  rails:['軌道','Track'],turnouts:['道岔','Turnouts'],bridge:['橋梁與支撐','Bridges & supports'],
  power:['供電及控制','Power & control'],station:['車站','Station'],town:['街屋','Town'],
  life:['人物車輛','People & vehicles'],plants:['植被','Vegetation'],land:['造景耗材','Scenic materials'],trains:['列車','Trains']
}
export const availability:Record<Supply,Bilingual>={
  handmade:['自製件・無商品型號','Handmade · no retail number'],
  listed:['有通路，庫存待確認','Listed · check stock'],order:['可選購，數量待確認','Order option · check quantity'],
  absent:['查核通路缺貨','Unavailable at checked shop'],reserve:['預約，交期待確認','Pre-order · confirm date'],
  custom:['接單製作，交期另洽','Made to order · confirm lead time'],
  unknown:['供貨待查','Availability unverified'],existing:['假設現有，免購','Assumed existing']
}
export const units:Record<Unit,Bilingual>={
  piece:['件','pcs'],car:['輛','cars'],m:['m','m'],'m²':['m²','m²'],'m³':['m³','m³'],g:['g','g'],ml:['mL','mL'],
  animal:['隻','animals'],vessel:['艘','vessels'],turbine:['座','turbines'],
  tree:['株','trees'],figure:['人','figures'],vehicle:['台','vehicles'],building:['棟','buildings'],set:['組','sets']
}
export const regions:Record<string,Bilingual>={TH:['泰國','Thailand'],NO:['挪威','Norway'],SE:['瑞典','Sweden'],EU:['歐盟','European Union'],JP:['日本','Japan'],TW:['台灣','Taiwan'],US:['美國','United States'],GB:['英國','United Kingdom'],DE:['德國','Germany'],CH:['瑞士','Switzerland'],FR:['法國','France'],local:['自備','On site']}
export const idOf=(p:Product)=>p.number??p.sku
export const fmt=(n:number)=>String(+n.toFixed(5))
export const boxes=(used:number,pack:number)=>pack?Math.ceil(Math.max(0,used/pack-1e-10)):0
export type Quantity={used:number,packs:number,spare:number,details:{name:Bilingual,used:number,spare:number}[]}
// A replacement train can inherit the old GPU picking slots in reverse
// order. Navigation and exports should still follow the actual consist.
const coachOrder=new Intl.Collator('en',{numeric:true})
type Allocation={part:Installation,qty:number,variant?:string}
export type Row=Quantity & {product:Product,locations:Installation[]}
export function count(p:Product,items:Allocation[]):Row{
  const locations=items.map(it=>it.part)
  const used=items.reduce((s,a)=>s+a.qty,0)
  const checks=p.components?.map((v,i)=>{
    const used=items.filter(a=>(a.variant??p.components![0].id)===v.id).reduce((s,a)=>s+a.qty,0)
    return {name:v.title,used,pack:v.pack}
  })??[]
  if(checks.length){
    if(Math.abs(used-checks.reduce((s,q)=>s+q.used,0))>1e-6)throw Error('Unknown component in '+p.sku)
    const packs=Math.max(...checks.map(q=>boxes(q.used,q.pack)))
    const details=checks.map(i=>({name:i.name,used:i.used,spare:packs*i.pack-i.used}))
    return {product:p,locations,used,packs,spare:details.reduce((a,b)=>a+b.spare,0),details}
  }
  const gross=used>0?used+(p.allowance??0):0
  const packs=boxes(gross,p.pack)
  return {product:p,locations,used,packs,spare:Math.max(0,packs*p.pack-gross),details:[]}
}
// The item list is the scene registry. A surface can also consume a second
// material, e.g. the cut sheet beneath the finish. Keep its real position.
export class Bill {
  records:Installation[]
  products:Product[]
  rows=new Map<string,Row>()
  fixed:Row[]=[]
  rolling:Row[]=[]
  private stock=''
  private live:Installation[]=[]
  private base=new Map<string,Allocation[]>()
  private mobile=new Map<string,Allocation[]>()
  private fixedCount=0
  constructor(products:Product[],items:Installation[]){
    this.products=products;this.records=items
    const grouped=new Map(products.map(p=>[p.sku,[] as Allocation[]]))
    if(grouped.size!==products.length)throw Error('Duplicate catalogue key')
    function add(sku:string,item:Allocation){
      const a=grouped.get(sku)
      if(!a)throw Error('Uncatalogued part '+sku)
      if(item.qty<0||!Number.isFinite(item.qty))throw Error('Bad amount '+sku)
      a.push(item)
    }
    for(const part of items){
      if(part.moving)continue
      add(part.sku,{part,qty:part.qty,variant:part.variant})
      for(const m of part.materials??[])add(m.sku,{part,qty:m.qty})
    }
    for(const p of products)if(p.cat!=='trains'){
      const row=count(p,grouped.get(p.sku)!)
      this.rows.set(p.sku,row)
      if(row.used>0)this.fixed.push(row)
    }
    this.base=grouped
    this.fixedCount=this.fixed.reduce((s,r)=>s+r.packs,0)
    this.refresh(true)
  }
  refresh(force=false) {
    const list=this.records.filter(i=>i.moving&&i.qty>0)
    // Repainting and scratch-building also draw on the fixed sheets. Pool
    // the two demands before rounding, and restore the base when removed.
    const key=list.map(p=>[p.key,p.sku,p.qty,p.variant,...(p.materials??[]).map(m=>m.sku+'='+m.qty)].join(':')).join('|')
    if(!force&&key===this.stock&&list.every((p,i)=>this.live[i]===p))return false
    this.stock=key;this.live=list
    const mobile=new Map<string,Allocation[]>()
    const put=(sku:string,part:Installation,qty:number,variant?:string)=>{
      if(!this.base.has(sku)||qty<0||!Number.isFinite(qty))throw Error('Unknown rolling allocation '+sku)
      if(!mobile.has(sku))mobile.set(sku,[])
      mobile.get(sku)!.push({part,qty,variant})
    }
    for(const p of list){
      put(p.sku,p,p.qty,p.variant)
      for(const m of p.materials??[])put(m.sku,p,m.qty)
    }
    this.fixed=[];this.rolling=[]
    for(const p of this.products){
      const extras=mobile.get(p.sku)??[],before=this.mobile.get(p.sku)??[]
      if(p.cat==='trains'&&extras.length>1)extras.sort((a,b)=>coachOrder.compare(a.part.key,b.part.key))
      let row=this.rows.get(p.sku)
      if(!row||before.length!==extras.length||extras.some(({part,qty,variant},i)=>
        before[i].part!==part||before[i].qty!==qty||before[i].variant!==variant)){
        row=count(p,this.base.get(p.sku)!.concat(extras))
        this.rows.set(p.sku,row)
      }
      if(row.used>0)(p.cat==='trains'?this.rolling:this.fixed).push(row)
    }
    this.mobile=mobile
    return true
  }
  get total(){return [...this.fixed,...this.rolling]}
  get fixedBoxes(){return this.fixedCount}
  get trainBoxes(){return this.total.reduce((s,r)=>s+r.packs,0)-this.fixedCount}
  csv(l:Lang){
    const header=[
      ['範圍','Scope'],['分類','Category'],['品牌','Manufacturer'],['品號或條碼','Product code or JAN'],
      ['名稱','Name'],['原廠品名','Original product name'],['尺寸與規格','Size and specification'],
      ['用量','Used'],['單位','Unit'],['每包數量','Units per pack'],['包裝內容','Pack contents'],
      ['應購包數','Packs to buy'],['餘料','Spare'],['組合包明細（使用／剩餘）','Mixed pack (used / spare)'],
      ['原廠或規格來源','Specification URL'],['通路','Retail URL'],['地區','Market'],['查核日期','Checked'],
      ['供貨狀態','Availability'],['估算或待驗','Estimate or pending fit'],['加工與備註','Fabrication and notes'],['位置數','Locations']
    ].map(a=>tr(a,l))
    const rows=this.total.map(row=>{
      const p=row.product
      return [tr((p.cat==='trains'?['選用列車','Rolling stock']:this.mobile.has(p.sku)?['場景與車輛共用','Shared by layout and stock']:['固定場景','Fixed layout']),l),tr(categories[p.cat],l),
        p.maker,idOf(p),tr(p.title,l),p.ja,p.size,fmt(row.used),tr(units[p.unit],l),p.pack?fmt(p.pack):'',tr(p.contents,l),
        row.packs,fmt(row.spare),row.details.map(q=>tr(q.name,l)+' '+fmt(q.used)+' / '+fmt(q.spare)).join(' · '),
        p.source,p.outlet,tr(regions[p.region],l),p.checked,tr(availability[p.availability],l),
        p.estimated?tr(['是','Yes'],l):tr(['否','No'],l),tr(p.note,l),row.locations.length]
    })
    return '\ufeff'+[header,...rows].map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
  }
}

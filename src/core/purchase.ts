import { allText,counted,optional,tr } from '../i18n/index.ts'
import { availability, boxes, categories, fmt, idOf, regions, units, type Lang, type Row } from './bill.ts'
import type { Installation, Product } from './types.ts'
import {square,zone} from './locations.ts'

export const stockLimit=99999
export function csv(lines:(string|number)[][]){
  return '\ufeff'+lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
}
function amount(n:number){
  return Number.isFinite(n)?Math.min(stockLimit,Math.max(0,Math.trunc(n))):0
}

export const stockFields=(p:Product)=>p.components??(p.loose?[{id:'',title:p.title,pack:p.pack}]:[])
export const byWeightOrVolume=(p:Product)=>p.unit==='ml'||p.unit==='g'
const stockKey=(sku:string,id:string)=>id?sku+':'+id:sku
function looseAmount(p:Product,n:number){
  if(!Number.isFinite(n)||n<=0)return 0
  return byWeightOrVolume(p)?Math.floor(Math.min(stockLimit,n)*1000+.00001)/1000:amount(n)
}

/** Keep unopened packs separate from usable loose stock. Pool each
 * component only with identical parts. The original bill never changes. */
export class Cupboard {
  private packs=new Map<string,number>()
  private opened=new Map<string,number>()
  constructor(raw?:string|null) {
    if(raw)try{
      const values:unknown=JSON.parse(raw)
      if(values&&typeof values==='object'&&!Array.isArray(values)){
        for(const [sku,v] of Object.entries(values)){
          if(sku==='_loose'&&v&&typeof v==='object'&&!Array.isArray(v)){
            for(const [key,n] of Object.entries(v)){
              if(typeof n==='number'&&Number.isFinite(n)&&n>0)this.opened.set(key,Math.min(stockLimit,n))
            }
          }else if(typeof v==='number')this.set(sku,v)
        }
      }
    }catch{/* Stale private storage is safe to ignore. */}
  }
  set(sku:string,n:number){
    if(amount(n)>0)this.packs.set(sku,amount(n))
    else this.packs.delete(sku)
  }
  get(sku:string){return this.packs.get(sku)??0}
  loose(p:Product,id=''){
    return looseAmount(p,this.opened.get(stockKey(p.sku,id))??0)
  }
  setLoose(p:Product,id:string,n:number){
    if(!stockFields(p).some(f=>f.id===id))return
    const key=stockKey(p.sku,id),value=looseAmount(p,n)
    if(value)this.opened.set(key,value)
    else this.opened.delete(key)
  }
  plan(row:Row){
    const p=row.product,owned=this.get(p.sku)
    const fields=stockFields(p).map((v,i)=>{
      const loose=this.loose(p,v.id)
      const used=row.details[i]?.used??row.used
      const buy=boxes(used-loose-owned*v.pack,v.pack)
      return {...v,used,loose,buy}
    })
    const buy=fields.length?Math.max(...fields.map(v=>v.buy)):Math.max(0,row.packs-owned)
    const loose=fields.reduce((s,f)=>s+f.loose,0)
    const spare=Math.max(0,(buy+owned)*p.pack+loose-row.used-(p.allowance??0))
    return {owned,loose,fields,buy,spare}
  }
  remaining(row:Row){return this.plan(row).buy}
  hasStock(row:Row){return this.get(row.product.sku)>0||this.plan(row).loose>0}
  total(rows:Row[]){return rows.reduce((n,row)=>n+this.remaining(row),0)}
  serialize(){
    return JSON.stringify({...Object.fromEntries(this.packs),_loose:this.opened.size?Object.fromEntries(this.opened):undefined})
  }
  shopping(rows:Row[],l:Lang){
    const title=[
      ['分類','Category'],['品牌','Manufacturer'],['品號或條碼','Product code or JAN'],['品名','Name'],
      ['原廠品名','Original name'],['全桌用量','Used'],['單位','Unit'],['每包內容','Pack contents'],
      ['整桌所需包數','Packs required'],['家中整包','Full packs on hand'],['還需購買包數','Packs to buy'],
      ['購齊後餘料','Spare after purchase'],['位置數','Locations'],['規格','Specification'],['需估量或試裝','Estimated or pending fit'],
      ['地區','Market'],['查核日期','Checked'],['供貨狀態','Availability'],['規格來源','Specification URL'],
      ['查詢通路','Retailer URL'],['加工與備註','Notes'],['已拆封可用量','Usable loose stock'],
      ['各款散件','Loose stock by component']
    ].map(pair=>tr(pair,l))
    const body=rows.filter(r=>this.remaining(r)>0).map(r=>{
      const p=r.product
      const {buy,spare,loose,fields}=this.plan(r)
      return [tr(categories[p.cat],l),p.maker,idOf(p),tr(p.title,l),p.ja,fmt(r.used),tr(units[p.unit],l),tr(p.contents,l),
        r.packs,this.get(p.sku),buy,fmt(spare),r.locations.length,p.size,
        p.estimated?tr(['是','Yes'],l):tr(['否','No'],l),tr(regions[p.region],l),p.checked,tr(availability[p.availability],l),p.source,p.outlet,tr(p.note,l),
        fields.length?fmt(loose):'',fields.filter(f=>f.id&&f.loose).map(f=>tr(f.title,l)+' × '+fmt(f.loose)).join(' / ')]
    })
    return csv([title,...body])
  }
}

// Display only. The bill always rounds to whole packs using full precision.
export function readable(value:number,unit:Product['unit'],lang:Lang){
  const large=value>=1000&&(unit==='ml'||unit==='g')
  const label=counted(units[unit],lang,value)
  const small=value>0&&((unit==='m²'&&value<.001)||(unit==='m'&&value<.1))
  const measure=small?unit==='m²'?'mm²':'mm':large?unit==='ml'?'L':'kg':label
  const amount=small?value*(unit==='m²'?1e6:1000):large?value/1000:value
  const digits=amount<1?3:amount<100?4:5
  const result=Number(amount.toPrecision(digits))
  const prefix=Math.abs(result-amount)>1e-8?'≈':''
  return {quantity:prefix+String(result),unit:measure,exact:(small?+value.toPrecision(9):fmt(value))+' '+label}
}

export function charge(p:Product,part:Installation){
  const extra=part.materials?.find(m=>m.sku===p.sku)
  const direct=p.sku===part.sku
  const qty=direct?part.qty:extra?.qty??0
  const variant=direct&&p.components?.find(q=>q.id===(part.variant??p.components?.[0].id))
  return {qty,direct,variant:variant||undefined}
}

// Coordinates are reference points, never assumed to be the cut length,
// screw centre or edge of a commercial product. The list is for this SKU.
export function placementCSV(row:Row,l:Lang,table:[number,number,number]){
  const [w,,d]=table,p=row.product
  const header=[
    ['品號或條碼','Product code or JAN'],['品名','Product'],['位置編號','Location ID'],
    ['方格','Grid'],['區域','Area'],['此處用量','Local amount'],['單位','Unit'],
    ['包裝內款式','Component'],['主項索引','Host key'],['從左緣 mm','From left mm'],
    ['從後緣 mm','From back mm'],['X mm','X mm'],['Y mm','Y mm'],['Z mm','Z mm'],
    ['方向 °','Angle °'],[w===5000&&d===1500?'回程蓋下':'山蓋下','Covered'],['移動中車輛位置','Rolling position'],
    ['加工與備註','Notes'],['規格來源','Specification URL']
  ].map(pair=>tr(pair,l))
  return csv([header,...row.locations.map(part=>{
    const [x,y,z]=part.pos,alloc=charge(p,part)
    return [idOf(p),tr(p.title,l),part.key,square(part,w,d),zone(part,l,w,d),fmt(alloc.qty),
      tr(units[p.unit],l),optional(alloc.variant?.title,l)??'',part.sku,fmt(x+w/2),fmt(z+d/2),fmt(x),fmt(y),fmt(z),
      fmt(((part.yaw*180/Math.PI)%360+360)%360),Number(!!part.underCover),Number(!!part.moving),optional(part.note,l)??'',p.source]
  })])
}

/** Comparable product codes regardless of Japanese full-width input, hyphen
 * type and whitespace. Search never treats a generic internal SKU as a part no. */
export const foldCode=(s:string)=>s.normalize('NFKD').toLowerCase()
  .replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC')
  .replaceAll('ß','ss').replaceAll('œ','oe').replace(/[\s‐‑–—−-]/g,'')
const index=new WeakMap<Product,string[]>()
export function matchesProduct(p:Product,q:string){
  let fields=index.get(p)
  if(!fields){
    fields=[...allText(p.title),p.ja,p.maker,idOf(p),...allText(categories[p.cat]),p.size,...allText(p.contents)].map(foldCode)
    index.set(p,fields)
  }
  const term=foldCode(q)
  return fields.some(s=>s.includes(term))
}

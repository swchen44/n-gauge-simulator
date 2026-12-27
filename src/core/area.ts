import { tr } from '../i18n/index.ts'
import {categories,fmt,idOf,units,type Lang,type Row} from './bill.ts'
import {belowDeck,onWall,square,type TableGrid} from './locations.ts'
import {charge,csv,type Cupboard} from './purchase.ts'
import type {Installation} from './types.ts'

// A grid lookup follows installation anchors, never the apparent footprint
// of a track, wire or building. Layout-wide surfaces are accounted once,
// separately from F3, the square that contains the centre of this room.
export const layers=['deck','bench','shared'] as const
export type Layer=typeof layers[number]
export type AreaRow={row:Row,indices:number[],used:number}
export function areaLayer(part:Installation):Layer{
  if(Math.max(part.size[0],part.size[2])>=4000||onWall(part)||part.sku==='timber'&&part.size[0]>=3048)return 'shared'
  return belowDeck(part)?'bench':'deck'
}

export function areaRows(rows:Row[],code:string,layer:Layer,grid?:TableGrid){
  const entries:AreaRow[]=[]
  for(const row of rows){
    const indices:number[]=[]
    let used=0
    for(let i=0;i<row.locations.length;i++){
      const part=row.locations[i]
      if(part.moving||areaLayer(part)!==layer||layer!=='shared'&&square(part,grid?.w,grid?.d)!==code)continue
      indices.push(i)
      used+=charge(row.product,part).qty
    }
    // Zero-quantity sites are fitted pieces of a kit counted elsewhere.
    if(indices.length)entries.push({row,indices,used})
  }
  return entries
}

export function areaCSV(entries:AreaRow[],code:string,layer:Layer,stock:Cupboard,l:Lang){
  const headers=[
    ['方格','Grid'],['範圍','Layer'],['分類','Category'],['品牌','Maker'],['品號或條碼','Product code or JAN'],
    ['名稱','Name'],['原廠品名','Original name'],['本區位置數','Anchors in area'],['本區用量','Used in area'],['單位','Unit'],
    ['已併入他處計量的位置數','Sites charged elsewhere'],['全桌用量','Whole layout use'],['每包內容','Pack contents'],
    ['全桌待購包數（勿跨區加總）','Whole layout packs to buy (do not sum across areas)'],
    ['本區位置編號','Location IDs in area'],['規格來源','Specification URL'],['通路','Retailer URL'],
    ['查核日期','Checked'],['估算或待驗','Estimated or pending fit']
  ].map(v=>tr(v,l))
  const label=tr({deck:['桌面','Tabletop'],bench:['桌下','Under table'],shared:['整區計量','Layout-wide']}[layer],l)
  return csv([headers,...entries.map(({row,indices,used})=>{
    const p=row.product,places=indices.map(i=>row.locations[i])
    return [layer==='shared'?'':code,label,tr(categories[p.cat],l),p.maker,idOf(p),tr(p.title,l),p.ja,
      indices.length,fmt(used),tr(units[p.unit],l),places.filter(q=>!charge(p,q).qty).length,
      fmt(row.used),tr(p.contents,l),p.pack?stock.remaining(row):'',places.map(q=>q.key).join(' / '),
      p.source,p.outlet,p.checked,p.estimated?tr(['是','Yes'],l):tr(['否','No'],l)]
  })])
}

import type { Layout,Product } from './types.ts'
import { idOf } from './bill.ts'
import { Cupboard,stockFields,stockLimit,byWeightOrVolume } from './purchase.ts'

// Only matching products can move between devices. Pack sizes and variant
// capacities are part of the identity, to avoid silently reusing a new kit.
export const fileLimit=131072
function entry(stock:Cupboard,p:Product){
  return {
    sku:p.sku,maker:p.maker,code:idOf(p),unit:p.unit,pack:p.pack,
    full:stock.get(p.sku),
    loose:stockFields(p).map(f=>({id:f.id,perPack:f.pack,count:stock.loose(p,f.id)}))
  }
}
type RecordLine=ReturnType<typeof entry>
export function stocked(layout:Layout,stock:Cupboard){
  return layout.products.filter(p=>p.pack>0&&(stock.get(p.sku)||stockFields(p).some(f=>stock.loose(p,f.id))))
}
export function inventoryFile(layout:Layout,stock:Cupboard){
  return JSON.stringify({format:'N-Gauge/stock/1',room:layout.id,
    products:stocked(layout,stock).map(p=>entry(stock,p))},null,2)+'\n'
}
function valid(n:unknown,decimal=false){
  return typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=stockLimit&&
    (decimal?+n.toFixed(3)===n:Number.isInteger(n))
}
export function readInventory(layout:Layout,source:string){
  if(source.length>fileLimit)throw Error('File too large')
  const data=JSON.parse(source.replace(/^\uFEFF/,''))
  if(data?.format!=='N-Gauge/stock/1'||data.room!==layout.id||!Array.isArray(data.products)||
    !data.products.length||data.products.length>layout.products.length)throw Error('Wrong file')
  const parsed=new Cupboard()
  const seen=new Set<string>()
  for(const item of data.products as RecordLine[]){
    const p=layout.products.find(p=>p.sku===item?.sku)
    if(!p||seen.has(p.sku)||p.pack<=0||p.maker!==item.maker||idOf(p)!==item.code||
      p.pack!==item.pack||item.unit!==p.unit||!valid(item.full))throw Error('Mismatched stock')
    seen.add(p.sku)
    if(!Array.isArray(item.loose)||item.loose.length!==stockFields(p).length)throw Error('Check component list')
    parsed.set(p.sku,item.full)
    for(const [i,f] of stockFields(p).entries()){
      const q=item.loose[i]
      if(q?.id!==f.id||q.perPack!==f.pack||!valid(q.count,byWeightOrVolume(p)))throw Error('Check component')
      parsed.setLoose(p,f.id,q.count)
    }
    if(!item.full&&!item.loose.some(q=>q.count))throw Error('Empty stock line')
  }
  return parsed
}
export function differences(layout:Layout,old:Cupboard,fromFile:Cupboard){
  return stocked(layout,fromFile).filter(p=>old.get(p.sku)!==fromFile.get(p.sku)||
    stockFields(p).some(f=>old.loose(p,f.id)!==fromFile.loose(p,f.id)))
}
// Transfer counts as physical observations. Re-reading a file can never
// double them, and stock outside the user's selection is left alone.
export function applyInventory(stock:Cupboard,source:Cupboard,selected:Product[]){
  for(const p of selected){
    stock.set(p.sku,source.get(p.sku))
    for(const f of stockFields(p))stock.setLoose(p,f.id,source.loose(p,f.id))
  }
}

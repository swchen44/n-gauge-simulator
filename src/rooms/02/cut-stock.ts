import type {Row} from '../../core/bill.ts'
import type {Installation} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'
import {charge,csv} from '../../core/purchase.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {headings} from './schedule.ts'
import {tileAt,tileName} from './template.ts'

export const stockLabels:Record<string,Bilingual>={
  pattern:['分料表','Stock cutting list'],
  remaining:['本支剩餘','Remaining on this length'],
  remark:['依開箱長度順切。每列為該位置整組毛料，已含加工餘量。短餘料勿相加。','Cut from individual stock lengths. Each row includes the full allowance for one site. Keep remnants separate.']
}
export const longStock=new Map([['MBT08',305],['122',350],['81203',5000],['250-01-25',25000]])
type Pick={item:Installation,mm:number,begin:number,end:number}
type Stick={stock:number,used:number,left:number,picks:Pick[]}
const rnd=(x:number)=>Number(x.toFixed(4))

// Charge in metres as before, but prove that each group fits on one
// stock length (a feed pair must not be spliced from two reel scraps).
export function divideStock({product:p,locations}:Row){
  const length=longStock.get(p.sku)
  if(!length)throw Error('No length specified for '+p.sku)
  const cuts=locations.map(item=>({item,mm:charge(p,item).qty*1000}))
    .sort((a,b)=>b.mm-a.mm)
  const sticks:Stick[]=[]
  const perPack=Math.round(p.pack*1000/length)
  for(const {item,mm} of cuts){
    if(!mm||mm>length)throw Error('Stock too short for '+item.key)
    let stick=sticks.find(s=>s.left>=mm-1e-7)
    if(!stick){stick={stock:sticks.length+1,used:0,left:length,picks:[]};sticks.push(stick)}
    const begin=stick.used,end=begin+mm
    stick.picks.push({item,mm,begin,end})
    stick.used=end;stick.left=length-end
  }
  const packs=Math.ceil(sticks.length/perPack)
  return {length,perPack,packs,sticks,uncut:packs*perPack-sticks.length}
}
export function stockCSV(row:Row,l:Lang){
  const {length,perPack,sticks,uncut}=divideStock(row)
  const t=(k:string)=>tr(stockLabels[k]??headings[k],l)
  const head=['SKU','№',t('stick'),'L mm','ID','A4',t('start')+' mm',t('end')+' mm',
    t('blank')+' mm',t('remaining')+' mm',tr(['加工與備註','Fabrication and notes'],l)]
  const prefix=(i:number)=>[row.product.sku,Math.ceil(i/perPack),i,length]
  const parts=sticks.flatMap(({stock,picks,left})=>picks.map(({item,mm,begin,end},i)=>{
    const [x,,z]=item.pos
    return [...prefix(stock),item.key,item.moving?'—':tileName(tileAt(x,z)),rnd(begin),rnd(end),rnd(mm),
      i===picks.length-1?rnd(left):'',t('remark')]
  }))
  for(let i=1;i<=uncut;i++)parts.push([...prefix(sticks.length+i),'—','','','','',length,''])
  return csv([head,...parts])
}

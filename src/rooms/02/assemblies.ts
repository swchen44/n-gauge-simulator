import type {Installation} from '../../core/types.ts'
import {circuits,portalId,portalNames} from './tracks.ts'
import {cuts} from './cuts.ts'
import {feeds} from './wiring.ts'
import {beds} from './beds.ts'
import {spanLimits} from './bridgeplan.ts'
import {marketGroups} from './market-plan.ts'
import {carts,manAt,numberOf,positions} from './baggage-plan.ts'
import {bentByKey} from './carpentry.ts'

// Multiple storeys can share X/Z. Only link pieces in the same assembly,
// never choose the closest part on the map. Keys survive a 3D/paper switch.
export function relatedSites(records:Installation[]){
  const links=new Map<string,Installation[]>()
  const sites=new Map(records.filter(t=>!t.moving).map(t=>[t.key,t]))
  const join=(...keys:string[])=>{
    const group=keys.map(k=>sites.get(k)).filter((t):t is Installation=>!!t)
    for(const item of group){
      const list=links.get(item.key)??[]
      for(const target of group)if(target!==item&&!list.includes(target))list.push(target)
      if(list.length)links.set(item.key,list)
    }
  }
  join('Alte-Muehle','Antrieb','Miller')
  join('Alte-Muehle','Muehlbach-1')
  join('Sturzbach','Talbach-1')
  for(const key of sites.keys())if(key.endsWith('-Ufer'))join(key.slice(0,-5),key)
  join('Post-42','Bahnhof-42')
  for(const t of carts)join(numberOf(t),manAt(t),...positions(t).map(q=>q.id))
  join('B-cafe','B-table-1','B-table-2')
  for(const group of marketGroups)join(...group)
  for(const {site,parent} of bentByKey.values())join(parent,site)
  for(const [i,name] of portalNames.entries()){
    join('Bore-'+(i+1),portalId(2*i),portalId(2*i+1),...name==='Felsgalerie'?['A-fenster']:[])
  }
  for(const {id} of circuits)join('Throttle-'+id,'Adapter-'+id,'Terminal-'+id)
  for(const {line,id} of cuts){
    if(feeds.has(id)){
      join(id,'J-'+id,'W-'+id)
      join('W-'+id,'Terminal-'+line)
    }else join(id,'J-'+id)
  }
  const poles=new Map<string,string[]>()
  for(const key of sites.keys()){
    if(key.startsWith('Span-'))join(key,'Base-'+key.slice(5))
    // A shared mast holds two arms and four insulators, on separate lines.
    const match=/^39[1-3]-[ABCD]-(\d+)(?:-[12])?$/.exec(key)
    if(!match)continue
    const mast='390-'+match[1]
    if(!poles.has(mast))poles.set(mast,[mast])
    poles.get(mast)!.push(key)
  }
  for(const keys of poles.values())join(...keys)
  for(const bed of beds){
    // A riser under a seam carries both strips. Do not link unrelated
    // supports to each other just because they hold the same board.
    for(const q of bed.near)join(bed.id,q.id)
    for(const t of bed.above)join(bed.id,t.id)
    for(const edge of spanLimits)if(edge.id===bed.a||edge.id===bed.b)join(bed.id,edge.site)
    for(const t of bed.taps)join(bed.id,'W-'+t.id)
  }
  return links
}

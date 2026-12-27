import type {Stage} from '../../render/stage.ts'
import {Shop,M} from '../../render/workshop.ts'
import {flexBed,type Update} from '../../render/rails.ts'
import {pos,offset,type V3} from '../../core/geometry.ts'
import {controllerBank} from '../01/power.ts'
import {cuts,headCentre} from './cuts.ts'
import {circuits,flex,installed} from './tracks.ts'
import {looseBallast} from './granules.ts'

import {wiring,feeds,xs,deck,packZ} from './wiring.ts'

const side=[-1,1],wire=[0x244d99,0xe1dfd3]

function control(g:Shop,stage:Stage,updates:Update[]){
  const timber=g.catalog.items.find(t=>t.sku==='timber')!
  g.use(timber,()=>{
    g.box(0,deck-11,483,760,22,314,0x6b4530,M.veneer)
    g.box(0,deck-8,641,754,2.36,1.29,0xbd975e,M.steel)
    for(const s of side){
      g.box(359*s,-357,387,26,189,26,0x292c30,M.zinc)
      g.box(359*s,-445,481,27,17,284,0x25292c,M.zinc)
      g.beam([s*359,-276,386],[s*359,-436,577],14,0x22262b,M.zinc)
      g.box(359*s,-262,387,38,12,74,0x191a19,M.zinc)
    }
    for(let j=-1;j<=1;j++)g.box(166*j,deck+.41,507,1.72,.96,233,0xcfab6a,M.steel)
  })
  controllerBank(g,stage,updates,xs,deck,packZ,'FALKENTAL',{tagged:true})
  for(const [i,x] of xs.entries()){
    const id=circuits[i].id
    g.kit('terminal',[x-29,deck,395],[66,14,23],()=>{
      g.box(0,6.31,0,66,12.62,23,0xe0ddd1,M.satin)
      for(let j=0;j<9;j++)g.box(j*7.09-28.36,13.31,0,.84,4.11,22.18,0x87837a,M.steel)
      for(let j=0;j<8;j++)for(const s of side){
        g.cyl(j*7.09-24.815,12.33,s*4.44,4.27,1.4,0x96866b,M.steel)
        g.box(j*7.09-24.815,13.07,s*4.44,3.33,.19,.69,0x5d584e,M.zinc,s*.71)
      }
      for(let j=0;j<2;j++){
        const dx=j*6.74-17.25
        g.tube([dx,6,11],[dx,6,103.11],2.56,wire[j],M.satin)
      }
      g.box(-13.64,6.18,103.46,14.45,9.21,11.42,0xe9e5d6,M.satin)
    },0,1,[id+' 線', 'Line '+id],'Terminal-'+id)
  }
}
function harness(g:Shop,start:V3,i:number,key:string){
  const [x,y,z]=start,{route,length,anchor:mid}=wiring.get('W-'+key)!
  const name=circuits[i].id
  const part=g.catalog.add('harness',mid,[26,15,21],length*.00115,0,
    [name+' 線 · '+key,'Line '+name+' · '+key],'W-'+key)
  part.materials=[{sku:'250-01-25',qty:part.qty}]
  g.use(part,()=>{
    for(const [q,s] of side.entries()){
      const jacket=q?0x2a2824:0xa62d25
      const pts=route.map(([x,y,z]):V3=>[x+s*1.74,y+s*.37,z])
      const a=pts[0]
      g.tube([x+s*headCentre,y-1.8,z],a,1.39,wire[q],M.satin)
      for(let t=1;t<pts.length;t++)g.tube(pts[t-1],pts[t],1.96,jacket,M.satin)
    }
  })
}

export function supply(g:Shop,stage:Stage,updates:Update[]){
  control(g,stage,updates)
  for(const cut of cuts){
    const i=circuits.findIndex(c=>c.id===cut.line),{path,tunnel}=circuits[i]
    const {id,mid,length,start,pieces}=cut,p=path.at(mid)
    const part=g.catalog.add(flex,pos(p),[length,7.4,26.8],length/1000,p.a,
      [id+' · 第 '+cut.stick+' 支 · '+cut.blank+' mm',id+' · #'+cut.stick+' · '+cut.blank+' mm'],id)
    part.underCover=tunnel.some(([a,b])=>mid>=a&&mid<b)
    let gravel=0
    for(const [j,piece] of pieces.entries()){
      const len=installed(path,piece.s,piece.s+piece.length)
      const span=piece.deck?installed(path,piece.s+piece.deck[0],piece.s+piece.deck[1]):0
      gravel+=len-span
      flexBed(g,piece,part,j===0,j===pieces.length-1)
      g.use(part,()=>looseBallast(g,piece,tunnel))
    }
    // Equivalent thickness across the projected strip, excluding open decks.
    if(gravel>0)part.materials=[{sku:'B1393',qty:gravel*26.8*.001*1.1}]
    const feed=feeds.has(id),where=path.at(start)
    const join=g.catalog.add(feed?'2539':'2535',pos(where),[8.82,1.51,11.31],feed?1:2,where.a,[id,id],'J-'+id)
    join.underCover=tunnel.some(([a,b])=>start>=a&&start<b)
    g.use(join,()=>g.along(where,()=>{
      for(const [k,s] of side.entries()){
        const z=s*headCentre
        g.box(0,-1.91,z,8.79,.34,1.52,0x8a8170,M.steel)
        for(const t of side)g.box(0,-1.48,z+.51*t,8.79,.54,.27,0xb4ac99,M.steel)
        if(feed){
          g.box(0,-2.21,z,2.21,.61,1.72,0x908772,M.steel)
          g.cyl(0,-4.11,z,1.12,3.82,wire[k],M.satin)
        }
      }
    }))
    if(feed)harness(g,pos(where),i,id)
  }
}

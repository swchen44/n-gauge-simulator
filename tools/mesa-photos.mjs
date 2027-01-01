// Red Mesa photographs are rendered from live stock, not an external image bank.
// With the dev server running use npm run mesa:photos. Pass --preview to keep
// drafts under .work, or --parts nm-hotel to replace just one plate.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/06/room.ts'
import {west,east} from '../src/rooms/06/tracks.ts'

const pic=(view,minute=937,A=west(-1114),B=east(1730),stock='CHIEF')=>({view,minute,A,B,stock})
const frame=(eye,target,fov=34,aperture=.17)=>({eye,target,fov,aperture,panorama:true})
const board=(id)=>({trip:id})
const still=(sku,angle=.59,tilt=.32,index=0)=>pic({sku,angle,tilt,index})
function vehicle(id,n,x=1438){
  const train=room.stock.find(t=>t.id===id)
  const goods=id==='FREIGHT'
  const centre=train.lengths.reduce((l,t)=>l+t,0)*.5
  const ahead=centre-train.lengths.slice(0,n).reduce((l,t)=>l+t,0)-train.lengths[n]*.5
  const length=train.lengths[n],side=goods?-1:1,z=goods?791:729
  return pic(frame([x+side*length*.48,18+length*.235,z+length*1.11],[x,14.5,z],32,.1),908,
    goods?6670:west(x-ahead),goods?east(x+ahead):7210,goods?'CHIEF':id)
}
const hero=pic(frame([1872,19,873],[1685,27,698],38,.19),1001,3013,7800)
const double=pic('arroyo',984,west(-236),east(1310))
const arrival=pic('depot',1022)
const freight=pic(frame([967,49,957],[1303,25,768],34,.18),921,6592,east(1678))
const steam=pic(frame([1662,42,852],[1440,23,728],31,.13),507,west(1111),7702,'2926')
const hi=pic(frame([1667,57,927],[1281,23,728],31,.17),911,west(935),6511,'CAPITAN')
const vista=pic(frame([987,27,892],[1173,16,730],31,.12),1008,west(1793),5871)
const photos={
  'red-mesa':hero,'mesa-station':arrival,'mesa-bridge':double,'mesa-dome':board('domeride'),
  'mesa-road':pic('neon',1240),'mesa-diner':board('turquoise'),'mesa-overview':pic('all',893)
}
const cover={entry:hero,card:hero}
const album={601:hero,602:arrival,603:vehicle('CHIEF',6),604:board('turquoise'),605:board('roomette'),606:vista,607:freight,608:hi,609:steam}
const journeys=Object.fromEntries(room.journeys.map(j=>[j.id,board(j.id)]))
Object.assign(journeys,{sundown:arrival,steelmeet:double,northern:steam,hilevel:hi,cupola:vehicle('FREIGHT',11)})
const parts={
  '20-000':still('20-000'),'20-040':still('20-040'),'20-160':still('20-160',.72,.56),
  '24-818':still('24-818'),'24-825':still('24-825',1.02,.58),'22-018BK':still('22-018BK'),
  '22-082':still('22-082'),'24-833':still('24-833'),
  '24-204':still('24-204',.55,.21,4),'24-205':still('24-205',.22,.18,2),'24-207':still('24-207',.56,.19,3),
  timber:pic({...frame([0,1870,5630],[0,-116,0],36,0),cutaway:true,panorama:false}),shell:pic('all'),
  '176-2121':vehicle('CHIEF',0),'176-2211':vehicle('CHIEF',1),'106-083':pic('hotel',991),
  'nm-blue':vehicle('FREIGHT',0),'nm-boxcar':vehicle('FREIGHT',2),'nm-tank':vehicle('FREIGHT',3),
  'nm-reefer':vehicle('FREIGHT',1),'nm-hopper':vehicle('FREIGHT',5),'nm-van':vehicle('FREIGHT',11),
  'nm-hi':vehicle('CAPITAN',4),'nm-northern':vehicle('2926',0),'nm-tender':vehicle('2926',1),
  'nm-excursion':vehicle('2926',2),'nm-base':pic('top'),'nm-rock':pic('redrock',943),
  'nm-scrub':still('nm-scrub',.66,.28,4),'nm-cottonwood':still('nm-cottonwood',.37,.26,8),
  'nm-deck':pic('trestle'),'nm-bridge':double,'nm-pier':still('nm-pier',.62,.28,1),
  'nm-hotel':pic('hotel',892,6142,7852),'nm-depot':pic('gallup',866),
  'nm-platform':pic(frame([-273,95,818],[-753,8,688],28,.31),870,5378,7504),
  'nm-cart':still('nm-cart',.52,.31,1),'nm-bench':still('nm-bench',.41,.36,0),'nm-lamp':still('nm-lamp',.68,.23),
  'nm-road':pic(frame([-340,71,208],[-695,16,62],42,.29),963),
  'nm-motel':pic(frame([-533,97,317],[-665,19,-6],37,.26),983),
  'nm-fuel':pic(frame([-160,42,151],[-252,11,9],34,.15)),
  'nm-diner':pic('road66',1016),'nm-store':still('nm-store',.39,.23,0),'nm-sign':pic('neon',1243),
  'nm-car':still('nm-car',-.64,.22,3),'nm-ranch':pic('ranch',1001),
  'nm-cattle':still('nm-cattle',.44,.26,4),'nm-mill':still('nm-mill',.71,.29),
  'nm-tower':still('nm-tower',.57,.31),'nm-pole':still('nm-pole',1.41,.11,7),'nm-signal':still('nm-signal',1.94,.26)
}

const recipes={cover,album,journeys,parts,photos}
const sizes={cover:[1246,784,.91],album:[660,363,.877],journeys:[496,288,.86],parts:[384,240,.82],photos:[1220,688,.909]}
const args=process.argv.slice(2),preview=args.includes('--preview')
const select=args.filter(k=>!k.startsWith('--')),types=Object.keys(sizes).filter(k=>args.includes('--'+k))
for(const [batch,list] of [[album,room.catalogue.map(q=>String(q.id))],[parts,room.products.map(p=>p.sku)],
  [journeys,room.journeys.map(j=>j.id)]])assert.deepEqual(Object.keys(batch).sort(),list.sort())

const b=await openBrowser(1320,726),p=b.page
try{
  await b.go('room=06&clean&freeze&quality=high')
  for(const [kind,batch] of Object.entries(recipes)){
    if(types.length&&!types.includes(kind))continue
    const save=kind!=='photos'
    const folder=save||preview?'.work/room06/'+kind:'docs/photos',file='src/rooms/06/'+kind+'.generated.json'
    await mkdir(folder,{recursive:true})
    const result=select.length&&save&&!preview?JSON.parse(await readFile(file,'utf8')):{}
    for(const [key,recipe] of Object.entries(batch)){
      if(select.length&&!select.includes(key))continue
      const [w,h,q]=key==='card'?[640,320,.884]:sizes[kind]
      const width=Math.max(812,Math.round(w*1.45)),height=Math.round(h*width/w)
      const view=p.viewportSize()
      if(view.width!==width||view.height!==height)await p.setViewportSize({width,height})
      await p.evaluate(({view,minute,A,B,stock,trip})=>{
        const {stage,ui,rail:r,camera:c,fleet,bill,studio}=game
        stage.highlight([])
        if(window.aboard){ui.journey('return');window.aboard=false}
        studio.flow=false
        if(trip){
          ui.journey(trip);window.aboard=true
        }else{
          studio.minute=minute
          c.preset('depot',true)
          r.selected='A'
          if(stock!==r.active.stock.id){
            r.active.v=0
            const error=r.place('A',stock,1,true)
            if(error)throw Error(stock+' '+error)
          }
          r.active.s=A;r.active.v=0;r.active.hold=0
          const other=r.trains.get('B')
          other.s=B;other.v=0
        }
        r.paused=true;fleet.update(r);bill.refresh()
        if(!trip){
          if(typeof view==='string')c.preset(view,true)
          else if(view.eye){
            r.layout.shots.push({...view,id:'plate',name:['',''],frameAspect:1.7})
            c.preset('plate',true)
            r.layout.shots.pop()
          }else{
            const entries=bill.rows.get(view.sku)?.locations
            const item=entries?.[view.index]??entries?.[0]
            if(!item)throw Error('No sample for '+view.sku)
            c.inspect(item,true,view.angle,view.tilt)
            stage.highlight([],undefined,item);stage.aperture*=.37
          }
          studio.minute=minute
        }
        c.illuminate(true);stage.pausedFrame.invalidate()
      },recipe)
      await frames(p,4)
      const data=await p.evaluate(({w,h,q})=>{
        const {stage,rail}=game,canvas=document.createElement('canvas')
        canvas.width=w;canvas.height=h
        const ctx=canvas.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(stage.photograph(rail.time),0,0,w,h)
        if(stage.renderer.getContext().getError())throw Error('Frame capture failed')
        return canvas.toDataURL('image/webp',q)
      },{w,h,q})
      const bytes=Buffer.from(data.split(',')[1],'base64')
      assert.ok(bytes.length>294,key+' is empty')
      result[key]=data
      await writeFile(folder+'/'+key+'.webp',bytes)
    }
    if(!preview&&save){
      assert.deepEqual(Object.keys(result).sort(),Object.keys(batch).sort())
      await writeFile(file,JSON.stringify(result)+'\n')
    }
    console.log(kind,Object.keys(result).length,'photographs',JSON.stringify(result).length,'bytes')
  }
  assert.deepEqual(b.errors,[])
  if(b.warnings.length)console.warn(b.warnings.map(s=>s.slice(0,162)))
}finally{await b.browser.close()}

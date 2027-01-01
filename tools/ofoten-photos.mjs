// Ofoten plates are photographed inside the playable room. Supply --preview
// to audition a view or --parts of-house to refresh an individual photograph.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/07/room.ts'
import {roads,narvik,mountain} from '../src/rooms/07/tracks.ts'
const pic=(view,minute=870,A=narvik,B=3496,stock='ARCTIC')=>({view,minute,A,B,stock})
const frame=(eye,target,fov=34,aperture=.17)=>({eye,target,fov,aperture,panorama:true})
const board=(trip,A,B)=>({trip,A,B})
const still=(sku,angle=.59,tilt=.32,index=0)=>pic({sku,angle,tilt,index})
const hero=pic(frame([-946,33,727],[-1216,48,639],35,.2),1130,585)
const meet=pic('rombak',1027,2170,3300)
const camp=pic('camp',1130,mountain)
const katterat=pic('katterat',1120,mountain)
const lights=pic('aurorahill',1186)
const sunset=pic('crossfjord',1131,2290,3740)
const red=pic('narvik',934,548,4010,'FJELL')
const ore=pic(frame([-1648,41,645],[-1332,19,569],17),799,2236,1415)
const oreBridge=pic(frame([47,57,209],[321,31,464],26),904,4134,3130)
const mine=pic('oreline',966,4820,roads[1].atBack(-913)+918)
const ride=board('aurora',2134)
const photos={
  'ofoten':hero,'ofoten-bridge':meet,'ofoten-lights':lights,'ofoten-train':ride,
  'ofoten-ore':ore,'ofoten-port':pic('port',862),'ofoten-camp':camp,'ofoten-station':katterat,
  'ofoten-overview':pic('all',906),'ofoten-night':sunset,'ofoten-summer':board('midnightsun',2320),
  'ofoten-cab':board('snowcab'),'ofoten-forest':pic('tundra',973)
}
const cover={entry:hero,card:hero}
const album={701:hero,702:board('snowcab'),703:katterat,704:red,705:mine,706:ore,707:oreBridge,708:board('malmbanan')}
const journeys={aurora:ride,firelight:camp,fjordmeet:meet,snowcab:board('snowcab'),
  oreport:ore,malmbanan:board('malmbanan'),midnightsun:board('midnightsun',2148),polarblue:pic('narvik',1112)}
const parts={
  'SL-300F':pic(frame([-929,34,688],[-1040,1,620],29,.105),881,1941),
  '25087':pic(frame([1406,92,282],[1496,125,159],45),865),
  SN140:pic('tundra',818),'22-018BK':still('22-018BK'),'22-082':still('22-082'),
  timber:pic({...frame([0,1870,5915],[0,-116,0],36,0),cutaway:true,panorama:false}),
  shell:pic('lodge',954),water:pic('crossfjord',772),
  'of-blue':pic('narvik',940),'of-red':red,'of-lok':ore,'of-f050':pic(frame([303,49,350],[327,30,451],32,.079),815,4320,2610),
  'of-joint':still('of-joint',1.06,.39,2),'of-mast':still('of-mast',.51,.21,3),
  'of-wire':pic(frame([-933,72,711],[-1043,43,624],23)),'of-feed':pic({...frame([-306,-308,1409],[-208,-423,1179],21,.08),panorama:false,below:true,cutaway:true}),
  'of-bus':still('of-bus',.7,.51),'of-signal':still('of-signal',-1.28,.18),
  'of-truss':meet,'of-pier':pic('crossfjord',898),'of-gallery':pic('shelter',826,1325),
  'of-bore':mine,'of-terrain':pic('all',931),'of-stone':pic('rombak',769),
  'of-birch':still('of-birch',.38,.24,12),'of-narvik':pic(frame([-1498,72,540],[-1388,29,730],37),1038,1921,5240),
  'of-katterat':katterat,'of-platform':pic('narvik',948,4515),
  'of-stop':pic(frame([613,118,-821],[564,119,-861],27,.073)),
  'of-light':still('of-light',.75,.17),'of-house':pic('narvikstreet',835),'of-road':pic('narvikstreet',1110),
  'of-estate':still('of-estate',.52,.23,0),'of-port':pic('wharf',943),
  'of-jetty':pic('port',863),'of-ship':pic(frame([-584,191,1704],[-1427,-63,1014],27,.26)),
  'of-boat':still('of-boat',.48,.25),'of-deck':lights,'of-fire':camp,
  'of-guest':still('of-guest',.38,.12,4),'of-deer':pic(frame([1309,80,359],[1405,66,273],22,.13),978),'of-fox':still('of-fox',.57,.22)
}

const recipes={cover,album,journeys,parts,photos}
const sizes={cover:[1246,784,.91],album:[660,363,.877],journeys:[496,288,.86],parts:[384,240,.82],photos:[1220,688,.909]}
const args=process.argv.slice(2),preview=args.includes('--preview')
const select=args.filter(k=>!k.startsWith('--')),types=Object.keys(sizes).filter(k=>args.includes('--'+k))
for(const [batch,list] of [[album,room.catalogue.map(q=>String(q.id))],[parts,room.products.map(p=>p.sku)],
  [journeys,room.journeys.map(j=>j.id)]])assert.deepEqual(Object.keys(batch).sort(),list.sort())

const b=await openBrowser(1320,726),p=b.page
try{
  await b.go('room=07&clean&freeze&quality=high&time=daytime')
  for(const [kind,batch] of Object.entries(recipes)){
    if(types.length&&!types.includes(kind))continue
    const save=kind!=='photos'
    const folder=save||preview?'.work/room07/'+kind:'docs/photos',file='src/rooms/07/'+kind+'.generated.json'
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
          if(A!==undefined)r.trains.get('A').s=A
          if(B!==undefined)r.trains.get('B').s=B
        }else{
          studio.minute=minute
          c.preset('narvik',true)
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

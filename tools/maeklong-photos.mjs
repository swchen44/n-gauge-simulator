// All pictures come from a frozen frame of the actual playable model.
// Use --preview to inspect, or --parts mk-stall to re-shoot a single image.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/08/room.ts'
import {a, b as east,mae} from '../src/rooms/08/tracks.ts'
const pic=(view,minute=690,A=456,B=east.pier+530,stock='NKF',phase=12.5)=>({view,minute,A,B,stock,phase})
const frame=(eye,target,fov=34,aperture=.17)=>({eye,target,fov,aperture,panorama:true})
const board=(trip,A,B)=>({trip,A,B})
const still=(sku,angle=.59,tilt=.32,index=0)=>pic({sku,angle,tilt,index})
const hero=pic(frame([-909.3,10.46,548],[-978.3,12.18,548],41,.136),690,605)
const ferry=pic('thachin',754,a.pier-40,east.pier+48)
const quay=pic('mahachai',473,a.pier,east.pier+108)
const market=pic('folds',694,936)
const station=pic('maeklong',630,mae)
const orchard=pic('palmcanal',552,1755)
const temple=pic('watyai',649)
const pans=pic('saltpans',912,a.rear+1043,east.pier,'PLA')
const cab=board('firstlight',830)
const returns=board('lastmarket',1153)
const ride=board('fruitride',923)
const evening=pic('maeklong',1135,mae)
const coast=pic('fishboats',891)
const boat=pic('longtail',641)
const back=pic(frame([-1205,12.1,569],[-1098,12,548],32,.16),708,929)
const eastCar=pic('wongwian',901,mae,238)
const photos={
  'maeklong':hero,'maeklong-market':market,'maeklong-ferry':ferry,'maeklong-station':station,
  'maeklong-fish':quay,'maeklong-salt':pans,'maeklong-temple':temple,'maeklong-night':evening,
  'maeklong-orchard':orchard,'maeklong-cab':cab,'maeklong-window':ride,'maeklong-canal':boat,
  'maeklong-overview':pic('all',786),'maeklong-room':pic('teak',780),'maeklong-service':pic('service')
}
const cover={entry:hero,card:hero}
const album={801:hero,802:ride,803:back,804:eastCar,805:ferry,806:pans}
const journeys={umbrella:hero,fruitride:ride,firstlight:cab,coconut:orchard,saltwind:pans,
  boatmail:ferry,lastmarket:returns,fishdock:quay,lanternboat:evening}
const parts={...Object.fromEntries(room.products.map(p=>[p.sku,still(p.sku)])),
  'SL-300F':pic(frame([-1377,25,572],[-1453,.87,548],29,.092),809,1081),
  shell:pic('teak'),timber:pic({...frame([0,1450,4856],[0,-133,0],38,0),cutaway:true,panorama:false}),
  water:boat,'mk-nkf':hero,'mk-bay':eastCar,'mk-tide':pans,'mk-land':pic('all'),
  'mk-paving':pic('wongwian',801,446,1122),'mk-lane':pic('maeclock',580,1311),
  'mk-station':station,'mk-cross':pic('maeclock',685,576),'mk-feed':pic('service'),
  'mk-mill':still('mk-mill',.12,.2,1),'mk-joint':still('mk-joint',.73,.47,1),
  'mk-pier':pic('banlaem',760,a.pier,east.pier,'NKF',0),
  'mk-stall':still('mk-stall',.42,.24,12),'mk-crate':still('mk-crate',.4,.39,15),
  'mk-vendor':still('mk-vendor',.36,.12,2),'mk-house':still('mk-house',.33,.27,5),
  'mk-trawler':coast,'mk-temple':temple,'mk-span':orchard,'mk-pan':pic('saltpans',791)
}
const recipes={cover,album,journeys,parts,photos}
const sizes={cover:[1246,784,.91],album:[660,363,.877],journeys:[496,288,.86],parts:[384,240,.82],photos:[1220,688,.909]}
const args=process.argv.slice(2),preview=args.includes('--preview')
const select=args.filter(k=>!k.startsWith('--')),types=Object.keys(sizes).filter(k=>args.includes('--'+k))
for(const [batch,list] of [[album,room.catalogue.map(q=>String(q.id))],[parts,room.products.map(p=>p.sku)],
  [journeys,room.journeys.map(j=>j.id)]])assert.deepEqual(Object.keys(batch).sort(),list.sort())

const b=await openBrowser(1320,726),p=b.page
try{
  await b.go('room=08&clean&freeze&quality=high&time=daytime')
  for(const [kind,batch] of Object.entries(recipes)){
    if(types.length&&!types.includes(kind))continue
    const save=kind!=='photos'
    const folder=save||preview?'.work/room08/'+kind:'docs/photos',file='src/rooms/08/'+kind+'.generated.json'
    await mkdir(folder,{recursive:true})
    const result=select.length&&save&&!preview?JSON.parse(await readFile(file,'utf8')):{}
    for(const [key,recipe] of Object.entries(batch)){
      if(select.length&&!select.includes(key))continue
      const [w,h,q]=key==='card'?[640,320,.884]:sizes[kind]
      const width=Math.max(812,Math.round(w*1.45)),height=Math.round(h*width/w)
      const view=p.viewportSize()
      if(view.width!==width||view.height!==height)await p.setViewportSize({width,height})
      // Let moving props reach the requested phase before computing a
      // close-up from the live part position.
      if(recipe.view?.sku) {
        await p.evaluate(phase=>{game.rail.time=phase},recipe.phase)
        await frames(p,3)
      }
      await p.evaluate(({view,minute,A,B,stock,trip,phase})=>{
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
          c.preset('maeklong',true)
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
        r.paused=true
        r.time=phase??12.5
        r.updateCrossings(0,r.trains.get('A'))
        for(const crossing of r.crossings)crossing.gate=crossing.alarm?1:0
        fleet.update(r);bill.refresh()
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

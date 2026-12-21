// Photograph the actual fitted item. The neutral studio pass uses the same
// installation identifiers as on-table picking and the material allocations.
import {openBrowser} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {products} from '../src/rooms/01/products.ts'
const output='src/rooms/01/parts.generated.json'
const dir=resolve('.work/parts-studio')
const only=process.argv.slice(2)
const images=only.length?JSON.parse(await readFile(output,'utf8')):{}
await mkdir(dir,{recursive:true})
const run=await openBrowser(768,480),p=run.page
p.setDefaultTimeout(90000)
try{
  await run.go('freeze&clean&quality=high')
  const gallery=new Set()
  const get=async()=>{
    const entries=await p.evaluate(()=>game.bill.total.map(r=>r.product.sku))
    for(const id of entries){
      if(gallery.has(id)||only.length&&!only.includes(id))continue
      gallery.add(id)
      const result=await p.evaluate(id=>{
        const {bill,camera:c,stage:s,rail:r}=game
        const row=bill.rows.get(id)
        const choices={
          '20-000':[4,-.59,.68],'20-010':[1,-.56,.73],'20-020':[0,-.55,.81],'20-040':[0,-.49,.77],
          '20-430':[0,-.45,.28],'20-461':[0,-.61,.42],'20-202':[0,-.35,1.03],
          '23-241':[0,2.72,.34],'23-476':[0,.47,.33],'23-477':[0,-.76,.3],'23-135':[0,-.45,.27],
          '23-171':[0,-.47,.18],'23-172':[0,.51,.16],'23-173':[1,-.22,.39],
          '23-215':[1,-.26,.26], '23-216':[0,-.44,.11],
          'wire':[0,-.64,.41], '2185':[0,.2,.08],
          '22-082':[0,.61,.33], '22-018BK':[0,-.52,.9], '24-840BK':[0,-.23,.89],
          'water':[10], 'greenhouse':[null], 'masonry':[1], 'shed':[null], '24-204':[3], '24-207':[3],
          'MJN007':[0,-.17,.33], 'flowers':[0], '24-039':[0,-.64,1.04],
          'bus':[0,-.34,.22],'324522':[0,.31,.32], '2116':[0,-.36,.24]
        }
        const [choice=0,angle,tilt]=choices[id]??[]
        const item=(row.product.cat==='trains'?row.locations.find(p=>p.key.endsWith('-0')):null)??
          (choice===null?row.locations.find(p=>p.sku===id):row.locations[choice])??row.locations[0]
        const car=item.moving && item.size[1]>12
        const view=({shell:'all',timber:'power',ground:'fields',foam:'service',
          rock:'tunnel',road:'street','24-039':'switch',water:'creek'})[id]
        const [x,y,z]=item.pos
        const installed={
          // Photograph what the lighting, lettering or scenic finish does in use.
          '23-001':[[-48,20.55,786],[-23.45,18.5,861],null,.88],
          '11-211':[[x+45.5,y+16,z+30],[x+24.5,y+15,z+8],null,1],
          '11-212':[[x+55,y+17,z+84],[x+7,y+13.4,z],null,.83],
          '11-326':[[x-103,y+16,z+6],[x-69,y+13,z],null,.77],
          'T1345':[[63,98,426],[128,game.ground.surface(128,390),390]],
          '24-410':[[438,13,1153],[422,2.5,1137]],
          '24-383':[[-241,119,-654],[-188,game.ground.surface(-188,-691)+1,-691]],
          '24-391':[[-642,14,1028],[-614,-3.4,1016]],
          '24-818':[[1287,13,1027],[1302,-1,1007.08],'A-feed1-1'],
          '24-841':[[852,-252,833],[821,-292,886],'A-turnout-1'],
          '24-825':[[-325,-233,844],[-301,-280,880],'A-feed2-1'],
          wire:[[-1544,48,1042],[-1529,39,1007.47]]
        }[id]
        if(installed){
          const [eye,target,key,night=0]=installed
          const under=target[1]<-258
          c.preset('station',true,true)
          c.frame({eye,target,fov:31,aperture:.26},true)
          c.night=night;c.illuminate(true)
          s.serviceView(false,under)
          if(key){
            const cable=row.locations.find(it=>it.key===key)
            if(!cable)throw Error(key+' cable not found')
            s.highlight([],undefined,cable)
          }else s.highlight([])
        }else if(view){
          c.preset(view,true,true)
          s.highlight([])
        }else{
          c.inspect(item,true,car?2.54:angle,car?.26:tilt)
          c.night=0;c.illuminate(true)
          s.highlight([],undefined,item)
        }
        s.aperture*=.36
        const source=s.photograph(r.time)
        const canvas=document.createElement('canvas')
        canvas.width=384;canvas.height=240
        const ctx=canvas.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(source,0,0,384,240)
        const photo=canvas.toDataURL('image/webp',.846)
        return {photo,key:item.key,f:s.focus}
      },id)
      assert.match(result.photo,/^data:image\/webp;base64,/)
      images[id]=result.photo
      await writeFile(resolve(dir,id+'.webp'),Buffer.from(result.photo.split(',')[1],'base64'))
      console.log(id,result.key,Math.round(result.f),result.photo.length)
    }
  }
  await get()
  if(!only.length||only.some(id=>!gallery.has(id))){
    const ids=await p.evaluate(()=>game.rail.layout.stock.slice(2).map(s=>s.id))
    for(const id of ids){
      await p.evaluate(id=>{
        const {rail:r,bill,fleet}=game
        r.trains.clear()
        const error=r.place('A',id,-1,false,true)
        if(error)throw Error(id+' '+error)
        r.active.s=r.active.route.stop.s
        fleet.update(r)
        bill.refresh()
      },id)
      await get()
      if(only.length&&only.every(key=>gallery.has(key)))break
    }
  }
  const missing=products.filter(p=>!images[p.sku]).map(p=>p.sku)
  await writeFile(output,JSON.stringify(images)+'\n')
  console.log('Cards',Object.keys(images).length,'missing',missing)
  const sheet=await run.browser.newPage()
  await sheet.setViewportSize({width:1164,height:880})
  await sheet.setContent(`<style>body{margin:0;background:#143a33;color:#fcfaec;font:14px Arial}section{display:grid;grid-template-columns:repeat(6,194px)}article{display:grid;gap:4px;padding:4px}img{width:186px}b{height:19px;overflow:hidden}</style>
    <section>${products.map(p=>`<article><img src="${images[p.sku]??''}"><b>${p.sku}　${p.title[0]}</b></article>`).join('')}</section>`)
  await sheet.screenshot({path:resolve(dir,'contact.png'),fullPage:true})
  await sheet.close()
  assert.deepEqual(run.errors,[])
  assert.deepEqual(missing,[])
}finally{await run.browser.close()}

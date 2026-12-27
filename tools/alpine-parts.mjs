// Produce room-specific comparison pictures from the working diorama.
// A SKU with no visible surface gets an in-place photograph of its use.
import {openBrowser} from './browser.mjs'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const only=process.argv.slice(2)
const out='src/rooms/02/parts.generated.json',folder='.work/room02/parts'
const images=only.length?JSON.parse(await readFile(out,'utf8')):{}
await mkdir(folder,{recursive:true})
const b=await openBrowser(760,475),p=b.page
try{
  await b.go('room=02&quality=high&freeze&clean&time=daytime')
  const products=await p.evaluate(()=>game.bill.total.map(e=>[e.product.sku,e.product.title[0]]))
  products.push(['10-1987','Ge 6/6 I'])
  for(const [id] of products){
    if(only.length&&!only.includes(id))continue
    if(id==='10-1987')await p.evaluate(()=>{
      const {rail:r,fleet:f,bill}=game
      r.active.v=0
      const error=r.place('A','CROC',1,true)
      if(error)throw Error(error)
      f.update(r);bill.refresh()
    })
    const {src,key}=await p.evaluate(id=>{
      const {bill,stage:s,camera:c,rail:r}=game,row=bill.rows.get(id)
      const shots={
        shell:'all',foam:'service',ground:'aisle',6006:'street',dorf:'square',
        masonry:'viaduct','case-415':'case',T1345:'farm','24-205':'reader'
      }
      // Distinct close views of installed bulk materials. In particular
      // the pebbles, water coating and ballast have separate measures.
      const application={
        122:[[-876,12.68,600],[-886,8,590],31,.075],
        MBT08:[[-768,33,601],[-800,17.21,590],32,.096],
        81203:[[559,149,64.6],[541,159,62.6],30,.067],
        '250-01-25':[[-303,-348,431],[-278,-420,385],33,.26],
        5190648:[[789,50,252],[784.17,167,138],24,.19],
        rib:[[1274,138,271],[1106,96,232],21,.14],
        B1393:[[-112,192,197],[-49,175,155],21,0.084],
        gravel:[[139,226,232],[101,173,129],26,0.049],
        water:[[-1457,27,650],[-1365,-80,505],23,.283],
        wire:[[-927,61,657],[-983,35,602],23,0.057],
        greenhouse:[[1157,40,523],[1092,20,418],23,0.11],
        shed:[[-728,26.3,728],[-794,10,666],30,0.083],
        rock:[[540,245,522],[731,194,219],21,0.383],
        timber:[[-1491,-581,1260],[-1061,-656,432],33,0.59],
        N3088:[[-849,11,598],[-844.1,9.47,589],32,.046],
        gepaeck:[[-861,13.59,606.25],[-848.2,9.23,589.12],35,.083],
        '322-3102':[[13,-43,466],[0,-26,465],50,0.024],
        '322-3151':[[-408,142,132],[-346,139,63],31,0.089],
        '322-3152':[[115,-39,534],[85,-35,466],37,0.048],
        '322-3204':[[47,-27,532],[26,-6,466],21,0.072],
        '322-3250':[[-514,152,-79],[-448,127,-85],47,0.098],
        '322-3303':[[36,-84,567],[20,-105,476],23,0.109],
        'bent':[[19,-26,596],[0,-55,466],43,0.14],
        'stripwood':[[-134,185,-10],[-155,174,-54],26,0.071],
        harness:[[-575,-337,641],[-231,-270,355],27,0.432],
        road:[[-719,135,454],[-898,3,393],31,0.224]
      }
      for(const shot of r.layout.shots)if(shot.subject)shots[shot.subject]=shot.id
      const choices={
        '10-1816':[0,.71,.27],'10-1987':[0,.77,.23],'10-1273':[0,.63,.33],
        'bb-motor':[0,.67,.32],'bb-coach':[0,.52,.3],'rhb-coach':[0,.62,.3],
        'heidi-11':[0,.67,.26],'22-082':[0,.6,.34],'22-018BK':[0,-.54,.92],
        '24-204':[3],'24-207':[3],'24-205':[1],'24-410':[21,.5,.38],
        depot:[0,-.36,.19],plakat:[0,.29,.15],37410:[0,-.33,.29],halle:[0,-.29,.23],
        kirche:[0,-.64,.32],mill:[0,-.4,.39],'23-655A':[0,-.49,.38],
        '2535':[0,.4,.53],'2539':[0,.57,.54],2500:[2,-.51,.91],16078:[0,-.48,.23],LC3103:[0,-.44,.26],
        '413601':[1,-.25,.17],bahnsteig:[2,-.49,.62],burg:[0,-.58,.24],westbogen:[0,.14,.19],
        eisen:[0,-.23,.2],krone:[0,.08,.16],talbach:[0,-.36,.15],mouth:[1,-.35,.27],
        bahnbench:[0,-.63,.43],haus:[1],chalet:[4],hotel:[1],riser:[38,.41,.26],plinth:[0,.41,.25]
      }
      const [i=0,a,t]=choices[id]??[]
      const motor=row.product.cat==='trains'?row.locations.find(p=>p.key.endsWith('-0')):null
      const item=motor??row.locations[i]??row.locations[0]
      s.highlight([])
      if(application[id]){
        const [eye,target,fov,aperture]=application[id]
        c.example({id:'materials',name:row.product.title,eye,target,fov,aperture,cutaway:['5190648','rib'].includes(id)},true)
      }
      else if(shots[id])c.preset(shots[id],true,true)
      else if(item.inspection)c.example(item.inspection,true)
      else{
        c.inspect(item,true,a,t)
        s.highlight([],undefined,item)
      }
      c.night=id==='6006'?1:0;c.illuminate(true)
      s.aperture*=.43
      const src=s.photograph(r.time),can=document.createElement('canvas')
      can.width=384;can.height=240
      const g=can.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(src,0,0,384,240)
      if(s.renderer.getContext().getError())throw Error('Photograph '+id)
      return {src:can.toDataURL('image/webp',.83),key:item.key}
    },id)
    images[id]=src
    await writeFile(folder+'/'+id+'.webp',Buffer.from(src.split(',')[1],'base64'))
    console.log(id,key,src.length)
  }
  assert.deepEqual(b.errors,[])
  const sheet=await b.browser.newPage({viewport:{width:1200,height:680}})
  await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(6,1fr);background:#e8eadf;font:14px system-ui}article{padding:4px;display:grid}img{width:192px}span{height:22px;overflow:hidden}</style>${products.map(([sku,name])=>`<article><img src="${images[sku]}"><span>${sku} · ${name}</span></article>`).join('')}`)
  await sheet.screenshot({path:folder+'/contact.png',fullPage:true})
  await writeFile(out,JSON.stringify(images)+'\n')
}finally{await b.browser.close()}

// The cover, exhibition tickets and parts plates all come from the game.
// Run against a local developer server via URL. A list of keys only updates
// those photographs. --preview leaves the tracked photo sets untouched.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/04/room.ts'

const home=(eye,target,fov=30,aperture=.17)=>({eye,target,fov,aperture})
const pic=(frame,s=1630,stock='SYLT',minute=660,tide=50)=>({frame,stock,s,minute,tide})
const pilot=pic(home([206,60,235],[95,17,155],23.2,.103),1872)
const engine=pic(home([175,36,263],[57,12,154],29,.137),1606)
const klass=pic(home([142,36,239],[37,14,154],29,.154),1696,'DEICH27')
const hero=pic(home([948,112,529],[662,30,121],28,.244),2316,'SYLT',660,58)
const carTrain=pic(home([501,76,323],[151,7,154],24,.262),1851,'BLAU',533,47)
const blueDetail=pic(home([199,42,246],[66,13,154],31,.145),1690,'BLAU',606,31)
const ic=pic(home([293,52,366],[38,13,144],26,.19),1644,'WATTIC',667,64)
const event=pic('klanx',650,'DEICH27',658,13)
const recipes={
  photos:{sylt:hero,'sylt-low':pic('watt',1860,'SYLT',705,0),'sylt-high':pic('watt',1860,'SYLT',705,100),
    'sylt-1927':event,'sylt-car':pic('window',1389,'SYLT',659,33)},
  cover:{card:hero,entry:pic(home([914,120,555],[689,36,122],29,.24),2305,'SYLT',578,44)},
  album:{
    401:pic('station',1642,'SYLT',663,54),402:engine,403:pilot,404:ic,405:carTrain,
    406:event,407:klass
  },
  journeys:{
    shuttle:pic('load',460),deich:pic('desk',952),yellow:pic('window',1400,'SYLT',668,33),
    watt:pic('window',1811,'WATTIC',740,49),auto:blueDetail,opening:event
  },
  parts:{
    '20-000':pic(home([114,58,222],[40,0,138],28,.14),460),
    '20-140':pic(home([2193,77,103],[2110,3,48],36,.16)),
    '20-132':pic(home([-2046,64,34],[-2102,3,43],34,.12)),
    '22-018BK':pic({angle:1.57,tilt:.48}),'22-082':pic({}),
    '24-818':pic({index:1}),'24-833':pic({}),'24-825':pic({}),
    '24-204':pic({index:2}),'24-205':pic({index:1}),'24-207':pic({}),
    '24-564':pic({}),'24-565':pic({}),'24-566':pic({}),
    foliage:pic(home([1381,18,-154],[1365,1,-219],32,.08)),
    flowers:pic(home([1362,13,-182],[1353,-3,-215],24,.071)),
    T1345:pic('marsh'),'24-410':pic(home([-11,15,258],[42,-9,206],24,.103)),
    foam:pic('service'),ground:pic('all'),
    rock:pic(home([27,-8,271],[0,-22,219],26,.092),1630,'SYLT',630,7),
    gravel:pic('birds',1630,'SYLT',610,0),water:pic('watt',1656,'SYLT',636,87),
    road:pic('isle'),timber:pic('all'),shell:pic('all'),
    '723611':engine,N33251:pilot,
    '6260043':pic(home([113,48,334],[34,12,154],31,.175),1885,'WATTIC'),
    '781081':klass,'066952':pic(home([128,39,184],[99,25,154],30,.07),1874),
    'fr-blue':blueDetail,'fr-low':carTrain,'fr-coach':pic(home([124,39,257],[11,11,155],25,.19),1818,'DEICH27'),
    'fr-van':pic(home([113,46,214],[54,14,154],29,.112),1752,'BLAU'),
    'fr-light':pic('beacon'),'fr-ship':pic('boat',1630,'SYLT',688,77),'fr-walk':pic(home([1036,33,601],[1076,-1,547],38,.14)),
    'fr-watt':pic('watt',1653,'SYLT',606,6),
    'fr-groyne':pic(home([-111,17,455],[-250,-27,340],27,.125),1660,'SYLT',609,5),
    'fr-dike':hero,'fr-gull':pic('birds',1610,'SYLT',642,0),
    'fr-sheep':pic(home([-1104,22,-254],[-1063,-5,-342],22,.096)),
    'fr-fence':pic(home([-1115,14,-235],[-1071,-2,-208],24,.06)),
    'fr-wind':pic(home([-894,171,96],[-1260,137,-401],32,.34)),
    'fr-nie':pic('niebuell'),'fr-kl':pic('klanx'),'fr-west':pic('westerland'),
    'fr-platform':pic(home([1671,36,159],[1511,12,71],28,.14)),
    'fr-gate':pic(home([-1591,41,454],[-1687,7,373],29,.14)),
    'fr-ramp':pic('load',460),'fr-fest':event,
    'fr-signal':pic(home([843,29,232],[897,13,173],31,.089)),
    'fr-house':pic('keitum'),'fr-brick':pic(home([1730,42,-111],[1811,18,-226],31,.182)),
    'fr-tent':pic(home([838,23,570],[867,8,540],32,.08)),'fr-sky':pic('all')
  }
}
const checks={album:room.catalogue.map(q=>String(q.id)),journeys:room.journeys.map(q=>q.id),parts:room.products.map(p=>p.sku)}
for(const [key,expected] of Object.entries(checks))assert.deepEqual(Object.keys(recipes[key]).sort(),expected.sort(),key)
const sizes={photos:[928,522,.909],cover:[1246,784,.9],album:[660,363,.884],journeys:[496,288,.867],parts:[384,240,.829]}
const args=process.argv.slice(2),preview=args.includes('--preview')
const choose=args.filter(k=>!k.startsWith('--')),types=Object.keys(sizes).filter(k=>args.includes('--'+k))
const b=await openBrowser(1320,726),p=b.page
const dir='.work/room04'
try{
  await b.go('room=04&clean&freeze&quality=high&time=daytime')
  for(const [kind,batch] of Object.entries(recipes)){
    if(types.length&&!types.includes(kind))continue
    const album=kind!=='photos'
    const folder=album||preview?dir+'/'+kind:'docs/photos',file='src/rooms/04/'+kind+'.generated.json'
    await mkdir(folder,{recursive:true})
    const result=choose.length&&album?JSON.parse(await readFile(file,'utf8')):{}
    for(const [key,recipe] of Object.entries(batch)){
      if(choose.length&&!choose.includes(key))continue
      const [w,h,q]=key==='sylt'?[1520,786,.92]:kind==='cover'&&key==='card'?[640,320,.882]:sizes[kind]
      const width=preview?Math.max(w,850):Math.max(Math.round(w*1.52),812)
      const height=Math.round(width*h/w)
      const size=p.viewportSize()
      if(size.width!==width||size.height!==height)await p.setViewportSize({width,height})
      await p.evaluate(({key,recipe})=>{
        const {stage,rail:r,studio,camera:c,bill,tide,fleet}=game
        const {frame,s,stock,minute}=recipe
        c.preset('station',true);stage.highlight([])
        studio.flow=false;studio.minute=minute;c.night=0;r.paused=true
        const side=r.trains.get('B')
        if(side){side.v=0;r.remove('B')}
        r.selected='A'
        if(stock!==r.active.stock.id){
          r.active.v=0
          const reason=r.place('A',stock,1,true)
          if(reason)throw Error(stock+' '+reason)
        }
        r.active.s=s;r.active.v=stock==='DEICH27'?24:0
        if(stock!=='DEICH27'){
          const why=r.place('B',stock==='SYLT'?'WATTIC':'SYLT',-1,false,false,3712)
          if(why)throw Error(why)
          r.selected='A'
        }
        tide.setLevel(recipe.tide/100)
        fleet.update(r);bill.refresh()
        if(typeof frame==='string'){
          if(['cab','desk','window','follow'].includes(frame)){
            c.ride(frame==='desk'?'cab':frame,key==='watt'?-1:1,frame==='desk')
          }else c.preset(frame,true)
        }else if(frame.eye){
          c.example({...frame,id:'album',name:['','']},true)
        }else{
          const entries=bill.rows.get(key)?.locations
          const item=entries?.[frame.index??0]??entries?.[0]
          if(!item)throw Error('Missing sample for '+key)
          c.inspect(item,true,frame.angle,frame.tilt)
          if(!frame.context)stage.highlight([],undefined,item)
          stage.aperture*=.5
        }
        studio.minute=minute;c.illuminate(true)
        stage.pausedFrame.invalidate()
      },{key,recipe})
      await frames(p,5)
      const src=await p.evaluate(({w,h,q})=>{
        const {stage,rail}=game
        const canvas=document.createElement('canvas')
        canvas.width=w;canvas.height=h
        const ctx=canvas.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(stage.photograph(rail.time),0,0,w,h)
        if(stage.renderer.getContext().getError())throw Error('Unable to capture frame')
        return canvas.toDataURL('image/webp',q)
      },{w,h,q})
      const bytes=Buffer.from(src.split(',')[1],'base64')
      assert.ok(bytes.length>294,key+' rendered an empty image')
      result[key]=src
      await writeFile(folder+'/'+key+'.webp',bytes)
      if(choose.length)console.log(kind,key,bytes.length)
    }
    if(!preview&&album){
      assert.deepEqual(Object.keys(result).sort(),Object.keys(batch).sort())
      await writeFile(file,JSON.stringify(result)+'\n')
    }
    console.log(kind,Object.keys(result).length,'photographs,',JSON.stringify(result).length,'bytes')
  }
  assert.deepEqual(b.errors,[])
  if(b.warnings.length)console.warn(b.warnings.map(s=>s.slice(0,162)))
}finally{await b.browser.close()}

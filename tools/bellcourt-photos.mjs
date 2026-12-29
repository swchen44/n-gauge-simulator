// Room 05 photography. All plates use the actual off-line scene and its
// registry. Keep eye and target in workshop drawing coordinates, in mm.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/05/room.ts'
import {world,london,academy} from '../src/rooms/05/tracks.ts'

const frame=(eye,aim,fov=34,aperture=.16)=>({eye:world(...eye),target:world(...aim),fov,aperture})
const pic=(frame,s=london,stock='STAR',minute=749,side=1)=>({frame,s,stock,minute,side})
const pair=(frame,s,mailS,minute=763)=>({...pic(frame,s,'STAR',minute),mailS})
const departure=pair('station',london,1004)
const encounter=pair('meeting',2032,2522)
const viaduct=pair('arches',1271,1723)
const engine=pic(frame([2171,94,1707],[2077,78,1640],22,.068),1306)
const teak=pic(frame([2193,93,1743],[2086,78,1640],24,.11),1455)
const tender=pic(frame([2155,91,1680],[2101,76,1640],27,.055),1390)
const post=pic(frame([3852,141,1792],[4027,85,1676],23,.161),3687,'POST',1047)
const van=pic(frame([1990,93,1754],[2063,77,1676],25,.096),1589,'POST')
const finch=pic(frame([2210,94,1707],[2105,78,1640],23,.105),1468,'FINCH')
const wheel=pic('greatwheel',1645)
const lock=pic('window',2498,'STAR',779.8)
const sky=pic('college',academy,'STAR',1059)
const city=pic('square')
const across=pic('thames',2024)
const card=pair(frame([1522,95,1607],[1337,95,1659],37,.114),london,996)
const recipes={
  photos:{
    bellcourt:departure,'bellcourt-square':city,'bellcourt-model':pair('all',1428,2662),
    'bellcourt-academy':sky,'bellcourt-bridge':across,'bellcourt-meet':encounter,'bellcourt-walk':pic('yard',1305),
    'bellcourt-orrery':pic('orrery',academy),'bellcourt-viaduct':viaduct,
    'bellcourt-departure':pic(frame([2598,278,1639],[1250,64,1617],31,.46),2498)
  },
  cover:{card,entry:departure},
  album:{501:pic('arches',1292),502:engine,503:teak,504:post,505:van,506:finch},
  journeys:{
    star:card,meet:encounter,timeball:lock,baker:pic('yard',1271,'FINCH'),
    riverseat:pic('window',2033,'STAR',749,-1),stoker:pic('desk',1030,'FINCH'),mail:post
  },
  parts:{
    'SL-300F':pic(frame([2152,136,1729],[2091,61,1658],32,.076)),
    '24-204':pic({index:2}),'24-205':pic({index:1}),'24-207':pic({}),
    shell:pic('all'),timber:pic('service'),water:across,
    'bc-engine':engine,'bc-tank':finch,'bc-tender':tender,'bc-coach':teak,'bc-mail':van,
    'bc-hotel':city,'bc-shed':pic(frame([1931,437,1189],[1110,164,1585],34,.43)),
    'bc-platform':pic('farewell',741),'bc-stop':pic(frame([4049,158,1861],[3887,103,1579],34,.22)),
    'bc-footbridge':pic(frame([4240,134,1807],[4349,95,1658],37,.164)),
    'bc-buffer':pic(frame([1561,87,1488],[1592,69,1510],26,.052)),
    'bc-riser':pic(frame([609,124,1747],[515,29,1639],32,.132)),
    'bc-arches':viaduct,'bc-archshop':pic(frame([1986,33,1779],[2015,24,1694],39,.093)),
    'bc-bridge':pic(frame([3074,155,2282],[2813,46,1640],34,.41),2132),
    'bc-backbridge':pic(frame([3154,117,857],[2840,37,155],31,.39)),
    'bc-roadbridge':pic(frame([3168,129,1680],[2858,34,1109],35,.4)),
    'bc-portal':pic('portal'),'bc-wheel':wheel,'bc-palace':pic('westminster'),
    'bc-time':pic(frame([3010,132,1667],[3130,81,1848],47,.191),london,'STAR',779.8),
    'bc-school':sky,'bc-stars':pic('orrery'),'bc-garden':pic(frame([1132,117,1878],[1239,18,2132],39,.283)),
    'bc-home':pic(frame([2126,29,1866],[2063,24,1841],41,.081)),
    'bc-shop':pic(frame([2105,17,1753],[2063,13,1731],41,.088)),
    'bc-cobbles':pic('yard'),'bc-cab':pic({index:2,angle:1.07,tilt:.34}),
    'bc-bus':pic(frame([1136,21,2076],[1095,11,2029],35,.056)),
    'bc-tug':pic(frame([2903,57,1379],[2828,2,1330],41,.08)),
    'bc-lamp':pic({angle:1.47,tilt:.24}),'bc-tree':pic({index:5}),
    'bc-goods':pic(frame([967,94,1544],[930,70,1510],29,.058)),
    'bc-signal':pic(frame([1607,99,1656],[1658,87,1618],46,.06)),
    'bc-lodge':pic(frame([4368,65,2028],[4530,26,1955],33,.135)),
    'bc-pier':pic(frame([4397,76,1966],[4283,6,1801],32,.153)),
    'bc-wharf':pic(frame([2582,48,1842],[2476,43,1776],42,.112)),
    'bc-quays':pic('meridian'),'bc-base':pic('top'),
    'bc-feed':pic({angle:.97,tilt:.61}),'bc-lead':pic({eye:[709,-538,1087],target:[650,-282,860],fov:28,aperture:.061,cutaway:true}),
    'bc-board':pic({eye:[851,-255,1464],target:[670,-317,1089],fov:28,aperture:.21}),'bc-joint':pic({angle:1.21,tilt:.78})
  }
}
const checks={album:room.catalogue.map(q=>String(q.id)),journeys:room.journeys.map(q=>q.id),parts:room.products.map(p=>p.sku)}
for(const [key,expected] of Object.entries(checks))assert.deepEqual(Object.keys(recipes[key]).sort(),expected.sort(),key)
const sizes={photos:[928,522,.909],cover:[1246,784,.9],album:[660,363,.884],journeys:[496,288,.867],parts:[384,240,.829]}
const args=process.argv.slice(2),preview=args.includes('--preview')
const choose=args.filter(k=>!k.startsWith('--')),types=Object.keys(sizes).filter(k=>args.includes('--'+k))
const b=await openBrowser(1320,726),p=b.page
const dir='.work/room05'
try{
  await b.go('room=05&clean&freeze&quality=high&time=daytime')
  for(const [kind,batch] of Object.entries(recipes)){
    if(types.length&&!types.includes(kind))continue
    const album=kind!=='photos'
    const folder=album||preview?dir+'/'+kind:'docs/photos',file='src/rooms/05/'+kind+'.generated.json'
    await mkdir(folder,{recursive:true})
    const result=choose.length&&album?JSON.parse(await readFile(file,'utf8')):{}
    for(const [key,recipe] of Object.entries(batch)){
      if(choose.length&&!choose.includes(key))continue
      const [w,h,q]=key==='bellcourt'?[1520,786,.92]:kind==='cover'&&key==='card'?[640,320,.882]:sizes[kind]
      const width=preview?Math.max(w,850):Math.max(Math.round(w*1.52),812)
      const height=Math.round(width*h/w)
      const size=p.viewportSize()
      if(size.width!==width||size.height!==height)await p.setViewportSize({width,height})
      await p.evaluate(({key,recipe})=>{
        const {stage,rail:r,studio,camera:c,bill,fleet}=game
        const {frame,s,stock,minute,side,mailS}=recipe
        c.preset('station',true);stage.highlight([])
        studio.flow=false;studio.minute=minute;r.paused=true
        r.selected=stock==='POST'?'B':'A'
        r.trains.get('A').s=stock==='POST'?6100:s
        r.trains.get('B').s=stock==='POST'?s:mailS??7010
        r.trains.get('B').v=0
        if(stock!==r.active.stock.id){
          r.active.v=0
          const reason=r.place('A',stock,1,true)
          if(reason)throw Error(stock+' '+reason)
        }
        r.active.s=s;r.active.v=0
        fleet.update(r);bill.refresh()
        if(typeof frame==='string'){
          if(['cab','desk','window','follow'].includes(frame)){
            c.ride(frame==='desk'?'cab':frame,side,frame==='desk')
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

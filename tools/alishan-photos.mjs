// Photograph the operating layout, never a web image. Keep the plate for
// each station with its kit and regenerate all plates with the same scene.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {room} from '../src/rooms/03/room.ts'
import {platforms} from '../src/rooms/03/sites.ts'
import {site,stations} from '../src/rooms/03/tracks.ts'
import {partFrame} from './alishan-parts.mjs'

const red='ALISHAN',blue='VIVID',timber='FORMOSENSIS',shay='SHAY31'
const place=id=>typeof id==='number'?id:site(id).s
const picture=(frame,stop='chiayi',stock=red,light=615,near=0)=>({frame,s:place(stop)+near,stock,light})
const home=(eye,target,fov=32,aperture=.37)=>({eye,target,fov,aperture})
const inGrove=home([1002,579,-491],[1148,551,-572],24.5,.224)
const diesel=home([-1903,39,876],[-1751,22,814],20,.21)
// A small stop is often screened by trees on the valley side. Use
// the open line of sight over a rail and frame the platform in profile.
const platform=(id,e=-104,h=35,z=12,az=9,near=204)=>{
  const t=platforms.find(q=>q.id===id)
  return picture(home(t.at(e,h,z),t.at(az,13,-24),31,.159),id,red,551,-t.side*near)
}
const pictures={
  cover:{
    card:picture('shenmu','shenmu'),
    entry:picture(inGrove,'shenmu')
  },
  stops:{
    chiayi:picture('station'),
    beimen:picture('beimen','beimen',red,574,120),
    luman:platform('luman',-108,47,14,0,208),
    zhuqi:picture('zhuqi','zhuqi',red,562,127),
    mulu:platform('mulu',-73,27,11,6,203),
    zhangnaoliao:picture(home([945,106,1000],[1093,49,794],31),'zhangnaoliao',red,579,-216),
    dulishan:picture('cedars','dulishan',red,544,-211),
    liyuan:platform('liyuan',-84,30,6,0,211),
    jiaoliping:platform('jiaoliping',102,33,11,-13,-211),
    shuisheliao:platform('shuisheliao'),
    fenqihu:picture('fenqihu','fenqihu',red,531,-14),
    duolin:platform('duolin',107,33,11,-8,-209),
    shizilu:platform('shizilu',-117,45,18,-4,222),
    pingzhena:platform('pingzhena',95,26,20,-12,-219),
    first:picture(home([1236,478,-85],[1440,435,-170],26,.39),'first'),
    second:picture('divide','second'),
    erwanping:platform('erwanping',-137,41,17,6,233),
    shenmu:picture('shenmu','shenmu'),
    alishan:picture('alishan','alishan'),
    zhaoping:picture('sakura','zhaoping',red,527,187),
    duigaoyue:platform('duigaoyue',-95,36,14,3,223),
    zhushan:picture('zhushan','zhushan',red,405)
  },
  album:{
    301:picture(home([-1345,48,922],[-1514,22,813],25,.27)),
    302:picture(diesel),
    303:picture(home([-441,345,463],[-570,322,357],28,.22),'fenqihu',timber,525,74),
    304:picture(home([-364,53,926],[-246,23,808],28,.23),'zhuqi',blue,617,-76),
    305:picture(home([-1895,34,886],[-1726,20,810],18,.18),'chiayi',shay),
    306:picture(home([1203,575,-490],[1314,549,-563],23,.192),'shenmu',shay)
  },
  journeys:{
    chiayi:picture('chiayi'),
    bridge:picture('riverside',2091),
    dulishan:picture('spiral','dulishan'),
    forest:picture('desk',6808),
    canyon:picture('valley',11147),
    fenqihu:picture('lunch','fenqihu'),
    zhizi:picture(home([1202,469,-54],[1346,433,-166],25,.31),'first'),
    shenmu:picture(inGrove,'shenmu'),
    alishan:picture('alishan','alishan',red,483),
    cherry:picture('sakura','zhaoping',red,608,-39),
    zhushan:picture('zhushan','zhushan',red,378),
    sunrise:picture('sunrise','zhushan',red,342)
  }
}
assert.deepEqual(Object.keys(pictures.stops),stations.map(q=>q.id))
assert.deepEqual(Object.keys(pictures.album),room.catalogue.map(q=>String(q.id)))
assert.deepEqual(Object.keys(pictures.journeys),room.journeys.map(q=>q.id))
const dims={cover:[1246,784,.91],album:[660,363,.88],stops:[792,396,.864],journeys:[496,288,.864],parts:[384,240,.823]}
const flags=process.argv.slice(2)
const tags=flags.filter(k=>!k.startsWith('--'))
const preview=flags.includes('--preview')
const batches=Object.keys(dims).filter(id=>flags.includes('--'+id))
const b=await openBrowser(1320,725),p=b.page
const dest='.work/room03'
const jpg=async(name,url)=>{
  const bytes=Buffer.from(url.split(',')[1],'base64')
  assert.ok(bytes.length>343,name+' is empty')
  await writeFile(dest+'/'+name+'.webp',bytes)
}
try{
  await b.go('room=03&freeze&clean&quality=high&time=daytime')
  const list=await p.evaluate(()=>[...game.bill.rows.keys()])
  pictures.parts=Object.fromEntries(list.map(sku=>[sku,partFrame(sku,{picture,pictures,home,site,red,shay,blue,timber})]))
  // WebGL stays live for the whole session. Each stock change updates the
  // fleet and the inventory before the next camera is placed.
  for(const [kind,batch] of Object.entries(pictures)){
    if(batches.length&&!batches.includes(kind))continue
    const folder=dest+'/'+kind,file='src/rooms/03/'+kind+'.generated.json'
    await mkdir(folder,{recursive:true})
    const all=tags.length?JSON.parse(await readFile(file,'utf8')):{}
    for(const [key,recipe] of Object.entries(batch)){
      if(tags.length&&!tags.includes(key))continue
      const [w,h,quality]=kind==='cover'&&key==='card'?[640,320,.86]:dims[kind]
      const width=preview?Math.max(w,850):Math.max(Math.round(w*1.52),793)
      const height=Math.round(width*h/w)
      const size=p.viewportSize()
      if(size.width!==width||size.height!==height)await p.setViewportSize({width,height})
      const shot=await p.evaluate(({key,recipe})=>{
        const {stage,rail:r,studio,camera:c,fleet,bill}=game
        const {frame,stock,s,light}=recipe
        r.paused=true
        c.preset('station',true)
        c.night=0;studio.flow=false;studio.minute=light
        if(stock!==r.active.stock.id){
          r.active.v=0
          const msg=r.place('A',stock,1,true)
          if(msg)throw Error(stock+': '+msg)
        }
        const t=r.active
        t.v=0;t.s=s;t.leg=t.route.folds.filter(f=>s>f+.001).length
        t.orientation=t.leg%2?-1:1
        fleet.update(r);bill.refresh();stage.highlight([])
        if(typeof frame==='string'){
          if(['cab','desk','window','follow'].includes(frame)){
            c.ride(frame==='desk'?'cab':frame,-1,frame==='desk')
          }else c.preset(frame,true)
        }else if(frame.eye){
          c.example({...frame,id:'album',name:['','']},true)
        }else{
          const row=bill.rows.get(key)
          const item=row?.locations[frame.index??0]??row?.locations[0]
          if(!item)throw Error('Missing sample for '+key+' on '+stock)
          c.inspect(item,true,frame.angle,frame.tilt)
          if(!frame.context)stage.highlight([],undefined,item)
          stage.aperture*=.5
        }
        c.illuminate(true)
        stage.pausedFrame.invalidate()
        return c.view
      },{key,recipe})
      await frames(p,3)
      const src=await p.evaluate(({w,h,quality})=>{
        const {stage:s,rail:r}=game,c=document.createElement('canvas')
        c.width=w;c.height=h
        const g=c.getContext('2d')
        g.imageSmoothingQuality='high'
        g.drawImage(s.photograph(r.time),0,0,w,h)
        if(s.renderer.getContext().getError())throw Error('Could not render photograph')
        return c.toDataURL('image/webp',quality)
      },{w,h,quality})
      all[key]=src
      await jpg(kind+'/'+key,src)
      if(tags.length)console.log(kind,key,shot,src.length)
    }
    if(!preview){
      assert.deepEqual(Object.keys(all).sort(),Object.keys(batch).sort())
      await writeFile(file,JSON.stringify(all)+'\n')
    }
    console.log(kind,Object.keys(all).length+' photos, '+JSON.stringify(all).length+' bytes')
  }
  assert.deepEqual(b.errors,[])
  if(b.warnings.length)console.warn(b.warnings.map(s=>s.slice(0,160)))
}finally{await b.browser.close()}

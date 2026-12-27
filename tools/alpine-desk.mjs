// Decode the actual two-digit display from a photograph. Geometry, a
// temporarily incorrect motion tag or a visual obstruction can each hide a
// segment even when both throttle and speed are correct in the model.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'

const out=process.argv[2]??'.work/alpine-desk'
const b=await openBrowser(1280,768),p=b.page
await mkdir(out,{recursive:true})
const record={images:[],dials:[]}
const key=k=>p.keyboard.press(k)
const wait=fn=>p.waitForFunction(fn,null,{timeout:14500})
const photo=async name=>{
  await frames(p,5)
  await p.screenshot({path:join(out,name+'.png')})
}
const meter=async name=>{
  await photo(name)
  const read=await p.evaluate(()=>{
    const {stage:s,rail:r,camera:c,fleet}=game
    const shot=s.photograph(r.time),g=shot.getContext('2d')
    const pixels=g.getImageData(0,0,shot.width,shot.height).data
    const body=fleet.models.get('A').parts[0].body
    const sin=Math.sin(.376),cos=Math.cos(.376)
    const greens=[],digits=[]
    const loc=body.position.clone()
    for(const x of [-.738,-.108]){
      let mask=0
      for(const [i,[u,h]] of [[0,.351],[.189,.177],[.189,-.177],[0,-.351],[-.189,-.177],[-.189,.177],[0,0]].entries()){
        const v=h-.05
        loc.set(45.49+sin*v-.218*cos,14.23+cos*v+.218*sin,-2.48+x+u)
        body.localToWorld(loc).project(s.camera)
        const ix=Math.floor((loc.x+1)*shot.width/2),iy=Math.floor((1-loc.y)*shot.height/2)
        const green=pixels[(iy*shot.width+ix)*4+1]
        greens.push(green)
        if(green>130)mask|=1<<i
      }
      digits.push([63,6,91,79,102,109,125,7,127,111].indexOf(mask))
    }
    return {desk:c.atDesk,v:r.active.v,digits,greens}
  })
  record.images.push({name,...read})
  assert(read.desk&&read.digits.every(d=>d>=0),JSON.stringify(read))
  assert.equal(read.digits[0]*10+read.digits[1],Math.round(read.v))
}
// Read the orange needle on the actual rendered arc. Project samples in
// cab coordinates, independently of the needle node and its rotation.
const dial=async(name,car)=>{
  await photo(name)
  const result=await p.evaluate(car=>{
    const {stage:s,rail:r,camera:c,fleet}=game
    const shot=s.photograph(r.time),ctx=shot.getContext('2d')
    const data=ctx.getImageData(0,0,shot.width,shot.height).data
    const d=car===0?1:-1,body=fleet.models.get('D').parts[car].body
    const sn=Math.sin(.391),cs=Math.cos(.391),pt=body.position.clone()
    let max=0,at=-1
    for(let speed=0;speed<=120;speed++){
      const a=(speed-60)*Math.PI*1.441/120
      let total=0
      for(let j=3;j<=11;j++){
        const radius=j*.054,v=Math.cos(a)*radius,u=Math.sin(a)*radius
        pt.set(d*(49.013+sn*v-.19*cs),14.393+cs*v+.19*sn,d*u)
        body.localToWorld(pt).project(s.camera)
        const ix=Math.floor((pt.x+1)*shot.width/2),iy=Math.floor((1-pt.y)*shot.height/2)
        if(ix<0||iy<0||ix>=shot.width||iy>=shot.height)continue
        const k=4*(iy*shot.width+ix)
        total+=Math.max(0,data[k]-.45*data[k+1]-.55*data[k+2]-24)
      }
      if(total>max){max=total;at=speed}
    }
    return {reading:at,confidence:Math.round(max),speed:r.active.v,desk:c.atDesk,end:Math.sign(c.desk?.[0]),reflection:s.cabin.slot}
  },car)
  record.dials.push({name,...result})
  assert(result.desk&&result.end===(car===0?1:-1)&&!result.reflection,JSON.stringify(result))
  assert(result.confidence>250&&Math.abs(result.reading-result.speed)<=2,JSON.stringify(result))
}
try{
  await b.go('room=02&journey=driver&freeze&quality=high')
  await meter('start')
  await key('c')
  await wait(()=>!game.camera.atDesk&&game.camera.mode==='cab')
  await key('Shift+c')
  await wait(()=>game.camera.atDesk)
  await key('p')
  await wait(()=>game.rail.active.v>40)
  await meter('climbing')
  await key('Space')
  await wait(()=>game.rail.active.v===0)
  await meter('stop')
  await key('r')
  await wait(()=>game.rail.active.dir===-1&&!game.camera.atDesk)
  await key('r')
  await wait(()=>game.camera.atDesk)
  for(let j=0;j<2;j++)await key('ArrowUp')
  await wait(()=>game.rail.active.v===8)
  await meter('restart')
  await key('p')
  await key('v')
  await wait(()=>game.camera.mode==='window')
  await p.click('#toolbar [data-do=camera]')
  await p.click('[data-do=desk]')
  await wait(()=>game.camera.atDesk)
  await meter('observer')
  await p.mouse.move(644,350)
  await p.mouse.down()
  await p.mouse.move(1032,368,{steps:12})
  await p.mouse.up()
  await photo('driver')
  await b.go('room=02&view=desk&freeze&quality=eco&time=midnight')
  await meter('night')
  await b.go('room=02&journey=allegra&freeze&quality=high')
  await dial('allegra-51',0)
  await key('v')
  await wait(()=>game.camera.mode==='window'&&game.stage.cabin.slot>0)
  await key('Shift+c')
  await wait(()=>game.camera.atDesk)
  await key('p')
  await wait(()=>game.rail.active.v===76)
  await dial('allegra-76',0)
  await key('Space')
  await wait(()=>game.rail.active.v===0)
  await dial('allegra-0',0)
  await key('r')
  await wait(()=>game.rail.active.dir===1&&game.camera.atDesk)
  await dial('allegra-reverse',2)
  for(let j=0;j<6;j++)await key('ArrowUp')
  await wait(()=>game.rail.active.v===24)
  await dial('allegra-24',2)
  await b.go('room=02&journey=allegra&freeze&quality=eco&time=midnight')
  await dial('allegra-night',0)
  assert.deepEqual(b.errors,[])
  console.log(record.images.map(({name,v,digits})=>[name,v,digits.join('')]))
  console.log(record.dials.map(({name,speed,reading})=>[name,speed,reading]))
}finally{
  await save(join(out,'instruments.json'),{...record,errors:b.errors,warnings:b.warnings})
  await b.browser.close()
}

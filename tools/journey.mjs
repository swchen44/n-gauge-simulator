// Record the offline WebGL canvas and Web Audio mix at normal game speed.
// This recording is documentation. No film is used by the game.
import {openBrowser,frames,save} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdir,open} from 'node:fs/promises'
import {join} from 'node:path'
const out=process.argv[2]||'.work/journey'
const duration=Number(process.argv[3]||96)
const mime=process.env.MOVIE_TYPE||'video/mp4;codecs=avc1.42002a,mp4a.40.2'
await mkdir(out,{recursive:true})
const r=await openBrowser(1920,1080,'dist/index.html'),p=r.page
const file=await open(join(out,mime.startsWith('video/mp4')?'ride.mp4':'ride.webm'),'w')
try{
  await p.exposeFunction('chunk',async piece=>{await file.write(Buffer.from(piece,'base64'))})
  await r.go('clean&freeze')
  await p.keyboard.press('m')
  await p.waitForFunction(()=>game.sound.enabled,null,{timeout:5500})
  await p.evaluate(()=>{
    const {rail:r}=game
    const bridge=r.route('C').path.named('truss')
    if(r.place('C','CT273',1,false,true,bridge.s+124-1440))throw Error('CT273')
    r.cruise()
    r.selected='A'
  })
  await frames(p,25)
  const report=await p.evaluate(async ({duration,mime})=>{
    const {stage:s,camera:c,rail:r,sound:a}=game
    const canvas=s.renderer.domElement
    const media=canvas.captureStream(30)
    const destination=a.ctx.createMediaStreamDestination()
    a.analyser.connect(destination)
    media.addTrack(destination.stream.getAudioTracks()[0])
    const recorder=new MediaRecorder(media,{mimeType:mime,videoBitsPerSecond:20000000,audioBitsPerSecond:192000})
    const ended=new Promise((done,fail)=>{
      recorder.onstop=()=>done(true)
      recorder.onerror=e=>fail(e.error??new Error('recording'))
    })
    let chain=Promise.resolve(),written=0
    recorder.ondataavailable=e=>{
      if(!e.data.size)return
      written+=e.data.size
      chain=chain.then(async()=>{
        const reader=new FileReader()
        const data=await new Promise((resolve,reject)=>{
          reader.onload=()=>resolve(reader.result)
          reader.onerror=reject
          reader.readAsDataURL(e.data)
        })
        // The MIME parameters can themselves include a comma between codecs.
        const str=data.slice(data.lastIndexOf(',')+1)
        for(let i=0;i<str.length;i+=384000)await window.chunk(str.slice(i,i+384000))
      })
    }
    const shots=[[0,'A','station'],[6.3,'A','crossing'],[13.34,'C','bridge'],[19.25,'A','valley'],
      [26.8,'B','window',-1],[32.1,'B','cab'],[39.6,'B','window',-1],[46,'B','fields'],
      [52.7,'B','window',1],[58.55,'A','cab'],[63.3,'A','window',1],[68.15,'A','tunnel'],
      [73.3,'A','all'],[78.6,'A','night'],[85.54,'A','opposite'],[91.2,'A','night']]
    const horns=[[.74,'A'],[13.96,'C'],[32.46,'B'],[60.2,'A']]
    let lights=false,dim=false,on=false
    const cuts=[],stats=[],whistles=[]
    const ac=a.analyser,arr=new Float32Array(ac.fftSize)
    const next=()=>new Promise(requestAnimationFrame)
    recorder.start(1000)
    const start=await next()
    r.paused=false
    let prev=start,n=0,maxGap=0,peak=0
    while(r.time<duration){
      const time=await next(),t=r.time
      if(shots.length&&t>=shots[0][0]){
        const [,id,view,side]=shots.shift()
        r.selected=id
        if(view==='window'||view==='cab')c.ride(view,side)
        else c.preset(view,true,view!=='opposite')
        cuts.push({t:+t.toFixed(3),id,view,side,cars:[...r.trains.values()].map(q=>[q.stock.id,+q.s.toFixed(2),+q.v.toFixed(1)])})
      }
      if(horns.length&&t>=horns[0][0]){
        const [,id]=horns.shift(),train=r.trains.get(id)
        await a.horn(train.stock)
        whistles.push({t:+t.toFixed(3),id,type:a.whistle.family})
      }
      if(!lights&&t>=75.7){lights=true;c.night=1}
      if(!dim&&t>=80.1){dim=true;r.active.interior=false}
      if(!on&&t>=82.05){on=true;r.active.interior=true}
      if(n%8===0){
        ac.getFloatTimeDomainData(arr)
        for(const x of arr)peak=Math.max(peak,Math.abs(x))
      }
      if(stats.length<=t)stats.push([+t.toFixed(3),n,+((time-start)*.001).toFixed(3)])
      n++;maxGap=Math.max(maxGap,time-prev);prev=time
    }
    recorder.stop()
    await ended;await chain
    media.getTracks().forEach(t=>t.stop())
    return {mime:recorder.mimeType,ts:r.time,display:(prev-start)/1000,n,maxGap,peak,written,cuts,whistles,stats,
      events:a.events,webgl:s.renderer.getContext().getError()}
  },{duration,mime})
  Object.assign(report,{environment:await r.info(),errors:r.errors,warnings:r.warnings})
  await save(join(out,'journey.json'),report)
  assert.equal((await file.stat()).size,report.written)
  console.log(report.mime,report.ts,report.n,report.written,report.peak,r.errors)
  assert.ok(report.written>1000000);assert.ok(report.peak>.001);assert.equal(report.webgl,0)
  assert.deepEqual(r.errors,[])
}finally{await file.close();await r.browser.close()}

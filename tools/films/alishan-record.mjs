// An archival pass through the actual game. Feed the browser's animation
// callbacks at even intervals so that the result doesn't drop frames on a
// slower GPU. The game renders the canvas and generates its own Web Audio.
import {openBrowser,frames,save} from '../browser.mjs'
import {mkdir,open,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import chapters from './alishan-chapters.json' with {type:'json'}

const out=process.argv[2]||'.work/alishan/reel'
const duration=Number(process.argv[3]||120),fps=30,sampleRate=48000

const file=process.env.URL||'dist/index.html'
const sha256=/^https?:/.test(file)?null:createHash('sha256').update(await readFile(file)).digest('hex')
const run=await openBrowser(1920,1080,file),p=run.page
await mkdir(out,{recursive:true})
const files=await Promise.all(['picture.h264','railway.f32'].map(n=>open(join(out,n),'w')))
try{
  await p.exposeFunction('packet',async (kind,encoded)=>{await files[kind].writeFile(Buffer.from(encoded,'base64'))})
  await p.exposeFunction('logCut',(t,query)=>console.log(t,query))
  await run.go('room=03&freeze&quality=high&clean&lang=zh-TW&time=daytime')
  const environment=await run.info()
  assert.deepEqual(environment.buffer,[1920,1080])
  await frames(p,20)
  const report=await p.evaluate(async({chapters,fps,sampleRate,duration})=>{
    const {stage:s,rail:r,sound:a,ui,camera:c,studio}=game
    const {mountain:m,fleet}=game
    const frames=duration*fps,seconds=frames/fps
    const config={codec:'avc1.64002a',width:1920,height:1080,framerate:fps,bitrate:32000000,
      avc:{format:'annexb'},latencyMode:'realtime'}
    if(!(await VideoEncoder.isConfigSupported(config)).supported)config.codec='avc1.42002a'
    const canvas=s.renderer.domElement
    let failure,encoded=0,chain=Promise.resolve(),bytes=[0,0],videoChunks=[],size=0
    const write=(kind,data)=>{
      chain=chain.then(async()=>{
        const reader=new FileReader(),url=await new Promise((resolve,reject)=>{
          reader.onload=()=>resolve(reader.result)
          reader.onerror=reject
          reader.readAsDataURL(new Blob(data))
        })
        await window.packet(kind,url.slice(url.lastIndexOf(',')+1))
      })
    }
    const encoder=new VideoEncoder({output(packet){
      const data=new Uint8Array(packet.byteLength)
      packet.copyTo(data)
      videoChunks.push(data)
      bytes[0]+=data.length
      encoded++
      size+=data.length
      if(size>=520000){write(0,videoChunks);videoChunks=[];size=0}
    },error(e){failure=e}})
    encoder.configure(config)
    // The game schedules voices at context.currentTime. Advance a real
    // offline audio context by one video interval after each frame.
    window.AudioContext=class extends OfflineAudioContext{
      constructor(){super(2,Math.round(seconds*sampleRate),sampleRate)}
      async resume(){ /* the rendering clock is advanced by renderStep */ }
      renderStep(){return super.resume()}
    }
    await a.set(true)
    const audio=a.ctx
    const queue=new Map(),raf=window.requestAnimationFrame.bind(window)
    let key=0
    const start=await new Promise(done=>raf(()=>{
      window.requestAnimationFrame=fn=>{queue.set(++key,fn);return key}
      window.cancelAnimationFrame=id=>queue.delete(id)
      raf(done)
    }))
    const advance=frame=>{
      const tasks=Array.from(queue.values())
      queue.clear()
      for(const fn of tasks)fn(start+frame*1000/fps)
    }
    advance(1)
    const pause=audio.suspend(0)
    const finish=audio.startRendering()
    await pause
    const cuts=[],whistles=[],blows=new Set([1,11,21,34,62,86])
    let next=0,v,walk,home,turn,lastView
    for(let i=0;i<frames;i++){
      const t=i/fps,clip=chapters[next],cut=!!clip&&clip[0]===t
      if(cut){
        const [when,shot,position,speed,minute,idle]=clip
        const walking=shot==='sunrise'||shot==='grove'
        if(m.outing&&shot!==lastView)m.outing.end(false)
        if(!walking){
          a.leave()
          const k=r.active
          k.v=0;k.door=0;k.dir=1;k.s=position;k.travelled=k.s;k.requested=speed||32
          k.leg=k.route.folds.filter(q=>k.s>q).length;k.orientation=k.leg%2?-1:1
          k.v=speed;k.hold=idle;k.door=idle?1:0;k.auto=true;k.braking=false
          r.paused=false;r.updateCrossings(0,k)
          fleet.update(r);game.bill.refresh()
        }
        studio.flow=false;studio.minute=minute
        home=undefined
        if(walking){
          if(!m.outing)m.startWalk(shot)
          const o=m.outing
          o.seek(idle)
          o.playing=true
          if(idle===1)o.time=-5
        }else if(['follow','desk','cab','window'].includes(shot)){
          c.followAngle=.757;c.followHeight=.416
          c.ride(shot==='desk'?'cab':shot,-1,shot==='desk')
        }else{
          c.preset(shot,true)
          home=r.layout.shots.find(v=>v.id===shot)
        }
        c.illuminate(true)
        s.pausedFrame.invalidate()
        next++
        lastView=shot
      }
      const current=chapters[next-1],localTime=t-current[0],d=(chapters[next]?.[0]??120)-current[0]
      const u=localTime/d,ease=u*u*(3-2*u)
      if(home){
        const {eye,target}=home
        const k=current[1]==='all'?-.14:current[1]==='lunch'?.074:.095
        const pan=(1-(ease-.5)*k)
        s.camera.position.set(...eye.map((v,i)=>target[i]+(v-target[i])*pan))
        c.project()
      }
      if(m.outing){
        const o=m.outing
        if(current[1]==='grove'){
          o.tilt=.284*ease
          o.yaw=.13*Math.sin(u*3.2)
        }else if(current[5]!==1){
          o.progress=current[5]+(1-current[5])*u
        }else{
          o.time=-7.5+26*u
          o.zoom=1-.138*ease
        }
      }
      if(t>=113&&t<114)s.pausedFrame.invalidate()

      if(blows.has(t)){
        await a.horn(r.active.stock,false,r.active)
        whistles.push({t,stock:r.active.stock.id,type:a.whistle.family})
      }
      const old=r.time
      advance(i+2)
      if(!r.paused&&Math.abs(r.time-old-1/fps)>1e-6)throw Error('Uneven animation step '+i+' '+(r.time-old))
      const stamp=Math.round(i*1000000/fps)
      const frame=new VideoFrame(canvas,{timestamp:stamp,duration:Math.round((i+1)*1000000/fps)-stamp})
      encoder.encode(frame,{keyFrame:cut||i%(2*fps)===0})
      frame.close()
      if(cut){
        cuts.push({t,query:clip[1],view:c.view,walking:m.outing?.progress,active:r.active.stock.id,minute:studio.minute,
          positions:[...r.trains.values()].map(q=>[q.stock.id,q.s,q.v])})
        await window.logCut(t,clip[1])
      }
      if(failure)throw failure
      while(encoder.encodeQueueSize>6)await new Promise(done=>setTimeout(done,3))
      const hold=i+1<frames?audio.suspend((i+1)/fps):finish
      await audio.renderStep()
      await hold
    }
    await encoder.flush()
    encoder.close()
    if(videoChunks.length)write(0,videoChunks)
    const mix=await finish,l=mix.getChannelData(0),right=mix.getChannelData(1)
    let peak=0,sum=0
    for(let offset=0;offset<l.length;offset+=65536){
      const count=Math.min(65536,l.length-offset),part=new Float32Array(count*2)
      for(let i=0;i<count;i++){
        const x=part[2*i]=l[offset+i],y=part[2*i+1]=right[offset+i]
        peak=Math.max(peak,Math.abs(x),Math.abs(y))
        sum+=x*x+y*y
      }
      bytes[1]+=part.byteLength
      write(1,[part])
    }
    await chain
    return {config,frames,encoded,seconds,bytes,cuts,whistles,events:a.events,peak,rms:Math.sqrt(sum/(l.length*2)),
      webgl:s.renderer.getContext().getError(),elapsed:(performance.now()-start)/1000}
  },{chapters,duration,fps,sampleRate})
  Object.assign(report,{sha256,environment,errors:run.errors,warnings:run.warnings})
  await save(join(out,'film.json'),report)
  assert.equal(report.encoded,duration*fps)
  for(const [i,file] of files.entries())assert.equal((await file.stat()).size,report.bytes[i])
  assert.equal(report.bytes[1],duration*sampleRate*2*4)
  assert.equal(report.cuts.length,chapters.filter(([t])=>t<duration).length)
  assert(report.peak>.001&&report.peak<=1&&report.rms>.0001)
  assert.equal(report.webgl,0)
  assert.deepEqual(run.errors,[])
  console.log('Recorded',report.frames,'frames, peak',report.peak,'rms',report.rms,'elapsed',report.elapsed)
}finally{
  await run.browser.close()
  for(const f of files)await f.close()
}

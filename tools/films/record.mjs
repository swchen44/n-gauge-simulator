// An archival pass through the actual game. Feed the browser's animation
// callbacks at even intervals so that the result doesn't drop frames on a
// slower GPU. The game renders the canvas and generates its own Web Audio.
import {openBrowser,frames,save} from '../browser.mjs'
import {mkdir,open,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {programme} from './programmes.mjs'
const id=process.argv[2],info=programme(id)
const out=process.argv[3]||'.work/room'+id+'/film'
const duration=info.duration,chapters=info.chapters,fps=30,sampleRate=48000
const file=process.env.URL||'dist/index.html'
const sha256=/^https?:/.test(file)?null:createHash('sha256').update(await readFile(file)).digest('hex')
const run=await openBrowser(1920,1080,file),p=run.page
await mkdir(out,{recursive:true})
const files=await Promise.all(['picture.h264','railway.f32'].map(n=>open(join(out,n),'w')))
try{
  await p.exposeFunction('packet',async (kind,encoded)=>{await files[kind].writeFile(Buffer.from(encoded,'base64'))})
  await p.exposeFunction('logCut',(t,query)=>console.log(t,query))
  await run.go('room='+id+'&freeze&quality=high&clean&lang=zh-TW&time=daytime')
  const environment=await run.info()
  assert.deepEqual(environment.buffer,[1920,1080])
  await frames(p,20)
  const report=await p.evaluate(async({id,chapters,fps,sampleRate,duration})=>{
    const {stage:s,rail:r,sound:a,ui,camera:c,studio}=game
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
    const cuts=[],whistles=[],blows=new Set(id==='08'?[1,21,35,51]:id==='07'?[5,16,22,38]:id==='06'?[1,6,12,28]:id==='05'?[2,7,14]:[2,15,25,39,52,67])
    const surface=document.createElement('canvas')
    surface.width=1920;surface.height=1080
    const ctx=surface.getContext('2d',{alpha:false})
    const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
    let next=0,label
    const {tide,coast}=game
    const move=(x,y=136,z=543)=>c.example({id:'film',name:['',''],eye:[x+493,y,z],target:[x+195,35,129],fov:30,aperture:.272},true)
    for(let i=0;i<frames;i++){
      const t=i/fps,clip=chapters[next],cut=!!clip&&clip[0]===t
      if(cut){
        label=clip
        if(id==='05'){
          studio.flow=false;studio.minute=763
          if(t===0){
            const mail=r.trains.get('B')
            mail.s=1004;mail.v=45;mail.requested=45;mail.departed=false
            game.london.autoFollow=false
          }
          if(t===6)ui.journey('meet')
          if(t===13){
            ui.journey('return')
            c.preset('arches',true)
            const a=r.trains.get('A'),b=r.trains.get('B')
            Object.assign(a,{s:1030,v:50,requested:50,hold:0,door:0})
            Object.assign(b,{s:1930,v:46,requested:46,hold:0,door:0})
            game.london.autoFollow=false
          }
        }
        if(id==='08'){
          studio.flow=false
          if(game.delta.outing)game.delta.outing.end(false)
          if(t===0)ui.journey('umbrella')
          if(t===7)c.preset('folds',true)
          if(t===12){ui.journey('fruitride');r.active.s=843}
          if(t===16){
            game.delta.walk('stallwalk')
            game.delta.outing.seek(.146)
          }
          if(t===20){ui.journey('firstlight');r.active.s=696}
          if(t===25)ui.journey('coconut')
          if(t===30)c.preset('watyai',true)
          if(t===34){ui.journey('saltwind');r.active.s+=155}
          if(t===39){
            ui.journey('boatmail')
            r.time=9
            r.active.s+=137
            r.trains.get('B').s-=112
          }
          if(t===45){
            game.delta.walk('ferry')
            game.delta.outing.seek(.397)
          }
          if(t===50){ui.journey('fishdock');r.active.s-=54}
          if(t===55)ui.journey('lanternboat')
          if(t===60){
            ui.journey('return')
            studio.minute=881
            c.preset('all',true)
          }
        }
        if(id==='07'){
          studio.flow=false
          if(t===0){
            studio.minute=901
            c.preset('all',true)
            Object.assign(r.active,{s:640,hold:0,v:31,requested:31,door:0})
          }
          if(t===4){
            ui.journey('polarblue')
            Object.assign(r.active,{hold:.56,v:0,door:.46,requested:28})
          }
          if(t===10)ui.journey('snowcab')
          if(t===15)ui.journey('fjordmeet')
          if(t===21){
            ui.journey('malmbanan')
            const train=r.active
            train.s=train.route.tunnel[1][0]+2380
            c.preset('oreline',true)
          }
          if(t===26)ui.journey('midnightsun')
          if(t===31){
            ui.journey('aurora')
            r.active.s=1115
          }
          if(t===37){
            ui.journey('firelight')
            r.active.s+=190
          }
          if(t===42){
            game.polar.walk()
            game.polar.outing.seek(.5)
          }
          if(t===46)game.polar.outing.seek(.919)
        }
        if(id==='06'){
          studio.flow=false
          if(t===0){
            studio.minute=1007
            r.active.hold=1.2;r.active.requested=25
          }
          if(t===5)ui.journey('steelmeet')
          if(t===11){
            ui.journey('return')
            studio.minute=1001
            r.trains.get('B').s=7800
            Object.assign(r.active,{s:2902,hold:0,door:0,v:24,requested:24})
            r.layout.shots.push({id:'mesa',name:['',''],eye:[1872,19,873],target:[1685,27,698],
              fov:38,aperture:.19,frameAspect:1.7,panorama:true})
            c.preset('mesa',true)
            r.layout.shots.pop()
          }
          if(t===16)ui.journey('domeride')
          if(t===21)ui.journey('turquoise')
          if(t===26){
            ui.journey('sundown')
            r.tick(144)
            game.western.update()
            c.preset('gallup',true)
          }
        }
        if(id==='04'){
          if(t===0){
            studio.flow=false;studio.minute=640
            tide.setLevel(.42)
            r.active.s=2100;r.active.v=34;r.active.requested=34
            r.trains.get('B').s=4555
          }
          if(t===4){
            ui.journey('shuttle')
            tide.setLevel(.187)
            studio.minute=659
          }
          if(t===14)coast.action('forward')
          if(t===18)coast.action('outside')
          if(t===22)coast.action('side')
          if(t===27)c.preset('station',true)
          if(t===30)coast.director=false
          if(t===36)c.preset('westerland',true)
          if(t===41)coast.action('outside')
          if(t===51){
            if(coast.here?.phase!=='landed')throw new Error(coast.here?.phase)
            ui.journey('opening');coast.opening=undefined
            studio.minute=554
            r.active.s=537;r.active.v=14;r.active.requested=21
          }
          if(t===58){
            ui.journey('return')
            r.active.s=1354;r.active.v=76;r.active.requested=76
            r.trains.get('B').s=4261
            c.preset('watt',true)
            studio.minute=775
          }
          if(t===65){
            r.active.s=1960;r.active.v=43;r.active.requested=43
            c.preset('night',true)
          }
        }
        r.paused=!!(game.polar?.outing||game.delta?.outing)
        c.illuminate(true)
        s.pausedFrame.invalidate()
        next++
      }
      if(id==='08'&&t>=30&&t<34){
        const u=smooth((t-30)/4)
        c.example({id:'film',name:['',''],eye:[-1356-86*u,115+16*u,339],
          target:[-1575,66,2],fov:41,aperture:.29,panorama:true},true)
      }
      if(id==='08'&&t>=60){
        const u=smooth((t-60)/5)
        c.example({id:'film',name:['',''],eye:[1026-882*u,2120+801*u,3810+1580*u],
          target:[0,-22,0],fov:32,aperture:.74,panorama:false},true)
      }
      if(id==='07'&&t<4){
        const n=smooth(t/4)
        c.example({id:'film',name:['',''],eye:[1240-941*n,2912-593*n,6760-1210*n],
          target:[0,-24,0],fov:32,aperture:.51,panorama:false},true)
      }
      if(id==='04'&&t<4)move(279+44*t)
      if(id==='04'&&t>=30&&t<36){
        const p=smooth((t-30)/6)
        c.example({id:'list',name:['',''],eye:[978-233*p,121+65*p,584+108*p],target:[549+272*p,31,119],fov:30+6*p,aperture:.24},true)
      }
      if(id==='04'&&t>=58&&t<65)tide.setLevel(smooth((t-58.4)/5.74))
      if(id==='04'&&t>=65){studio.minute=1037+smooth((t-65.34)/5.3)*135;c.illuminate(true)}
      if(blows.has(t)){
        await a.horn(r.active.stock,false,r.active)
        whistles.push({t,stock:r.active.stock.id,type:a.whistle.family})
      }
      const old=r.time
      advance(i+2)
      if(Math.abs(r.time-old-(game.polar?.outing||game.delta?.outing?0:1/fps))>1e-6)throw Error('Uneven animation step '+i+' '+(r.time-old))
      const stamp=Math.round(i*1000000/fps)
      ctx.drawImage(canvas,0,0)
      const x=89,since=t-label[0]
      const strength=smooth(since/.36)*smooth(((chapters[next]?.[0]??duration)-t)/.56)
      ctx.globalAlpha=strength
      const shade=ctx.createLinearGradient(0,810,0,1080)
      shade.addColorStop(0,'#081c2400');shade.addColorStop(1,'#07181fd6')
      ctx.fillStyle=shade;ctx.fillRect(0,810,1920,270)
      ctx.fillStyle='#f2c66f';ctx.fillRect(x,922,6,82)
      ctx.shadowColor='#0c2229bb';ctx.shadowBlur=7
      ctx.font='bold 23px "Segoe UI",sans-serif'
      ctx.fillStyle='#fce4b7';ctx.fillText(label[1],x+24,939)
      ctx.fillStyle='white';ctx.font='bold 46px "Microsoft JhengHei",sans-serif'
      ctx.fillText(label[2],x+22,1000)
      ctx.shadowBlur=0;ctx.globalAlpha=1
      if(t>duration-.74){ctx.fillStyle='rgba(6,22,31,'+smooth((t-duration+.74)/.73)+')';ctx.fillRect(0,0,1920,1080)}
      const frame=new VideoFrame(surface,{timestamp:stamp,duration:Math.round((i+1)*1000000/fps)-stamp})
      encoder.encode(frame,{keyFrame:cut||i%(2*fps)===0})
      frame.close()
      if(cut){
        cuts.push({t,query:clip[1],view:c.view,active:r.active.stock.id,minute:c.displayMinute,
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
  },{id,chapters,duration,fps,sampleRate})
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

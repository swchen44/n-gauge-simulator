// Compare two ways to draw the same depth texture. Disable temporal jitter
// during RGB checks so previous samples cannot hide a difference.
import {openBrowser,save,frames,measure} from './browser.mjs'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
const out=process.argv[2]||'.work/shadows'
const r=await openBrowser(1440,900),p=r.page
const log={checks:[],timings:{},errors:r.errors,warnings:r.warnings}
async function compare(view,phase,step=0){
  await p.evaluate(({view,step,phase})=>{
    const {rail,camera,stage}=game
    if(step){
      rail.paused=false
      rail.tick(step);rail.paused=true
    }
    if(phase==='closed')return // A preset would close the service hatch ahead of the probe.
    camera.preset(view,true,true)
    stage.pausedFrame.invalidate()
  },{view,step,phase})
  await frames(p,6)
  const check=await p.evaluate(phase=>{
    const {stage:s,rail}=game,r=s.renderer,c=s.shadowCache,g=r.getContext()
    const w=g.drawingBufferWidth,h=g.drawingBufferHeight
    // Read the shadow depth itself, independently of water, reflections,
    // blending and the last 8-bit quantisation step. No extra render target
    // or shader below ships in the player.
    const src=s.nearTarget,raw=src.clone(),size=src.width
    raw.depthTexture.compareFunction=null
    raw.depthTexture.minFilter=raw.depthTexture.magFilter=s.idTarget.texture.magFilter
    const output=new src.constructor(size,size,{depthBuffer:false})
    const scene=s.fullscreen.clone(),quad=scene.children[0]
    quad.material=new quad.material.constructor({
      vertexShader:quad.material.vertexShader,
      uniforms:{shadowDepth:{value:raw.depthTexture}},
      fragmentShader:`uniform highp sampler2D shadowDepth;
        void main(){
          float d=texelFetch(shadowDepth,ivec2(gl_FragCoord.xy),0).r;
          uint z=uint(round(d*16777215.));
          gl_FragColor=vec4(float(z&255u),float((z>>8)&255u),float(z>>16),255.)/255.;
        }`
    })
    r.initRenderTarget(raw)
    function depth(){
      r.copyTextureToTexture(src.depthTexture,raw.depthTexture)
      r.setRenderTarget(output);r.render(scene,s.lens)
      const pixels=new Uint8Array(size*size*4)
      r.readRenderTargetPixels(output,0,0,size,size,pixels)
      r.setRenderTarget(null)
      return pixels
    }
    const temporal=s.temporal,draw=enabled=>{
      c.enabled=enabled
      s.frame(rail.time)
      const pixels=new Uint8Array(w*h*4)
      g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,pixels)
      return {pixels,...s.sceneStats}
    }
    s.temporal=false
    if(!phase)c.clear()
    if(phase==='lid')s.serviceView(true)
    if(phase==='base')s.serviceView(true,true)
    if(phase==='closed')s.serviceView(false)
    if(phase==='light')s.sun.set(-.33,.96,.82).normalize()
    const start=c.builds
    // Exercise the fast path before drawing the ordinary view as reference.
    draw(true);draw(true)
    const hits=c.hits
    const {pixels:a,...cached}=draw(true)
    const z1=depth()
    const {pixels:b,...direct}=draw(false)
    const z2=depth()
    const {pixels:repeat}=draw(false)
    let samples=0,mismatch=0,low=255,high=0
    for(let n=0;n<z1.length;n+=4){
      if(z1[n+2]!==255){
        samples++
        low=Math.min(low,z1[n+2]);high=Math.max(high,z1[n+2])
      }
      if(z1[n]!==z2[n]||z1[n+1]!==z2[n+1]||z1[n+2]!==z2[n+2])mismatch++
    }
    output.dispose();raw.dispose();quad.material.dispose()
    s.temporal=temporal;c.enabled=true
    let max=0,changed=0,total=0,range=0,control=0,largest=0
    for(let k=0;k<a.length;k++){
      const d=Math.abs(a[k]-b[k])
      if(d)changed++
      max=Math.max(max,d)
      total+=d
      const inherent=Math.abs(b[k]-repeat[k])
      control+=inherent
      largest=Math.max(largest,inherent)
      if(k%4===0)range=Math.max(range,a[k])
    }
    return {time:rail.time,rebuilt:c.builds-start,hits:c.hits-hits,cached,direct,gl:g.getError(),max,mean:total/a.length,changed,range,control:control/a.length,largest,samples,mismatch,low,high}
  },phase)
  console.log(view,phase,check.rebuilt,check.hits,check.cached.triangles,check.direct.triangles,check.max,check.changed,check.mean,check.control,check.largest)
  log.checks.push({view,phase,...check})
  assert.equal(check.gl,0)
  assert.equal(check.hits,1)
  if(phase!=='train')assert(check.rebuilt>=1)
  assert(check.range>45)
  assert(check.cached.triangles<check.direct.triangles)
  assert(check.samples>1000&&check.high-check.low>2,'Shadow buffer must have visible relief')
  assert.equal(check.mismatch,0,'Unequal shadow depths at '+view+'/'+phase)
  assert(check.mean<.001&&check.max<=10,'Unequal final frames at '+view+'/'+phase)
}
try{
  await r.go('room=02&quality=high&freeze&clean')
  log.device=await r.info()
  for(const phase of ['', 'train','light','lid','base','closed'])await compare('terraces',phase,phase==='train'?4.21:0)
  for(const view of ['valley','aisle','timber','viaduct','mill','night']){
    if(!await p.evaluate(view=>{
      game.camera.preset(view,true,true)
      return game.stage.focus*1.05>=580&&game.stage.focus<=2400
    },view))continue
    await compare(view,'',1.25)
  }
  for(const enabled of [false,true]){
    // Restore the original trains, direction of the sun and the moving
    // view at the start of each timing run.
    await r.go('room=02&quality=high&freeze&clean')
    await p.evaluate(enabled=>{
      game.stage.shadowCache.enabled=enabled
      game.rail.paused=false
    },enabled)
    await frames(p,15)
    const label=enabled?'cached':'direct'
    log.timings[label]=await measure(p,210)
    console.log(label,log.timings[label])
  }
  assert.deepEqual(log.errors,[])
}finally{
  await save(join(out,'comparison.json'),log)
  await r.browser.close()
}

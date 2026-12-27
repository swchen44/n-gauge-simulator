// Publish compact, portable measurements. Avoid local paths, per-frame
// records and unverified claims about real hardware.
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {save} from './browser.mjs'
const load=async key=>JSON.parse(await readFile(key+'.json','utf8'))
const base=process.argv[2]||'.work/falkental-qa',first=process.argv[3]||'.work/checks'
const source=key=>load(base+'/'+key)
const html=await readFile('dist/index.html')
const sha256=createHash('sha256').update(html).digest('hex')
const suites=[]
for(const [root,n] of [[first,32],[base,20]]){
  const {sha256:tested,room,node,checks}=await load(root+'/suite')
  assert.equal(tested,sha256)
  assert.equal(n,checks.length)
  assert(checks.every(r=>r.status==='ok'))
  const mobile=(await load(root+'/mobile/mobile')).map(({room:id,version,w,h,dpr,id:trial,ok,sha256:mobileHash,errors,checks,touchEvents})=>{
    assert(ok&&id===room&&mobileHash===sha256)
    assert.deepEqual(errors,[])
    return {trial,version,w,h,dpr,touchEvents,checks}
  })
  assert.equal(mobile.length,5)
  suites.push({room,node,passed:checks.map(({folder})=>folder),mobile})
}
const drive=await source('driving/drive'),run={}
for(const [lang,s] of Object.entries(drive.runs)){
  const {time,frames,audio,meetings,trains,faults,gl}=s
  assert.deepEqual(faults,[])
  assert.equal(gl,0)
  const stations=Object.entries(trains).map(([line,t])=>{
    assert(t.traversed>=t.length)
    return {line,stops:t.stops.length,laps:+(t.traversed/t.length).toFixed(3)}
  })
  run[lang]={seconds:+time.toFixed(3),frames,rate:+(frames/time).toFixed(2),stations,
    meetings:meetings.length,joints:audio.joints,horns:audio.horns,open:audio.doorOpen,close:audio.doorClose,exhaust:audio.exhaust}
}
const {checks,timings}=await source('shadows/comparison')
assert(checks.every(r=>r.mismatch===0&&r.low<r.high))
const samples=checks.map(r=>r.samples)
const shadows={comparisons:checks.length,validDepthSamples:[Math.min(...samples),Math.max(...samples)],
  depthMismatches:0,maxColourDelta:Math.max(...checks.map(r=>r.max)),timings}
const action=await source('interactions/check'),sweep=await source('sweep')
const {languages,states,screens,failures}=await source('sizes/layout')
const {checked,interior,problems}=await source('camera')
const {examined,hits}=await source('linings')
const cabins=await source('cabin')
const {spatial,temporal}=await source('motion/motion')
const efficiency=await source('efficiency/efficiency')
const desk=await source('desk/instruments')
for(const list of [action.errors,sweep.hits,sweep.outsideTable,problems,hits,failures,desk.errors])assert.deepEqual(list,[])
const catalogue=await load('.work/falkental-field/pdfcheck')
const tables=(await load('.work/alpine-order/checks')).map(({language,sites,ledgerMatches,products,photos,formulas,recalculation})=>{
  assert.equal(ledgerMatches,sites)
  assert.deepEqual(recalculation.errors,[])
  return {language,sites,products,photos,formulas,ledgerMatches}
})
const guide=await source('guide/report'),photo=await source('photos/photos'),film=await source('film/film')
const portable=await source('portable/report'),media=await source('film/encoding')
const host=await load('.work/host-check/report')
const arrival=await load('.work/arrival/report')
for(const run of [arrival,photo,film])assert.equal(run.sha256,sha256)
assert.equal(arrival.trials.length,4)
assert(arrival.trials.every(t=>t.start.t===0&&t.live.t>0&&t.start.gl===0&&t.live.gl===0))
for(const list of [guide.errors,guide.external,portable.errors,portable.external,photo.errors,film.errors,catalogue.errors,host.errors])assert.deepEqual(list,[])
assert.deepEqual(portable.portable,{entry:'02',phone:'loopback',bytes:html.length})
assert.deepEqual(portable.chapters,guide.chapters)
assert.deepEqual(portable.panels,guide.panels)
assert.deepEqual(portable.fits,guide.fits)
assert.deepEqual(portable.stories,guide.stories)
assert.equal(guide.stories.length,12)
assert.equal(guide.fits.length,38)
assert.equal(guide.chapters.length,2*film.cuts.length)
assert.equal(media.compact[0].nb_frames,String(film.encoded))
assert.equal(media.compactBytes,(await readFile('docs/falkental/falkental.mp4')).length)
const archive=await readFile('docs/falkental-02.zip')
assert.equal(photo.shots.length,35)
assert.equal(film.seconds,122)
assert.equal(guide.layouts.length,14)
assert.equal(guide.panels.length,4)
const output={
  scope:'Local offline HTML in a desktop browser. Touch and orientation profiles use desktop engines. Physical fit, iOS hardware and live hosting are unverified.',
  sha256,bytes:html.length,suites,environment:action.info,run,interactions:action.passes,
  arrival:arrival.trials.map(({name,start,live})=>({name,label:start.label,initial:start.t,resumed:live.t})),
  interface:{languages,states,screens,journeys:(await source('journeys/results')).results.length},
  geometry:{sweep:sweep.summary,terrainTriangles:sweep.triangles,cameraSamples:checked,interior,liningTests:examined,
    cabins:cabins.length,cabinChecks:cabins.reduce((n,c)=>n+c.checked,0),
    marginsMM:Object.fromEntries(Object.entries(sweep.routes).map(([line,t])=>[line,Object.fromEntries(
      Object.entries(t.lowestMargin).map(([key,v])=>[key,v.gap]))]))},
  instruments:{digital:desk.images.length,analog:desk.dials.length,
    maxDialReadError:Math.max(...desk.dials.map(r=>Math.abs(r.speed-r.reading)))},
  shadows,motion:{spatialRMS:spatial.subpixel.map(x=>x.rms),temporalRMS:temporal.subpixel.map(x=>x.rms),
    spatialFPS:spatial.performance.fps,temporalFPS:temporal.performance.fps},
  eco:{viewport:efficiency.info.viewport,bootstrapMS:efficiency.bootstrap,geometryBytes:efficiency.mesh.bytes,comparedViews:Object.keys(efficiency.views).length,
    changedPixels:Math.max(...Object.values(efficiency.views).map(x=>x.count))},
  catalogue,tables,plates:photo.shots.map(({id,view,sec,link})=>({id,view,sec,link})),
  guide:{layouts:guide.layouts.length,links:guide.links,lookups:guide.panels.length,chapters:film.cuts.length,
    comparisons:guide.fits.length,storyChecks:guide.stories.length,
    chaptersPlayed:guide.chapters.length,seconds:film.seconds,frames:film.encoded,sound:film.events,fileBytes:media.compactBytes},
  portable:{...portable.portable,zipBytes:archive.length,zipSHA256:createHash('sha256').update(archive).digest('hex')},
  localHostStub:{sizes:host.sizes.length,restored:host.alpine.recovered}
}
await save('docs/falkental/verification.json',output)
console.log('Offline build',sha256,'verified across',suites.map(s=>s.passed.length),'groups')

import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const output=process.argv[2]||'.work/study'
await mkdir(output,{recursive:true})
const run=await openBrowser(1600,1000),p=run.page
try{
  await run.go('freeze&view=station&clean')
  const record={environment:await run.info(),shots:[]}
  await p.evaluate(()=>{
    const r=game.rail
    r.place('C','313',1)
    r.active.s=r.active.route.path.named('truss').s+124
    r.selected='A'
  })
  // Repeatable optics even if the game's camera presets are later retuned.
  const settings=[
    ['station',[-352,202,1425],[-5,14,955],26,526,.9],
    ['platform',[-261,46,1110],[-98,13,1002.0807251039055],26,166,2.35],
    ['valley',[-2660,296,271],[-2172,5,-28],39,0,1.1],
    ['street',[-188,105,962],[-75,18,747.0807251039055],35,0,1.5],
    ['night',[-352,202,1425],[-5,14,955],26,526,.9]
  ]
  for(const setup of settings){
    const [id]=setup
    const shot=await p.evaluate(([id,eye,target,fov,focus,aperture])=>{
      const cam=game.camera,s=game.stage
      cam.preset(id,true,true)
      s.camera.position.fromArray(eye);s.aim.fromArray(target)
      cam.fov=fov;s.aperture=aperture;s.focus=focus||s.camera.position.distanceTo(s.aim)
      cam.project()
      return {id,eye,target,fov,focus:s.focus,aperture,night:s.night,
        sun:s.sun.toArray(),direct:s.uniform.uDirect.value,fill:s.uniform.uFill.value,exposure:s.uniform.uExposure.value}
    },setup)
    await frames(p,22)
    await p.screenshot({path:join(output,id+'.png')})
    record.shots.push(shot)
    console.log(id)
  }
  Object.assign(record,await p.evaluate(()=>({
    time:game.rail.time,traffic:[...game.rail.trains.values()].map(t=>[t.route.id,t.stock.id,t.s,t.dir]),
    version:game.rail.layout.id,webgl:game.stage.renderer.getContext().getError()
  })),{errors:run.errors,warnings:run.warnings})
  await save(join(output,'camera.json'),record)
  if(record.webgl||record.errors.length)throw Error('See camera.json')
}finally{await run.browser.close()}

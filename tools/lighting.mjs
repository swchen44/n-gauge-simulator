import { openBrowser, measure, save, frames } from './browser.mjs'
import { mkdir } from 'node:fs/promises'
const output=process.argv[2]||'docs/evidence/lighting'
await mkdir(output,{recursive:true})
const run=await openBrowser(), p=run.page, report={}
try {
  for(const light of ['a','b']){
    await run.go('freeze&view=station&shade='+light+'&clean')
    report.environment=await run.info()
    await frames(p,18)
    await p.screenshot({path:output+'/station-'+light+'.png'})
    await p.evaluate(()=>{game.rail.paused=false})
    await frames(p,10)
    report[light]=await measure(p,240)
    console.log(light,report[light])
  }
  report.errors=run.errors
  report.warnings=run.warnings
  await save(output+'/performance.json',report)
}finally{await run.browser.close()}

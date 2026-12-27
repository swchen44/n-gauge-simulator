import {openBrowser,save} from './browser.mjs'
import {testClearance} from './sweep.mjs'
const run=await openBrowser(1120,700)
try{
  await run.go('freeze&clean&view=station'+(process.argv.includes('--alpine')?'&room=02':''))
  const before=performance.now()
  const result=await run.page.evaluate(testClearance)
  console.log('Analysed',result.triangles,'triangles in',((performance.now()-before)/1000).toFixed(2),'seconds')
  console.log(result.summary)
  const counts={}
  for(const i of result.hits)counts[i.sku]=(counts[i.sku]||0)+1
  console.log(counts)
  await save(process.argv[2]||'.work/sweep.json',result)
}finally{await run.browser.close()}

// Self-contained design review. No changes to the simulator's entry,
// room selector, Pages staging directory or PlayDrop distribution.
import {build} from 'esbuild'
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {stops} from './layout.js'
import {materialCSV} from './reference.js'
const root=fileURLToPath(new URL('../../',import.meta.url))
const out=join(root,'dist'),file=join(out,'Bellcourt-05.html')
const load=(name,format='utf8')=>readFile(new URL(name,import.meta.url),format)
const [template,style,license,code,pics]=await Promise.all([
  load('template.html'),load('review.css'),load('../../node_modules/three/LICENSE'),
  build({entryPoints:[fileURLToPath(new URL('review.js',import.meta.url))],bundle:true,write:false,
    minify:true,format:'iife',target:['chrome106','safari16'],legalComments:'inline',charset:'utf8'}),
  Promise.all(stops.map(async({id})=>[id,await load('images/'+id+'.png','base64')]))
])
const js='/*\n'+license+'\n*/\n'+code.outputFiles[0].text
const html=template.replace('<!--STYLE-->',()=>style).replace('<!--SCRIPT-->',()=>js)
  .replace('<!--PLATES-->',()=>JSON.stringify(Object.fromEntries(pics)))
await mkdir(out,{recursive:true})
await writeFile(file,html)
await writeFile(join(out,'Bellcourt-05-parts.csv'),'\ufeff'+materialCSV()+'\r\n')
console.log(file,((await stat(file)).size/1048576).toFixed(2)+' MiB')
if(process.argv.includes('--pdf')){
  const {chromium}=await import('playwright-core')
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.emulateMedia({media:'print'})
    await page.goto(pathToFileURL(file).href)
    const sizes=await page.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all(Array.from(document.querySelectorAll('#paper img'),i=>i.decode()))
      return Array.from(document.querySelectorAll('.sheet'),s=>{
        const leaf=s.querySelector('.leaf'),bottom=leaf.lastElementChild.getBoundingClientRect().bottom
        return Math.floor(s.querySelector('.folio').getBoundingClientRect().top-bottom)
      })
    })
    console.log('Print clearance in px',sizes)
    if(errors.length||sizes.length!==9||Math.min(...sizes)<0)throw Error('Print layout or script failure. '+errors.join(' '))
    const pdf=join(out,'Bellcourt-05.pdf')
    await page.pdf({path:pdf,printBackground:true,preferCSSPageSize:true,tagged:true})
    console.log(pdf,((await stat(pdf)).size/1048576).toFixed(2)+' MiB')
  }finally{await browser.close()}
}

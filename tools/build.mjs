import {build} from 'esbuild'
import {webPlayer} from './web-assets.mjs'
import {styles} from './styles.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
const home=fileURLToPath(new URL('../',import.meta.url))
const hosted=process.argv.includes('--playdrop')
const output=process.argv.slice(2).find(a=>!a.startsWith('--'))
const target=output?resolve(output):join(home,hosted?'.work/playdrop':'dist')
const read=p=>readFile(join(home,p),'utf8')
const [start,style,license,bundle,hostCSS]=await Promise.all([
  read('index.html'),styles(),read('node_modules/three/LICENSE'),
  build({absWorkingDir:home,entryPoints:['src/main.ts'],bundle:true,format:'iife',write:false,metafile:true,
    target:'es2022',minify:true,legalComments:'inline',charset:'utf8',define:{__PLAYDROP__:String(hosted)}}),
  hosted?read('src/platform/playdrop.css'):''
])
// A mix of ordinary and typed JSON imports can put an entire photo album
// into a single HTML file twice. Check module identity in both editions.
const pictures=new Set()
for(const path of Object.keys(Object.values(bundle.metafile.outputs)[0].inputs)){
  const asset=path.match(/^(.+\.generated\.json)(?: with .+)?$/)?.[1]
  if(!asset)continue
  if(pictures.has(asset))throw Error('Duplicate embedded data: '+asset)
  pictures.add(asset)
}
// Callback replacements leave all dollar sequences in the JavaScript intact.
// Keep the QR library's MIT notice with the portable inline script.
const notices=license.replace(/^(Copyright [^\n]+)$/m,'$1\nCopyright © 2009 Kazuhiko Arase (QR Code Generator for JavaScript)')
const sdk=hosted?'<script src="https://assets.playdrop.ai/sdk/playdrop.js"></script>':''
const html=start.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+style+hostCSS+'\n</style>'+sdk)
  .replace('<script src="app.js"></script>',()=>'<!-- three.js and QR Code Generator\n'+notices+' -->\n<script>\n'+bundle.outputFiles[0].text+'\n</script>')
await mkdir(target,{recursive:true})
let entry=html
if(hosted){
  const web=await webPlayer(html)
  entry=web.entry
  await mkdir(join(target,'rail-photos'),{recursive:true})
  for(const [path,bytes] of web.files)await writeFile(join(target,path),bytes)
  console.log(web.files.size,'on-demand photographs')
}
await writeFile(join(target,'index.html'),entry)
console.log(hosted?'PlayDrop HTML':'Offline HTML',join(target,'index.html'),(Buffer.byteLength(entry)/1024).toFixed(1),'KiB')

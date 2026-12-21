import {build} from 'esbuild'
import {styles} from './styles.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
const home=fileURLToPath(new URL('../',import.meta.url))
const target=process.argv[2]?resolve(process.argv[2]):join(home,'dist')
const read=p=>readFile(join(home,p),'utf8')
const [start,style,license,bundle]=await Promise.all([
  read('index.html'),styles(),read('node_modules/three/LICENSE'),
  build({absWorkingDir:home,entryPoints:['src/main.ts'],bundle:true,format:'iife',write:false,
    target:'es2022',minify:true,legalComments:'inline',charset:'utf8'})
])
// Callback replacements leave all dollar sequences in the JavaScript intact.
// Keep the QR library's MIT notice with the portable inline script.
const notices=license.replace(/^(Copyright [^\n]+)$/m,'$1\nCopyright © 2009 Kazuhiko Arase (QR Code Generator for JavaScript)')
const html=start.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+style+'\n</style>')
  .replace('<script src="app.js"></script>',()=>'<!-- three.js and QR Code Generator\n'+notices+' -->\n<script>\n'+bundle.outputFiles[0].text+'\n</script>')
await mkdir(target,{recursive:true})
await writeFile(join(target,'index.html'),html)
console.log('Offline HTML',join(target,'index.html'),(Buffer.byteLength(html)/1024).toFixed(1),'KiB')

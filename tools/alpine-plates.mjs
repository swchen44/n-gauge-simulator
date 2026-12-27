// Publish only Chrome screenshots of this simulator. Originals remain in
// the QA directory. The studies predate this build and are kept in source.
import {mkdir,readFile,stat} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
const qa=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.work/falkental-qa'
const dir='docs/falkental/images'
await mkdir(dir,{recursive:true})
let bytes=0,total=0
async function webp(src,base,quality=87){
  const file=join(dir,base+'.webp')
  execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i',src,'-frames:v','1',
    '-c:v','libwebp','-quality',String(quality),'-compression_level','5','-pix_fmt','yuv420p',file])
  const {size}=await stat(file)
  assert(size>4500,file)
  bytes+=size
  total++
}
if(process.argv.includes('--history')){
  // Optional provenance pass from locally retained earlier builds. Do
  // not replace missing historical pictures with the current edition.
  for(const [subject,names] of Object.entries({
    room:['roomstudy-custom0','cabs1-custom0','cabs2-all'],
    yellow:['yel0-1','yel1-1','yel2-0'],
    cart:['cart0-custom2','cart1-custom2','cartL2-custom2']
  }))for(const [i,name] of names.entries())await webp('.work/room02/'+name+'.png',subject+'-'+i)
}
if(!process.argv.includes('--history-only')){
  const report=JSON.parse(await readFile(join(qa,'photos/photos.json')))
  assert.deepEqual(report.errors,[])
  assert.equal(report.shots.length,35)
  for(const {id,ui,webgl,room} of report.shots){
    assert(!ui&&webgl===0&&room==='02')
    await webp(join(qa,'photos',id+'.png'),id)
  }
  for(const lang of ['zh-TW','en'])await webp(join(qa,'interactions',lang+'-bridge.png'),'bridge-'+lang,93)
}
console.log(total,'captured frames,',bytes,'bytes')

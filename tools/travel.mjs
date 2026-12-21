// Adapt the same multilingual reader for the extracted folder. Keep the
// reference photographs, revision comparisons and movie in the full project.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export async function travelAlbum({read,include,put,contents}){
  const template=await read('index.html')
  const html=template.replace('<body>','<body data-travel>')
    .replace(/<a href="#study">.*?<\/a>/,'')
    .replace(/<section id="study"[\s\S]*?<\/section>/,'')
    .replace(/<a href="(?:journey|research|validation)\.html">.*?<\/a>/g,'')
    .replaceAll('../dist/index.html','index.html')
    .replaceAll('photos/station.png','photos/station.webp')
    .replace('1,920 × 1,200 PNG','1,920 × 1,200 WebP')
    .replace('href="guide.html"','href="Guide.html"')
  assert.ok(html.includes('<body data-travel>')&&!html.includes('id="study"'))
  put('Album.html',html)
  await Promise.all(['audio.js','locale.js','gallery.js','photos/captures.json'].map(include))
  const data=await read('data.js')
  const {shots,pages}=JSON.parse(data.slice(data.indexOf('const exhibit=')+'const exhibit='.length))
  // Every selectable car needs both windows, even when it is not the
  // opening seat of an entry in the printable bilingual catalogue.
  const seats=new Set(pages.flatMap(e=>e.seats.map(n=>e.stock+'-'+(n+1))))
  assert.equal(seats.size,135)
  for(const seat of seats)for(const side of ['left','right']){
    const key='evidence/'+side+'/'+seat+'.webp'
    if(!contents[key])await include(key)
  }
  const docs=Object.keys(contents).filter(f=>/\.(pdf|html|xlsx|svg|csv|json)$/.test(f))
  put('data.js',data+'\nexhibit.documents='+JSON.stringify(docs)+'\n')
  // Encode photographs of the live game at their original pixel size. The
  // project's uncompressed screenshots alone total roughly 100 MB.
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
  try{
    const p=await browser.newPage()
    await p.context().setOffline(true)
    for(const {id} of shots){
      await include('prints/'+id+'.webp')
      await p.goto(pathToFileURL(resolve('docs/photos',id+'.png')).href)
      const bytes=await p.evaluate(async()=>{
        const image=document.images[0]
        await image.decode()
        const canvas=document.createElement('canvas')
        canvas.width=image.naturalWidth
        canvas.height=image.naturalHeight
        if(canvas.width!==1920||canvas.height!==1200)throw Error('Unexpected capture size')
        canvas.getContext('2d').drawImage(image,0,0)
        return canvas.toDataURL('image/webp',0.91)
      })
      assert.ok(bytes.startsWith('data:image/webp;base64,'))
      put('photos/'+id+'.webp',Buffer.from(bytes.split(',')[1],'base64'))
    }
  }finally{await browser.close()}
  console.log('Portable album',shots.length,'photographs,',pages.length,'stories and',seats.size*2,'window views')
}

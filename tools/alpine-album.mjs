// Take each portrait directly on its circuit. Move the exhibition engine
// onto the trestle at the same nose position as the Glacier Express.
import {openBrowser,frames} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const shots=[
  [54,[-35,221,271],[-150,186,152],25,.59],
  [55,[-322,243,267],[-273,184,112],27,.58],
  [56,[-201,43,544],[-83,12,416],26,.39],
  [57,[785,334,94],[682,299,-14],25,.51],
  [58,[-628,39,709],[-702,13,615],22,.26],
  [59,[-55,211,249],[-150,187,153],25,.42]
]
const b=await openBrowser(1080,594),p=b.page
const dest='.work/room02/album'
await mkdir(dest,{recursive:true})
try{
  await b.go('room=02&freeze&clean&quality=high&time=daytime')
  const photos={}
  for(const shot of shots){
    const [id]=shot
    await p.evaluate(([id,eye,target,fov,aperture])=>{
      const {camera,rail:r}=game
      if(id===56)r.trains.get('D').s+=41
      if(id===59){
        const lead=r.trains.get('A')
        lead.v=0
        const error=r.place('A','CROC',1,true,false,-284)
        if(error)throw Error(error)
        r.active.s=-284
      }
      const e=r.layout.catalogue.find(e=>e.id===id)
      if(![...r.trains.values()].some(t=>t.stock.id===e.stock))throw Error('Stock missing')
      camera.frame({eye,target,fov,aperture},true)
    },shot)
    await frames(p,4)
    const src=await p.evaluate(()=>{
      const {stage:s,rail:r}=game,c=document.createElement('canvas')
      c.width=640;c.height=352
      const g=c.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(s.photograph(r.time),0,0,c.width,c.height)
      if(s.renderer.getContext().getError())throw Error('Failed to render portrait')
      return c.toDataURL('image/webp',.89)
    })
    photos[id]=src
    await writeFile(dest+'/'+id+'.webp',Buffer.from(src.split(',')[1],'base64'))
    console.log(id,src.length)
  }
  assert.equal(b.errors.length,0)
  assert.deepEqual(await p.evaluate(()=>game.rail.layout.catalogue.filter(e=>e.region==='CH').map(e=>e.id)),Object.keys(photos).map(Number))
  if(!process.argv.includes('--preview'))
    await writeFile('src/rooms/02/album.generated.json',JSON.stringify(photos)+'\n')
}finally{await b.browser.close()}

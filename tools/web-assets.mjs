// The two web players can fetch photographs as each view needs them. Keep
// the full menu, arrival cards and model textures in the first response.
// The portable HTML and every ZIP still carry all of the original bytes.
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'

const prefix='data:image/webp;base64,'
const picture=/data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}/g
// Leave room in PlayDrop's 512-entry package for the catalogue, entry
// page, listing, directories and future resources.
const photoLimit=448

export function splitPhotos(html,keep,limit=photoLimit){
  const ranked=[...new Set(html.match(picture))].filter(data=>!keep.has(data))
    .sort((a,b)=>b.length-a.length).slice(0,limit)
  const files=new Map(),paths=new Map()
  for(const photo of ranked){
    const bytes=Buffer.from(photo.slice(prefix.length),'base64')
    const id=createHash('sha256').update(bytes).digest('hex').slice(0,32)
    const path='rail-photos/'+id+'.webp'
    if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')
      throw Error('Invalid WebP in player')
    files.set(path,bytes)
    paths.set(photo,path)
  }
  const entry=html.replace(picture,photo=>paths.get(photo)??photo)
  return {entry,files}
}

export async function webPlayer(html){
  const initial=['ui/room-covers','rooms/02/landscape',
    ...['03','04','05','06','07','08'].map(id=>'rooms/'+id+'/cover')]
  const sources=await Promise.all(initial.map(name=>
    readFile(new URL('../src/'+name+'.generated.json',import.meta.url),'utf8')))
  return splitPhotos(html.toString(),new Set(sources.flatMap(s=>s.match(picture)??[])))
}

// A later build can leave unreferenced files in a reused output directory.
// Only list the content-addressed WebPs referenced by this exact entry.
export const photoPaths=html=>[...new Set(html.match(/rail-photos\/[0-9a-f]{32}\.webp/g))].sort()

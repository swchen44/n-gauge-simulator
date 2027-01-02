import {readFile} from 'node:fs/promises'

// The development server and the self-contained edition use the same cascade.
export async function styles(){
  const paths=['style','ui/atlas','ui/studio','ui/landscape','ui/shopping','ui/area','ui/walking','ui/languages','ui/rooms','ui/templates','ui/forest','ui/sylt','ui/bellcourt','ui/mesa','ui/ofoten','ui/maeklong']
  const [room,...panels]=await Promise.all(paths.map(name=>readFile(new URL('../src/'+name+'.css',import.meta.url),'utf8')))
  return room+'\n\n\n'+panels.join('\n')
}

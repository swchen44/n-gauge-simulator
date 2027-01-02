// Rooms 01 and 02 bundle a large illustrated library with the whole game.
// Native DEFLATE reduces the HTML and PDFs enough for a single Pages asset.
// Each entry arrives in one piece. fflate writes the headers and CRCs.
import {deflateRawSync} from 'node:zlib'
import {Zip,ZipPassThrough} from 'three/addons/libs/fflate.module.js'

class DeflatedFile extends ZipPassThrough {
  compression=8
  process(bytes,final){
    if(!final)throw Error('Expected one complete file')
    this.ondata(null,deflateRawSync(bytes,{level:9}),true)
  }
}

export function travelZip(entries,prefix,mtime){
  const out=[]
  const zip=new Zip((error,chunk)=>{
    if(error)throw error
    out.push(chunk)
  })
  for(const [name,bytes] of entries){
    const File=/\.(webp|png|mp4)$/.test(name)?ZipPassThrough:DeflatedFile
    const file=new File(prefix+name)
    file.mtime=mtime
    zip.add(file)
    file.push(bytes,true)
  }
  zip.end()
  return Buffer.concat(out)
}

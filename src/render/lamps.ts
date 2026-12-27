import * as T from 'three'

// Store the lights reaching a square of the model, including upper and
// lower decks. The final range test still uses full 3D distance. A nearly
// empty square costs a single texture fetch, even in an overview.
export function localLamps(lights:T.Vector4[],width:number,depth:number){
  const step=42,cols=Math.ceil(width/step),rows=Math.ceil(depth/step)
  const bins=Array.from({length:cols*rows},()=>[] as T.Vector4[])
  let stride=1
  for(const light of lights){
    const u=light.x+width*.5,v=light.z+depth*.5,r=Math.abs(light.w)
    if(!r)continue
    const x0=Math.max(0,Math.floor((u-r)/step)),x1=Math.min(cols-1,Math.floor((u+r)/step))
    const z0=Math.max(0,Math.floor((v-r)/step)),z1=Math.min(rows-1,Math.floor((v+r)/step))
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const dx=Math.max(x*step-u,u-(x+1)*step,0),dz=Math.max(z*step-v,v-(z+1)*step,0)
      if(dx*dx+dz*dz<r*r)stride=Math.max(stride,bins[x+cols*z].push(light))
    }
  }
  if(stride>24||stride*cols>2048||rows>2048)throw Error('Light grid exceeds shader limits')
  const data=new Float32Array(bins.length*stride*4)
  bins.forEach((list,i)=>list.forEach((v,j)=>v.toArray(data,(i*stride+j)*4)))
  const map=new T.DataTexture(data,cols*stride,rows,T.RGBAFormat,T.FloatType)
  map.needsUpdate=true
  return {map,step,stride,cols,rows}
}

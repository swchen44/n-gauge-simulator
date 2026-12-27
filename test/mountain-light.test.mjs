import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector4} from 'three'
import {tunnelLight} from '../src/rooms/02/lighting.ts'
import {windowLight} from '../src/rooms/02/aperture.ts'
import {circuits,width,depth} from '../src/rooms/02/tracks.ts'
import {offset,smooth} from '../src/core/geometry.ts'
import {localLamps} from '../src/render/lamps.ts'

test('Local lighting reaches every intersected tile, including small lamps across a tile edge',()=>{
  const points=[new Vector4(1,33,0,49),new Vector4(-2,100,0,-21),new Vector4(84,2,66,1)]
  const {map,step,cols,rows,stride}=localLamps(points,168,168)
  assert.equal(stride,2)
  const {data}=map.image
  for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
    const list=[]
    for(let i=0;i<stride;i++){
      const v=new Vector4().fromArray(data,4*((z*cols+x)*stride+i))
      if(v.w)list.push(v.toArray())
    }
    const expected=points.filter(p=>{
      const u=p.x+84,t=p.z+84
      return Math.hypot(Math.max(0,x*step-u,u-(x+1)*step),Math.max(0,z*step-t,t-(z+1)*step))<Math.abs(p.w)
    })
    assert.deepEqual(list,expected.map(v=>v.toArray()))
  }
  map.dispose()
})

test('Tunnel coverage follows the local railhead in 3D, without shading a crossing level',()=>{
  const map=tunnelLight()
  const {data,width:w,height:h}=map.image,d=h/2
  // Simulate linear texture reads exactly at the tyre, body and collector
  // positions. The two halves of one texture encode shade and elevation.
  function sample([x,y,z]){
    const u=(.5+x/width)*w-.5,v=(.5+z/depth)*d-.5
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
    function read(index){
      const lo=data[index]*(1-a)+data[index+4]*a
      index+=w*4
      return ((1-b)*lo+b*(data[index]*(1-a)+data[index+4]*a))/255
    }
    let shade=0
    for(let k=0;k<4;k++){
      const index=4*(w*j+i)+k,weight=read(index)
      if(!weight)continue
      const dy=y-510*read(index+4*w*d)
      shade=Math.max(shade,weight*smooth(0,10,Math.min(dy+16,55-dy)))
    }
    return shade
  }
  for(const c of circuits){
    let inside=0,outside=0
    for(let s=0;s<c.path.length;s++){
      const p=c.path.at(s),signed=Math.max(...c.tunnel.map(([a,b])=>Math.min(s-a,b-s)))
      if(signed> -18&&signed<110)continue
      for(const z of [-12,0,12])for(const y of [-4,1,12,24,36]){
        const v=offset(p,0,y,z),value=sample(v)
        if(signed<0){
          outside++
          if(value>.05)assert.fail(`Unexpected shadow on ${c.id} at ${s}, ${y}, ${z}`)
        }else{
          inside++
          const target=c.id==='A'&&p.y===68?windowLight(v[0],v[2]):1
          if(Math.abs(target-value)>.05)assert.fail(`Missing tunnel at ${c.id} ${s}, ${y}, ${z}`)
        }
      }
    }
    assert(inside>0&&outside>0)
  }
  // At a window the maintenance walk sees more daylight than the
  // platform across the tracks. Away from the windows the vault is dark.
  for(const x of [152,192,232,272,312]){
    const edge=sample([x,82,-647])
    assert(edge>.26&&edge<.41)
    assert(sample([x,82,-608])>edge+.27)
    assert(sample([x,82,-590])>.94)
  }
  assert(sample([450,82,-645])>.95)
  map.dispose()
})

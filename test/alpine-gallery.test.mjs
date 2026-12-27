import test from 'node:test'
import assert from 'node:assert/strict'
import {gallery,carve} from '../src/rooms/02/aperture.ts'
import {circuits,vaultFlare} from '../src/rooms/02/tracks.ts'
import {offset} from '../src/core/geometry.ts'

test('Cliff insert removes exactly one rectangular opening even through mesh vertices',()=>{
  const {left,right,low,high}=gallery
  const point=(x,y)=>({p:[x,y,x*.45-y*.227]})
  const split=(a,b,f)=>({p:a.p.map((v,i)=>v+(b.p[i]-v)*f)})
  for(const step of [1,2,11,14.7,222]){
    let area=0
    function emit({p:a},{p:b},{p:c}){
      const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3
      assert(x<=left||x>=right||y<=low||y>=high)
      for(const [x,y,z] of [a,b,c])assert(Math.abs(point(x,y).p[2]-z)<1e-7)
      const face=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
      assert(face>=-1e-7)
      area+=face
    }
    for(let x=120;x<350;x+=step)for(let y=40;y<110;y+=step){
      const x1=Math.min(x+step,350),y1=Math.min(y+step,110)
      const a=point(x,y),b=point(x1,y),c=point(x1,y1),d=point(x,y1)
      carve(a,b,c,split,emit);carve(a,c,d,split,emit)
    }
    assert(Math.abs(area-((350-120)*70-(right-left)*(high-low)))<1e-7)
  }
})

test('All five arches open onto the level, widened part of the north wall',()=>{
  const c=circuits[0]
  for(let x=gallery.left;x<=gallery.right;x++){
    const s=c.stop.s+c.path.at(c.stop.s).x-x
    const p=c.path.at(s)
    assert.equal(vaultFlare(c,s),1)
    assert.equal(p.y,68)
    assert(Math.abs(offset(p,0,0,43.8)[2]-gallery.rear)<1e-6)
  }
})

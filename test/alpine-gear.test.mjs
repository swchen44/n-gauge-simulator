import {strict as assert} from 'node:assert'
import test from 'node:test'
import {shafts,tyre,throwRadius,angleAt,phase,motionAt,cabEnd,cabFloor,hoodStart,sillTop,apronTop} from '../src/rooms/02/jacks.ts'
import {circuits} from '../src/rooms/02/tracks.ts'
import {swiss} from '../src/rooms/02/stock.ts'
import {bodyAt} from '../src/core/operation.ts'
import {offset} from '../src/core/geometry.ts'
import {ewLayout} from '../src/rooms/02/ew-layout.ts'

const close=(a,b)=>assert(Math.abs(a-b)<1e-10,`${a} != ${b}`)
test('All three EW I passenger cars have paired seat rows at clear panes, with an aisle inside the partitions',()=>{
  const cars=swiss.find(s=>s.id==='CROC').vehicles.slice(2)
  assert.deepEqual(cars.map(car=>car.code),['A 1235','B 2355','B 2362'])
  for(const [i,v] of cars.entries()){
    const {panes,rows,start,end}=ewLayout(i===0)
    assert.equal(panes.length,i===0?6:9)
    assert.equal(rows.length,2*panes.length)
    assert(rows.includes(v.seat.x))
    assert(v.saloon.minX>=start+3 && v.saloon.maxX<=end-3)
    for(const [n,{x,w}] of panes.entries()){
      assert(x-w/2>start && x+w/2<end)
      if(n)assert(panes[n-1].x+panes[n-1].w/2<x-w/2)
      for(const row of rows.slice(n*2,n*2+2)){
        assert(Math.abs(x-row)+1.5<w/2)
        assert(row>=v.saloon.minX && row<=v.saloon.maxX)
      }
    }
  }
})

test('The two Crocodile trucks roll in the same world direction with quartered crankpins and rigid rods',()=>{
  for(const end of [-1,1]){
    for(let i=-216;i<=216;i++){
      const distance=i*tyre*Math.PI/72,angle=angleAt(distance,end)
      close(distance+end*tyre*angle,0)
      const first=motionAt(angle,end,1)
      for(const side of [-1,1]){
        const {x,y}=motionAt(angle,end,side)
        close(Math.hypot(x,y),throwRadius)
        if(side===-1)close(x*first.x+y*first.y,0)
        const pins=shafts.map(([a,b])=>[a+x,b+y])
        const dist=(p,i,j)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])
        for(const [a,b] of [[0,1],[1,2],[0,3]])close(dist(pins,a,b),dist(shafts,a,b))
        close(x,throwRadius*Math.cos(angle+phase(end,side)))
        close(y,throwRadius*Math.sin(angle+phase(end,side)))
        assert(pins[3][1]+.69<7.02,'clear of the underside of the bonnet')
        assert(pins[0][1]-.69>1.39,'clear of the railhead')
      }
    }
  }
})

test('Cab face and floor clear the swinging truck at both ends every 2 mm on all four lines',()=>{
  const stock=swiss.find(s=>s.id==='CROC'),v=stock.vehicles[0]
  let vertical=Infinity,longitudinal=Infinity
  for(const route of circuits)for(const orientation of [-1,1]){
    for(let s=0;s<route.path.length;s+=2){
      const car=bodyAt({route,orientation,stock},s,v.length,v.pivot)
      const r=car.pose,cu=Math.cos(r.a),su=Math.sin(r.a),sn=Math.sin(r.incline||0),cs=Math.cos(r.incline||0)
      for(const [i,p] of car.bogies.entries()){
        const k=1-2*i
        function relative(x,y,z){
          const [X,Y,Z]=offset(p,k*x,y,k*z),u=(X-r.x)*cu+(Z-r.z)*su
          return [k*(cs*u+sn*(Y-r.y)),cs*(Y-r.y)-sn*u]
        }
        for(const a of [-1,1]){
          // Enclose the rolled edging and applied details as well.
          for(const y of [7.97,16.71]){
            const face=relative(hoodStart-.034,y,6.48*a)[0]
            longitudinal=Math.min(longitudinal,face-cabEnd-.125)
          }
          for(const x of [-14.93,0]){
            vertical=Math.min(vertical,cabFloor-relative(x,sillTop+.006,7.84*a)[1])
          }
          vertical=Math.min(vertical,cabFloor-relative(-1.26,apronTop+.007,8.51*a)[1])
        }
      }
    }
  }
  assert(longitudinal>.6,String(longitudinal))
  assert(vertical>.2,String(vertical))
})

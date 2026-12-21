import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {canBoard,windowAt} from '../src/core/operation.ts'
import {Passenger} from '../src/core/passenger.ts'
import {cabinSpace} from '../src/rooms/01/boarding.ts'
import {room} from '../src/rooms/01/room.ts'
import {Shop} from '../src/render/workshop.ts'
import {carModel} from '../src/rooms/01/rolling.ts'
import {coach} from '../src/rooms/01/coachwork.ts'
import {locomotive} from '../src/rooms/01/motive.ts'
import {finish} from '../src/rooms/01/liveries.ts'

// Capture each solid in body coordinates before GPU batching. Labels, cloth
// faces, flat decals and other zero-thickness decorations are omitted.
class Survey extends Shop{
  boxes=[]
  constructor(){
    super({add:(sku,pos)=>({sku,pos})})
  }
  sign(){}
  face(){}
  shape(kind,x,y,z,w,h,d,color,mat,rot=0){
    this.at([x,y,z],rot,()=>{
      const b=new Box3().setFromCenterAndSize(new Vector3(),new Vector3(w,h,d)).applyMatrix4(this.frame)
      if(b.max.y>12&&b.min.y<22)this.boxes.push({...b,kind,color:color.toString(16)})
    })
  }
}

function obstacles(stock,chosenCar,margin){
  const v=stock.vehicles?.[chosenCar],lights={front:[],back:[]}
  const seat=windowAt({stock,chosenCar}),space=cabinSpace(stock,seat)
  const g=new Survey()
  if(!v)carModel(g,stock,chosenCar,[])
  else if(finish(v))coach(g,v,chosenCar,chosenCar===stock.lengths.length-1,lights)
  else locomotive(g,v,lights)
  assert(g.boxes.length>0)
  const hits=[]
  for(const {min,max,kind,color} of g.boxes){
    const nearZ=Math.max(min.z,-max.z,0)
    const farZ=Math.max(max.z,-min.z,0)
    if(nearZ>space.halfWidth+margin||min.y>space.high+margin)continue
    // The widest reachable cross-section is the one nearest the boarding
    // row. Both height limits are constant or lower farther from the aisle.
    const r=new Passenger(seat,space,1)
    const offset=Math.max(min.x-margin-seat.x,Math.min(max.x+margin-seat.x,0))
    r.step(0,1,offset,100)
    if(r.x<min.x-margin||r.x>max.x+margin||r.z<nearZ-margin)continue
    r.z=Math.min(r.z,farZ+margin)
    r.step(0,1,0,0,-100)
    if(r.y>max.y+margin)continue
    r.z=Math.max(0,nearZ-margin)
    r.step(0,1,0,0,100)
    if(r.y<min.y-margin)continue
    hits.push({kind,color,min:min.toArray(),max:max.toArray()})
  }
  return hits
}
test('each of the 135 boarding rows and aisles clears solid fittings and figures by 0.35 mm',()=>{
  let n=0
  for(const stock of room.stock)for(const i of stock.lengths.keys()){
    if(!canBoard(stock,i))continue
    assert.deepEqual(obstacles(stock,i,.35),[],stock.id+' · '+(i+1))
    n++
  }
  assert.equal(n,135)
})
test('leaving the seat is gradual and reversing a vertical gesture works at either limit',()=>{
  for(const stock of room.stock)for(const direction of [-1,1]){
    const seat=windowAt({stock,chosenCar:stock.window.car})
    const r=new Passenger(seat,cabinSpace(stock,seat),1)
    for(let i=0;i<120;i++){
      const {x,z}=r
      r.step(0,1,direction*.1,0)
      assert(Math.abs(r.x-x)<.101&&Math.abs(r.z-z)<.101,stock.id)
    }
    r.step(0,1,0,0,40)
    const high=r.y
    r.step(0,1,0,0,-.05)
    assert(Math.abs(r.y-high+.05)<1e-6)
    r.step(0,1,0,0,-40)
    const low=r.y
    r.step(0,1,0,0,.05)
    assert(Math.abs(r.y-low-.05)<1e-6)
  }
})

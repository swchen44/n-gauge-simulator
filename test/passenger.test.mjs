import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {canBoard,windowAt} from '../src/core/operation.ts'
import {heading,seatDip,Passenger} from '../src/core/passenger.ts'
import {cabinSpace} from '../src/rooms/01/boarding.ts'
import {room} from '../src/rooms/01/room.ts'

test('window and aisle stay inside the 135 cabins in both directions',()=>{
  let n=0
  for(const stock of room.stock)for(const chosenCar of stock.lengths.keys()){
    if(!canBoard(stock,chosenCar))continue
    const seat=windowAt({stock,chosenCar}),space=cabinSpace(stock,seat)
    n++
    const check=r=>{
      assert(r.x>=space.minX&&r.x<=space.maxX,stock.id)
      assert(r.y<=space.high&&r.y>11,stock.id)
      assert(Math.abs(r.z)<=space.halfWidth,stock.id)
    }
    for(const side of [1,-1])for(const end of [1,-1]){
      const r=new Passenger(seat,space,side*end)
      check(r)
      assert.deepEqual([r.x,r.y,r.z],[seat.x,seat.y,seat.z*side*end])
      r.centre()
      assert.deepEqual([r.y,r.z],[space.standing,0])
      r.step(0,end,500,0,60);check(r)
      assert.equal(r.x,end>0?space.maxX:space.minX)
      r.step(0,end,-500,0,-60);check(r)
      assert.equal(r.x,end>0?space.minX:space.maxX)
      for(let i=0;i<88;i++){
        r.step(heading(side,i*.181),end,2.5,Math.cos(i)*9,-Math.sin(i)*7);check(r)
      }
    }
  }
  assert.equal(n,135)
})
test('two full turns preserve each original window sightline',()=>{
  for(const side of [-1,1]){
    const yaw=heading(side,Math.PI*4)
    assert(Math.abs(Math.cos(yaw)-Math.sin(.075))<1e-12)
    assert(Math.abs(Math.sin(yaw)-side*Math.cos(.075))<1e-12)
    assert(Math.abs(Math.tan(seatDip)*68+3.64)<1e-12)
  }
})

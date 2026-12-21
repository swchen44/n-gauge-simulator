import assert from 'node:assert/strict'
import test from 'node:test'
import {launch,entryFor} from '../src/core/launch.ts'
import {canBoard,cars} from '../src/core/operation.ts'
import {room} from '../src/rooms/01/room.ts'

test('Each album link opens the chosen car alongside the station without changing the two-train default',()=>{
  const original=structuredClone(room.traffic)
  for(const page of room.catalogue){
    const {rail,view}=launch(room,new URLSearchParams('ride='+page.id))
    const t=rail.active
    assert.equal(rail.trains.size,2)
    assert.equal(t.entry,page.id)
    assert.equal(t.stock.id,page.stock)
    assert.equal(t.chosenCar,canBoard(t.stock,page.car)?page.car:t.stock.window.car)
    assert.equal(view,'window')
    assert(t.requested<=(t.stock.limit??120))
    assert(Math.abs(cars(t)[t.chosenCar].pose.x+134)<.01,page.stock)
    assert.equal(rail.trains.get('B').stock.id,'313')
  }
  assert.deepEqual(room.traffic,original)
  assert.equal(entryFor(room,'101').stock,'101')
  assert.equal(entryFor(room,'ct273').id,5)
  assert.equal(launch(room,new URLSearchParams('ride=missing')).rail.layout,room)
})

test('Seats near the tail of long sets and blocked crossing at start',()=>{
  const {rail}=launch(room,new URLSearchParams('ride=emu3000&car=12&speed=27'))
  assert.equal(rail.active.chosenCar,11)
  assert.equal(rail.active.requested,27)
  assert(Math.abs(cars(rail.active)[11].pose.x+134)<.01)
  assert.equal(rail.crossings[0].gate,1)
  assert.equal(rail.crossings[0].alarm,true)
  const outside=launch(room,new URLSearchParams('ride=MO&view=opposite&speed=96'))
  assert.equal(outside.view,'opposite')
  assert.equal(outside.rail.active.requested,53)
})

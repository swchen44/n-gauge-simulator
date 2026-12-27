import test from 'node:test'
import assert from 'node:assert/strict'
import {destination} from '../src/core/launch.ts'
import {hasSite} from '../src/core/opening.ts'
import {room as water} from '../src/rooms/01/room.ts'
import {room as mountain} from '../src/rooms/02/room.ts'
import valley from '../src/rooms/01/plan.generated.json' with {type:'json'}
import alps from '../src/rooms/02/plan.generated.json' with {type:'json'}

const locationFor=search=>destination(new URLSearchParams(search),[water,mountain],
  (r,k)=>hasSite((r===water?valley:alps).items,k))?.id

test('Plain opens, language, display and tracking parameters keep the room choice',()=>{
  for(const q of ['','lang=ja','lang=fr&quality=eco&dof=0','utm_source=album','room=99','room='])
    assert.equal(locationFor(q),undefined,q)
})

test('Explicit rooms win. Older train, journey and placement links open directly',()=>{
  for(const q of ['room=1','room=01&journey=heidi','view=opposite','album=53','ride=383&car=2&aisle',
      'settings=clock&time=17:30&flow=60','space','area=F4','guide&part=20-000','clean&freeze'])
    assert.equal(locationFor(q),'01',q)
  for(const q of ['room=2','room=02&ride=383','room=02&space','ride=HEIDI','journey=driver',
      'view=terraces','guide&album=59','part=180629','guide&part=BT-S5-07','part=Span-Falkenschlucht'])
    assert.equal(locationFor(q),'02',q)
  for(const {id} of mountain.journeys)
    assert.equal(locationFor('journey='+id),'02',id)
})

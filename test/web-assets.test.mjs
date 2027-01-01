import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {webPlayer,splitPhotos,photoPaths} from '../tools/web-assets.mjs'

const read=async path=>JSON.parse(await readFile(new URL('../src/'+path+'.generated.json',import.meta.url),'utf8'))
const cover=(await read('rooms/07/cover')).entry
const pictures=Object.values(await read('rooms/07/parts'))
const [small,medium,large]=pictures.slice(0,3).sort((a,b)=>a.length-b.length)
const restore=({entry,files})=>entry.replace(/rail-photos\/[0-9a-f]{32}\.webp/g,
  path=>'data:image/webp;base64,'+files.get(path).toString('base64'))

test('Web player retains the room menu and model artwork and restores every photo byte',async()=>{
  const covers=await read('ui/room-covers')
  const art=await read('rooms/02/landscape')
  const original=JSON.stringify({covers,cover,art,pictures,repeat:pictures})
  const player=await webPlayer(Buffer.from(original))
  assert.equal(restore(player),original)
  const copy=JSON.parse(player.entry)
  assert.deepEqual(copy.covers,covers)
  assert.equal(copy.art,art)
  assert.equal(copy.cover,cover)
  assert.equal(player.files.size,new Set(pictures).size)
  assert.deepEqual(photoPaths(player.entry),[...player.files.keys()].sort())
})

test('Hosted photos share paths across rooms and the largest images get the available slots',()=>{
  const html=JSON.stringify([small,large,medium,large,cover])
  const result=splitPhotos(html,new Set([cover]),2)
  const [a,b,c,d,e]=JSON.parse(result.entry)
  assert.equal(a,small)
  assert.equal(b,d)
  assert.notEqual(b,c)
  assert.equal(e,cover)
  assert.equal(result.files.size,2)
  assert.equal(restore(result),html)
  assert.deepEqual(photoPaths(b),photoPaths(splitPhotos(large,new Set()).entry))
  assert.deepEqual(photoPaths('no pictures'),[])
  assert.throws(()=>splitPhotos('data:image/webp;base64,bm90YW5pbWFnZQ==',new Set()),/Invalid WebP/)
})

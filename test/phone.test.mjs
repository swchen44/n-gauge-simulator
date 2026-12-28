import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {connections,servePhone} from '../tools/phone.mjs'

test('private addresses are ordered by network, with virtual adapters last',()=>{
  const ipv4=(address,internal=false)=>[{address,internal,family:'IPv4'}]
  assert.deepEqual(connections({
    'Hyper-V':ipv4('172.24.224.8'),Ethernet:ipv4('10.1.2.3'),'Wi-Fi':ipv4('192.168.1.2'),
    'Other':ipv4('172.32.0.1'),'Local':ipv4('127.0.0.1',true),'Docs':ipv4('192.0.2.4'),
    Other6:[{family:'IPv6',address:'::1'}]
  }).map(r=>r.address),['192.168.1.2','10.1.2.3','172.24.224.8'])
})

test('the local preview serves one document and the local QR page only',async()=>{
  const game=new URL('../index.html',import.meta.url)
  const expected=await readFile(game,'utf8')
  const {origin,qr,close}=await servePhone({game,port:0})
  try{
    assert.equal(new URL(origin).hostname,'127.0.0.1')
    const home=await fetch(qr)
    assert.equal(home.status,200)
    const body=await home.text()
    assert(body.includes('href="'+origin+'?room=01"'))
    assert(body.includes('<svg')&&body.includes('This computer only'))
    const alpine=await (await fetch(qr+'?room=02')).text()
    assert(alpine.includes('href="'+origin+'?room=02"')&&alpine.includes('href="'+origin+'?guide&amp;room=02"'))
    assert.notDeepEqual(alpine.match(/<svg.*?<\/svg>/g),body.match(/<svg.*?<\/svg>/g))
    const forest=await (await fetch(qr+'?room=03')).text()
    assert(forest.includes('href="?room=03" aria-current="true"'))
    assert(forest.includes('href="'+origin+'?room=03"')&&forest.includes('href="'+origin+'?guide&amp;room=03"'))
    assert.notDeepEqual(forest.match(/<svg.*?<\/svg>/g),alpine.match(/<svg.*?<\/svg>/g))
    assert.equal(await (await fetch(qr+'?room=unknown')).text(),body)
    for(const path of ['','index.html?part=FC183','?guide&part=20-000','?room=02','?guide&room=02','?room=03','?guide&room=03']){
      const page=await fetch(origin+path)
      assert.equal(page.status,200)
      assert.equal(page.headers.get('Content-Encoding'),'gzip')
      assert.equal(page.headers.get('Cache-Control'),'no-store')
      assert.equal(await page.text(),expected)
    }
    for(const suffix of ['src/main.ts','favicon.ico','phone/other','package.json','other.html']){
      assert.equal((await fetch(origin+suffix)).status,404)
    }
    const head=await fetch(origin,{method:'HEAD'})
    assert.equal(head.status,200);assert.equal(await head.text(),'')
    assert.equal((await fetch(origin,{method:'POST'})).status,405)
  }finally{close()}
})

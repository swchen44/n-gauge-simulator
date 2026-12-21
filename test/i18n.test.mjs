import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {allText,carName,codeOf,counted,languageOf,languages,lexicon,tr} from '../src/i18n/index.ts'
import {messages,failures} from '../src/ui/text.ts'
import {Bill,categories,availability,regions,units} from '../src/core/bill.ts'
import {Cupboard,foldCode,matchesProduct,placementCSV} from '../src/core/purchase.ts'
import {opening} from '../src/core/opening.ts'
import {areaCSV,areaRows} from '../src/core/area.ts'
import {room} from '../src/rooms/01/room.ts'
import {uses} from '../src/rooms/01/uses.ts'
import {samples} from '../src/rooms/01/finishes.ts'
import plan from '../src/rooms/01/plan.generated.json' with {type:'json'}

const ids=[...languages.keys()]
const items=opening(plan.items)
const codes=['zh-TW','en','ja','zh-CN','es','pt','fr','de','it','ru']

test('ten languages with stable codes for saved preferences, region variants and shared URLs',()=>{
  assert.deepEqual(ids.map(codeOf),codes)
  for(const l of ids)assert.equal(languageOf(codeOf(l)),l)
  for(const [tag,id] of Object.entries({'zh-Hant-TW':0,'en_US':1,jp:2,'ja-JP':2,'Zh-Hans':3,'zh_CN':3,
      'zh-SG':3,'es-419':4,'pt-BR':5,'fr-CA':6,'de-AT':7,'it-CH':8,'ru-RU':9})){
    assert.equal(languageOf(tag),id,tag)
  }
  for(const v of ['','xx','3',null])assert.equal(languageOf(v),undefined)
  assert.deepEqual([messages.auto,messages.autoLamp,messages.autoQuality].map(p=>tr(p,3)),['巡航','随时间','自动'])
  assert.match(tr(['黃博士・2 號車','Doctor Yellow · Car 2'],9),/Вагон 2/)
  assert.equal(carName(3,2),'3号車')
  assert.deepEqual([1,2,5,11,21,23].map(n=>counted(units.car,9,n)),['вагон','вагона','вагонов','вагонов','вагон','вагона'])
  assert.equal(counted(units.tree,7,1),'Baum')
  assert.equal(counted(units.tree,7,2),'Bäume')
  assert.equal(counted(units.building,6,0),'bâtiment')
  for(const [a,b] of [['vía','Via'],['pièce','piece'],['Straße','STRASSE'],['２０－０００','20-000']])
    assert.equal(foldCode(a),foldCode(b))
  assert.notEqual(foldCode('ハ'),foldCode('バ'))
  assert.notEqual(foldCode('и'),foldCode('й'))
})

test('all instructions, vehicle stories, shopping notes, sample sites and on-table labels have eight additional texts',()=>{
  const required=new Set()
  function check(pair){
    if(!pair?.[1]||pair[0]===pair[1])return
    const [zh,en]=pair
    if(en.includes(' · Car ')&&!lexicon[en]){
      for(const l of ids.slice(2)){
        const translated=tr(pair,l)
        assert(!translated.includes(' · Car '),translated)
        assert(translated.includes(carName(+en.match(/ · Car (\d+)/)[1],l)))
      }
      return
    }
    required.add(en)
    assert(Object.hasOwn(lexicon,en),'untranslated '+en)
    assert.equal(tr(pair,0),zh)
    assert.equal(tr(pair,1),en)
    for(const l of ids.slice(2))assert(tr(pair,l)?.trim(),codeOf(l)+' '+en)
  }
  for(const dict of [messages,failures,categories,availability,regions,units,uses])Object.values(dict).forEach(check)
  check(room.title)
  for(const c of room.circuits)[c.name,c.stop.title,c.siding?.title].forEach(check)
  for(const s of room.shots)check(s.name)
  for(const [,zh,en] of room.signs)check([zh,en])
  for(const m of room.stock)[m.title,m.detail,m.facts].forEach(check)
  for(const e of room.catalogue)[e.title,e.subtitle,e.story].forEach(check)
  for(const p of room.products){
    for(const pair of [p.title,p.contents,p.note])check(pair)
    for(const f of p.components||[])check(f.title)
    for(const s of samples(p.sku)||[])check(s.name)
  }
  for(const i of items)check(i.note)
  // Inline labels include export columns and messages outside the main UI.
  for(const dir of ['src/ui','src/core','src']){
    for(const f of readdirSync(dir).filter(v=>v.endsWith('.ts'))){
      const file=readFileSync(dir+'/'+f,'utf8')
      const pairs=/\[\s*'([^'\n]*\p{Script=Han}[^'\n]*)'\s*,\s*'((?:\\.|[^'\\\n])+)'\s*\]/gu
      for(const [,zh,en] of file.matchAll(pairs))check([zh,en.replaceAll("\\'","'")])
    }
  }
  assert(required.size>=1300)
  for(const [en,translations] of Object.entries(lexicon)){
    assert.equal(translations.length,ids.length-2,en)
    for(const s of translations){
      assert(s.trim().length,en)
      assert.doesNotMatch(s,/^[-=]$|undefined|�|\{\{/,en)
    }
  }
})

test('product geometry, cable lengths, part numbers and purchase allowances survive localization',()=>{
  function numbers(text){
    return text.replace(/([12])[, .](150|830|067)\b/g,'$1$2').replace(/(\d),(?=\d)/g,'$1.')
      .match(/\d+(?:\.\d+)?/g)??[]
  }
  function check(pair){
    if(!pair?.[1])return
    const expected=numbers(pair[1])
    for(const l of ids.slice(2)){
      if(l===3)continue // Simplified follows the Chinese source, with its own notations.
      const v=tr(pair,l),actual=numbers(v)
      for(const n of expected)assert(actual.includes(n),codeOf(l)+' missing '+n+' in '+v)
    }
  }
  for(const p of room.products){
    for(const pair of [p.contents,p.note,uses[p.sku]])check(pair)
    for(const lang of ids)assert(matchesProduct(p,tr(p.title,lang)),p.sku+' '+lang)
    assert(allText(p.title).includes(p.title[0]))
  }
  for(const m of room.stock)check(m.detail)
  for(const a of items)if(!a.note?.[1]?.includes(' · Car '))check(a.note)
})

function rows(raw,n){
  assert(raw.startsWith('\ufeff"'))
  assert(!raw.includes('undefined'))
  return raw.slice(1,-2).split('\r\n').map(line=>{
    const row=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g),m=>m[1].replaceAll('""','"'))
    assert.equal(row.length,n,line)
    return row
  })
}

test('all ten CSV locales preserve order, identifiers, quantities, available stock, site keys and coordinates',()=>{
  const bill=new Bill(room.products,items),stock=new Cupboard()
  stock.set('20-000',2)
  stock.setLoose(bill.rows.get('20-000').product,'',1)
  const fixed=areaRows(bill.total,'F4','deck')
  const compare=(get,n,cols)=>{
    const read=l=>{
      const table=rows(get(l),n)
      assert(table.length>1)
      const header=table.shift()
      assert(header.every(s=>s.trim().length>0))
      return table.map(row=>cols.map(i=>row[i]))
    }
    const source=read(0)
    for(const l of ids.slice(1))assert.deepEqual(read(l),source,codeOf(l))
  }
  compare(l=>bill.csv(l),22,[2,3,5,6,7,9,11,12,14,15,17,21])
  compare(l=>stock.shopping(bill.total,l),23,[1,2,4,5,8,9,10,11,12,13,16,18,19,21])
  compare(l=>areaCSV(fixed,'F4','deck',stock,l),19,[0,3,4,6,7,8,10,11,13,14,15,16,17])
  for(const row of bill.total)compare(l=>placementCSV(row,l,room.table),19,[0,2,3,5,8,9,10,11,12,13,14,15,16,18])
})

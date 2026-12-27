// A full set in bridge order. The player's print dialog also offers one
// numbered frame or every frame on the selected bridge.
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {bentByKey} from '../src/rooms/02/carpentry.ts'
import {bentA4} from '../src/rooms/02/bent-drawing.ts'

const dir=process.argv[2]||'docs/falkental'
const css=await readFile('src/ui/templates.css','utf8')
await mkdir(dir,{recursive:true})
const {browser,page}=await openBrowser(1123,794)
try{
  for(const [l,suffix] of ['zh-TW','en'].entries()){
    const pages=[...bentByKey.values()].map(q=>'<div>'+bentA4(q,l)+'</div>').join('')
    await page.setContent(`<!doctype html><html lang="${suffix}"><meta charset="utf-8">
      <style>${css}</style><body><div id="tilePrint">${pages}</div></body></html>`)
    await page.evaluate(()=>document.fonts.ready)
    const path=join(dir,'bents-'+suffix+'.pdf')
    const pdf=await page.pdf({path,preferCSSPageSize:true,printBackground:true})
    const count=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
    assert.equal(count,bentByKey.size)
    console.log(path,count,'A4',pdf.length,'bytes')
  }
}finally{await browser.close()}

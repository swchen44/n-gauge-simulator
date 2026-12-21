import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
const out=process.argv[2]||'.work/fonts.json'
// The source superset includes all catalogue stories, messages, SKU notes,
// room lettering and even non-ASCII marks in source comments.
const paths=(await readdir('src',{recursive:true})).filter(p=>/\.(ts|css)$/.test(p))
const chars=new Set()
for(const file of paths){
  const source=await readFile(join('src',file),'utf8')
  for(const char of source)if(char.codePointAt(0)>32&&!/\s/u.test(char))chars.add(char)
}
const run=await openBrowser(1440,900,'dist/index.html'),p=run.page
try {
  await run.go('freeze&album=CT273')
  const session=await p.context().newCDPSession(p)
  await session.send('DOM.enable');await session.send('CSS.enable')
  const results={environment:await run.info(),characters:chars.size,nodes:{},fonts:[],errors:run.errors,warnings:run.warnings}
  for(const locale of [0,1]){
    await p.evaluate(l=>{game.ui.language(l);game.ui.open('collection',5)},locale)
    await frames(p)
    await p.evaluate(()=>document.fonts.ready.then(()=>true))
    const {root}=await session.send('DOM.getDocument')
    const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.memoir .story p'})
    const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId})
    results.nodes[locale?'en':'zh-TW']=fonts
  }
  results.fonts=await p.evaluate(chars=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=56
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    // Compare actual rasterized glyphs to unassigned code points from
    // several Unicode planes. This checks missing boxes on this machine.
    const raster=char=>{
      ctx.clearRect(0,0,56,56)
      ctx.fillText(char,5,41)
      const image=ctx.getImageData(0,0,56,56).data
      let hash=0
      for(let i=3;i<image.length;i+=4)hash=(Math.imul(hash,31)+image[i])|0
      return hash
    }
    const main=getComputedStyle(document.body).fontFamily
    return ['400 36px '+main,'700 36px "Yu Gothic","Microsoft JhengHei","Noto Sans CJK JP",sans-serif'].map(font=>{
      ctx.font=font
      const missing=new Set(['\u0378','\uFFFF','\u{10FFFF}','\u{3134f}'].map(raster))
      missing.add(0)
      const suspect=chars.filter(c=>missing.has(raster(c)))
      return {font:ctx.font,suspect}
    })
  },[...chars])
  await save(out,results)
  console.log(JSON.stringify(results))
  assert.ok(Object.values(results.nodes).every(fonts=>fonts.some(f=>f.glyphCount)))
  assert.ok(results.fonts.every(f=>!f.suspect.length))
  assert.deepEqual(run.errors,[])
}finally{await run.browser.close()}

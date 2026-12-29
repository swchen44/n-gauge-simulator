import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
import {openBrowser} from './browser.mjs'
import {idOf,units,fmt} from '../src/core/bill.ts'
import {csv} from '../src/core/purchase.ts'
import {square,zone} from '../src/core/locations.ts'

// Keep one line per physical placement. Secondary materials share a host
// location. Quantities to order are pooled and rounded by Bill.csv instead.
export function positionsCSV(items,bill,width,depth,cover='回程蓋下'){
  const product=sku=>bill.rows.get(sku).product
  const positions=csv([['位置編號','品號或自製代碼','名稱','方格','區域','從左緣 mm','從後緣 mm','X mm','Y mm','Z mm','方向 °','用量','單位',cover,'車上物件','附加材料與用量'],
    ...items.map(item=>{
      const {sku,pos:[x,y,z],key,qty,materials}=item,p=product(sku)
      return [key,idOf(p),p.title[0],square(item,width,depth),zone(item,0,width,depth),
        fmt(x+width/2),fmt(z+depth/2),x,y,z,fmt((item.yaw*180/Math.PI%360+360)%360),fmt(qty),units[p.unit][0],
        Number(item.underCover),Number(item.moving),materials?.map(m=>m.sku+' × '+fmt(m.qty)+' '+units[product(m.sku).unit][0]).join(' · ')??'']
    })])
  const number=items.length
  assert.equal(new Set(items.map(i=>i.key)).size,number)
  assert.doesNotMatch(positions,/NaN|undefined/)
  return positions
}

const pageOf=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm">${body}</svg>`
export async function printGuide(title,first,second,dir){
  const html=`<!doctype html><html lang="zh-TW"><meta charset="utf-8"><title>${title}</title>
  <style>@page{size:A4 landscape;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}a{text-decoration:underline;text-decoration-color:#6fa69f}</style>
  <body>${pageOf(first)}${pageOf(second)}</body></html>`
  const {browser,page,errors}=await openBrowser(1123,794)
  try{
    await page.setContent(html)
    // Chrome otherwise expands every WebP photograph into a large
    // lossless bitmap in the PDF. Keep the plan labels and paths vector.
    await page.evaluate(async()=>{
      await document.fonts.ready
      for(const node of document.querySelectorAll('svg image')){
        const source=new Image()
        source.src=node.getAttribute('href')
        await source.decode()
        const canvas=document.createElement('canvas')
        canvas.width=source.width;canvas.height=source.height
        canvas.getContext('2d').drawImage(source,0,0)
        const jpg=canvas.toDataURL('image/jpeg',.953)
        source.src=jpg;await source.decode()
        node.setAttribute('href',jpg)
      }
      await new Promise(requestAnimationFrame)
    })
    const problems=await page.evaluate(()=>{
      const out=[]
      for(const root of document.querySelectorAll('svg')){
        const box=root.getBoundingClientRect(),labels=[...root.querySelectorAll('text')]
        for(const [i,node] of labels.entries()){
          const a=node.getBoundingClientRect()
          if(a.left<box.left||a.top<box.top||a.bottom>box.bottom||a.right>box.right)out.push(node.textContent)
          for(const second of labels.slice(i+1)){
            const b=second.getBoundingClientRect()
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3){
              out.push(node.textContent+' overlaps '+second.textContent)
            }
          }
        }
      }
      return out
    })
    if(process.argv.includes('--proof')){
      await mkdir(dir,{recursive:true})
      for(const [i,sheet] of (await page.locator('svg').all()).entries())await sheet.screenshot({path:dir+'/a4-'+(i+1)+'.jpg',quality:95})
    }
    assert.deepEqual(problems,[])
    assert.deepEqual(errors,[])
    const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true})
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,2)
    return pdf
  }finally{await browser.close()}
}

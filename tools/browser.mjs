import { chromium } from 'playwright-core'
import { mkdir,writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import {resolve} from 'node:path'

export async function openBrowser(width=1440,height=900,base=process.env.URL||'http://127.0.0.1:5180/',context={}){
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,
    args:[...(process.env.UNCAPPED?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),'--enable-gpu','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
  const session=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,acceptDownloads:true,...context})
  const page=await session.newPage()
  const errors=[],warnings=[]
  page.on('pageerror',err=>{errors.push(err.stack??err.message);console.error(err)})
  page.on('console',m=>{
    if(m.type()==='error') {errors.push(m.text());console.error(m.text().slice(0,430))}
    if(m.type()==='warning' && !warnings.includes(m.text()))warnings.push(m.text())
  })
  async function go(params=''){
    await page.goto((base.endsWith('html')?pathToFileURL(resolve(base)).href:base)+'?'+params)
    await page.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
    await frames(page,3)
    const timing=await page.evaluate(()=>{
      const t=performance.getEntriesByType('navigation')[0]
      return {toInteractive:Math.round(t.domInteractive),toLoad:Math.round(t.loadEventEnd),toScene:Math.round(performance.now())}
    })
    return timing
  }
  const info=()=>page.evaluate(()=>{
    const gl=game.stage.renderer.getContext()
    const hw=gl.getExtension('WEBGL_debug_renderer_info')
    return {browser:navigator.userAgent, gpu:hw?gl.getParameter(hw.UNMASKED_RENDERER_WEBGL):'unknown',
      viewport:[innerWidth,innerHeight],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
  })
  return {browser,page,go,info,errors,warnings}
}
export async function frames(p,n=4){
  return p.evaluate(n=>new Promise(done=>{
    const next=()=>{if(--n<=0)done();else requestAnimationFrame(next)}
    requestAnimationFrame(next)
  }),n)
}
export async function measure(p,n=180){
  return p.evaluate(async n=>{
    const r=window.game,ts=[],gaps=[]
    for(let k=0;k<=n;k++)ts.push(await new Promise(requestAnimationFrame))
    for(let i=1;i<ts.length;i++)gaps.push(ts[i]-ts[i-1])
    gaps.sort((a,b)=>a-b)
    return {fps:+(1000*n/(ts.at(-1)-ts[0])).toFixed(2),frames:n,
      p50ms:+gaps[Math.floor(n*.5)].toFixed(2),p95ms:+gaps[Math.floor(n*.95)].toFixed(2),
      over34ms:gaps.filter(x=>x>34).length,...r.stage.sceneStats}
  },n)
}
export async function save(path,object){
  await mkdir(resolve(path,'..'),{recursive:true})
  await writeFile(path,JSON.stringify(object,null,2)+'\n')
}

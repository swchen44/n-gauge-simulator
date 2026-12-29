import type {Railway} from '../../core/operation.ts'
import {tr,type Lang} from '../../i18n/index.ts'
import {relief,seaBack,seaLeft,seaRight} from './relief.ts'
import {depth,width} from './tracks.ts'
import {tidalState} from './tide.ts'

// Print and screen share the same numbering. Coordinates are taken from
// the installed detail, not from the camera looking at it.
export const coastSites=[
  {sku:'fr-nie',view:'niebuell',x:-1433,z:16},
  {sku:'fr-kl',view:'klanx',x:-1006,z:32},
  {sku:'fr-light',view:'beacon',x:629,z:-327},
  {sku:'fr-west',view:'westerland',x:1409,z:16},
  {sku:'fr-ship',view:'boat',x:210,z:607}
]

export function chartLinks(rail:Railway,lang:Lang,canvas:string){
  const sites=coastSites.map(({x,z,view,sku},i)=>{
    const name=tr(rail.layout.products.find(p=>p.sku===sku)!.title,lang)
    const pin=`<b>${i+1}</b>`
    return {
      mark:`<button type="button" data-view="${view}" aria-label="${name}" title="${name}" style="left:${50+x/width*100}%;top:${50+z/depth*100}%">${pin}</button>`,
      label:`<button type="button" data-view="${view}">${pin}${name}</button>`
    }
  })
  return `<div class="seaMap">${canvas}<div>${sites.map(s=>s.mark).join('')}</div></div>
    <div class="seaPlaces">${sites.map(s=>s.label).join('')}</div>`
}

// The same creek profile supplies the relief mesh and the diagram. Only
// sample the heights on first use, and redraw on a quarter-mm change.
function chart(){
  const scale=5,w=(seaRight-seaLeft)/scale,h=(depth/2-seaBack)/scale
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const ctx=tile.getContext('2d')!,image=ctx.createImageData(w,h)
  const elevations=Float32Array.from({length:w*h},(_,i)=>
    relief(seaLeft+(i%w+.5)*scale,seaBack+(Math.floor(i/w)+.5)*scale))
  let last=Infinity
  return (water:number)=>{
    const level=Math.round(water*4)/4
    if(level!==last){
      last=level
      for(let i=0;i<elevations.length;i++){
        const y=elevations[i],d=level-y,j=i*4
        const color=d>9?0x71b1ba:d>1.3?0x8ec6ca:d>0?0xc3dcce:
          y< -25?0xd3c5a0:y< -12?0xe8d8a9:y>0?0xb1c49c:0xd7ddc3
        image.data[j]=color>>16;image.data[j+1]=color>>8&255;image.data[j+2]=color&255;image.data[j+3]=255
      }
      ctx.putImageData(image,0,0)
    }
    return tile
  }
}
let picture:ReturnType<typeof chart>|undefined
export function drawTidalChart(g:CanvasRenderingContext2D,r:Railway){
  const tile=(picture??=chart())(tidalState(r).y)
  g.fillStyle='#d7ddc3'
  g.fillRect(-width/2,-depth/2,width,depth)
  g.drawImage(tile,seaLeft,seaBack,seaRight-seaLeft,depth/2-seaBack)
  g.fillStyle='#c1ccc0'
  g.fillRect(-1845,-depth/2,3690,depth/2+seaBack)
}

import {bridgeStart,bridgeLength,bridgeZ,step,depth,width,rear,front,katterat,depot} from './tracks.ts'
import {height,sea} from './land.ts'
import {houses} from './town.ts'

// Cached contour wash under the live routes. Sample the elevation field
// once. The overhead plan, wiring sheet and placement pins keep their own
// uncluttered backgrounds.
let wash:HTMLCanvasElement|undefined
function fjord(){
  const sheet=document.createElement('canvas')
  const n=20
  sheet.width=width/n;sheet.height=depth/n
  const g=sheet.getContext('2d')!
  for(let j=0;j<sheet.height;j++)for(let i=0;i<sheet.width;i++){
    const h=height(i*n-width*.5+n*.5,j*n-depth*.5+n*.5)
    g.fillStyle=h<=sea?'#89b7c1':h<0?'#c6d6ce':h<77?'#d9dfd4':h<151?'#cad4c8':h<229?'#b5c2b5':h<346?'#e2e6df':'#fbf9f0'
    g.fillRect(i,j,1,1)
  }
  return sheet
}
export function drawOfoten(g:CanvasRenderingContext2D,u:number){
  g.save()
  g.drawImage(wash??=fjord(),-width/2,-depth/2,width,depth)
  g.fillStyle='#adc5be'
  g.fillRect(-1930,850,926,111)
  g.fillStyle='#667b7d'
  g.fillRect(-1786,990,710,119)
  g.fillStyle='#995645'
  for(let j=0;j<6;j++)g.fillRect(-1640+j*90,1004,77,88)
  g.fillStyle='#888b83'
  g.fillRect(bridgeStart,bridgeZ-step-20,bridgeLength,step+40)
  for(const h of houses){
    g.fillStyle=h.c%2?'#b18963':'#996751'
    g.fillRect(h.x-h.w/2,h.z-h.d/2,h.w,h.d)
  }
  g.fillStyle='#903d32'
  g.fillRect(depot-164,715,328,93)
  g.fillRect(katterat-83,-980,166,82)
  g.fillStyle='#ad8b56'
  g.fillRect(406,-1141,188,124)
  g.fillStyle='#1d3737'
  g.textAlign='center'
  g.textBaseline='middle'
  g.font='bold '+Math.min(146,Math.max(72,12/u))+'px Georgia,serif'
  const label=(text:string,x:number,z:number)=>{
    g.lineWidth=2.5/u;g.strokeStyle='#f0efda'
    g.strokeText(text,x,z)
    g.fillText(text,x,z)
  }
  label('NARVIK',depot,front-258)
  label('KATTERAT',katterat+584,rear[0]-218)
  g.restore()
}

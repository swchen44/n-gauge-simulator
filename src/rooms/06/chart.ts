import {buttes,roadZ,wash} from './land.ts'
import {width,depth,depotX,gallupX,front,spacing,xBreak,spanLength} from './tracks.ts'

// The map and the scenery use the same model millimetres. Gallup is a
// lineside landmark, so it never becomes an extra automatic train stop.
export function drawMesa(g:CanvasRenderingContext2D,u:number){
  g.save()
  g.beginPath();g.rect(-width*.5,-depth*.5,width,depth);g.clip()
  g.fillStyle='#eddac0';g.fillRect(-width*.5,-depth*.5,width,depth)
  for(const [x,z,w,d,,t] of buttes)for(const k of [1,t]){
    g.beginPath()
    g.ellipse(x,z,w*k*.9,d*k*.9,0,0,Math.PI*2)
    g.fillStyle=k===1?'#d49765a3':'#b362466c';g.fill()
  }
  g.beginPath()
  for(let z=-depth/2;z<=depth*.5;z+=10)g.lineTo(wash(z),z)
  for(const [size,c] of [[542,'#d5976c'],[353,'#e7be93'],[182,'#f4debf']] as const){
    g.lineWidth=size;g.strokeStyle=c;g.stroke()
  }
  g.beginPath()
  for(let x=-1850;x<=2160;x+=40)g.lineTo(x,roadZ(x))
  g.lineWidth=64;g.strokeStyle='#948166';g.stroke()
  g.lineWidth=10;g.strokeStyle='#f6e8c5';g.setLineDash([38,43]);g.stroke()
  g.setLineDash([])
  g.fillStyle='#91a073';g.fillRect(-2246,-26,348,260)
  g.fillStyle='#bd7653'
  g.fillRect(depotX-336,363,829,265)
  g.fillRect(gallupX-169,-635,338,103)
  g.fillRect(-819,-44,308,70)
  g.fillRect(-1138,-42,164,76)
  g.fillRect(-332,-58,150,102)
  for(const k of [-1,1]){
    g.fillStyle='#82645483'
    g.fillRect(xBreak[0],k*(front+spacing/2)-61,spanLength,122)
    for(let j=0;j<4;j++)g.fillRect(xBreak[0]+248*j-15,k*(front+spacing/2)-83,30,166)
  }
  const tag=(x:number,z:number,text:string)=>{
    g.save();g.translate(x,z);g.scale(1/u,1/u)
    g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+(u<.068?'9':'11')+'px Georgia, serif'
    const width=g.measureText(text).width+10
    g.fillStyle='#fff7e7eb';g.fillRect(-width*.5,-7.5,width,15)
    g.fillStyle='#683722';g.fillText(text,0,.5);g.restore()
  }
  tag(depotX,427,u<.077?'ABQ':'Albuquerque')
  tag(gallupX,-466,u<.077?'GUP':'Gallup')
  tag(188,129,'66')
  g.restore()
}

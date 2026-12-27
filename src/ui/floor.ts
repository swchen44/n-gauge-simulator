import type {Layout} from '../core/types.ts'
import {spaceCheck,type Space} from '../core/space.ts'

// Use the same straight-down room photograph as the parts guide. There is
// no extra renderer, perspective distortion or dependency on WebGL here.
const green='#163f36',brass='#af7939',red='#a63821',ochre='#985400'
export const measure=(n:number)=>String(Math.round(n*100)/100)

export function floorView(room:Layout,p:Space,w:number,h:number){
  const {width,depth}=spaceCheck(room,p)
  const left=Math.min(p.x-width/2,0),right=Math.max(p.x+width/2,p.width)
  const top=Math.min(p.z-depth/2,0),bottom=Math.max(p.z+depth/2,p.depth)
  const u=Math.min(Math.max(60,w-118)/(right-left),Math.max(40,h-63)/(bottom-top))
  return {x:(w-(right+left)*u)/2,y:(h-(bottom+top)*u)/2,u}
}
export type View=ReturnType<typeof floorView>
export function drawFloor(g:CanvasRenderingContext2D,w:number,h:number,room:Layout,p:Space,photo:HTMLImageElement,
  view=floorView(room,p,w,h)){
  const {width,depth,gaps,overlap}=spaceCheck(room,p)
  const {x,y,u}=view,[a,,b]=room.table
  const midX=x+p.x*u,midY=y+p.z*u,tw=width*u,td=depth*u
  const end=x+p.width*u,endY=y+p.depth*u,right=end-p.reserve*u
  const l=midX-tw/2,t=midY-td/2,r=l+tw,d=t+td
  g.save()
  g.fillStyle='#ebe9de';g.fillRect(0,0,w,h)
  g.fillStyle='#fffcf1';g.fillRect(x,y,end-x,endY-y)
  // Choose a 1, 2, 5 step so the grid remains legible in a large room.
  const step=10**Math.floor(Math.log10(37/u))
  const grid=step*([1,2,5,10].find(k=>step*k*u>=37)??10)*u
  g.strokeStyle='#dcd9ca';g.lineWidth=.7
  g.beginPath()
  for(let i=x+grid;i<end;i+=grid){g.moveTo(i,y);g.lineTo(i,endY)}
  for(let i=y+grid;i<endY;i+=grid){g.moveTo(x,i);g.lineTo(end,i)}
  g.stroke()
  if(p.reserve){
    g.save()
    g.beginPath();g.rect(right,y,end-right,endY-y);g.clip()
    g.fillStyle='#ecdfc4';g.fillRect(right,y,end-right,endY-y)
    g.beginPath();g.strokeStyle='#bc944f';g.lineWidth=1
    for(let j=y-(end-right);j<endY;j+=8){
      g.moveTo(right,j+end-right);g.lineTo(end,j)
    }
    g.stroke();g.restore()
  }
  g.strokeStyle='#3c5147';g.lineWidth=2.2;g.strokeRect(x,y,end-x,endY-y)
  if(p.aisle){
    const q=p.aisle*u
    g.beginPath();g.rect(x,y,right-x,endY-y)
    if(2*q<Math.min(right-x,endY-y))g.rect(x+q,y+q,right-x-2*q,endY-y-2*q)
    g.fillStyle='#86b19c46';g.fill('evenodd')
  }
  g.save()
  g.translate(midX,midY);g.rotate(p.turn*Math.PI/2)
  const A=a*u,B=b*u
  g.beginPath()
  if(room.outline){
    room.outline.forEach(([px,pz],i)=>i?g.lineTo(px*u,pz*u):g.moveTo(px*u,pz*u))
    g.closePath()
  }else g.rect(-A/2,-B/2,A,B)
  g.shadowOffsetY=2;g.shadowBlur=6;g.shadowColor='#163f3644'
  g.fillStyle='#788969';g.fill();g.shadowColor='transparent'
  g.save();g.clip()
  if(photo.naturalWidth)g.drawImage(photo,-A/2,-B/2,A,B)
  g.restore()
  g.lineWidth=1.6;g.strokeStyle=green;g.stroke()
  g.fillStyle=brass;g.beginPath()
  g.moveTo(-6,B/2+1);g.lineTo(0,B/2-7);g.lineTo(6,B/2+1);g.fill()
  g.restore()
  // Retain the rectangular envelope, including the reserved strip at the
  // front of the scalloped base. Hatch any overhang outside usable space.
  if(overlap){
    g.save()
    g.beginPath();g.rect(l,t,tw,td);g.clip()
    g.beginPath();g.rect(l,t,tw,td);g.rect(x,y,right-x,endY-y)
    g.fillStyle='#db321988';g.fill('evenodd');g.restore()
  }
  g.strokeStyle=overlap?red:green;g.lineWidth=1.4;g.setLineDash([4,3])
  g.strokeRect(l,t,tw,td);g.setLineDash([])
  // Show signed gaps in the margin outside the room, so that even an
  // overlap or a zero-width aisle has an unobstructed measurement.
  const horizontal=Math.max(12,Math.min(h-12,midY))
  const vertical=Math.max(35,Math.min(w-35,midX))
  const label=(q:number,px:number,py:number,x1:number,y1:number,x2:number,y2:number)=>{
    const color=q<0?red:q<p.aisle?ochre:green
    const dx=x1===x2?4:0,dy=x1===x2?0:4
    g.strokeStyle=color;g.lineWidth=1.37
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2)
    g.moveTo(x1-dx,y1-dy);g.lineTo(x1+dx,y1+dy)
    g.moveTo(x2-dx,y2-dy);g.lineTo(x2+dx,y2+dy);g.stroke()
    g.textBaseline='middle';g.textAlign='center'
    const text=measure(q),size=h<270?12:14
    g.font='600 '+size+'px system-ui, sans-serif'
    const box=Math.min(g.measureText(text).width+13,54)
    g.fillStyle=color;g.beginPath();g.roundRect(px-box/2,py-11,box,22,5);g.fill()
    g.fillStyle='#fffbed';g.fillText(text,px,py+.5,box-8)
  }
  label(gaps.left,Math.min(x,l)-30,horizontal,x,midY,l,midY)
  label(gaps.right,Math.max(end,r)+30,horizontal,r,midY,right,midY)
  label(gaps.back,vertical,Math.min(y,t)-16,midX,y,midX,t)
  label(gaps.front,vertical,Math.max(endY,d)+16,midX,d,midX,endY)
  g.restore()
}

import { carName,tr } from '../i18n/index.ts'
import type { Lang } from './bill.ts'
import type { Installation,Shot } from './types.ts'

export type Pin={x:number,y:number,index:number}
export type GroupPin=Pin & {members:number[]}

// The switchboard and the horizontal runs are below the lowest girder.
// A terminal joiner remains located at the rails on the upper side.
export function belowDeck(p:Installation){
  return p.pos[1]<-258&&p.sku!=='shell'
}

/** Cluster in display pixels, never in track millimetres. The marker stays on
 * a real object, and the selected object gets first choice of a touch target. */
export function groupPins(points:Pin[],spacing:number):GroupPin[]{
  const groups:GroupPin[]=[]
  const buckets=new Map<number,GroupPin>()
  for(const pin of points){
    const {x,y,index}=pin
    const column=Math.floor(x/spacing),row=Math.floor(y/spacing)
    let nearest:GroupPin|undefined,best=Infinity
    for(let i=column-1;i<=column+1;i++)for(let j=row-1;j<=row+1;j++){
      const other=buckets.get(i+j*65536)
      if(!other)continue
      const dx=Math.abs(other.x-x),dy=Math.abs(other.y-y)
      const d=dx*dx+dy*dy
      if(dx<spacing&&dy<spacing&&d<best){best=d;nearest=other}
    }
    if(nearest)nearest.members.push(index)
    else{
      const group={...pin,members:[index]}
      buckets.set(column+row*65536,group)
      groups.push(group)
    }
  }
  return groups
}

export function bounds(list:Installation[]){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y0=Infinity,y1=-Infinity
  for(const p of list){
    const [x,y,z]=p.pos
    x0=Math.min(x0,x);x1=Math.max(x1,x)
    z0=Math.min(z0,z);z1=Math.max(z1,z)
    y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  return {x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,
    w:Math.max(155,x1-x0+80),d:Math.max(98,z1-z0+76)}
}

// A numbered 10 by 5 grid with 500 mm cells for this table. Rows advance
// from the back edge towards the operator, irrespective of camera direction.
export function square(p:Installation,width=5000,depth=2500){
  const address=(v:number,length:number)=>Math.max(0,Math.min(Math.ceil(length/500)-1,Math.floor((v+length/2)/500)))
  return String.fromCharCode(65+address(p.pos[0],width))+String(1+address(p.pos[2],depth))
}
export function squares(places:Installation[],width=5000,depth=2500){
  const cells=new Map<string,number[]>()
  for(const [i,item] of places.entries()){
    const name=square(item,width,depth)
    if(!cells.has(name))cells.set(name,[])
    cells.get(name)!.push(i)
  }
  return cells
}
export function zone(p:Installation & {example?:Shot},l:Lang){
  if(p.example)return tr(p.example.name,l)
  if(p.moving){
    const car=Number(p.key.split('-').at(-1))+1
    return p.key.split('-')[0]+(l===0?' 線 · ':l===3?' 线 · ':' · ')+carName(car,l)
  }
  const [x,y,z]=p.pos
  if(p.sku==='timber'||p.sku==='ground'||p.sku==='shell')return tr(['全桌範圍','Whole layout'],l)
  if(p.underCover)return tr(['隧道內','Tunnel'],l)
  if(y< -140)return tr(['桌下','Under table'],l)
  if(/^[AB]s-/.test(p.key))return p.key[0]+tr([' 線側線',' siding'],l)
  if(x< -1740&&Math.abs(z)<480)return tr(['溪谷','Valley'],l)
  if(x>1740&&Math.abs(z)<580)return tr(['山洞一帶','Mountain'],l)
  if(x< -1490)return tr(['溪谷側','Valley side'],l)
  if(x>1490)return tr(['山洞側','Mountain side'],l)
  if(z>810&&Math.abs(x)<760)return tr(['水瀨川站','Minasegawa'],l)
  if(z>820&&x< -760)return tr(['平交道側','Crossing side'],l)
  if(z>840)return tr(['站前道岔側','Turnout side'],l)
  if(z>535)return tr(['山城街區','Town'],l)
  if(z>360&&x>0&&x<830)return tr(['杉峠站一帶','Sugitōge'],l)
  if(z>0)return tr(['山線沿線','Upper line'],l)
  if(z< -865)return tr(['田野側','Field side'],l)
  return tr(['梯田一帶','Terraces'],l)
}

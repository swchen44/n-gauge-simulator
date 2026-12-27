import type {Layout} from './types.ts'

// Plan in millimetres, looking down. X points right and Z down the page.
// Keep the rectangular blank as the measured envelope even for a cut-away
// front. The Alpine control shelf and the drawer pull sit within that blank.
export type Space={
  width:number,depth:number,reserve:number,aisle:number,
  x:number,z:number,turn:number
}
type Table=Pick<Layout,'table'>
export function roomSpace(room:Pick<Layout,'room'|'rightReserve'>):Space{
  const [width,,depth]=room.room
  return {width,depth,reserve:room.rightReserve??0,aisle:0,x:width/2,z:depth/2,turn:0}
}
export function centered(p:Space):Space{
  return {...p,x:(p.width-p.reserve)/2,z:p.depth/2}
}
export function spaceCheck(room:Table,p:Space){
  const [w,,d]=room.table,side=p.turn%2!==0
  const width=side?d:w,depth=side?w:d
  const left=p.x-width/2,right=p.width-p.reserve-p.x-width/2
  const back=p.z-depth/2,front=p.depth-p.z-depth/2
  const gaps={left,right,back,front}
  const least=Math.min(left,right,back,front)
  const needed=[width+p.reserve+2*p.aisle,depth+2*p.aisle]
  return {width,depth,gaps,least,needed,overlap:least<0,short:least<p.aisle}
}
export function validSpace(p:Space){
  return Number.isFinite(p.width)&&Number.isFinite(p.depth)&&Number.isFinite(p.reserve)&&
    Number.isFinite(p.aisle)&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isInteger(p.turn)&&
    p.width>0&&p.depth>0&&p.reserve>=0&&p.reserve<p.width&&p.aisle>=0&&p.turn>=0&&p.turn<=3
}
export function placed(p:Space,room:Table,left:number,back:number){
  const {width,depth}=spaceCheck(room,p)
  return {...p,x:left+width/2,z:back+depth/2}
}

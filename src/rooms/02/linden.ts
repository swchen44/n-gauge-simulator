import type {Product} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'

// The section is given as face thickness × width, in millimetres.
// These are shop article numbers. A single stick, not a ten-stick price tier,
// is one unit of purchase. Only the timber of the three trestles uses these.
export const linden={
  '322-3102':[1,2],
  '322-3151':[1.5,1.5],
  '322-3152':[1.5,2],
  '322-3204':[2,4],
  '322-3250':[2.5,2.5],
  '322-3303':[3,3]
} as const
export type Board=keyof typeof linden
export const lindenLength=1000,trim=.5,blade=.5
const names:Record<Board,Bilingual>={
  '322-3102':['椴木條・橫斜撐與步道','Limewood · bent braces and walkway'],
  '322-3151':['椴木條・側斜撐與繫條','Limewood · wall braces and ties'],
  '322-3152':['椴木條・側梁','Limewood · girts'],
  '322-3204':['椴木條・軌下縱梁','Limewood · stringers'],
  '322-3250':['椴木條・排架立柱','Limewood · trestle posts'],
  '322-3303':['椴木條・頂梁與底梁','Limewood · caps and sills']
}
const shop='https://www.architekturbedarf.de/holz/lindenleisten/'
export const boards=Object.keys(linden) as Board[]
export const limewood:Product[]=boards.map(sku=>{
  const [a,b]=linden[sku]
  const url=shop+'lindenleiste-'+(a*10)+'-x-'+(b*10)+'-mm'
  return {sku,cat:'bridge',maker:'architekturbedarf.de',title:names[sku],unit:'m',region:'DE',
    pack:lindenLength/1000,size:`${a} × ${b} × ${lindenLength} mm`,
    ja:`Lindenleiste ${a.toFixed(1)} x ${b.toFixed(1)} mm`.replaceAll('.',','),
    source:url,outlet:url,availability:'listed',checked:'2026-12-27',estimated:true,
    contents:['每支長 1 公尺。庫存僅填完整木條。','One metre per stick. Enter only full sticks as stock.'],
    note:['三座木棧橋共用。每段兩端各留 0.5 mm，向上取至半毫米，再加 0.5 mm 鋸耗。先試裝，餘料依支分開。','Shared by three trestles. Add 0.5 mm at each end, round up to the next 0.5 mm and add 0.5 mm for the saw. Dry-fit first. Keep offcuts separate.']}
})

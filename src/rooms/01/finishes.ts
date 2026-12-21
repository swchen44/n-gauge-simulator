import type { Bilingual,V3 } from '../../core/geometry.ts'
import type { Shot,Installation } from '../../core/types.ts'
import type { Row } from '../../core/bill.ts'

// The terrain is measured once, across its folded surface. These are lens
// targets on that surface. They have no charge, SKU or registry ID of their own.
const site=(name:Bilingual,eye:V3,target:V3,aperture=.12,fov=31,cutaway=false):Shot=>
  ({id:'inspect',name,eye,target,fov,aperture,cutaway})
const lawn=site(['杉峠站後的草坪','Grass behind Sugitōge'],[63,98,426],[128,68.76,390])
const farm=site(['農舍前庭的樹下','Farmhouse garden'],[-241,119,-654],[-188,69.7,-691])
const path=site(['紀念步道旁的草叢','Grass beside the railway walk'],[438,13,1153],[422,2.5,1137],.061)
const west=site(['溪谷側的軌肩','Valley approach by the mast'],[-763,2,1033],[-749,-6.6,1024.7],.018)
const east=site(['山洞側的軌肩','Trackside near the mountain'],[850,1,1035],[865,-6.5,1024],.027)
const bend=site(['西側彎道的草帶','Between the western curves'],[-2387,116,-368],[-2329,-7.3,-446],.27)
const woods=site(['山腳的林地','Woodland below the ridge'],[1472,173,848],[1570,21.04,709],.44)
const bridge=site(['朱橋下的河岸','Bank beneath the truss'],[-2214,41,273],[-2140,14.26,126],.39)
const terrace=site(['溫室旁的梯田','Terraces and greenhouses'],[846,244,-926],[674,70.7,-667],.65)
const cutting=site(['掀開山蓋看隧道','Tunnel with the lid lifted'],[2698,925,-62],[2217,25,-77],.22,44,true)
const eastLine=site(['東北彎道的草帶','Grassy verge on the NE curve'],[1903,83,-1000],[1741,-7.3,-974],.31)
const views=new Map<string,Shot[]>([
  ['T1345',[lawn,bend,eastLine]],
  ['24-410',[path,west,east]],
  ['24-383',[farm,woods,bridge]],
  ['ground',[terrace,bridge,woods]],
  ['foam',[cutting,terrace,bridge]]
])

export function samples(sku:string){return views.get(sku)}
export type Example=Installation & {example?:Shot}
export function sampleMap(row:Row):Row|undefined{
  const shots=samples(row.product.sku),host=row.locations[0]
  if(!shots||row.locations.length!==1||host.sku!=='ground')return
  const locations=shots.map((example):Example=>({
    ...host,pos:example.target,example,qty:0,materials:undefined
  }))
  return {...row,locations}
}

import type {Piece} from '../core/geometry.ts'

// KATO's S62B-A lists the rail length. KATO compares its full footprint
// to S45 + S50B-C. Reserve that much room beyond the rail terminus.
export const bufferAllowance=33

// Counted on overhead product views including the end half-sleepers.
// The road slab and facing-point assembly have their own detailing.
// Girders, turnout and truss pitches remain visual approximations only.
const patterns:Record<string,number>={
  '20-000':50,'20-010':38,'20-020':26,'20-040':13,'20-046':13,
  '20-121':17,'20-120':50,'20-140':39,'20-150':38,'20-202':38,
  '20-461':30,'20-430':54
}
export function sleepers(p:Piece) {
  const count=patterns[p.sku]??Math.round(p.length/5.026)
  const margin=p.name==='truss'||p.name?.startsWith('girder')?1.626:.855
  const pitch=(p.length-2*margin)/(count-1)
  const centre=(i:number)=>margin+i*pitch
  return {count,pitch,centre}
}

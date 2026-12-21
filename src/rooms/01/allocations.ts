import type { Installation, Stock } from '../../core/types.ts'
import type { Bilingual } from '../../core/geometry.ts'

// Vehicle indices follow the physical order from the nominal A end,
// independent of the current direction of travel.
export function carParts(model:Stock,i:number) {
  const v=model.vehicles?.[i],sku=v?.sku??model.sku
  const length=model.lengths[i],width=v?.width??model.width
  const qty=v?.packUnits??1
  const note:Bilingual=[model.title[0]+' · 第 '+(i+1)+' 車　'+(v?.code??'')+'　'+model.detail[0],
    model.title[1]+' · Car '+(i+1)+'  '+(v?.code??'')+'  '+model.detail[1]]
  const materials=v?.materials?.map(item=>({...item}))??[]
  return {sku,length,width,qty,note,materials}
}
// Individually installed figures in the two local sets. These remain
// independent part IDs so a rider can be selected through the glazing.
export function passengers(model:Stock,i:number) {
  return model.id==='383'?[5,4,7,3,5,6][i]:model.id==='313'?[5,7][i]:0
}
// Only count the KATO lights where a matching fitting is documented.
// Car-to-car wiring and the other manufacturers' decoders are not assumed.
const clearLED=new Set(['10-1781','10-1928','10-2077','10-2087','10-1969','10-896S','10-897','10-1237'])
export function lighting(parts:Installation[]){
  const compatible=parts.filter(part=>clearLED.has(part.sku))
  const packed=6*Math.floor(compatible.length/6)
  for(const [i,part] of compatible.entries()){
    const other=(part.materials??[]).filter(s=>s.sku!=='11-212'&&s.sku!=='11-211')
    part.materials=[...other,{sku:i<packed?'11-212':'11-211',qty:1}]
  }
}

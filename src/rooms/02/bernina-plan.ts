// Approximate pattern for the historic motor car. Dimensions describe the
// scratch-built N model, not a BEMO model (that product is H0m).
export const yellowHistory='https://www.bemo-modellbahn.de/produkt/rhb-abe-4-4-30-nostalgietriebwagen/'
export const yellowPhoto='https://bahnbilder.ch/37513'
export const openPlatform='https://www.berninabahn.ch/rollmaterial-berninabahn/c4-151-152/'
// Inspired by the early 3 + frosted pane + 4 arrangement, adjusted to
// the shorter body and wooden seating of our own yellow trailer.
export const trailerRows=[-28.661,-19.856,-11.051,4.951,12.971,20.991,29.011]
export const trailerWindows=trailerRows.map(x=>({x,w:x<0?7.655:6.923}))
trailerWindows.splice(3,0,{x:-2.717,w:4.458})
export const berninaBow=24.24
export const drivingSeat:[number,number,number]=[36.833,17.557,4.362]
export const berninaRows=[-25.76,-17.18,-8.61,-.03,18.767,27.576]
export const endWalls=[-30.437,32.329] as const
// The small pane by the vent and the narrow drop light on the other
// side are not mirrored. The full-width passenger windows stay paired.
export function berninaWindows(s:number){
  const wide=berninaRows.map(x=>({x,w:x>0?7.601:7.466}))
  if(s>0)return wide
  return [...wide.slice(0,3),{x:-1.651,w:3.884},{x:11.503,w:3.661},...wide.slice(4)]
}

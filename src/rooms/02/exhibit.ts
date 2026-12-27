import {PI} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {parkedEngine} from './crocodile.ts'
import {greenCars} from './ew1.ts'
import {wheel} from './heidi.ts'
import {swiss} from './stock.ts'

const ends=[-1,1],iron=0x31302d,brass=0xc69c50,walnut=0x573626,web=0x795139

// The display is an enlarged, unpowered wall ornament. It opens the
// corresponding book page but never counts towards active N rolling stock.
function replica(g:Shop){
  const m=swiss.find(m=>m.id==='CROC')!
  let lead=m.lengths.reduce((s,x)=>s+x,0)*.5
  for(const [i,v] of m.vehicles!.entries()){
    g.at([lead-v.length*.5,0,0],0,()=>{
      if(!i)parkedEngine(g)
      else{
        greenCars(g,m,i)
        for(const t of ends)g.at([t*v.pivot*.5,0,0],0,()=>{
          g.box(0,4.33,0,v.wheelbase+2.5,3.08,7.9,iron,M.zinc)
          for(const s of ends){
            g.at([s*v.wheelbase*.5,2.93,0],0,()=>wheel(g,2.93,false))
            g.box(0,3.08,s*6.64,v.wheelbase+2.49,1.67,.8,iron,M.zinc)
            g.box(0,3.72,s*6.76,6.83,2.47,1.02,0x3e3c37,M.zinc)
            for(const d of ends){
              const x=d*v.wheelbase*.5
              g.cyl(x,2.95,s*7.12,1.51,.48,0x605b4d,M.steel,[PI/2,0,0])
              g.box(x,4.75,s*6.56,4.08,.79,.96,iron,M.zinc)
            }
          }
        })
      }
      if(i+1<m.lengths.length)g.box(-v.length*.5,5.12,0,7.21,1.72,2.74,iron,M.zinc)
    })
    lead-=v.length
  }
}

export function wallExhibit(g:Shop,wallZ:number){
  const x=-1178,y=318,z=72,size=1.72
  // All wall geometry is in a translated, culled group. Catalogue
  // positions live in the same world space as the track and scenery.
  const exhibit=g.catalog.add('case-415',[x,y-32,z+wallZ],[1040,198,134],1,0,undefined,'exhibit-415')
  exhibit.exhibit=59
  g.use(exhibit,()=>g.at([x,y,z],0,()=>{
    for(const t of ends){
      g.box(t*481,-69,-61,36,143,18,walnut,M.veneer)
      g.beam([t*481,-125,-57],[t*481,-21,40],11,walnut,M.veneer,18)
      g.box(t*481,-32,-5,31,26,126,walnut,M.veneer)
      g.box(0,-15,t*49,1028,16,10,walnut,M.veneer)
      g.box(0,-13,t*53,1026,2.4,3.8,brass,M.zinc)
      g.box(0,-117,t*41,996,11,11,walnut,M.veneer)
      g.box(0,-109,t*41,984,5,8,web,M.veneer)
      for(let i=-8;i<=8;i++){
        const x=i*60
        g.box(x,-65,t*40,7,93,8,web,M.veneer)
        if(i<8)for(const d of ends){
          const a=t*40+d*4.62
          g.beam([x+2,-65+d*42,a],[x+58,-65-d*42,a],5.88,web,M.veneer,4.2)
        }
        g.box(x,-65,t*46,10,14,2.24,iron,M.zinc)
        for(const s of ends)g.cyl(x,-65+s*4,t*48,2.9,1.4,brass,M.zinc,[PI/2,0,0])
      }
      g.box(0,-1.84,t*4.78*size,1014,3.68,1.39,0x9b8467,M.steel)
    }
    g.box(0,-16,-5,1040,13.1,124,0x4d3125,M.veneer)
    for(let j=-60;j<=60;j++){
      g.box(j*8.34,-6.74,0,3.86,6.12,37,tint(web,.94+.06*Math.sin(j*4.17)),M.wood)
      for(const s of ends)g.box(j*8.34,-3.47,s*4.78*size,3.15,1.31,5,iron,M.zinc)
    }
    g.box(0,-65,50,236,61,8,walnut,M.veneer)
    g.box(0,-65,56,227,52,5,brass,M.steel)
    g.sign(0,-65,59,219,45,'RhB   ·   Ge 6/6 I   415',{bg:'#1c2826',ink:'#e9c17c',font:'Georgia,serif',
      secondary:'S L M    ·    W I N T E R T H U R    1 9 2 9',size:112})
    g.scale(size,size,size,()=>replica(g))
  }))
}

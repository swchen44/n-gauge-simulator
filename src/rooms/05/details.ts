import * as T from 'three'
import {PI,type V3} from '../../core/geometry.ts'
import {M} from '../../render/workshop.ts'
import type {Update} from '../../render/rails.ts'
import {circuits,world,depth} from './tracks.ts'
import {Builder,ink,black,brick,green,brass,stone,cream,slate,ash,houseRoof,person,lamp} from './builder.ts'

const iron=0x2b2827,plank=0x90613a
function luggage(g:Builder,k:number){
  const paint=[0x8b442d,0x685b47,0x31423a,0x753627][k%4]
  g.tag('goods',[0,7,0],[44,14,18.6])
  g.box(0,6.2,0,40,1.45,17.6,iron)
  g.box(0,7.3,0,39,.9,16,plank,0,M.wood)
  for(const s of [-1,1]){
    g.box(0,4.9,s*6.7,40,1.95,1.1,iron)
    g.box(s*19.45,10,0,1,6,18,paint,0,M.wood)
    g.box(s*19.45,5.6,0,1.2,2.3,18,black)
    g.rod([s*11,3.1,4.66],[s*11,3.1,-4.66],1.24,iron)
    for(const p of [-1,1]){
      const x=p*11
      g.cyl(x,3.1,s*4.5,6.2,1.32,iron,[PI/2,0,0],'metal')
      g.cyl(x,3.1,s*5.2,4.88,.15,ash,[PI/2,0,0])
      g.cyl(x,3.1,s*6.9,2.61,1.24,black,[PI/2,0,0])
      g.box(x,4.21,s*7.65,7.1,.6,1.4,iron)
      g.rod([s*19.1,5.8,p*5.35],[s*21.5,5.8,p*5.35],1.33,iron)
      g.cyl(s*21.56,5.8,p*5.35,2.26,.67,ash,[0,0,PI/2])
    }
    for(let i=0;i<5;i++)g.box(0,7.65+i*1.21,s*8.6,40,1.14,1.1,paint,0,M.wood)
    for(const x of [-19.3,-7,7,19.3]){
      g.box(x,9.8,s*9.05,1,6.59,.44,iron)
      for(const y of [7.8,12.1])g.orb(x,y,s*9.24,.46,brass)
    }
    g.at(0,10,s*9.23,s>0?0:PI,()=>g.enamel(0,0,0,10,3.7,'B  &  T','#443126'))
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*11,h=4+(k+i)%4
    g.box(x,7.7+h/2,0,10,h,13,i%2?0xbb8f5c:0xb88450,0,M.wood)
    for(const s of [-1,1])g.box(x+s*3.24,7.7+h,0,.47,.23,13,iron)
  }
}

function semaphores(g:Builder,updates:Update[]){
  for(const c of circuits)for(const {s,dir,side,id} of c.signals!){
    // Face the approaching driver and swing away from both running lines.
    const x=s+525,z=c.path.at(s).z+depth/2+side*22
    g.at(x,64,z,dir*PI/2,()=>{
      const part=g.tag('signal',[0,21.5,0],[27,43,9])
      g.box(0,-3.74,0,7.1,7.64,7.1,stone,0,'ashlar')
      g.box(0,2,0,6,4,6,iron)
      g.box(0,21,0,2.24,38,2.23,cream)
      g.box(0,9,0,2.45,11,2.45,iron)
      g.orb(0,41,0,2.8,brass,'metal')
      g.box(0,32,-1.1,7,.62,5,iron)
      for(const dx of [-1.31,1.31])g.rod([dx,0,-4],[dx,35,-2.6],.35,ash)
      for(let i=1;i<=15;i++)g.box(0,2.12*i,-4+.084*i,2.7,.39,.4,iron)
      g.enamel(0,17,1.15,4.5,3,id,'#242522')
      // British lower-quadrant semaphore with a fixed pivot and a lit spectacle.
      const arm=new T.Group(),h=new Builder(g.stage,arm,part,true)
      arm.position.set(...world(x,100,z))
      arm.rotation.y=-dir*PI/2
      g.stage.sceneryMotion.add(arm)
      h.box(-6,0,1.8,14,3.7,.54,0xc7231b)
      h.box(-9,0,1.82,2.1,3.7,.69,cream)
      h.cyl(1.27,0,1.81,5.3,1.12,iron,[PI/2,0,0])
      h.orb(0,0,2.5,.91,brass)
      h.finish()
      const lenses=[0xd72c13,0x19cc79].map(color=>{
        const obj=new T.Group(),lens=new Builder(g.stage,obj,part,true)
        lens.orb(1.5,0,2.38,2.6,color,M.lamp)
        lens.finish()
        arm.add(obj)
        return obj
      })
      let angle=0
      updates.push((rail,dt)=>{
        const clear=rail.aspect(c,s,dir)!=='red'
        const dest=clear?PI*.245:0
        angle=dt<=0?dest:T.MathUtils.damp(angle,dest,12,dt)
        arm.rotation.z=angle
        arm.visible=g.stage.sceneryLids.visible
        lenses[0].visible=!clear
        lenses[1].visible=clear
      })
    })
  }
}

function warehouse(g:Builder,k:number){
  const h=k%3?69:88,c=[brick,0x9e673c,0x823d2e,0xbd8554][k%4]
  g.tag('wharf',[0,h*.51+7,4],[98,h+24,69])
  g.box(0,h/2,0,96,h,47,c,0,'brick')
  g.box(0,2.2,0,97,4,49,stone,0,'ashlar')
  houseRoof(g,0,h,0,95,48,13,slate)
  for(let i=0;i<2;i++)g.at(0,0,0,PI*i,()=>{
    for(let j=0;j<Math.floor(h/19);j++){
      const y=12+j*19
      for(const x of [-34,-19,19,34]){
        g.box(x,y,23.8,10,13,.92,iron)
        g.box(x,y,24.3,8.7,11.5,.25,0x805d40,0,M.window)
        g.box(x,y,24.6,.64,12,.42,black)
        for(const s of [-1,1])g.box(x,y+s*2.1,24.63,10,.73,.36,black)
        g.box(x,y-6.6,24.26,11,1,2,stone)
        g.box(x,y+7.2,24.15,12,1.7,1.6,stone)
      }
      for(const s of [-1,1]){
        g.box(s*7,y-1.6,24.32,7,16.5,1.6,green,0,M.wood)
        g.rod([s*3.9,y-9,25.33],[s*10.3,y+6,25.33],1.3,ink)
      }
      g.box(0,y-1.5,23.79,19,17,.5,0x241f1d)
      g.box(0,y-9.87,24,22,1.1,3,stone)
    }
    for(const x of [-46,-12,12,46]){
      g.box(x,h*.5,24.43,3.3,h,2.4,c,0,'brick')
      g.box(x,h-1,24.43,4.5,3.3,3.3,stone)
    }
    g.box(0,h-1,23.6,88,2.28,3.5,stone)
    if(i)return
    g.box(0,h+1,30,2.12,2.48,16.42,iron)
    g.rod([0,h-10,25],[0,h+1,35],1.57,iron)
    g.cyl(0,h*.64,37,.46,h*.73,black)
    g.orb(0,h*.27,37,1.55,brass)
    g.enamel(0,h-6.4,25.8,71,7,['EASTERN   TEA   CO.','BOND   STORES','ATLAS   &   SONS'][k%3],'#3e3027')
  })
  for(const u of [-24,19]){
    for(let j=0;j<3;j++){
      const x=u+j*6.31,z=31+(k+j)%2*4
      if(j===0){
        g.cyl(x,3.7,z,6.7,7.4,plank,0,M.wood)
        for(const y of [1.4,5.8])g.cyl(x,y,z,6.91,.87,iron)
      }else{
        g.box(x,3,z,6,6,6,0xb18758,0,M.wood)
        for(const s of [-1,1])g.box(x+s*1.94,3,z,.4,6.11,6.11,ash)
      }
    }
  }
  person(g,4,0,36,ink,k*.7)
}

function jetty(g:Builder){
  g.at(4283,0,1801,0,()=>{
    g.tag('pier',[0,20,0],[113,88,153])
    for(let i=0;i<31;i++){
      const z=-79+i*2.06,y=69.64-i*2.383
      g.box(0,y,z,24,2.47,2.67,0xad8051,0,M.wood)
    }
    for(const s of [-1,1]){
      g.rod([s*11,67,-80],[s*11,-5,-14],3.68,plank,M.wood)
      g.rod([s*11,78,-80],[s*11,5,-16],1.35,plank,M.wood)
      for(let i=0;i<=5;i++)g.cyl(s*11,73-i*14.49,-79+i*12.61,1.55,13.3,plank,0,M.wood)
    }
    for(let i=0;i<=32;i++){
      g.box(0,-3.55,-16+i*2.57,i<26?24:74,1.34,2.43,i%2?0x916744:0x956b48,0,M.wood)
    }
    for(const s of [-1,1]){
      g.box(s*10,-5.34,24,2,3.1,85,plank,0,M.wood)
      for(let j=0;j<5;j++){
        const z=-13+j*19
        g.cyl(s*11,-6,z,3.76,19,plank,0,M.wood)
        g.cyl(s*11,3,z,3.96,2.1,cream)
      }
      for(const z of [52,63]){
        g.box(0,-5.34,z,74,2.8,2,plank,0,M.wood)
        g.cyl(s*34,-6,z,4,21,plank,0,M.wood)
      }
      g.at(s*24,-14,14,s*.08,()=>{
        const point=(q:number,t:number):V3=>[t*(6.01-4.2*(q/6)**2),3.4+.89*(q/6)**2,q*4]
        g.box(0,.67,0,8.9,1.3,32,plank)
        for(const t of [-1,1]){
          for(let j=-6;j<6;j++){
            const a=point(j,t),b=point(j+1,t)
            g.shop.face([a,b,[b[0]*.8,.06,b[2]],[a[0]*.8,.06,a[2]]],s<0?green:0x81412d,M.wood)
            g.rod(a,b,1.02,cream)
          }
          const [x,y,z]=point(t*6,1)
          g.box(0,y*.5,z,2*x,y,.9,ink)
        }
        for(const z of [-11,0,11])g.box(0,3,z,10.6,.69,3.35,0xcf9553,0,M.wood)
        g.rod([-2,3.72,-9],[3,3.72,18],.86,plank)
        g.rod([-s*1.65,4,-24],[-s*12,2.38,-25],.39,iron)
      })
    }
    person(g,4,-2.82,42,ink,PI)
    lamp(g,29,-2.8,54,22)
  })
}

export function details(g:Builder,updates:Update[]){
  for(const [x,z,n] of [[842,1510,7],[1200,1545,6]]){
    for(let k=0;k<n;k++)g.at(x+44*k,64,z,0,()=>luggage(g,k))
  }
  for(const [k,z] of [358,456,554,652,1776,1874].entries())g.at(2463,0,z,PI/2,()=>warehouse(g,k))
  for(const [k,z] of [504,602,700,798,896,1236,1334].entries())g.at(3217,0,z,-PI/2,()=>warehouse(g,k+1))
  jetty(g)
  boatshed(g)
  semaphores(g,updates)
}

// Boathouse on the east bank. The two short slipways land below the
// stone coping. All six oars stay with this kit in the parts inspector.
function boatshed(g:Builder){
  g.at(4535,0,1953,-PI/2,()=>{
    g.tag('lodge',[0,27,11],[108,83,121])
    g.box(0,4,0,108,8,92,stone,0,'ashlar')
    g.box(0,20,0,99,32,79,0x87492f,0,'brick')
    g.box(0,37,0,105,3.23,84,0xe0cb9c)
    for(const s of [-1,1]){
      const x=s*25
      g.box(x,21.42,40.21,36.3,30,2,ink)
      g.box(x,23,41,31,25,1.76,0x1d2728)
      g.at(x,38,-1,PI/2,()=>houseRoof(g,0,0,0,94,50,26,slate))
      for(let j=-5;j<=5;j++){
        const h=25.2-Math.abs(j)*4.6
        g.box(x+j*4.37,38+h*.5,40,4.4,h,3,0x764431,0,M.wood)
      }
      g.cyl(x,49,42.4,13,2.65,cream,[PI/2,0,0])
      g.cyl(x,49,43.9,10,1.22,0x916335,[PI/2,0,0],M.window)
      g.box(x,49,44.6,9.77,.69,.28,green)
      g.box(x,49,44.6,.69,9.77,.28,green)
      for(const t of [-1,1]){
        g.rod([x+25*t,38,46],[x,64,46],2.7,cream)
        g.box(x+16.5*t,21,43,3.8,28,2.77,green)
        g.box(x+t*10,0,58,2,3,39,plank,[.627,0,0],M.wood)
        g.cyl(x+t*13.61,-8,72,2.3,17,plank,0,M.wood)
        g.rod([x+t*9,25,42],[x-t*9,13,42],.72,brass)
      }
      for(let i=0;i<14;i++)g.box(x,9.31-i*1.61,43+i*2.32,22.37,1.2,2.4,plank,[.6,0,0],M.wood)
      g.at(s*49.77,20,0,s*PI/2,()=>{
        for(const u of [-24,0,24]){
          g.box(u,0,0,16.7,19.41,2.11,green)
          g.box(u,0,1,14.2,17.67,.64,0xad8249,0,M.window)
          for(const t of [-1,1])g.box(u+t*2.5,0,1.41,.61,17.67,.5,cream)
          g.box(u,0,1.51,14.2,.53,.45,cream)
          g.rod([u-7, -13,2.3],[u+6,10,2.4],.94,plank)
        }
      })
    }
    g.cyl(0,58,0,1.37,49,green)
    g.orb(0,83,0,3.1,brass)
    g.enamel(0,39,45.92,47.5,6.2,'TIDEMERE   BOAT   CLUB')
    g.light(0,26,52,45)
    for(let i=0;i<=26;i++)g.box(-62,Math.max(-4.31,1.4-i*.56),40+i*2.82,15,1.4,2.73,plank,0,M.wood)
    for(const t of [-1,1])for(let j=0;j<5;j++)g.cyl(-62+t*7,-6.9,42+j*17,2.4,19.4,plank,0,M.wood)
  })
}

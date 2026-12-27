import {clamp,lerp,rng,smooth,type V3} from '../../core/geometry.ts'
import {M,Shop,tint,mix} from '../../render/workshop.ts'
import {Nursery} from '../01/planting.ts'
import {Relief,ripple,tailwater} from './relief.ts'
import {stream} from './outline.ts'
import type {Turf} from './turf.ts'

// Model the actual ridges and folds one would comb into clear acrylic gel.
// Each section is the thalweg, half width and aeration of the poured strip.
const path=[
  [436,243,-138,4,.31],[435,240,-129,5.9,.47],[432,227,-122,7,.54],[430,202,-118,6.1,.58],
  [429,174,-115,6.6,.73],[428,151,-112,9.1,1],[428,148,-107,12,.81],[424,145,-100,10,.48],
  [422,131,-95,7,.62],[422,117,-90,8,.98],[425,112,-86,9,.88],[426,105,-81,8,.58],
  [425,95,-73,12,.68],[419,79,-65,8,.94],[418,73,-58,7,.42],[421,54,-48,10,.95],
  [421,48,-40,11,.89],[421,44,-33,7,.28]
]
const span=path.length-1
function section(t:number){
  const index=Math.floor(t),u=t-index
  const a=path[Math.max(0,index-1)],b=path[index],c=path[Math.min(span,index+1)],d=path[Math.min(span,index+2)]
  return b.map((v,i)=>lerp(v,c[i],u*u*(3-2*u))+.5*u*(1-u)*((1-u)*(c[i]-a[i])-u*(d[i]-v)))
}

// A hand-carved ledge sits behind the acrylic. Its edges turn back into
// the existing cliff, including the steepest part between the two bridges.
function cleft(g:Shop){
  const r=rng(3746),plants=new Nursery(g,1211)
  let last:V3[]=[],color:number[]=[],stone=0,moss=0
  for(let i=-2;i<=span*3;i++){
    const t=Math.max(0,i/3)
    const [x,y,z,w]=section(t)
    const row:V3[]=[],tone:number[]=[]
    const bed=r(-.86,.98)+Math.sin(t*2.3)
    for(let j=-7;j<=7;j++){
      const u=j/7,edge=Math.abs(u),front=1-smooth(.61,1,edge)
      const along=(j*w*.32+j*.81)*(.89+.11*smooth(16,12,t))
      const surface=ripple(x+along,y)*1.42+bed
      const shelf=smooth(.38,.6,edge)*(1.85+1.64*Math.sin(t*.83+u))
      const gap=lerp(23,4.37-front*surface-shelf,front)
      const end=smooth(14,17,t)
      row.push([x+along+r(-.65,.65),y+r(-.93,.93)+surface*.45-gap*.21+Math.min(i,0)*-5-end*7,
        z-gap+Math.min(i,0)*7-end*5])
      const wet=mix(0x424748,0x857e71,smooth(.24,.87,edge+r(-.137,.137)))
      tone.push(tint(wet,1.04+surface*.073))
    }
    if(last.length)for(let j=0;j<row.length-1;j++){
      const a=last[j],b=row[j],c=row[j+1]
      g.face([a,b,c,last[j+1]],[color[j],tone[j],tone[j+1],color[j+1]],M.schist)
      // A thin plaster facing over the foam, estimated like the cliffs.
      stone+=Math.hypot(a[2]-b[2],a[1]-b[1])*Math.hypot(c[0]-b[0],c[2]-b[2])*.00171
    }
    last=row;color=tone
  }
  // Overhanging strata and a dark horizontal seam at the spring.
  for(const [x,y,z,w,h,d,a] of [
    [437,244,-135,17,7,4,.01],[435,249,-135,31,9,14,-.153],
    [425,242,-132,12,16,16,-.07],[447,241,-130,14,13,15,.04],
    [424,230,-129,14,12,13,.09],[434,236,-131,18,6,10,.055]
  ]){
    g.shape('boulder',x,y,z,w,h,d,h===7?0x252823:0x75716a,M.schist,[.07,r(-.29,.29),a])
    stone+=w*h*d*.00044
  }
  for(let i=0;i<48;i++){
    const t=r(.03,14),side=i%2?-1:1
    const [x,y,z,w]=section(t)
    const k=r(.46,2.12),v=z-r(1.7,5.72),u=x+side*(w+r(.74,4.36))
    const shade=tint(i%3?0x465720:0x69722b,r(.64,1.23))
    for(let j=0;j<6;j++)
      plants.cluster(u+r(-2,2),y+r(-.31,1.38),v+r(-.29,.66),k*1.38,k,shade)
    moss+=k**3*.00186
  }
  return [{sku:'rock',qty:stone},{sku:'foliage',qty:moss}]
}

const area=(a:V3,b:V3,c:V3)=>{
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
  return Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x)*.5
}

// Pull out fine crests of aerated gel where each tier flattens. The ridges
// remain attached to the pour even when seen sideways from a passing train.
function aeration(g:Shop){
  const r=rng(1913)
  let ml=0
  // A single irregular crest grows out of the vertical sheet at a shelf.
  for(const [at,reach,depth] of [[5.49,.56,2.57],[9.45,.63,1.73],[13.3,.32,.82],[16.04,.81,2.19]]){
    let prev:V3[]=[],tone:number[]=[],foam:number[][]=[]
    for(let j=-29;j<=29;j++){
      const u=j/29,centre=1-u*u
      const roll=at+Math.sin(6.7*u+at)*.21+Math.sin(13*u+at*2)*.086+r(-.13,.13)
      const thick=(.853+.174*Math.sin(27*u-at)+.24*Math.sin(7*u+at))*centre
      const row:V3[]=[],c:number[]=[],uv:number[][]=[]
      for(let k=0;k<=13;k++){
        const v=k/13,t=clamp(roll+reach*(v*2-1),.13,span)
        const [x,y,z,w]=section(t),s=Math.sin(Math.PI*v)
        const surge=s*s*thick*(1+r(-.19,.16))
        const wave=depth*surge+r(-.16,.15)-2.91*u**4
        row.push([x+w*u*(.96+.22*s),y+wave*.71-.34+.56*Math.sin(u*36)*s,
          z-1.25+wave+2.37*s+.58*Math.sin(25*u+at)*s])
        c.push(mix(0x6b8b89,0xf7faf5,clamp(.26+surge*.89+r(-.17,.21))))
        uv.push([-2.45-.54*s,clamp(.53+.62*surge+r(-.17,.17))])
      }
      if(prev.length)for(let k=0;k<row.length-1;k++){
        g.face([prev[k],prev[k+1],row[k+1],row[k]],[tone[k],tone[k+1],c[k+1],c[k]],M.fall,
          [foam[k],foam[k+1],uv[k+1],uv[k]])
        ml+=area(prev[k],prev[k+1],row[k+1])*.0018
      }
      prev=row;tone=c;foam=uv
    }
  }
  return ml
}

// A single combed patch joins the vertical fall to the shallow pool.
// Sink the skirt into the clear layer, and carry the crests left with
// the turn of the stream. Broken, small ridges catch the side light.
function spray(g:Shop){
  const r=rng(4719)
  let ml=0,prev:V3[]=[],tone:number[]=[],foam:number[][]=[]
  for(let j=0;j<=48;j++){
    const row:V3[]=[],c:number[]=[],uv:number[][]=[]
    for(let i=-32;i<=32;i++){
      const z=-43.3+j*.62+r(-.17,.17),u=i*.521+r(-.132,.132),x=420.6-.301*(z+40)+u
      const k=ripple(x*1.46,z*1.52)
      const d=Math.hypot(u*.842,z+40)
      const bank=1-smooth(8.11,16.42,Math.abs(u))
      const surge=Math.sin(d*1.33+k*.53+Math.sin(u*2.39)*.72)
      const power=bank*smooth(-43,-36,z)*smooth(24,7,d+.752*k)
      const wave=power*(1.26+.187*k+.472*surge+r(-.31,.348))
      row.push([x,tailwater(x,z)+wave-.485,z])
      c.push(mix(0x527875,0xf0f8f3,clamp(.175+.288*wave+.117*k+r(-.113,.124))))
      uv.push([-2.05-.935*power,.434+.894*power+.18*surge+r(-.18,.313)])
    }
    if(prev.length)for(let i=0;i<row.length-1;i++){
      g.face([prev[i],prev[i+1],row[i+1],row[i]],[tone[i],tone[i+1],c[i+1],c[i]],
        M.water,[foam[i],foam[i+1],uv[i+1],uv[i]])
      ml+=area(prev[i],prev[i+1],row[i+1])*.00146
    }
    prev=row;tone=c;foam=uv
  }
  return ml
}

export function cascade(g:Shop,land:Relief,turf:Turf){
  const r=rng(9364),n=new Nursery(g,299)
  function block(x:number,y:number,z:number,size:number,wet:boolean,clump=false){
    const h=size*r(.46,.98)
    const c=wet?0x555354:r()<.76?0x837e76:0x786652
    const rock=g.kit('rock',[x,y,z],[size,h,size*.79],()=>{
      g.shape(size>5.8?'boulder':'bead',0,0,0,size,h,size*.79,tint(c,r(.77,1.16)),M.schist,
        [r(-.39,.61),r(-1.58,1.24),r(-.45,.31)])
    },0,size*size*h*.00044)
    if(clump&&land.height(x,z)<y+.34*h){
      const k=size*r(.26,.51)
      g.kit('foliage',[x,y+.3*h,z],[k*1.5,k,k*1.5],()=>{
        for(let j=0;j<5;j++){
          n.cluster(k*r(-.55,.55),k*r(.11,.61),k*r(-.47,.57),k,k*r(.65,1.02),
            tint(r()<.36?0x54652c:0x364922,r(.72,1.34)))
        }
      },0,k**3*.00065)
    }
    return rock
  }
  for(let i=0;i<=span*2;i++){
    const [x,y,z,w]=section(i/2)
    if(i<28){
      // A recessed core is visible through the thinnest ribbons.
      block(x,y-r(9,14),z-r(9.4,14.2),r(13,22),true)
    }
    for(const s of [-1,1]){
      const size=r(5.5,20)
      const u=x+(w+size*.36)*s,v=z+r(-6,4)
      if(v> -70&&s<0||u>449&&v> -61)continue
      block(u,y-3.71,v-2.74,size,r()<.37,r()<.24)
    }
  }
  const gel=g.catalog.add('C1212',[426,134,-93],[41,202,117],0,0,['拱橋瀑布','Falls at the viaduct'],'Sturzbach')
  gel.inspection={id:'inspect',name:gel.note!,eye:[342,129,265],target:[420,109,-60],fov:33,aperture:.8}
  g.use(gel,()=>{
    gel.materials=cleft(g)
    const steps=span*9
    let last:V3[]=[],foam:number[][]=[],tones:number[]=[],normals:V3[]=[]
    for(let k=0;k<=steps;k++){
      const t=k*span/steps
      const [x,y,z,w,air]=section(t)
      const points:V3[]=[],uv:number[][]=[],colors:number[]=[],next:V3[]=[]
      const a=section(Math.max(0,t-.18)),b=section(Math.min(span,t+.18))
      const nz=a[1]-b[1],ny=b[2]-a[2],length=Math.hypot(ny,nz)
      const plunge=smooth(1,2,t)*smooth(5.46,4.3,t)
      for(let j=-20;j<=20;j++){
        const s=j/20,edge=s**4,roll=ripple(x+27*s,y*.29)*.23
        const streak=Math.sin(s*39+z*.052)*.26+Math.sin(s*58+z*.073)*.176
        const spray=(Math.sin(9*t+s*7)*.24+r(-.15,.15))*(1-plunge*.79)
        const wave=roll+.34*spray+streak-edge*(3.3+1.5*roll)
        const px=x+s*w+.31*roll+.29*Math.sin(t+s*13)+plunge*1.07*Math.sin(s*6)
        const tail=smooth(14.3,16.6,t)
        points.push([px,y+wave*.75+spray*.67,z+wave*1.06+.81+tail*(2.1+Math.sin(s*17)+wave*.92)])
        const nx=s**3*.69-.15*Math.cos(39*s+z*.052)+roll*.18
        next.push([nx,ny/length+roll*.23,nz/length+spray*.15])
        colors.push(mix(0x708880,0xf5f8ef,clamp(.53+.65*streak+.14*roll-.31*edge)))
        uv.push([-2.82+edge*.5,clamp(air+.67*streak+spray+.25*roll-.34*edge)*1.17])
      }
      if(k){
        for(let j=0;j<points.length-1;j++){
          // The curtain breaks into separate ribbons over the long drop.
          if(t>1.36&&t<5.1&&(j===11||j===29||j===30||j===23&&t>2.1||j<3||j>36))continue
          const a=last[j],b=points[j],c=points[j+1],d=last[j+1]
          g.face([a,b,c,d],[tones[j],colors[j],colors[j+1],tones[j+1]],M.fall,
            [foam[j],uv[j],uv[j+1],foam[j+1]],[normals[j],next[j],next[j+1],normals[j+1]])
          gel.qty+=(area(a,b,c)+area(a,c,d))*.0025
        }
      }
      last=points;foam=uv;tones=colors;normals=next
    }
    gel.qty+=aeration(g)+spray(g)
  })
  // Small, uneven rills expanding from the foot of the fall. Keep each
  // rim touching the cast surface as the stream turns into the gorge.
  g.use(gel,()=>{
    for(let i=0;i<171;i++){
      const a=r(0,Math.PI),radius=r(1.5,13.9)
      const x=420+Math.cos(a)*radius,z=-41+Math.sin(a)*radius*1.14
      const d=r(.56,2.15),h=d*(1.53-radius*.091)
      g.shape('bead',x,tailwater(x,z)+r(-.24,.173),z,d,h,d*1.26,tint(0xc3dcdc,r(.84,1.18)),M.water,r(0,6.28))
      gel.qty+=d*d*h*.0004
    }
  })
  // Gravel bars and large scree blocks break the waterline from behind
  // the bridge to the near transparent lip of the display.
  for(let i=0;i<542;i++){
    const z=i<356?r(-32,189):r(319,517)
    const x=stream(z)+(i%2?1:-1)*r(27,59)
    if(z<0&&(x<410||x>443))continue
    const y=turf.surface(x,z,land.height(x,z)),water=tailwater(x,z)
    const size=r()<.77?r(1.9,7.3):r(8,17)
    if(y<water-7||y>water+10||z>510&&size>6)continue
    block(x,y+.18*size,z,size,y<water+.74,size>9&&y>water&&r()<.5)
  }
}

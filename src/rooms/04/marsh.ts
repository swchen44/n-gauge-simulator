import * as T from 'three'
import {M,Shop,mix,tint} from '../../render/workshop.ts'
import {PI,TAU,rng,type V3} from '../../core/geometry.ts'
import type {Update} from '../../render/rails.ts'
import {signs,across} from '../01/machine.ts'
import {base} from './tracks.ts'
import {shrubs,tree} from './greenery.ts'

const white=0xe2e1d4,pole=0x9b835d,red=0xc5332c
function turbine(g:Shop,parent:T.Group,updates:Update[],x:number,z:number,h:number,a:number){
  const arm=h*.481
  const kit=g.kit('fr-wind',[x,base,z],[2*arm,h+arm,30],()=>{
    g.shadow(0,.16,0,66,49,.88)
    g.cyl(0,.77,0,28,1.53,0xaea188,M.concrete)
    let last=0
    for(let j=0;j<20;j++){
      const y=h*(j+1)/20
      const c=j===14||j===15?red:j<4?mix(0x758a55,white,j/4):white
      g.cyl(0,(last+y)/2,0,11.558-j*.309,y-last+.01,c,M.satin)
      last=y
    }
    g.box(0,5.66,5.776,3.791,8.434,.571,0x566065,M.zinc)
    g.box(0,2.165,7.725,4.873,1.238,3.724,0x71797c,M.steel)
    g.oval(0,h,-3.97,9.73,9.276,24.525,white,M.satin)
    g.box(0,h+1.03,-6.175,8.75,6.744,17.67,white,M.satin)
    g.cyl(0,h,5.048,6.722,5.159,0x595e5b,M.steel,across)
    g.oval(0,h+5.137,-11.179,1.859,2.079,1.859,red,M.lamp)
  },a)
  const hub=new T.Group(),rotor=new T.Group()
  hub.position.set(x,base+h,z);hub.rotation.y=-a;hub.add(rotor);parent.add(hub)
  const blade=new Shop(g.catalog,g.materials,rotor,0,kit)
  blade.oval(0,0,8.177,9.4,9.4,11.05,white,M.satin)
  for(let i=0;i<3;i++)blade.at([0,0,8.756],[0,0,i*TAU/3],()=>{
    blade.cyl(0,arm*.069,0,3.069,arm*.129,white,M.satin)
    const profile=(s:number):V3[]=>{
      const w=arm*(s<.2?.014+(s-.113)*.18:.0337-.024*s)
      const u=arm*(s<.2?(s-.113)*.19:.0174-.058*(s-.2)**2)
      const p=arm*s,d=(1.142-s)*1.33
      return [[u+w,p,-.2*d],[u-.41*w,p,d],[u-w,p,d*.47],[u-w*.173,p,-d*.72]]
    }
    let q=profile(.099)
    for(const t of [.137,.199,.321,.726,.806,.869,.938,1]){
      const p=profile(t)
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        blade.face([q[k],p[k],p[j],q[j]],t===.806||t===1?red:white,M.satin)
      }
      q=p
    }
    blade.face(q,red,M.satin)
  })
  blade.finish()
  updates.push(r=>{rotor.rotation.z=x*.41-r.time*1.019*(213/h)})
}

function sheep(g:Shop,x:number,y:number,z:number,a:number,i:number){
  const r=rng(i*43571+741),c=i%5===0?0xb9ab8d:0xe7dfc7,skin=i%3?0x5d4b33:0x2d2824
  g.kit('fr-sheep',[x,y,z],[9.408,6.69,3.968],()=>{
    g.shadow(0,.089,0,12.65,5.416,.838)
    g.oval(0,3.653,0,7.474,4.265,3.741,c,M.upholstery)
    for(let j=0;j<13;j++)g.shape('bead',r(-2.47,2.47),r(3.97,4.828),r(-.973,.975),2.331,2.184,2.634,tint(c,r(.912,1.076)),M.upholstery)
    g.oval(-3.483,3.076,0,1.172,2.739,.993,c,M.upholstery)
    for(const s of signs)for(const k of signs){
      const b=s*2.422+(.174*k),u=k*.975
      g.shape('pipe',b,1.45,u,.538,2.951,.523,skin,M.upholstery)
      g.oval(b,2.27,u,1.133,2.31,1.077,c,M.upholstery)
      g.shape('bead',b+.051,.192,u,.66,.616,.56,0x362d21,M.satin)
    }
    g.at([2.38,4.04,0],[0,0,i%3===1?.317:-1.029],()=>{
      g.oval(.994,.274,0,3.054,2.86,2.616,c,M.upholstery)
      g.oval(2.41,.173,0,2.664,1.899,1.861,skin,M.upholstery,[0,0,-.615])
      g.oval(2.137,1.036,0,1.801,.94,1.718,c,M.upholstery)
      g.oval(3.461,-.665,0,.858,.787,1.276,0x2c2521,M.satin)
      for(const s of signs){
        g.shape('bead',1.926,.752,s*1.121,.732,.328,1.26,skin,M.wood,[-.277*s,0,0])
        g.oval(2.685,.295,.795*s,.31,.31,.292,0x131319,M.glass)
      }
    })
  },a)
}

function fence(g:Shop,x:number,z:number,w:number,a:number,h=base){
  const r=rng(w*564+z)
  g.kit('fr-fence',[x,h,z],[w,7.2,1.512],()=>{
    const n=Math.round(w/17)
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5),t=r(5.88,7.4)
      g.box(u,t*.451,0,1.033,t,1.082,tint(pole,r(.6,1)),M.wood,[r(-.064,.064),0,r(-.1,.1)])
    }
    for(let k=0;k<3;k++)g.box(0,1.59+k*1.767,0,w,.108,.111,0x695f51,M.steel)
    for(const s of signs)g.tube([s*w*.5,5.163,0],[s*(w*.5-6.686),0,0],.971,0x796349,M.wood,'pipe')
  },a,w/1000)
}

function pasture(g:Shop,x:number,z:number,width:number,depth:number){
  const r=rng(3291+z),rise=(u:number)=>.24+17.4*Math.exp(-(((u-32)/39)**2))
  g.kit('T1345',[x,base,z],[width,18,depth],()=>{
    const soil=0x829139,rows=Math.round(depth/3)
    for(let j=0;j<rows;j++){
      const u=depth*(j/rows-.5),v=u+depth/rows
      const a=-width/2,b=-a
      g.face([[a,rise(u),u],[a,rise(v),v],[b,rise(v),v],[b,rise(u),u]],tint(soil,r(.941,1.026)),M.flock)
      for(const s of signs){
        g.face([[a*s,0,u],[a*s,rise(u),u],[a*s,rise(v),v],[a*s,0,v]],0x5b6731,M.flock)
      }
    }
    for(let j=0;j<1301;j++){
      const u=r(-width*.497,width*.494),v=r(-depth*.49,depth*.49)
      const h=r(1.714,4.736)
      g.shape('reed',u,rise(v)+.244,v,h*.523,h,h*.228,tint(soil,r(.77,1.32)),M.leafage,[r(-.25,.45),r(0,6),r(.112,.622)])
    }
    // A path just below the crown of the flood bank.
    for(let j=0;j<6;j++){
      const u=31+j*1.51,v=u+1.53
      g.face([[-width/2,rise(u)+.093,u],[-width/2,rise(v)+.093,v],[width/2,rise(v)+.093,v],[width/2,rise(u)+.093,u]],0xaf965e,M.soil)
    }
  },0,width*depth*.00019)
  for(const s of signs)fence(g,x,z+s*(depth*.5-1.6),width,0,base+rise(s*depth*.5))
  for(let i=0;i<35;i++){
    const u=(i%9-4)*width/10+r(-8.277,8.9),v=Math.floor(i/9)*28.636-77+r(-8.58,9.19)
    sheep(g,x+u,base+rise(v),z+v,r(-1.16,1.422)+(i%3===0?0:PI),i)
  }
}

function plot(g:Shop,x:number,z:number,w:number,d:number,n:number){
  const color=[0xe2ba24,0x647c3c,0xb09c49,0x85984a][n]
  const r=rng(x*197+z*17)
  g.kit(n===0?'flowers':'T1345',[x,base,z],[w,6,d],()=>{
    const t=w/2,b=d/2,rows=Math.ceil(w/5.91),slit=w/rows
    g.box(0,.143,0,w,.274,d,n===0?0x6a7731:0x77603d,M.soil)
    for(let j=0;j<rows;j++){
      const v=(j+.5)*slit-t,h=r(1.17,2.12)
      const c=tint(color,r(.89,1.088))
      g.box(v,h*.45,0,slit*.966,h,d-r(.19,1.86),c,M.flock)
      for(let k=0;k<(n===0?41:13);k++){
        const p=r(-b+2.62,b-2.62)
        g.shape('bead',v+r(-1.81,1.81),h+.189,p,r(1.46,4.683),r(1.437,3.11),r(2.615,6.522),tint(c,r(.819,1.234)),M.flock)
      }
      if(j%15===8)for(const s of signs)g.box(v+4.5*s,1.62,0,1.49,1.314,d,0x6c6b32,M.soil)
    }
    // A narrow ditch, edged with sedge.
    g.box(t+6.95,.229,0,11.919,.451,d,0x4d542d,M.soil)
    g.box(t+6.95,.444,0,7.687,.186,d,0x4c7676,M.water)
    for(let j=0;j<93;j++){
      const q=6.95+(j%2?1:-1)*r(3.914,6.381)
      g.shape('reed',t+q,1.184,r(-b,b),2.198,r(2.368,6.855),1.384,tint(0x888043,r(.753,1.273)),M.leafage,[.111,r(-PI,PI),.339])
    }
  },0,w*d*(n===0?.00033:.00019))
}

export function marsh(g:Shop,modern:Shop,parent:T.Group,updates:Update[]){
  plot(g,-1564,-312,181,337,0)
  plot(g,-1385,-312,139,337,1)
  plot(g,-1231,-313,122,335,2)
  pasture(g,-1050,-319,201,223)
  plot(g,-1688,593,200,267,1)
  plot(g,-1490,593,164,270,2)
  plot(g,-1275,593,217,270,0)
  pasture(g,-1046,592,207,241)
  fence(g,-1488,451,619,0)
  for(const z of [-444,720])shrubs(g,-1073,base,z,237,16,51,9)
  for(const x of [-1015,-988,-937,-1143]){
    tree(g,x,-167,33)
    shrubs(g,x,base,-179,42,17,15,8)
  }
  tree(g,-894,389,49)
  shrubs(g,-966,base,327,91,210,157,13)
  shrubs(g,-1700,base,451,156,14,36,10)
  for(const [i,x] of [-1659,-1306,-990].entries()){
    turbine(modern,parent,updates,x,i===1?-386:-470,194+21*i,.46)
  }
}

import { M,Shop,tint,mix } from '../../render/workshop.ts'
import { PI,rng,offset,onPiece,clamp,type V3 } from '../../core/geometry.ts'
import { sleepers,bufferAllowance } from '../../render/trackbed.ts'
import { Ground } from './terrain.ts'
import { Nursery } from './planting.ts'
import { circuits,front,town } from './tracks.ts'
import { sides,bank,fence } from './joinery.ts'
import { person } from './life.ts'
import { parkClear } from './parkplan.ts'

// Scenic ballast laps the factory roadbed but leaves the inside flangeways,
// throwbars and contact strips free. No part of this changes the track pitch.
function shoulders(g:Shop,land:Ground,n:Nursery){
  const r=rng(76502)
  const pale=0x8e8275,dark=0x574638
  const ground=g.catalog.items.find(i=>i.sku==='ground')!
  for(const c of circuits)for(const path of [c.path,...(c.siding?[c.siding.path]:[])]){
    for(const p of path.pieces){
      if(p.name==='truss'||p.name?.startsWith('girder')||p.shared||p.name==='turnout')continue
      const a=onPiece(p,p.length/2)
      const near=Math.abs(a.x)<984 && a.z>909
      const garden=Math.abs(a.x)<625 && a.z>920 && path.loop
      const visible=!path.loop||!c.tunnel.some(([u,v])=>p.s>u&&p.s+p.length<v)
      if(!visible)continue
      if(p.name==='crossing')continue
      const extent=p.length+(p.name==='buffer'?bufferAllowance:0)
      const p0=onPiece(p,.5*extent)
      const item=g.catalog.add('24-039',[p0.x,p0.y-4,p0.z],[extent,5,38],extent*.01375,p0.a)
      g.use(item,()=>{
        // A pinch of washed grey grains between sleepers. Leave 1.2 mm at
        // each rail face and keep the ballast below the sleeper crowns.
        if(near&&p.name!=='buffer'){
          const random=rng(4141+Math.floor(p.s*3)),{count,pitch,centre}=sleepers(p)
          const hero=Math.abs(a.x)<535&&a.z<1030
          for(let j=0;j<count-1;j++){
            const row=onPiece(p,centre(j)+pitch*.5)
            // Individual limestone chips set partly into the glue. Vary
            // accumulated soot through the middle of the four-foot.
            const wash=.72+.19*random()+.076*Math.sin(row.x*.066)
            const depth=(pitch-1.878)*.47
            const grain=(u:number,v:number,w:number,light:number)=>{
              const c=tint(mix(0x645349,0xb7b3a8,random()),light*random(.714,1.04))
              g.shape(random()>.34?'chip':'bead',...offset(row,u,random(-2.623,-2.477),v),
                w*1.31,w*random(.69,.96),w*1.048,c,M.grit,[random(),random(0,PI),random()])
            }
            if(hero){
              // Jitter a bed of chips. Keep the flangeways and clips clear.
              for(let k=-5;k<=5;k++)for(let l=-2;l<=2;l++){
                if(random()>.84)continue
                const v=k*.573+random(-.187,.187)
                grain((l+random(-.38,.38))*depth*.429,v,random(.277,.619),wash+.034*Math.abs(v))
              }
              for(const s of sides)for(let k=0;k<10;k++)
                grain(random(-depth,depth),s*random(5.929,8.443),random(.272,.55),wash+.196)
            }else for(let l=0;l<12;l++)grain(random(-depth,depth),random(-3.023,3.023),random(.331,.737),wash)
          }
        }
        if(p.name==='buffer'){
          const x=extent,random=rng(path.id==='As'?5741:4477)
          g.along(p.origin,()=>{
            // Lap loose aggregate over the mould line of the stop and
            // out onto the soil, preserving the width of its plinth.
            let prior:V3[]=[]
            function apron(u:number,z:number,a:number){
              const pt=(d:number,y:number):V3=>[u+Math.cos(a)*d,y,z+Math.sin(a)*d]
              const band:V3[]=[pt(0,-2.608),pt(random(.781,1.377),random(-2.566,-2.279)),
                pt(random(3.63,4.047),random(-5.648,-5.111)),pt(random(6.489,8.886),-7.452)]
              if(prior.length)for(let j=0;j<3;j++){
                const t=mix(0x857969,0x736656,random())
                g.face([prior[j],band[j],band[j+1],prior[j+1]],t,M.ballast)
                for(let k=0;k<8;k++){
                  const y=random(),w=random(.231,.633),d=random()
                  const sample=(i:number)=>prior[j][i]*(1-d)*(1-y)+band[j][i]*d*(1-y)+prior[j+1][i]*(1-d)*y+band[j+1][i]*d*y
                  g.shape('chip',sample(0),sample(1)+.027,sample(2),w,w*.847,w*1.269,
                    tint(t,random(.784,1.375)),M.grit,[random(),random(),random()])
                }
              }
              prior=band
            }
            for(let i=0;i<33;i++)apron(x-33+i,-8.284,-PI/2)
            for(let i=0;i<11;i++)apron(x-.517,-8.284,PI*(i-10)/20)
            for(let j=1;j<17;j++)apron(x-.517,(j-8.5)*.975,0)
            for(let i=0;i<11;i++)apron(x-.517,8.284,PI*i/20)
            for(let i=1;i<=33;i++)apron(x-i,8.284,PI/2)
          })
        }
        for(const side of sides){
          const hidden=garden && (path.id==='A'?side<0:true)
          if(hidden)continue
          const length=p.length,total=Math.ceil(length/(near?1.86:4.19))
          let previous:V3[]=[]
          let previousProfile:number[][]=[]
          const grains=rng(Math.round(p.s*513+9371*side))
          const mixPos=(a:V3,b:V3,t:number):V3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
          for(let i=0;i<=total;i++){
            const s=length*i/total
            const q=onPiece(p,s)
            const shoulder=[
              [6.43,r(-2.67,-2.51)],[r(8.3,8.62),r(-2.53,-2.36)],
              [r(10.72,11.25),r(-3.76,-3.41)],[r(14.29,15.39),r(-6.86,-6.45)],
              [r(16.28,18.88),-7.38]]
            const row=shoulder.map(([u,y])=>offset(q,0,y,u*side))
            if(previous.length){
              const delta=length/total
              const texture=(a:number,b:number)=>[a,b+p.s]
              for(let k=0;k<4;k++){
                const edge=mix(pale,dark,[.69,.26,.14,.42][k])
                const col=tint(edge,r(.956,1.04))
                g.face([previous[k],previous[k+1],row[k+1],row[k]],col,M.shoulder,[
                  texture(previousProfile[k][0],s-delta),texture(previousProfile[k+1][0],s-delta),
                  texture(shoulder[k+1][0],s),texture(shoulder[k][0],s)])
              }
              // Bedding for every actual chip is barycentric on the same
              // triangle as the powder beneath it, also on the outside bend.
              const density=near?9.72:(Math.abs(q.x)>1873&&q.z>70&&q.z<357?1.76:.19)
              const count=Math.floor(density*delta+grains())
              for(let k=0;k<count;k++){
                const j=Math.min(3,Math.floor(grains(.16,3.33)))
                const u=grains(),v=grains()
                const a=previous[j],b=previous[j+1],c=row[j+1],d=row[j]
                const pt=v<u?mixPos(a,mixPos(b,c,v/u),u):mixPos(a,mixPos(d,c,u/v),v)
                const width=grains(.195,.657),light=grains(.643,1.14)
                const hue=tint(mix(0x665142,0xb3ac9c,grains()),light*(j===0?.801:1))
                g.shape(k%4===1?'bead':'chip',pt[0],pt[1]+width*.121,pt[2],width*1.29,width*grains(.61,1.03),
                  width,hue,M.grit,[grains(-1.7,1.7),grains(0,2*PI),grains(-.7,.6)])
              }
            }
            previous=row;previousProfile=shoulder
            if(r()<(near?.26:.19)){
              const [x,,z]=offset(q,0,0,side*r(15.34,19.7))
              const y=land.surface(x,z)
              if(Math.abs(q.y-7.3-y)<4)g.use(ground,()=>n.tuft(x,y-.1,z,2.6,near?26:11,r()<.75?0x798337:0xb4a063))
            }
          }
        }
      })
    }
  }
}
function hedgerow(g:Shop,n:Nursery,x:number,y:number,z:number,width:number,shape:number) {
  const r=rng(Math.round(x*51+z*.7)),depth=r(5.1,9.2)
  const pastel=[0xd64f65,0x9c78c3,0xe1d3e5,0xc13341,0xeab5ca,0x716cb3,0x8d82d5,0xdcd490]
  g.kit('flowers',[x,y,z],[width,8,depth],()=>{
    for(let j=0;j<width;j+=2.67){
      const v=r(-.27,.27)*depth,h=r(3.3,6.78)+Math.sin(j/8)
      const c=tint(mix(0x475929,0x718632,r()),r(.84,1.12))
      n.cluster(j-width*.5,h*.48,v,depth,h*1.28,c,5)
      for(let k=0;k<6;k++){
        const u=j-width*.5+r(-1.44,1.44),w=v+r(-2.42,2.42)
        const colour=tint(pastel[(shape+Math.floor(r(0,1.42)))%pastel.length],r(.72,1.18))
        if(r()<.21)continue
        const ht=h+r(-1.16,.87),size=r(.46,1.36)
        g.shape('bead',u,ht,w,size,size*.9,size,colour,M.paint)
        g.shape('bead',u+.43,ht+.18,w-.27,size*.86,size*.72,size*.73,tint(colour,1.14),M.paint)
      }
      n.tuft(j-width*.5,0,v+3.17,1.61,13,c)
    }
  },0,width*depth/100)
}
function flowerBanks(g:Shop,z:number,base:number,n:Nursery){
  const r=rng(18819)
  // One grouped colour has one ten millimetre bush among three small
  // plants. The station beds contain separate loose turf and flower mix.
  function group(x:number,y:number,v:number,type:number,second=false) {
    const big=Math.floor(r(0,4))
    // Allow the smaller shrubs to tuck into the drip line of the large
    // one. Leave gaps for the relay cases beside the station track.
    const shoulder=v<front+30
    let q=x-25.21
    for(let j=0;j<4;j++){
      const step=(j===big?16.93:11.49)*(shoulder?r(.72,1.29):r(.84,1.03))
      q+=step*.5
      const drift=shoulder&&j!==big?r(-3.63,3.61):r(-1.2,1.29)
      n.hydrangea(q,y,v+drift,j===big,type,r(-.38,.39))
      q+=step*.5
    }
    if(second)for(let j=0;j<3;j++){
      n.bush(x+r(-22,21),y,v+r(1,6),r(7,12),r(6,10))
    }
  }
  for(const [x,c] of [[-573,1],[-423,0],[-237,2],[-51,0],[39,1],[121,2],[169,1],[217,0],
    [278,0],[370,2],[442,1],[584,2],[676,1],[745,0]])group(x,base+6.51,z-7.27,c)
  for(const [x,c] of [[-599,2],[-369,0],[-103,0],[14,1],[92,2],[143,2],[223,0],[260,1],
    [314,0],[362,2],[476,2],[643,1],[724,1]])group(x,base,z+r(9.53,15.22),c,true)
  for(const [x,c] of [[-337,0],[-201,2],[-57,1],[-6,1],[86,0],[252,2],[429,0],[681,2]])
    group(x,base+.5,front+24.5,c)
  group(-813,base,front+24.13,1)
  for(let k=0;k<142;k++){
    const x=r(-650,789)
    n.bush(x,base,z+r(3.25,8.37),r(6,13),r(4.11,9.56),k%2?0x748339:0x485c32)
  }
}
function stationEdge(g:Shop,n:Nursery,land:Ground) {
  const r=rng(223)
  const field=g.catalog.items.find(i=>i.sku==='ground')!
  const base=-7.3,spur=front+2*718*(1-Math.cos(PI/12))
  const z=spur+37
  // Compacted footpath between the running line and the refuge siding.
  for(const [x,l,h] of [[159,1330,front+24.51],[-746,489,front+23.65],[124,1463,spur+20.5]]){
    g.kit('24-039',[x,base,h],[l,.7,20],()=>{
      const width=x===-746?19.2:22.3
      g.box(0,.17,0,l,.66,width,0x6d6a61,M.ballast)
      for(let i=0;i<l;i+=3.61){
        for(const s of sides){
          const k=r(.68,1.18)
          g.shape('bead',i-l/2,.16,s*width*.493,5.89,r(.34,.98),r(2,8),
            tint(0x777261,k),M.ballast)
        }
      }
    },0,l*.0109)
  }
  g.kit('masonry',[69,base,z],[1468,8.9,4.37],()=>{
    bank(g,[0,0,0],1468,7.47,0,0x74644c,1)
    const steel=0x697569
    for(let j=0;j<=112;j++)g.cyl(j*1466/112-733,10.39,-.821,.79,5.44,steel,M.zinc)
    for(const y of [8.93,10.52,12.92])g.tube([-733,y,-.82],[733,y,-.82],y<12?.332:.573,steel,M.zinc)
    for(let i=-724;i<731;i+=71.2)g.box(i,3.42,.47,1.92,7.01,1.32,0x817461,M.concrete)
    g.box(0,3.22,-7.37,1463,6.56,11.44,0x584d33,M.soil)
    g.box(0,3.87,-13.18,1468,7.84,1.07,0x897259,M.wood)
    for(let i=0;i<102;i++){
      const x=r(-730,730)
      g.box(x,6.88,1.13,.83,.58,.36,0x393730)
    }
  },0,.0207)
  flowerBanks(g,z,base,new Nursery(g,48163))
  for(let x=-638;x<=765;x+=r(32,63)){
    hedgerow(g,n,x,base+6.48,z-7.18,r(24,54),Math.floor(r(0,8)))
  }
  for(let j=0;j<760;j++){
    const x=r(-856,925),u=r(z+.64,z+128)
    const y=land.surface(x,u),t=r()
    if(!parkClear(x,u,12))continue
    g.use(field,()=>n.tuft(x,y-.13,u,r(2.6,7.1),17,mix(0x8b853e,0x637735,r())))
    if(t<.23&&u<z+32)n.bush(x,y,u,r(5,13),r(5.6,10))
    if(t<.12&&u>z+78)n.bush(x,y,u,r(12,27),r(8,21))
  }
  for(let j=0;j<324;j++){
    const x=r(-819,852),u=r(z+.36,z+7)
    g.use(field,()=>n.tuft(x,land.surface(x,u)-.29,u,r(.9,4.87),21,0x747331))
  }
  for(const x of [-612,-518,-291,-126,153,387,565]){
    g.kit('masonry',[x,base+.34,front+26.17],[5,6,3],()=>{
      g.box(0,3.05,0,4.91,6.1,2.85,0x97978b,M.zinc)
      g.box(0,6.05,0,5.3,.52,3.22,0x787461,M.zinc)
      g.box(0,3.4,1.45,3.95,4.68,.13,0xb2ac96,M.zinc)
      g.box(.94,3.04,1.57,.31,1.38,.21,0x655c53)
      g.sign(0,4.91,1.59,2.43,.93,'高圧',{bg:'#bd4a34',ink:'#f5edcf'})
    },0,.00017)
  }
  for(const x of [-406,328]){
    person(g,[x,base+.5,front+26.1],-2.3,'walk',0xe99739)
    person(g,[x+7.5,base+.5,front+24],2.1,'wait',0xc68737)
  }
  for(const x of [-874,-809,-752,-702,-552,663,723,858]){
    hedgerow(g,n,x,base,front+28.7,r(18,49),Math.floor(r(0,8)))
  }
  for(const x of [815,883,945]){
    const a=x+r(-22,22)
    const v=front+117+r(0,106)
    n.tree(a,land.surface(a,v),v,r(37,79),false,true,undefined,1244-v)
  }
}
export function buildVerges(g:Shop,n:Nursery,land:Ground) {
  shoulders(g,land,n)
  stationEdge(g,n,land)
}

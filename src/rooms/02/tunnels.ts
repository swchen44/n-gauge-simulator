import {PI,rng,lerp,offset,pos,type Pose,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Circuit} from '../../core/types.ts'
import type {Stage} from '../../render/stage.ts'
import {circuits,vaultFlare,portalId,portalNames} from './tracks.ts'
import {gates} from './relief.ts'
import {frames} from './trestles.ts'
import {bedBottom,bedThick,bedTop,bedWidth,cap,leg,panelStock,shoe,sole,thick} from './risers.ts'
import {beds} from './beds.ts'
import {gallery} from './aperture.ts'
import {arcade} from './arcade.ts'

const sides=[-1,1],opening=18.8,spring=24.8
const granite=0x857f75,ash=0xada38f,rail=0x443d35,shade=0x36332c
const labels=portalNames.flatMap(name=>[name,name])
const years=['1911','1911','1908','1908','1912','1912','1907','1907','1902','1902','1928','1928']
function ring(g:Shop,i:number,width:number,entablature:number){
  const rand=rng(847+i),blocks=25
  const face=(a:number,r:number,z:number):V3=>[r*Math.cos(a),spring+r*Math.sin(a),z]
  const crown=(a:number,z:number):V3=>[opening*Math.cos(a),entablature,z]
  for(let j=0;j<blocks;j++){
    const a=j*PI/blocks,b=(j+1)*PI/blocks
    g.face([face(a,opening,0),face(b,opening,0),crown(b,0),crown(a,0)],granite,M.ashlar)
    g.face([face(a,opening,0),face(b,opening,0),face(b,opening,-18),face(a,opening,-18)],0x574f42,M.ashlar)
    const r=opening+(j===12?4.47:3.28),z=j===12?1.9:1.51,u=a+.003,v=b-.003
    const c=tint(j===12?0xc5b89e:ash,rand(.86,1.11))
    g.face([face(u,opening-.26,z),face(u,r,z),face(v,r,z),face(v,opening-.26,z)],c,M.concrete)
    for(const t of [opening-.26,r])g.face([face(u,t,z),face(v,t,z),face(v,t,-.25),face(u,t,-.25)],tint(c,.79),M.concrete)
    for(const t of [u,v])g.face([face(t,opening-.26,z),face(t,r,z),face(t,r,-.25),face(t,opening-.26,-.25)],tint(c,.74),M.concrete)
  }
  for(const s of sides){
    const w=width-opening
    g.box(s*(opening+w/2),(entablature-9)/2,-9,w,entablature+9,18,granite,M.ashlar)
    for(let k=0;k<11;k++){
      const a=-7.76+k*2.96,b=a+1.46,d=3.38+(k%2)*.77
      g.box(s*(opening+d*.5-.23),b,.61,d,2.86,1.81,tint(ash,rand(.8,1.11)),M.concrete)
    }
    g.box(s*(opening+w/2),spring,.74,w+1.32,1.16,2.03,0xb7b099,M.concrete)
    g.box(s*(opening+w/2),-.69,.73,w,1.73,2.03,0x8b826d,M.concrete)
  }
  // The back of the headwall extends far enough to meet the rough cut.
  g.box(0,(entablature+43.68)*.5,-8.97,opening*2,entablature-43.68,17.87,granite,M.ashlar)
  g.box(0,entablature+.74,-7.47,width*2+1.17,1.61,18.91,0xb0a58e,M.concrete)
  g.box(0,entablature-.69,.36,width*2,.55,1.38,0x463f33,M.rust)
  const name=labels[i]
  g.box(0,45.15,2.27,15.45,3.82,.88,0x463b2f,M.steel)
  g.sign(0,45.15,2.75,15.21,3.57,name.toUpperCase(),
    {bg:'#283531',ink:'#f9efce',border:'#c5b381',font:'Georgia,serif',size:63})
  g.sign(0,47.94,1.96,6.3,1.66,years[i],{bg:'#bbae96',ink:'#3b362d',font:'Georgia,serif',size:42})
}
function wing(g:Shop,s:number,width:number,narrow:boolean){
  const length=narrow?16:35,top=narrow?28:39
  g.at([s*(width-2.6),0,-1],-s*(narrow?.06:.42),()=>{
    for(const k of sides){
      const u=k*2.43
      g.face([[u,-13,0],[u,-13,length],[u,5.4,length],[u,top,0]],granite,M.ashlar)
    }
    g.face([[-2.43,-13,length],[2.43,-13,length],[2.43,5.4,length],[-2.43,5.4,length]],granite,M.ashlar)
    const a=Math.atan2(top-5.4,length)
    g.box(0,(top+5.4)/2+.37,length/2,5.87,1.72,Math.hypot(top-5.4,length)+1.5,ash,M.concrete,[a,0,0])
    g.box(0,-1.47,length,6.17,15.38,5.42,granite,M.ashlar)
    g.box(0,6.29,length,6.82,1.28,6.11,ash,M.concrete)
  })
}
function portals(g:Shop){
  for(const [i,gate] of gates.entries()){
    const {p,route,sign}=gate
    const twin=route.id==='C'||route.id==='D',low=i===1||i===4
    const width=twin?24.96:i===7?25.7:low?29.6:31.8
    const widen=twin?1:1.048
    const item=g.kit('mouth',pos(p),[2*width*widen,58,29],()=>g.scale(widen,1,1,()=>{
      g.at([0,0,7.12],0,()=>{
        ring(g,i,width,low?47.62:51.31)
        if(i===7){
          // The viaduct starts at the arch. Its headwall corbels out
          // directly over a stone abutment, without free-standing wings.
          g.box(0,-21.12,-12,width*2,24.47,24,granite,M.ashlar)
          g.box(0,-34.18,-13.41,2*width+1.76,2.17,27.3,ash,M.concrete)
          // A continuous face behind the arch springer. Step it all the
          // way back into the uneven cliff. The deepest footing stops
          // above the tunnel on the next turn below.
          g.box(0,-51.1,-12.33,2*width-1.22,32.21,24.93,granite,M.ashlar)
          g.box(0,-65.32,-12.2,2*width+.06,1.76,25.75,ash,M.concrete)
          g.box(0,-78.1,-12.04,2*width+.98,24.89,25.87,granite,M.ashlar)
          for(const t of sides){
            g.box(t*(width-2.64),-51,-.14,3.63,31.33,1.23,0x9e9382,M.ashlar)
            g.box(t*(width-2.64),-37.13,.51,4.14,2.21,1.42,ash,M.concrete)
          }
        }
        for(const s of sides){
          // The shared pier on the low line carries two bores 50 mm apart.
          if(twin&&s!==(route.id==='C'?sign:-sign))continue
          if(i!==7)wing(g,s,width,low||i===3||i===5)
          if(low)g.box(s*(width-2.6),-25,8.7,7.22,29.93,20.76,granite,M.ashlar)
          if(!low&&i%2===0){
            g.box(s*(width-.86),54.23,-1.49,2.12,5.7,2.87,0x918570,M.concrete)
            g.box(s*(width-.86),57.46,-1.49,2.78,1.02,3.6,0xbebbab,M.concrete)
          }
        }
        // Ceramic kilometre post and switch box by the right hand jamb.
        g.box(19.63,-1.29,4.76,2.13,10.37,1.75,0x928f82,M.concrete)
        g.sign(19.63,2.13,5.68,2.09,3.31,String(i+1),{vertical:false,bg:'#f2ece0',ink:'#181b1b',size:38})
        g.box(-20.57,5.31,2.15,2.55,5.7,1.17,0x5c6259,M.zinc)
        g.box(-20.57,8.11,2.15,2.96,.38,1.68,0x3d483f,M.steel)
        g.cyl(-20.57,1.04,2.27,.33,6.1,0x443c32,M.steel)
      })
    }),p.a+sign*PI/2,1,[labels[i],labels[i]],portalId(i))
    // Hold the lens below the girders at both lower approaches.
    if(low)item.inspection={id:'inspect',name:route.name,
      eye:offset(p,-sign*123,18,-sign*22),target:offset(p,-sign*7,21),fov:35,aperture:.31}
    item.materials=[{sku:'masonry',qty:.0087},{sku:'rock',qty:9.7}]
  }
}
function liner(g:Shop,stage:Stage,c:Circuit,start:number,end:number,index:number){
  const path=c.path,mid=path.at((start+end)/2)
  const part=g.catalog.add('vault',pos(mid),[end-start,57,43],1,mid.a,
    [portalNames[index],portalNames[index]],'Bore-'+(index+1))
  // A bounding box around a long curving bore would frame the outside
  // of the mountain. Stand on the walkway and look towards the daylight.
  const here=path.at(start+82),ahead=path.at(start+24)
  part.inspection={id:'inspect',name:c.name,eye:offset(here,0,15.21,14.2),
    target:offset(ahead,0,18.8,2.4),fov:47,aperture:.079}
  const n=Math.ceil((end-start)/12.1)
  let area=0
  g.use(part,()=>{
    function dim(t:number){
      const r=vaultFlare(c,t)
      return {width:opening+1.6+r*23.4,lift:24.8+r*4.3,station:r>.9}
    }
    const pt=(p:Pose,y:number,z:number)=>offset(p,0,y,z)
    function line(t:number){
      const p=path.at(t),{width:w,lift:l,station}=dim(t)
      const a=[pt(p,-7.45,-w)]
      for(let i=0;i<=14;i++){
        const d=PI*i/14
        a.push(pt(p,l+opening*Math.sin(d),-w*Math.cos(d)))
      }
      a.push(pt(p,-7.45,w))
      return {a,p,w,l,station}
    }
    let old=line(start)
    for(let k=0;k<n;k++){
      const s=lerp(start,end,(k+1)/n),next=line(s)
      const {a,p,w,l,station}=old
      const daylight=station&&p.x>gallery.left&&next.p.x<gallery.right
      // Seal the floor behind the flange of the roadbed. The gallery is
      // much wider than a two-track-width strip at the foot of the vault.
      g.face([a[0],a.at(-1)!,next.a.at(-1)!,next.a[0]],station?0x65594a:0x342f27,M.concrete)
      if(station){
        g.face([pt(p,-5.71,13.3),pt(p,-5.71,w),pt(next.p,-5.71,next.w),pt(next.p,-5.71,13.3)],0x595047,M.ballast)
        g.face([pt(p,-1.9,w-6),pt(p,-1.9,w),pt(next.p,-1.9,next.w),pt(next.p,-1.9,next.w-6)],0x766c5d,M.concrete)
      }
      for(let j=0;j<a.length-1;j++){
        if(daylight&&j===a.length-2){
          // Only the outboard wall of the straight is opened. Trim at
          // the exact jambs instead of rounding to the nearest rib.
          for(const [x1,x2] of [[p.x,gallery.right],[gallery.left,next.p.x]]){
            if(x2>=x1)continue
            g.face([[x1,p.y+l,gallery.rear],[x2,p.y+l,gallery.rear],
              [x2,p.y-7.45,gallery.rear],[x1,p.y-7.45,gallery.rear]],0x877665,M.ashlar)
          }
          area-=(Math.min(p.x,gallery.right)-Math.max(next.p.x,gallery.left))*(l+7.45)
          continue
        }
        const c=station?0x877665:j===0||j===a.length-2?0x3a352c:0x2c2926
        g.face([a[j],next.a[j],next.a[j+1],a[j+1]],c,station?M.ashlar:M.bore)
      }
      area+=(end-start)/n*(2*l+3.14*.5*(w+opening)+15)
      if(k%6===2)for(let j=0;j<a.length-1;j++){
        if(daylight&&j===a.length-2)continue
        const u=a[j],v=a[j+1]
        g.beam(u,v,.91,station?0xa18f6d:0x493e32,M.zinc,1.52)
      }
      g.along(p,()=>{
        const pitch=(end-start)/n
        for(const side of sides){
          if(!station)g.box(pitch*.5,-4.12,side*15.74,pitch+1.12,6.91,4.83,0x4c463b,M.concrete)
          if(!station||side<0||p.x<=gallery.left-3||next.p.x>=gallery.right+4)
            for(const h of [3.1,4.43])g.box(pitch*.5,h,side*(w-.43),pitch+1.02,.39,.4,0x1f2220,M.rust)
          else for(const h of [3.1,4.43]){
            const reach=gallery.right+4
            const cable=(x:number):V3=>[x,p.y+h-8*Math.min(1,Math.max(0,reach-x),Math.max(0,x-gallery.left+3)),gallery.rear+.45]
            const xs=[p.x,...[reach,reach-1,gallery.left-2,gallery.left-3].filter(v=>v<p.x&&v>next.p.x),next.p.x]
            for(let i=1;i<xs.length;i++)g.tube(cable(xs[i-1]),cable(xs[i]),.44,0x222020,M.rust)
          }
          if(k%8===3&&!station){
            g.box(0,17.25,side*(w-.63),4.02,2.57,1.57,0x464338,M.steel)
            g.box(0,17.44,side*(w-1.46),2.88,1.06,.39,0xffd899,M.glow)
            stage.light(g.world(0,17.23,side*(w-2.67)),10.6)
            g.box(1.88,9.71,side*(w-.6),.34,15.7,.36,0x7d7362,M.steel)
            g.sign(0,12.6,side*(w-.77),4.46,2.21,`${c.id} ${Math.round(s/100)}`,
              {bg:'#caba96',ink:'#30281e',size:29},side<0?0:PI)
          }
        }
      })
      old=next
    }
  })
  part.materials=[{sku:'masonry',qty:area*.00000111},{sku:'wire',qty:(end-start)*.0046}]
}
export function tunnels(g:Shop,stage:Stage){
  portals(g)
  let bore=0
  for(const c of circuits)for(const [start,end] of c.tunnel)liner(g,stage,c,start,end,bore++)
  arcade(g,stage)
  g.finish()
}

export function trackBeds(g:Shop){
  const half=bedWidth/2,centre=-(bedTop+bedBottom)/2
  for(const {id,line,start,end,area,length,stamp} of beds){
    const p=line.path,mid=p.at((start+end)/2)
    const part=g.catalog.add('rib',[mid.x,mid.y+centre,mid.z],[length,bedThick,bedWidth],length/1000,mid.a,[id,id],id)
    part.underCover=true
    part.materials=[{sku:panelStock.sku,qty:area}]
    g.use(part,()=>{
      // Cut vertically over the support centre, with the top at the
      // original ballast datum. A darker heart ply shows at the edge.
      const section=(s:number)=>{
        const q=p.at(s)
        return (y:number,z:number):V3=>[q.x-Math.sin(q.a)*z,q.y-y,q.z+Math.cos(q.a)*z]
      }
      const n=Math.ceil((end-start)/9)
      let u=section(start)
      for(let i=1;i<=n;i++){
        const v=section(lerp(start,end,i/n))
        for(const k of sides){
          const z=half*k,y=k===1?bedTop:bedBottom
          const edge=(a:number,b:number,tone:number)=>
            g.face([u(a,z),v(a,z),v(b,z),u(b,z)],tone,M.wood)
          edge(bedTop,bedTop+.89,0xe2c084)
          edge(bedTop+.89,bedBottom-.89,0xac774c)
          edge(bedBottom-.89,bedBottom,0xd8b280)
          g.face([u(y,-half),v(y,-half),v(y,half),u(y,half)],k===1?0x726550:0xc89869,k===1?M.grit:M.wood)
        }
        u=v
      }
      // Mark the underside in pencil, as on the cutting diagram.
      g.along(p.at(start+stamp),()=>g.sign(0,-bedBottom-.12,0,24,6,id,{size:30,bg:'#d1ac7e',ink:'#47301c'},[PI/2,0,0]))
    })
  }
  const rand=rng(533)
  for(const {id,rail:p,yaw,offsets,top,post,left,right,area} of frames){
    const h=top-sole,k=(left+right)/2,mid=h/2,width=right-left
    const location:V3=[p.x-Math.sin(yaw)*k,sole+mid,p.z+Math.cos(yaw)*k]
    const item=g.kit('riser',location,[thick,h,width],()=>{
      g.box(0,mid-cap/2,0,thick,cap,width,0x996d46,M.veneer)
      for(const offset of offsets){
        const z=offset-k
        g.box(0,-mid+shoe/2,z,thick,shoe,34,0x91623d,M.veneer)
        g.box(0,-mid+shoe+post/2,z,thick,post,leg,tint(0xac7d58,rand(.9,1.1)),M.veneer)
        // Two countersunk heads at each end and a pencil datum line.
        for(const s of sides){
          for(const y of [-mid+shoe+8,mid-cap-8]){
            g.cyl(thick/2+.08,y,z+s*5,3.6,.42,0x797469,M.zinc,[0,0,PI/2])
            g.box(thick/2+.31,y,z+s*5,.18,.55,2.54,0x4a3932,M.rust,[s*.65,0,0])
          }
          g.box(s*(thick/2+.03),mid-cap-15,z,.11,.49,leg,0x60462e,M.wood)
        }
      }
    },yaw,1,[id,id],id)
    item.underCover=true
    item.materials=[{sku:'timber',qty:area}]
  }
  g.finish()
}

// In-browser sweep of the actual installed, transformed triangles against a
// conservative stepped loading gauge. The analytic running tracks supply
// all positions. Static scenery is sampled independently of camera culling.
export function testClearance(){
  const {stage,rail}=window.game
  const layout=rail.layout,spacing=4
  const footprint=48
  const bandNames=['running gear','body','roof','collector']
  const zones=new Map(),paths=[]
  const key=(x,z)=>x*4096+z
  const cell=x=>Math.floor(x/footprint)
  const report={limits:{spacing,poseIncrement:1,bands:bandNames},routes:{},triangles:0,instances:0}
  for(const c of layout.circuits){
    for(const path of [c.path,c.siding?.path].filter(Boolean)){
      const j=c.siding,kl=path.loop?1:j.sign
      const max=path.loop?path.length:path.length-54
      const at=s=>{
        const pos=s<0&&!path.loop?c.path.at(j.joint+s*kl):path.at(s)
        if(s<0&&kl<0)pos.a+=Math.PI
        return pos
      }
      const features={}
      if(path.loop&&c.tunnelFollow){
        for(const [i,[a,b]] of c.tunnel.entries()){
          features['entrance'+(i+1)]={lo:a-60,hi:a+36,margin:{}}
          features['bore'+(i+1)]={lo:a+36,hi:b-36,margin:{}}
          features['exit'+(i+1)]={lo:b-36,hi:b+60,margin:{}}
        }
        for(const piece of path.pieces)if(piece.deck)
          features[piece.name]={lo:piece.s+piece.deck[0],hi:piece.s+piece.deck[1],margin:{}}
      }else if(path.loop){
        const bridge=path.pieces.find(p=>p.name==='truss'||p.name==='girder1')
        const [entrance,exit]=c.tunnel[0]
        const half=bridge.name==='truss'?bridge.length/2:bridge.length
        const interval=(lo,hi)=>({lo,hi,margin:{}})
        const a=bridge.s,b=a+half*2
        features.approach=interval(a-124,a)
        features.firstHalf=interval(a,a+half)
        features.secondHalf=interval(a+half,b)
        features.departure=interval(b,b+124)
        features.portalA=interval(entrance-60,entrance+36)
        features.bore=interval(entrance+36,exit-36)
        features.portalB=interval(exit-36,exit+60)
      }
      const structure={length:path.length,lowestMargin:{},stock:{},slices:0,features}
      const route=path.id
      report.routes[route]=structure
      const slices=[]
      const total=Math.ceil(max/spacing),ds=max/total
      for(let i=0;i<total;i++){
        const q=at(ds*(i+.5))
        const spans=Object.values(features).filter(f=>ds*i<f.hi&&ds*(i+1)>f.lo)
        const segment={x:q.x,y:q.y,z:q.z,a:Math.cos(q.a),b:Math.sin(q.a),grade:Math.tan(q.incline??0),s:ds*(i+.5),h:ds/2+.05,route,spans,
          bands:[[.35,5.85,0,0],[5.85,24.87,0,0],[24.87,27.85,0,0],[27.85,34.08,0,0]]}
        slices.push(segment)
        const k=key(cell(q.x),cell(q.z))
        if(!zones.has(k))zones.set(k,[])
        zones.get(k).push(segment)
      }
      structure.slices=slices.length
      // Sweep each distinct combination of car length, width and truck
      // spacing. Some locomotives have a shorter base than the train they
      // haul. Applying their pivot to a coach distorts both throws.
      const profiles=new Map()
      for(const m of layout.stock){
        const fits=!j || path.loop || m.lengths.reduce((a,b)=>a+b,0)+102<=path.length
        if(!fits)continue
        for(const [i,length] of m.lengths.entries()){
          const v=m.vehicles?.[i],width=v?.width??m.width,pivot=v?.pivot??m.pivot
          const k=[length,width,pivot,JSON.stringify(m.tilt)].join('/')
          if(!profiles.has(k))profiles.set(k,{width,pivot,length,tilt:m.tilt,cars:[]})
          profiles.get(k).cars.push([m.id,i+1])
        }
      }
      structure.profiles=[]
      for(const m of profiles.values()){
        const data={halfWidth:m.width*.5,car:m.length,pivot:m.pivot,centerThrow:0,endThrow:0,
          greatestBodyRadius:0,maxTilt:0,nominalWireGap:35.17-.117/2-34.08}
        const len=data.car*.5-2.8
        const extents=[[len,Math.max(9.31,data.halfWidth+.16)],[len,data.halfWidth+.51],
          [len,Math.min(9.85,data.halfWidth+.1)],[Math.min(len,58),5.67]]
        const extra=Math.ceil(len+6)
        for(let cc=-extra;cc<max+extra;cc++){
          let half=m.pivot*.5
          let a,b
          for(let i=0;i<4;i++){
            a=at(cc-half);b=at(cc+half)
            half+=(m.pivot-Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y))*.51
          }
          const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,theta=Math.atan2(b.z-a.z,b.x-a.x),o=at(cc)
          data.centerThrow=Math.max(data.centerThrow,Math.hypot(x-o.x,z-o.z))
          for(const sign of [-1,1]){
            const edge=at(cc+len*sign)
            data.endThrow=Math.max(data.endThrow,Math.abs(-(x+len*sign*Math.cos(theta)-edge.x)*Math.sin(edge.a)+(z+len*sign*Math.sin(theta)-edge.z)*Math.cos(edge.a)))
          }
          const u=Math.cos(theta),v=Math.sin(theta)
          const yaw=b.a-a.a
          const bank=m.tilt?Math.min(m.tilt.maxDegrees*Math.PI/180,m.tilt.leverage*Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))):0
          data.maxTilt=Math.max(data.maxTilt,bank*180/Math.PI)
          // At a fixed world height the tilted plane has a secant-scaled
          // half width. Apply the largest displacement to BOTH sides.
          const bounds=bank?extents.map(([len,width],i)=>{
            const [bottom,top]=slices[0].bands[i]
            const h=Math.max(Math.abs(bottom-m.tilt.axis),Math.abs(top-m.tilt.axis))
            return [len,width/Math.cos(bank)+h*Math.tan(bank)]
          }):extents
          const first=Math.max(0,Math.floor((cc-len-6)/ds)),last=Math.min(total-1,Math.ceil((cc+len+6)/ds))
          for(let i=first;i<=last;i++){
            const q=slices[i]
            const ca=u*q.a+v*q.b,sa=v*q.a-u*q.b
            const dx=(x-q.x)*q.a+(z-q.z)*q.b
            const side=-(x-q.x)*q.b+(z-q.z)*q.a
            const cz=side-dx*sa/ca
            for(let k=0;k<4;k++){
              const [hl,hw]=bounds[k]
              // Upper fittings lean longitudinally by up to 0.93 mm
              // on the 2.7% ramps. Include the extra projected length.
              const pitch=c.tunnelFollow?slices[0].bands[k][1]*Math.abs((b.y-a.y)/m.pivot):0
              if(Math.abs(dx)>hl*ca+hw*Math.abs(sa)+q.h+.52+pitch)continue
              // Intersect the strip with the end planes of the body. The
              // ±0.53 mm length allowance encloses the samples in between.
              const end=hl+.53+q.h*ca+pitch
              let low=cz-hw/ca,high=cz+hw/ca
              if(Math.abs(sa)>.00001){
                const side1=side+(dx*ca-end)/sa,side2=side+(dx*ca+end)/sa
                low=Math.max(low,Math.min(side1,side2))
                high=Math.min(high,Math.max(side1,side2))
              }
              if(low>high)continue
              const pad=.098+q.h*Math.abs(sa)/ca
              const band=q.bands[k]
              band[2]=Math.min(low-pad,band[2])
              band[3]=Math.max(high+pad,band[3])
              if(k===1)data.greatestBodyRadius=Math.max(data.greatestBodyRadius,-low,high)
            }
          }
        }
        const index=structure.profiles.length
        structure.profiles.push({...data,cars:m.cars})
        for(const [id] of m.cars){
          const row=structure.stock[id]??={centerThrow:0,endThrow:0,greatestBodyRadius:0,profiles:[]}
          if(!row.profiles.includes(index))row.profiles.push(index)
          for(const name of ['centerThrow','endThrow','greatestBodyRadius'])row[name]=Math.max(row[name],data[name])
        }
      }
      paths.push({route,slices,structure})
    }
  }
  function clip(pts,index,sign,edge){
    const out=[]
    let a=pts.at(-1)
    if(!a)return pts
    for(const b of pts){
      const m=sign*(a[index]-edge),n=sign*(b[index]-edge)
      if((m<0)!==(n<0)){
        const f=m/(m-n)
        out.push([a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),a[2]+f*(b[2]-a[2])])
      }
      if(n>=0)out.push(b)
      a=b
    }
    return out
  }
  const ceiling=Math.max(...paths.map(({slices})=>Math.max(...slices.map(q=>q.y))))+34.2
  function near(x0,y0,z0,x1,y1,z1,fn){
    if(y1<.28||y0>ceiling)return
    for(let ix=cell(x0-23);ix<=cell(x1+23);ix++)for(let iz=cell(z0-23);iz<=cell(z1+23);iz++){
      const cells=zones.get(key(ix,iz))
      if(!cells)continue
      for(let i=0;i<cells.length;i++){
        const q=cells[i]
        if(q.x<x0-22||q.x>x1+22||q.z<z0-22||q.z>z1+22||q.y+34.2<y0||q.y+.28>y1)continue
        if(fn(q))return true
      }
    }
  }
  const contacts=new Map()
  const edge=new Map()
  const {table:[width,,depth]}=layout
  function checkEdges(pts,id,mode){
    if(mode===24||mode===32)return
    const item=stage.catalog.items[id-1]
    if(['shell','case-415','alpenbild','timber','22-018BK','22-082','24-840BK'].includes(item?.sku))return
    for(const p of pts){
      const excess=Math.max(Math.abs(p[0])-width/2,Math.abs(p[2])-depth/2)
      if(excess<.001)continue
      if(edge.get(id)?.excess>=excess)continue
      edge.set(id,{id,sku:item?.sku,mode,point:p,excess,base:item?.pos})
    }
  }
  function test(pts,id,mode){
    if([24,32].includes(mode))return
    const [a,b,c]=pts
    const y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1])
    if(y1<.28||y0>ceiling)return
    const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),z0=Math.min(a[2],b[2],c[2]),z1=Math.max(a[2],b[2],c[2])
    report.triangles++
    const item=stage.catalog.items[id-1]
    near(x0,y0,z0,x1,y1,z1,q=>{
      const t0=(a[0]-q.x)*q.a+(a[2]-q.z)*q.b,t1=(b[0]-q.x)*q.a+(b[2]-q.z)*q.b,t2=(c[0]-q.x)*q.a+(c[2]-q.z)*q.b
      if(Math.max(t0,t1,t2)<-q.h||Math.min(t0,t1,t2)>q.h)return
      const u0=(a[2]-q.z)*q.a-(a[0]-q.x)*q.b,u1=(b[2]-q.z)*q.a-(b[0]-q.x)*q.b,u2=(c[2]-q.z)*q.a-(c[0]-q.x)*q.b
      if(Math.max(u0,u1,u2)<-20||Math.min(u0,u1,u2)>20)return
      let local=[[t0,a[1]-q.y-q.grade*t0,u0],[t1,b[1]-q.y-q.grade*t1,u1],[t2,c[1]-q.y-q.grade*t2,u2]]
      local=clip(clip(local,0,1,-q.h),0,-1,q.h)
      if(!local.length)return
      for(let k=0;k<4;k++){
        const [low,high,left,right]=q.bands[k]
        if(y1<low+q.y-Math.abs(q.grade)*q.h||y0>high+q.y+Math.abs(q.grade)*q.h)continue
        const span=clip(clip(local,1,1,low),1,-1,high)
        if(!span.length)continue
        const min=Math.min(...span.map(p=>p[2])),max=Math.max(...span.map(p=>p[2]))
        const gap=Math.max(min-right,left-max)
        const plant=mode===17||mode===18
        const row=report.routes[q.route].lowestMargin,band=bandNames[k]
        const name=item?.key??'untagged'
        const key=q.route+' / '+id+' / '+band+' / '+(plant?'foliage':'physical')
        if(!plant&&(!row[band]||gap<row[band].gap))row[band]={gap,name,s:q.s}
        if(!plant)for(const f of q.spans){
          const m=f.margin
          if(!m[band]||gap<m[band].gap)m[band]={gap,name,s:q.s}
        }
        if(gap>.001||contacts.get(key)?.gap<=gap)continue
        contacts.set(key,{id,sku:item?.sku,name,band,mode,plant,gap,route:q.route,s:q.s,x:q.x,y:q.y,z:q.z,
          size:item?.size,base:item?.pos,range:[left,right],local:span[0]})
      }
    })
  }

  stage.scene.updateMatrixWorld(true)
  stage.scene.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry
    const a=g.attributes.position,index=g.index,tag=g.attributes.iTag,look=g.attributes.iLook
    if(!tag||!look)return
    const transform=mesh.matrixWorld.clone()
    const instances=mesh.isInstancedMesh?mesh.count:1
    for(let k=0;k<instances;k++){
      if(mesh.isInstancedMesh){
        const id=tag.getX(k)
        mesh.getMatrixAt(k,transform)
        transform.premultiply(mesh.matrixWorld)
        const e=transform.elements
        // Check *all* dimensions, including decorations far from the rails.
        // In a variadic material call an RGB value in the depth slot can
        // otherwise paint a thin stripe through the entire room.
        if(e.some(v=>!Number.isFinite(v)||Math.abs(v)>12_000)){
          throw Error('Invalid mesh dimension at '+stage.catalog.items[id-1]?.key+' '+e.join(', '))
        }
        if(stage.catalog.items[id-1]?.moving||[24,32].includes(look.getW(k)))continue
        const u=.58*(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))
        const v=.58*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))
        const w=.58*(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10]))
        if(Math.abs(e[12])+u<width/2&&Math.abs(e[14])+w<depth/2&&!near(e[12]-u,e[13]-v,e[14]-w,e[12]+u,e[13]+v,e[14]+w,()=>true))continue
      }
      report.instances++
      const m=transform.elements
      const vtx=i=>{
        const j=index?index.getX(i):i
        const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
        return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]]
      }
      for(let j=0;j<(g.userData.fullCount??index?.count??a.count);j+=3){
        const it=mesh.isInstancedMesh?k:index?index.getX(j):j,id=tag.getX(it)
        if(stage.catalog.items[id-1]?.moving)continue
        const pts=[vtx(j),vtx(j+1),vtx(j+2)]
        checkEdges(pts,id,look.getW(it))
        test(pts,id,look.getW(it))
      }
    }
  })
  report.hits=[...contacts.values()].sort((a,b)=>a.gap-b.gap)
  report.outsideTable=[...edge.values()].sort((a,b)=>b.excess-a.excess)
  report.summary={overhangs:edge.size,solid:report.hits.filter(d=>!d.plant).length,foliage:report.hits.filter(d=>d.plant).length}
  return JSON.parse(JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(5):v))
}

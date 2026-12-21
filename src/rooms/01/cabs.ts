import * as T from 'three'
import { Shop, M } from '../../render/workshop.ts'
import { PI, smooth, lerp, type V3 } from '../../core/geometry.ts'

const orange=0xed6710,seal=0x141620,black=0x11131c,grey=0x777f83,chrome=0xc3cece
const white=0xf1efe6,blackGlass=0x18222e,side=[-1,1]
export const headLength=21.65
export const endLength=10.65
type Finish=[number,number]
// Front and side stripe heights are independent. The long dimension runs
// towards +X, with a slightly crowned face and elliptical corners. A shared
// grid keeps the paint edge continuous through the compound curve.
type Section=[frontY:number,sideY:number,depth:number,width:number,cornerDepth:number,ink:number,mat?:number,glass?:boolean]
const P=12,Q=14,S=9,F=P+Q+S
export function shell(g:Shop,x:number,len:number,panoramic:boolean,rows:Section[]){
  for(const s of side){
    const points=rows.map(([y,sideY,d,w,depth])=>{
      const r=Math.min(panoramic?3.31:2.21,w*.49),arc=w-r,crown=panoramic?.266:.105
      const vertices:V3[]=[]
      function q(u:number,z:number){
        const rise=panoramic?smooth(1.44,9.65,u):smooth(.16,4.4,u)
        vertices.push([x-u,lerp(y,sideY,rise),z*s])
      }
      for(let i=0;i<=P;i++)q(d+crown*(i/P)**2,arc*i/P)
      for(let i=1;i<=Q;i++){
        const a=i*PI*.5/Q
        q(d+crown+depth*(1-Math.cos(a)),arc+r*Math.sin(a))
      }
      const begin=d+crown+depth,end=Math.max(begin+.05,panoramic?9.92:5.7)
      for(let j=1;j<=S;j++)q(lerp(begin,end,j/S),w)
      // Door-side return to the main extrusion.
      q(len,w)
      return vertices
    })
    const xyz=(a:V3)=>new T.Vector3(...a)
    const normals=points.map((ring,j)=>ring.map((p,i)=>{
      const dy=xyz(points[Math.min(points.length-1,j+1)][i]).sub(xyz(points[Math.max(0,j-1)][i]))
      const tangent=xyz(ring[Math.min(ring.length-1,i+1)]).sub(xyz(ring[Math.max(0,i-1)]))
      const n=dy.cross(tangent).normalize().multiplyScalar(s)
      if(!i){n.z=0;n.normalize()}
      return n.toArray()
    }))
    for(let j=1;j<rows.length;j++){
      const row=rows[j]
      const a=points[j-1],b=points[j],na=normals[j-1],nb=normals[j]
      for(let i=0;i<a.length-1;i++){
        let finish:Finish=[row[5],row[6]??M.coach]
        if(row[7] && (i<P+2 || i>=P+4 && i<F))finish=[blackGlass,M.windshield]
        g.face([a[i],a[i+1],b[i+1],b[i]],finish[0],finish[1],undefined,[na[i],na[i+1],nb[i+1],nb[i]])
      }
    }
    for(const j of [0,rows.length-1])g.face([...points[j],[x-len,rows[j][1],0]],rows[j][5],M.coach)
  }
}
function panel(g:Shop,w:number,h:number,z:number,r:number,c:number,m:number){
  const vertices:V3[]=[]
  const a=w/2-r,b=h/2-r
  for(const [i,[sx,sy]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()){
    for(let k=0;k<=5;k++){
      const u=(i+k/5)*PI*.5
      vertices.push([sx*a+r*Math.cos(u),sy*b+r*Math.sin(u),z])
    }
  }
  g.face(vertices,c,m)
}
function drivingRoom(g:Shop,x:number,len:number,panoramic:boolean){
  const depth=panoramic?6.6:4.1
  const tint=panoramic?0x303335:0x285676
  const wallTop=panoramic?13.3:17.82
  g.box(x-len+.43,(wallTop+7.38)*.5,0,.48,wallTop-7.38,18.52,0x3e4444,M.interior)
  for(const s of side){
    if(!panoramic)g.box(x-len+.55,19.31,s*5.63,.49,5.14,6.94,tint,M.interior)
    else{
      g.box(x-len*.62,13.07,s*8.65,len*.73,2.54,.67,0x393f42,M.interior)
      g.box(x-len*.62,14.32,s*8.56,len*.73,.18,.91,0x5b5f5f,M.interior)
    }
    g.box(x-len+.54,20.89,s*(panoramic?4.3:1.16),.49,2.17,panoramic?8.61:4.26,0x8d9289,M.interior)
  }
  g.box(x-len*.56,9.69,0,len*.76,4.97,17.3,0x3b4144,M.interior)
  g.box(x-depth,12.78,0,depth*.97,.78,16.3,0x313738,M.interior)
  g.box(x-depth,13.75,3.6,4.08,1.21,6.16,seal,M.interior,[0,0,-.36])
  g.box(x-depth-2.14,13.76,3.65,.22,.91,3.8,0x498579,M.glass)
  g.cyl(x-depth-2,13.16,.24,.66,1.19,0x23292f,M.steel)
  g.cyl(x-depth-2,13.9,.24,.51,1.15,grey,M.zinc,[PI/2,0,0])
  const cx=x-len+(panoramic?4.26:2.26)
  g.box(cx,13.44,3.73,3.61,.85,3.86,tint,M.interior)
  g.box(cx-1.43,15.31,3.73,.8,4.62,3.86,tint,M.interior,[0,0,.11])
  g.box(cx-1.72,17.88,3.73,.94,1.06,2.89,tint,M.interior)
  g.box(x-len*.71,20.88,0,len*.43,.51,16.81,0xacaba3,M.interior)
}
function cabSide(g:Shop,x:number,local:boolean,panoramic:boolean){
  for(const s of side)g.at([x,0,(local?9.81:9.71)*s],s>0?0:PI,()=>{
    const u=(panoramic?-15.49:-7.96)*s
    const top=panoramic?20.45:21.51
    for(const [tx,w,h,y] of panoramic?[[u,2.92,6.33,16.89],[-11.96*s,2.46,4.69,16.11]]:[[u,3.1,6.39,17.73]]){
      g.at([tx,y,.11],0,()=>{
        panel(g,w+.25,h+.34,.05,.38,0x777f85,M.zinc)
        panel(g,w,h,.085,.3,black,M.lacquer)
        panel(g,w-.5,h-.59,.12,.21,0x283a41,M.polished)
      })
    }
    // Etched outline, step and handles at the cab door.
    const outer=panoramic?1.92:2.08,y0=panoramic?8.52:8.27
    for(const q of side){
      g.box(u+q*outer,(y0+top)/2,.097,.069,top-y0,.046,0x666c6d,M.zinc)
      g.cyl(u+q*(outer+.26),13.4,.18,.093,6.22,0xa6b1af,M.steel)
      for(const k of [10.36,16.44])g.box(u+q*(outer+.26),k,.11,.13,.087,.18,chrome,M.zinc)
    }
    for(const y of [top,y0])g.box(u,y,.097,outer*2,.091,.046,0x707675,M.zinc)
    g.box(u+s*1.25,12.81,.17,.48,.14,.17,chrome,M.steel)
    g.sign(u+s*3.66,10.08,.135,1.48,.66,'Ｓ・Ｐ',{ink:'#20231f',bg:'#e6e1ce',border:'#1e2223',size:32})
  })
}
export function panoramicCab(g:Shop,x:number){
  drivingRoom(g,x,headLength,true)
  shell(g,x,headLength,true,[
    [6.03,7.42,2.93,8.33,3.4,0xc8c7bb],
    [6.31,7.45,2.11,8.88,3.28,white],
    [6.87,7.62,1.31,9.34,3.11,white],
    [7.72,8.1,.51,9.58,3.04,white],
    [8.37,8.76,.14,9.7,3.11,white],
    [9.12,9.45,0,9.7,3.25,white],
    [9.85,10.97,.079,9.7,3.32,white],
    [9.87,11.16,.086,9.7,3.32,orange],
    [10.08,11.49,.128,9.7,3.29,white],
    [10.38,12.55,.239,9.7,3.32,orange],
    [10.78,12.86,.413,9.7,3.35,white],
    [11.08,13.24,.527,9.7,3.36,black,M.lacquer],
    [13.42,14.13,1.71,9.68,3.41,seal,M.lacquer],
    [13.73,14.38,1.9,9.68,3.42,black,M.lacquer],
    [16.12,16.69,3.38,9.65,3.26,black,M.lacquer,true],
    [18.78,18.78,5.37,9.58,2.71,black,M.lacquer,true],
    [20.13,20.13,6.93,9.45,2.1,black,M.lacquer,true],
    [20.52,20.52,7.48,9.48,1.92,black,M.lacquer],
    [20.89,20.89,8.03,9.45,2.18,white],
    [21.42,21.42,9.12,9.16,2.26,white],
    [21.99,21.99,10.72,8.21,2.92,white],
    [22.44,22.44,13.23,6.53,3.25,white],
    [22.66,22.66,15.88,3.56,3.85,white],
    [22.72,22.72,17.07,1.7,3.69,white]
  ])
  cabSide(g,x,false,true)
  for(const s of side){
    // Screen gasket, twin wipers, etched side rails and marker pockets.
    const gasket:V3[]=[[-2.31,13.62,6.89],[-3.78,16.12,6.87],[-5.77,18.78,6.81],[-7.31,20.13,6.72]]
    for(let k=1;k<gasket.length;k++){
      const p=(i:number):V3=>[x+gasket[i][0]+.18,gasket[i][1],gasket[i][2]*s]
      g.tube(p(k-1),p(k),.211,black,M.lacquer)
    }
    g.tube([x-1.87,13.6,s*4.27],[x-3.09,15.72,s*5.97],.157,0x0b0e13,M.lacquer)
    g.tube([x-3.04,15.64,s*5.92],[x-4.79,17.94,s*5.97],.119,0x20252b,M.zinc)
    g.tube([x-1.84,13.61,s*4.02],[x-2.99,15.68,s*5.79],.09,0x444846,M.zinc)
    g.tube([x-1.76,13.69,s*4.26],[x-1.9,13.65,s*4.26],.316,black,M.lacquer)
    g.at([x-9.68,21.35,4.32*s],[0,0,.99],()=>{
      g.box(0,0,0,.28,1.45,1.71,0xbeaf85,M.zinc)
      g.box(.16,0,0,.11,1.19,1.45,0x574631,M.lampLens)
    })
  }
  g.at([x-.843,12.085,0],[0,0,.471],()=>{
    g.at([.1,0,0],[0,PI/2,0],()=>{
      panel(g,13.94,2.66,.023,.41,0x0f1418,M.lacquer)
      panel(g,13.54,2.36,.051,.32,0x21222c,M.polished)
      panel(g,4.24,1.61,.099,.28,0x0f151d,M.lacquer)
    })
    g.sign(.247,.03,0,3.67,1.24,'しなの',{bg:'#ecf0cd',ink:'#24356d',border:'#799f59',size:62},[0,PI/2,0],1)
    for(const s of side)for(const z of [4.12,5.93]){
      g.cyl(.23,0,s*z,z>5?1.16:1.64,.13,black,M.lacquer,[0,0,PI/2])
      g.cyl(.31,0,s*z,z>5?.93:1.39,.07,z>5?0x421e1b:0x886e3c,M.lampLens,[0,0,PI/2])
    }
  })
  g.at([x-2.08,14.18,-5.94],[0,0,.57],()=>{
    g.sign(0,0,0,.96,.58,'A9',{ink:'#fffeef',bg:'#1a1f24',size:31},[0,PI/2,0])
  })
  // Flush access cover follows the bow instead of a box on top of the shell.
  const panelLeft:V3[]=[[-.05,9.53,-3.63],[-.04,9.07,-3.63],[-.19,8.32,-3.63],[-.5,7.72,-3.63],[-1.41,6.76,-3.63]]
  for(const s of side){
    const p=(i:number):V3=>[x+panelLeft[i][0],panelLeft[i][1],panelLeft[i][2]*s]
    for(let i=1;i<5;i++)g.tube(p(i-1),p(i),.065,0x9b9b96,M.satin)
    g.tube(p(0),[x-.029,9.53,0],.072,0xa6a79f,M.zinc)
    g.cyl(x-.037,9.19,s*3.38,.17,.098,0x8c8a82,M.satin,[0,0,PI/2])
  }
  // A shorter lower skirt with a receding tail leaves clearance to the truck.
  shell(g,x,10.64,true,[
    [1.62,1.62,3.55,7.28,2.64,grey],
    [1.84,1.84,3.79,7.34,2.68,0x9ba2a2,M.satin],
    [2.52,2.52,4.09,7.41,2.79,0x74797f],
    [5.76,5.76,2.56,8.18,2.89,0x646d73],
    [6.35,6.35,2.46,8.46,2.98,0x41494c]
  ])
  for(const z of [-5.06,-3.42,0,5.06])
    g.tube([x-3.97,2.26,z],[x-2.44,5.91,z],.068,0x474d50,M.zinc)
}

export function gangwayCab(g:Shop,x:number,local:boolean){
  const body=local?0xedece2:white
  const u=local?11.57:12.04
  const height=local?21.13:20.31
  const w=local?9.81:9.71
  drivingRoom(g,x,endLength,false)
  shell(g,x,endLength,false,[
    [6.58,7.41,1.12,w-.59,2.68,0xcdcec4],
    [6.94,7.51,.67,w-.18,2.36,body],
    [8.44,8.62,.46,w-.04,2.26,body],
    [u-(local?.78:.18),local?10.78:11.49,.21,w,2.16,body],
    [u+(local?.78:.2),12.53,.17,w,2.18,orange],
    [13.96,13.62,.21,w,2.27,local?body:black,local?M.coach:M.lacquer],
    [14.31,14.28,.25,w,2.28,seal,M.lacquer],
    [height-.34,height-.34,.66,w-.13,2.52,black,M.lacquer,true],
    [height,height,.73,w-.18,2.56,black,M.lacquer],
    [height+.49,height+.49,.78,w-.21,2.57,body],
    [height+1.86,height+1.86,.92,w-.38,2.51,body],
    [height+2.43,height+2.43,1.06,w-.75,2.62,body],
    [height+2.95,height+2.95,1.65,w-1.41,2.64,body],
    [height+3.38,height+3.38,2.73,w-3.65,2.61,body],
    [height+3.63,height+3.63,3.83,w-6.16,2.56,body]
  ])
  cabSide(g,x,local,false)
  const y=local?11.57:10.77
  for(const s of side){
    const z=s*5.95
    g.at([x-.145,y,z],[0,PI/2,0],()=>{
      panel(g,3.59,1.69,.025,.28,0x84857a,M.zinc)
      panel(g,3.36,1.47,.045,.26,0x151c22,M.lacquer)
      panel(g,3.07,1.26,.08,.23,0x282729,M.lampLens)
    })
    // Dust skirts enclose the gangway coupler on three sides.
    const skirt=0x777f7e
    g.box(x-3.13,4.69,z+s*.46,5.08,3.98,3.86,skirt,M.satin)
    g.box(x-3.81,2.18,z+s*.12,5.44,1.47,3.59,grey,M.satin)
    g.at([x-.87,3.23,s*6.72],s>0?0:PI,()=>{
      for(let i=0;i<9;i++){
        const pt=(j:number):V3=>{
          const a=PI*j/18
          return [0,-1.78*Math.sin(a),1.74*Math.cos(a)]
        }
        const a=pt(i),b=pt(i+1)
        g.face([a,b,[-4.89*s,b[1],b[2]],[-4.89*s,a[1],a[2]]],skirt,M.satin)
      }
    })
    g.box(x-.51,8.02,z+.03*s,.55,2.51,4.75,body,M.satin)
    g.tube([x-.147,9.51,4.35*s],[x-.38,9.95,8.09*s],.118,grey,M.zinc)
    g.tube([x-.08,14.64,6.38*s],[x-.23,16.65,4.39*s],.146,black,M.lacquer)
    g.tube([x-.06,14.63,6.07*s],[x-.22,16.72,4.31*s],.098,grey,M.satin)
    g.tube([x-.24,15.63,4.38*s],[x-.38,18.04,4.38*s],.157,black,M.lacquer)
    g.box(x-.346,14.13,2.64*s,.62,local?13.84:13.15,.56,local?chrome:seal,local?M.zinc:M.lacquer,[0,0,.038])
    g.box(x-.08,14.45,5.26*s,.13,.27,4.63,seal,M.lacquer)
    g.box(x-.14,height-.55,5.14*s,.17,.23,4.37,seal,M.lacquer)
    g.box(x-.67,22.59,5.53*s,.47,1.78,4.26,0x979e9b,M.zinc)
    if(!local)g.box(x-.41,22.59,5.53*s,.26,1.27,2.14,0x545344,M.lampLens)
  }
  g.at([x-.29,14.17,0],[0,0,.034],()=>{
    g.box(.08,0,0,.56,13.61,4.91,body,M.coach)
    g.box(.27,u-14.17,0,.29,local?1.56:.36,4.89,orange)
    g.at([.47,3.62,0],[0,PI/2,0],()=>{
      panel(g,4.58,6.76,.021,.61,0x0a0f19,M.lacquer)
      panel(g,3.76,6.18,.045,.58,0x253039,M.polished)
      panel(g,3.23,5.8,.068,.52,0x0f232b,M.lampLens)
    })
    if(local){
      g.box(.3,-6.32,0,.42,.65,5.28,chrome,M.zinc)
      g.box(.32,7.08,0,.53,.52,5.28,chrome,M.zinc)
      g.box(.46,-5.31,0,.35,1.95,3.26,0xb3b8b7,M.zinc)
      for(let i=-2;i<=2;i++)g.box(.68,-5.54,i*.53,.14,.64,.16,chrome,M.steel)
    }else{
      g.box(.3,-.85,0,.46,1.79,5.14,seal,M.lacquer)
      g.box(.46,3.63,0,.27,6.9,.42,seal,M.lacquer)
    }
    for(const s of side)for(const y of [-2.14,1.86,5.48])g.box(.429,y,2.69*s,.11,.52,.29,0x838e89,M.satin)
  })
  if(local){
    g.sign(x-.367,22.57,-5.51,3.91,1.45,'松 本',{bg:'#e7e7d9',ink:'#151c25'},[0,PI/2,0],1)
    g.sign(x-.367,22.57,5.51,3.92,1.45,'ワンマン',{bg:'#368a5d',ink:'#fffff2'},[0,PI/2,0],1)
    g.box(x-.74,22.96,0,.32,1.25,3.9,0x67665b,M.steel)
    g.box(x-.559,22.96,0,.19,.96,3.51,0x0c1012,M.lampLens)
  }else g.sign(x+.018,13.18,5.63,3.91,1.36,'しなの',{bg:'#cfe49b',ink:'#1d294b'},[0,PI/2,0],1)
  g.sign(x-.108,14.99,7.25,1.11,.61,local?'V12':'A9',{ink:'#f0f2e7',bg:'#13191d',size:30},[0,PI/2,0])
  g.box(x-3.57,1.83,0,4.86,.77,13.29,grey,M.zinc)
  g.box(x-5.62,4.73,0,1.22,4.39,11.03,0x25272a,M.dark)
  g.box(x-2.96,4.53,0,8.75,.98,1.6,seal)
  g.box(x+1.15,4.3,0,2.67,1.93,3.25,grey,M.zinc)
  g.box(x+2.51,4.3,.35,.091,1.01,1.29,0x151818,M.dark)
  g.box(x+2.51,4.2,-.83,.27,.98,.41,0x8c9390,M.zinc)
  if(local){
    g.box(x+.85,3.26,0,2.84,1.09,2.76,grey,M.satin)
    g.cyl(x+1.17,2.23,0,.62,2.79,grey,M.zinc,[PI/2,0,0])
  }
  g.cyl(x-8.5,height+4.26,0,.7,1.56,0x969c99,M.zinc)
  g.cyl(x-8.5,height+3.81,0,1.36,.42,0xadb1b0,M.zinc)
}
export function lights(g:Shop,x:number,local:boolean,panoramic:boolean,bright:boolean){
  const color=bright?0xffe6a8:0xff1a12
  for(const s of side){
    const z=s*(panoramic?(bright?4.12:5.93):(bright?5.29:6.62))
    if(panoramic){
      g.at([x-.843,12.085,z],[0,0,.471],()=>{
        g.cyl(.36,0,0,bright?1.12:.81,.12,color,M.lamp,[0,0,PI/2])
        g.cyl(.43,0,0,bright?.55:.39,.062,bright?0xfff8d2:color,M.lamp,[0,0,PI/2])
      })
      if(bright)g.at([x-9.68,21.35,4.32*s],[0,0,.99],()=>g.box(.23,0,0,.15,1.09,1.27,color,M.lamp))
    }else{
      const y=local?11.57:10.77
      g.box(x+.035,y,z,.23,1.05,1.02,color,M.lamp)
      if(!local&&bright)g.box(x-.206,22.58,5.57*s,.22,1.06,1.72,color,M.lamp)
      if(local&&bright)g.box(x-.404,22.96,.874*s,.12,.87,1.61,color,M.lamp)
    }
  }
}

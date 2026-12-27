import { Shop,M,tint } from '../../render/workshop.ts'
import { type V3,PI,rng } from '../../core/geometry.ts'

const sides=[-1,1],body=M.coach,glass=M.windshield,metal=M.zinc
const ink=0x161a1d,chrome=0xb9bdba,red=0xa92019,clear=0x273a43
const smooth=[0,PI/2,0] as V3
const front:(s:number)=>V3=s=>[0,PI/2*s,0]

// A rounded plan section defined by station, length, width and corner radius.
// Paint, glazing and bumpers share the perimeter, including at the corners.
export type Ring=[y:number,x:number,width:number,depth:number,radius:number]
export function loft(g:Shop,a:Ring,b:Ring,c:number,m:number,lid=false){
  function rim([y,x,w,d,r]:Ring){
    const pts:V3[]=[],norms:V3[]=[]
    for(let i=0;i<4;i++){
      const sx=i===1||i===2?-1:1,sz=i>1?-1:1
      for(let j=0;j<=5;j++){
        const ang=(i+.2*j)*PI/2,u=Math.cos(ang),v=Math.sin(ang)
        pts.push([x+sx*(w*.5-r)+u*r,y,sz*(d*.5-r)+v*r])
        const ny=((a[1]-b[1])*u+Math.abs(u)*(a[2]-b[2])*.5+Math.abs(v)*(a[3]-b[3])*.5)/(b[0]-a[0])
        norms.push([u,ny,v])
      }
    }
    return {pts,norms}
  }
  const p=rim(a),q=rim(b)
  for(let j=0;j<p.pts.length;j++){
    const k=(j+1)%p.pts.length
    g.face([p.pts[j],q.pts[j],q.pts[k],p.pts[k]],c,m,undefined,
      [p.norms[j],q.norms[j],q.norms[k],p.norms[k]])
  }
  if(lid)g.face(q.pts,c,m)
}
export function wheels(g:Shop,x:number,side:number,r:number,depth:number,large:boolean){
  const z=side*(depth/2+.11)
  g.at([x,r,z],side<0?PI:0,()=>{
    const disc=(d:number,amount:number,v:number,c:number,m:number)=>g.shape('turning',0,0,v,d,amount,d,c,m,[PI/2,0,0])
    disc(r*2+.47,.18,-.04,0x1d1c1c,M.dark)
    disc(r*2,1.64,-.52,0x252629,M.dark)
    disc(r*1.65,.27,.22,0x343538,M.paint)
    disc(r*1.29,.27,.31,0x0c1216,M.dark)
    disc(r*1.17,.22,.42,large?0x898d8a:chrome,M.steel)
    disc(r*.77,.27,.47,large?0x494d4c:0x8b928c,metal)
    disc(r*.47,.29,.54,chrome,M.steel)
    for(let j=0;j<(large?8:5);j++){
      const a=PI*2*j/(large?8:5)
      const u=Math.sin(a),v=Math.cos(a)
      g.cyl(u*r*.48,v*r*.48,.557,large?.53:.26,.12,0x202429,M.dark,[PI/2,0,0])
      if(large)g.cyl(u*r*.29,v*r*.29,.66,.21,.18,0xd0cfba,metal,[PI/2,0,0])
    }
    g.shadow(0,-r+.034,-.53,r*3.4,5.04,.77)
  })
}
function bus(g:Shop,c:number){
  const lower=0xc4632d,stripe=0x206159,roof=0xbf4e2b,d=16.27
  const section=(y:number,w=70,thickness=d):Ring=>[y,0,w,thickness,.98]
  g.box(0,2.37,0,69,2.5,14.91,0x272a2a,M.dark)
  loft(g,section(1.34,69.6,16),section(3.01),lower,body)
  loft(g,section(3.01),section(4.98),lower,body)
  loft(g,section(4.98),section(8.36),c,body)
  loft(g,section(8.36),section(8.92),stripe,body)
  loft(g,section(8.92),section(9.36),ink,M.lacquer,true)
  loft(g,section(9.36,69.93,16.14),section(16.93,69.47,16.05),clear,glass)
  loft(g,section(16.93,69.52,16.05),section(17.18,69.52,16.06),ink,M.lacquer)
  loft(g,section(17.18,69.52,16.06),section(19.38,69.44,16.19),roof,body)
  loft(g,section(19.38,69.44,16.19),section(19.88,68.71,15.52),tint(roof,1.08),body,true)
  g.box(0,17.16,0,68.9,.37,15.29,0xddd1b4,M.seat)
  for(const s of sides){
    for(const x of [-18.72,20.62])wheels(g,x,s,3.23,d,true)
    for(let j=0;j<8;j++){
      const x=-22.72+j*5.83
      if(j>5&&s<0)continue
      g.box(x,10.44,5.14*s,3.46,.5,3.83,0x344a52,M.upholstery)
      g.box(x-1.64,11.63,5.14*s,.61,3.21,3.82,0x344a52,M.upholstery,[0,0,.11])
      g.box(x-1.66,13.26,5.14*s,.72,.39,3.83,0xd3af62,metal)
    }
    for(const x of [-30,-20,-6,7,18,29])g.cyl(x,13.02,s*2.93,.26,8,0xd8a452)
    g.tube([-28,15.41,s*2.98],[27,15.41,s*2.98],.21,0xa48753,M.steel)
    g.at([0,0,8.076*s],s>0?0:PI,()=>{
      const f=(u:number,y:number,w:number,h:number,z:number,col:number,m:number=body)=>g.box(s*u,y,z,w,h,.13,col,m)
      f(0,9.29,68.11,.67,.07,ink)
      for(const x of [-33.59,-26.01,-15.75,-5.01,4.87,15.61,25.84,33.59]){
        f(x,13.17,x*x>1089?1.31:.52,8.17,.13,ink,M.lacquer)
        f(x-.03,13.16,.14,7.68,.213,0x898b81,metal)
      }
      for(const x of [-20.98,-10.38])f(x,14.53,10.4,.36,.161,ink)
      for(const x of [-29.88,-9.55,.35,10.63,28.74])f(x,3.11,.1,3.36,.14,0x632a1c)
      for(let k=0;k<7;k++)f(-29.74,2.32+k*.34,5.82,.126,.19,0x673520)
      for(const x of [-24.41,-3.86,16.62])f(x,4.29,1.36,.23,.21,0x9d8e79,metal)
      g.sign(0,6.69,.18,23.4,2.38,'み な せ 交 通',{bg:'#e7dec3',ink:'#1b5546',size:34})
      g.sign(2.02,18.22,.138,15,1.31,'MINASE   BUS',{bg:'#bf4e2b',ink:'#f2deb9',size:33})
      if(s<0){
        // Both entrances are on the kerb side of this left-running bus.
        for(const u of [29.79,-29.65]){
          const h=u<0?10.23:15.14,y=16.73-h/2
          f(u,y,7.7,h,.19,ink,M.lacquer)
          for(const v of sides){
            const t=u+1.83*v
            f(t,y+.34,2.8,h-1.44,.29,0x283337,M.polished)
            f(t+.79,y+.31,.23,h-1.89,.38,0x777b71,metal)
            f(t,y-h*.5+.37,3,.22,.34,0x414650)
          }
          f(u,y,.16,h,.35,chrome,metal)
          if(u>0)f(u,1.6,7.78,.53,.33,chrome,metal)
        }
        f(10.37,14.11,9.44,3.67,.21,ink)
        g.sign(-10.37,14.11,.38,9.1,2.96,'水瀬川駅',{bg:'#19231e',ink:'#e7a840',size:43},0,1)
      }else{
        f(29.78,13.31,.47,7.16,.13,ink)
        f(30.28,11.01,6.81,.17,.18,0x9b9d96,metal)
        g.sign(20.01,7.63,.181,4.37,.94,'MS 16',{ink:'#143638',bg:'#e7dec3',size:32})
      }
    })
  }
  // Head signs, mirrors, lamp pockets and paired wipers.
  g.box(34.72,16.88,0,.29,3.13,14.59,ink,M.lacquer)
  g.sign(34.907,16.89,0,12.89,2.27,'２  水瀬川駅',{bg:'#111b1c',ink:'#ffbc4e',size:52},smooth,2)
  g.box(31.27,9.46,0,6.57,2.47,14,0x352e26,M.dark)
  g.box(29.39,10.91,4.49,3.51,1.18,3.32,0x28343b,M.interior)
  g.box(35.03,8.31,0,.21,1.94,14.17,c,body)
  g.box(35.12,5.65,0,.22,2.09,10.68,0x33302c,M.dark)
  g.box(35.18,2.79,0,.59,1.56,15.21,chrome,metal)
  g.sign(35.18,7.41,0,5.54,1.61,'みなせ',{bg:'#e7dec3',ink:'#184941',size:43},smooth)
  for(let k=0;k<4;k++)g.box(35.29,4.91+k*.43,0,.24,.163,9.36,0x989185,metal)
  for(const s of sides){
    g.box(35.16,5.37,s*6.32,.34,2.28,3.03,ink,M.lacquer)
    g.box(35.36,5.39,s*6.29,.15,1.44,1.66,0xece8ce,M.lampLens)
    g.box(35.37,4.44,s*6.29,.17,.46,1.77,0xf29b43,M.glow)
    g.box(34.75,12.47,s*7.02,.34,6.73,.45,ink,M.lacquer)
    g.tube([35.17,9.52,1.31*s],[35.07,13.35,4.6*s],.134,ink)
    g.tube([35.09,10.18,4.17*s],[35.04,14.34,4.84*s],.226,ink)
    g.tube([34.34,16.73,7.27*s],[35.94,16.62,9.45*s],.17,0x2c3436)
    g.tube([35.94,16.62,9.45*s],[35.98,14.22,9.59*s],.21,0x2c3436)
    g.box(35.98,13.42,s*9.57,.68,2.41,1.34,ink,M.lacquer)
    g.box(35.59,13.44,s*9.58,.16,2.02,.98,0x676f70,M.steel)
    g.box(-35.1,6.22,s*5.96,.37,1.46,1.81,red,M.lampLens)
    g.box(-35.11,7.14,s*5.92,.39,.41,1.74,0xeab249,M.glow)
    g.sign(s*35.58,2.93,0,3.77,1.92,'16-08',{bg:'#105b44',ink:'#edf3cc',size:31},front(s))
  }
  g.box(-34.96,10.29,0,.29,3.71,14.21,c,body)
  g.box(-34.97,12.41,0,.19,.36,14.32,ink,M.lacquer)
  g.box(-34.61,15.04,0,.38,2.01,7.21,ink,M.lacquer)
  g.sign(-34.93,15.11,0,6.86,1.66,'水瀬川',{bg:'#131b20',ink:'#f2b93d',size:31},front(-1),1)
  g.sign(-35.2,10.66,0,8.5,1.41,'みなせ交通',{bg:'#e7dec3',ink:'#205a52',size:36},front(-1))
  g.box(-35.16,2.62,0,.49,1.31,15.73,0x827f79,metal)
  for(const x of [-27,28]){
    g.cyl(x,20.12,0,4.08,.64,0xce6843,body)
    g.cyl(x,20.46,0,3.87,.27,0xde7650,body)
  }
  const roofEdge:Ring=[19.89,3.91,23.51,12.61,1.32]
  loft(g,roofEdge,[21.31,3.91,22.56,11.9,1.61],0xce6039,body,true)
  g.box(3.81,21.58,0,16.12,.42,2.8,0xdc7347,body)
  for(const s of sides)for(let j=0;j<14;j++){
    g.box(14.97,20.56,s*(.37+j*.38),1.51,.87,.13,0x863f2a,metal,[0,0,-.22])
    g.box(9.14+j*.33,21.37,s*3.79,.14,.12,3.16,0x773224)
  }
}

type Plate=(g:Shop,x:number,y:number,side:number,digits:string)=>void
function saloon(g:Shop,c:number,taxi:boolean,number:string,plate?:Plate){
  const d=11.64
  const bottom:Ring=[1.4,0,30.36,11.29,1.02],sill:Ring=[2.86,0,31,d,.85],belt:Ring=[5.46,0,30.94,d,.89]
  const hood:Ring=[6.25,0,30.59,11.21,.94],base:Ring=[6.29,-1.13,18.92,11.21,.63],top:Ring=[9.28,-1.28,12.27,9.73,.81]
  g.box(0,1.58,0,29.3,.88,10.23,0x171a1b,M.dark)
  loft(g,bottom,sill,tint(c,.76),body)
  loft(g,sill,belt,c,M.lacquer)
  loft(g,belt,hood,c,body,true)
  loft(g,base,top,clear,glass)
  loft(g,top,[9.51,-1.27,12.64,10.21,.83],tint(c,.88),body)
  loft(g,[9.51,-1.27,12.64,10.21,.83],[9.99,-1.31,11.74,9.43,1.38],c,M.lacquer,true)
  g.box(-1.08,6.29,0,17.32,.18,10.6,0x232525,M.dark)
  g.box(6.27,6.57,0,2.64,.47,9.61,0x302e26,M.dark)
  for(const s of sides){
    for(const x of [-9.44,9.41])wheels(g,x,s,2.09,d,false)
    for(const x of [-6.62,1.51])g.box(x,7.17,s*2.6,.82,2.16,3.12,0x68665b,M.interior,[0,0,.15])
    g.beam([8.14,6.3,s*5.34],[4.71,9.34,s*4.68],.42,c,body)
    g.beam([-10.28,6.28,s*5.4],[-7.11,9.4,s*4.74],.96,c,body)
    g.beam([-1.67,6.22,s*5.58],[-1.88,9.51,s*4.86],.51,c,body)
    g.box(-1.16,6.23,s*5.63,18.95,.23,.24,chrome,M.steel)
    g.box(.16,2.62,s*5.83,29.33,.24,.19,0x807f79,metal)
    g.box(11.87,6.296,s*3.65,6.76,.097,.086,tint(c,.74),M.satin)
    for(const x of [-7.32,-1.65,6.02]){
      g.box(x,4.45,5.82*s,.071,3.05,.071,tint(c,.48),M.lacquer)
      if(x<0)g.box(x+.97,5.51,5.89*s,1.22,.24,.18,chrome,M.steel)
    }
    g.tube([6.29,6.31,5.23*s],[6.54,6.71,6.15*s],.21,ink,M.satin)
    g.oval(6.68,6.87,6.32*s,1.05,.71,1.02,c,body)
    if(taxi)g.box(0,4.97,s*5.89,30.52,.66,.13,c===0xfff4ce?0xbf3023:0xdac788,M.lacquer)
    g.box(15.4*s,2.42,0,.75,.86,11.46,chrome,M.steel)
    g.box(15.59*s,2.54,0,.49,.28,11.38,ink,M.lacquer)
    g.box(15.63*s,4.81,0,.28,1.96,10.49,0x191c1b,M.lacquer)
    for(const q of sides){
      g.box(15.84*s,4.73,q*3.79,.31,1.59,2.81,chrome,M.steel)
      for(const j of [-.62,.62])g.box(15.98*s,4.74,q*(3.77+j),.17,1.31,1.16,s>0?0xc8d0ce:red,M.lampLens)
      g.box(15.73*s,3.52,q*4.56,.24,.45,1.32,0xe59342,M.glow)
    }
    if(plate)plate(g,15.92*s,2.62,s,number)
    else g.sign(15.92*s,2.66,0,2.69,1.28,number,{size:28,bg:taxi?'#244337':'#e8ebdf',ink:taxi?'#eaf0d4':'#2a453c'},front(s))
  }
  for(let i=0;i<6;i++)g.box(15.81,3.94+i*.31,0,.17,.112,4.71,chrome,M.steel)
  g.box(15.87,4.75,0,.23,1.77,.26,chrome,metal)
  g.box(-15.84,4.69,0,.21,.76,3.55,0x6a6863,metal)
  if(taxi){
    g.box(-1.1,10.19,0,1.66,.32,3.92,ink)
    g.oval(-1.1,10.81,0,1.44,1.33,3.72,0xffdda9,M.glow)
    g.sign(-.28,10.66,0,2.41,.88,'TAXI',{bg:'#ebd58b',ink:'#1c251c',size:31},smooth,1)
  }
}

export function car(g:Shop,p:V3,yaw:number,col:number,taxi=false,coach=false,plate?:Plate){
  const w=coach?70:31,d=coach?16.27:11.64
  const r=rng(Math.round(p[0]*32+p[2]))
  const digits=()=>String(Math.floor(r(10,100)))
  g.kit(taxi?'23-655A':coach?'bus':'23-500',p,[w,coach?21.8:taxi?11.55:10.01,d],()=>{
    g.shadow(0,.11,0,w*1.28,d*1.51,.88)
    if(coach)bus(g,col)
    else saloon(g,col,taxi,digits()+'-'+digits(),plate)
  },yaw)
}

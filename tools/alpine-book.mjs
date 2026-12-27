// A3 drafting sheets for room 02. Geometry comes from the playable room.
// The 1:10 sheets and the in-game full-size templates share the same arcs.
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {room} from '../src/rooms/02/room.ts'
import {width,depth,stick,circuits,tunnels,spans,portalNames,installed} from '../src/rooms/02/tracks.ts'
import {cuts,cutPlan,netTrack,trackAllowance,saw} from '../src/rooms/02/cuts.ts'
import {feeds,wiring,xs,deck,packZ} from '../src/rooms/02/wiring.ts'
import {frames} from '../src/rooms/02/trestles.ts'
import {tileAt,tileName,n,contour,trace,drawPath} from '../src/rooms/02/template.ts'
import {deg} from '../src/core/geometry.ts'
import photos from '../src/rooms/02/journeys.generated.json' with {type:'json'}

const dir=resolve(process.argv[2]||'docs/falkental')
const proof=process.argv.includes('--proof')
const ink='#153e39',red='#a63e26',fog='#526b63',line='#b8c7be',brass='#a37b37',paper='#f5f3e9',white='#ffffff'
const pages=[],textSize=3.25
const range=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('')
const fixed=(v,k=1)=>v.toFixed(k),mm=v=>fixed(v,1),m=v=>fixed(v/1000,3)
const xy=(p,k=.1,x=18,y=53)=>[x+(p.x+width/2)*k,y+(p.z+depth/2)*k]
const lineOf=id=>circuits.find(c=>c.id===id)
const at=(c,s)=>xy(c.path.at(s))
const slug=(p)=>tileName(tileAt(p.x,p.z))
const sum=(a,get)=>a.reduce((t,e)=>t+get(e),0)
const rect=(x,y,w,h,fill=white,stroke='none',s=.25,r=0)=>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" stroke="${stroke}" stroke-width="${s}" fill="${fill}"/>`
const circ=(x,y,r,fill=white,stroke='none',s=.23)=>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" stroke="${stroke}" stroke-width="${s}" fill="${fill}"/>`
const rule=(x,y,z,w,c=line,s=.22,dash='')=>drawPath(`M${n(x)} ${n(y)}L${n(z)} ${n(w)}`,c,s,dash)
const txt=(x,y,value,size=textSize,color=ink,weight=400,anchor='start',attrs='')=>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" ${attrs}>${value}</text>`
const mid=(x,y,t,s,c,b)=>txt(x,y,t,s,c,b,'middle')
const right=(x,y,t,s,c,b)=>txt(x,y,t,s,c,b,'end')
const art=(k,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${photos[k]}" preserveAspectRatio="xMidYMid slice"/>`
const block=(x,y,s,body)=>`<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${body}</g>`
const rotate=(x,y,a,body)=>`<g transform="rotate(${n(a)} ${n(x)} ${n(y)})">${body}</g>`
const num=(x,y,id,c,size=3.3)=>circ(x,y,size,c,white,.44)+mid(x,y+1.06,id,3.06,white,700)
const lines=(x,y,arr,step=5.26,s=3.1,color=fog)=>arr.map((t,i)=>txt(x,y+step*i,t,s,color)).join('')
const head=(x,y,t,e,color=ink)=>txt(x,y,t+'   /   '+e,3.75,color,700)
const artLabel=(k,x,y,w,h,t)=>art(k,x,y,w,h)+rect(x,y+h,w,6.75,ink)+txt(x+2.4,y+h+4.61,t,2.96,white,600)
const dim=(x,y,u,v,title)=>{
  const distance=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x)/deg
  return rotate(x,y,a,rule(x,y,x+distance,y,fog,.215)+
    [x,x+distance].map(t=>rule(t,y-1.45,t,y+1.45,fog,.29)).join('')+
    mid(x+distance*.5,y-1.52,title,3.47,ink,700))
}
const ruler=(x,y,s=10)=>range(10,i=>rect(x+i*10,y,10,1.75,i%2?white:ink,ink,.2))+
  [0,5,10].map(i=>mid(x+i*10,y+5.63,i*s*10+'',2.86,ink,600)).join('')+
  txt(x+106,y+1.91,'校尺 100 mm   /   Print at 100%',3.11,ink,600)+txt(x+106,y+6,'關閉符合頁面   /   Disable fit to page',2.88,fog)
function page(title,en,notes,body,scale=10){
  const id=String(pages.length+1).padStart(2,'0')
  const header=rect(0,0,420,297)+rect(15,10,13,13,ink)+mid(21.5,18.89,'02',5.27,white,700)+
    txt(32,14.3,'F A L K E N T A L     /     鷹 谷 ・ 鐘 堡 山 線',3.28,ink,700)+
    txt(32,21.1,'N  •  1∶150    /    9 mm    /    LAYOUT ATLAS',3.16,fog,600)+
    rule(119,10,119,23,brass,.6)+txt(126,16.47,title,7.12,ink,700)+
    txt(126,22.78,en,3.68,fog,600)+right(385,14.85,'A3   /   1∶'+scale,4.42,ink,700)+
    right(385,21.31,'尺寸單位   mm',3.33,fog,600)+mid(397,20.31,id,9.25,red,700)+rule(15,27,405,27,ink,.45)+
    txt(15,34.26,notes,3.53,ink,600)
  const footer=rule(15,276.46,405,276.46,ink,.4)+ruler(19,280.85,scale)+
    right(405,282.92,'數位規劃圖  •  試排後再修軌。承重、供電與通行淨空均需現場確認。',3.17,red,600)+
    right(405,287.86,'Planning study. Test fit the track and check structure, power and clearances on site.',3.12,fog)
  pages.push(`<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 420 297" role="img" aria-label="${title} · ${en}" style="font-family:Arial,'Microsoft JhengHei','Noto Sans TC',sans-serif;font-variant-numeric:tabular-nums">${header}${body}${footer}</svg>`)
}
const plan=d=>block(18,53,.1,d)
const path=(p,fill,stroke='none',w=1)=>`<path d="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
function grid(){
  const cell=38.1
  let s=plan(path(contour,'#f1f5ef',ink,4.6))
  for(let j=0;j<=8;j++){
    const x=18+j*cell
    s+=rule(x,53,x,205.4,line,.177,j%8?'1.2 1.2':'')+mid(x,210.87,j*381,2.98,fog)
    if(j<8)s+=mid(x+cell/2,50.13,String.fromCharCode(65+j),3.71,ink,700)
  }
  for(let j=0;j<=4;j++){
    const z=53+j*cell
    s+=rule(18,z,322.8,z,line,.177,j%4?'1.2 1.2':'')+txt(324,z+1.1,j*381,2.84,fog)
    if(j<4)s+=mid(14,z+cell/2+1.37,j+1,3.7,ink,700)
  }
  return s+dim(18,42.27,322.8,42.27,'3 048')+dim(10.38,205.4,10.38,53,'1 524')+
    circ(18,53,.85,red)+txt(25.8,59.5,'X →',3.11,red,700)+txt(25.8,64.1,'Z ↓',3.11,red,700)+rule(335,39,335,270.4,line,.23)
}
const station=(c,weight=40)=>{
  const {path:p,stop:s}=c,a=s.s-s.length/2,b=a+s.length
  return plan(drawPath(trace(p,a,b),c.color,weight))
}
function track(c,w=8,color=c.color){
  const p=c.path
  let s='',d=0
  const pen=(a,b,dash)=>drawPath(trace(p,a,b),color,w,dash)
  for(const [x,y] of c.tunnel){s+=pen(d,x)+pen(x,y,'17 12');d=y}
  return plan(s+pen(d,p.length))
}
function routeData(c){
  const pts=c.path.samples(2)
  const values=pts.map(p=>p.y),h=100*Math.max(...pts.map(p=>Math.abs(Math.tan(p.incline??0))))
  const r=Math.min(...c.path.pieces.filter(q=>q.radius).map(q=>q.radius))
  return {r,h,min:Math.min(...values),max:Math.max(...values),length:installed(c.path)}
}
const facts=circuits.map(routeData)
function label(x,y,t,c=ink,s=3.46,b=700){
  return txt(x,y,t,s,c,b,'middle','paint-order="stroke" stroke="white" stroke-width="1.55" stroke-linejoin="round"')
}
function arrow(c,s,yaw=0){
  const p=c.path.at(s),[x,y]=xy(p)
  return rotate(x,y,p.a/deg+yaw,path(`M${x-3} ${y-2.1}l6 2.1l-6 2.1l1.6 -2.1Z`,c.color,white,.36))
}

function overview(){
  let s=grid()+[...circuits].reverse().map(c=>station(c,32)+track(c)).join('')
  for(const [i,c] of circuits.entries()){
    const {color:k,id,name,stop}=c,f=facts[i],y=50+i*26
    s+=num(344.2,y-1.3,id,k,3.7)+txt(350.8,y,name[0],4,k,700)+right(405,y,name[1],3.39,k,600)
    s+=txt(340.45,y+6,m(f.length)+' m    /    R ≥ '+f.r+'    /    '+mm(f.h)+' %',3.33,ink,600)
    s+=txt(340.45,y+11.87,stop.title[1]+'   ·   '+stop.length+' mm',3.48,fog)
    s+=rule(340.45,y+16.24,405,y+16.24)
    const pts=[[400,2235,5860,8390],[267,1167,2240],[1432,3926,6340],[1353,3654,6200]][i]
    s+=pts.map(t=>arrow(c,t,i===3?180:0)).join('')
  }
  s+=rule(211.7,70.3,211.7,85.45,ink)+label(211.7,90.1,'岩廊站   Felsgalerie',circuits[0].color)+
    label(244.3,59.95,'眺望台站   Belvedere',circuits[1].color)+label(86.9,180.6,'鷹谷站   Falkental')+
    mid(82,191.72,'C',2.83,white,700)+mid(82,186.72,'D',2.83,white,700)
  s+=head(340,153,'讀圖','Reading the plan')+
    rule(340,161,353,161,ink,.7)+txt(357,162,'明線   Open track')+
    rule(340,168.2,353,168.2,ink,.67,'1.7 1.2')+txt(357,169.2,'隧道   Tunnel')+
    rule(340,175.4,353,175.4,ink,3.15)+txt(357,176.4,'月台   Platform')+
    path('M343 180.3l6 2.1l-6 2.1l1.6-2.1Z',ink)+txt(357,183.4,'開場方向   Initial travel')+
    lines(340,193,['四條獨立迴路，每路一列。','線路交疊處位於不同高度。','Four separate loops, one train each.','Crossings in plan are grade separated.'],5.13,3.11)
  s+=artLabel('viaduct',340.5,223,64.4,35.1,'山谷上方   /   Two bridge levels')
  s+=rule(15,217,329,217,ink,.43)+head(17,225,'軌道與用料','Atlas 2500  ·  Code 80')+
    txt(17,235.4,m(netTrack)+' m',6.85,ink,700)+txt(55,235.4,'中心線淨長   /   Installed',3.47,fog)+
    txt(17,245,m(netTrack+trackAllowance*1000)+' m',6.85,ink,700)+txt(55,245,'預切總長   /   Blanks',3.47,fog)+
    txt(17,254.7,'37 × '+mm(stick),6.38,ink,700)+txt(55,254.7,'原料   /   Stock (mm)',3.39,fog)+
    lines(17,262.42,['38 段含一組共料，未另計備料。','38 cuts with one shared stick. No spare stock.'],5.1,3.16)
  s+=rule(118,222,118,269)+head(124,225,'定位基準','Datum')+lines(124,233.56,[
    '以矩形左後角為原點。格距 381 mm。','X 向右，Z 朝操作側，Y 為相對谷線軌頂高度。','裁後最大深度 1 459 mm，前緣中央內凹 172 mm。','Start at the rear left of the nominal rectangle.','X right, Z towards you, Y above the valley rails.','The front recess is 172 mm deep. The trimmed','outline is at most 1 459 mm from back to front.'
  ],5.43,3.24)+rule(228,222,228,269)+head(234,225,'分圖目錄','Sheet index')
  for(const [i,t] of ['四路線與裁切   /   Lines and cuts','供電引線   /   Track feeds','橋梁與隧道   /   Spans and bores','走道與檢修   /   Access and service'].entries())
    s+=txt(234,236.16+i*9.8,['02–05','06','07','08'][i],3.77,red,700)+txt(251,236.16+i*9.8,t,3.52,ink,600)
  page('全線配置與放樣基準','Track plan   /   Drafting grid','從操作側俯視。數字對應桌面模型的實際毫米數。     •     Looking down from the operator’s side. Dimensions refer to the N scale model.',s)
}

function profile(c,f){
  // The long and short routes have different horizontal and vertical scales.
  const p=c.path,base=265.35,X=31,W=259,dy=f.h?32/(f.max-f.min):1
  const x=s=>X+s*W/p.length,y=h=>base-(h-f.min)*dy
  let d=head(15,221.15,'縱斷面','Railhead profile')+
    right(329,221.15,'水平里程 s   /   Chainage (mm)      •      本圖另縮放   /   Independent scales',3.32,fog)
  const run=range(601,i=>n(x(p.length*i/600))+' '+n(y(p.at(p.length*i/600).y))+' ')
  d+=path('M'+run+'L'+x(p.length)+' '+base+'H'+X+'Z','#edf1e8')
  const grades=f.h?[f.min,(f.min+f.max)/2,f.max]:[0]
  for(const h of grades)d+=rule(X,y(h),X+W,y(h),line,.23,'1.25 1.13')+right(X-1.74,y(h)+1.15,mm(h),3.16)
  const step=p.length>3000?1000:500
  for(let s=0;s<p.length-180;s+=step)d+=rule(x(s),231.2,x(s),base+1.6,line,.19,'1.08 1.04')+mid(x(s),base+5.88,s,3.16)
  d+=rule(X+W,231.2,X+W,base+1.6)+mid(X+W,base+5.88,mm(p.length),3.29,ink,600)
  for(const [a,b] of c.tunnel)d+=rect(x(a),226,x(b)-x(a),2.7,'#62766d')
  for(const {route,from,to} of spans)if(c===route)d+=rect(x(from),226,x(to)-x(from),2.7,brass)
  d+=rect(x(c.stop.s-c.stop.length/2),229.48,c.stop.length*W/p.length,1.5,c.color)+drawPath('M'+run,c.color,.8)
  for(const j of cuts.filter(q=>q.line===c.id)){
    const a=x(j.start),b=y(p.at(j.start).y)
    d+=circ(a,b,1.08,white,c.color,.42)+mid(a,b-2.55,j.id.slice(-2),2.97,c.color,600)
  }
  d+=txt(16,229.13,'Y ↑',3.44,red,700)
  for(const [i,[t,k]] of [['隧道 / Bore','#62766d'],['橋梁 / Span',brass],['月台 / Stop',c.color]].entries()){
    const a=232+i*7
    d+=rect(299,a-2.1,5,2.4,k)+txt(306,a,t,3.16,k,600)
  }
  d+=txt(299,256.35,'最大坡度',3.21)+txt(299,261.14,'Max. grade',3.17)+txt(299,269.65,mm(f.h)+'%',6.24,c.color,700)
  if(!f.h)d+=label(X+W*.51,249.6,'全線水平    /    Level route at Y = 0',c.color,4.3)
  return d
}

const guide=[
  {shot:'trestle',name:'西嶺木棧橋   Westbogen',x:33,y:82,start:[-8,17.8],radii:'361   /   410   /   421   /   443',
    notes:['兩端各繞一圈半。岩廊站的平坡段在第二座隧道內。','Both helices turn 1½ times. The flat station is in bore 2.']},
  {shot:'summit',name:'眺望台站   Belvedere',x:72,y:111,start:[-1,11],radii:'324',
    notes:['山頂站在後側直線。兩端都有坡道，先試跑再固定。','The summit stop is on the rear straight. Check both ramps.']},
  {shot:'heidi',name:'海蒂號   Heidi',x:95,y:109,start:[-9,-8],radii:'390   /   392',
    notes:['與 D 線相距 50 mm，同心彎道通過桌前凹口。','C and D share bend centres and a 50 mm track spacing.']},
  {shot:'meeting',name:'鷹谷站會車   Falkental',x:95,y:106,start:[-10,-10],radii:'340   /   342   /   440',
    notes:['開場逆里程行車。圖上箭頭與預切編號沿里程增加。','Opening train runs against the arrows used for chainage.']}
]
const adjust={
  'A-01':[1,-11],'A-02':[3,18],'A-03':[-11,2],'A-04':[10,3],'A-05':[7,-12],
  'A-06':[5,9],'A-07':[6,-8.6],'A-08':[2,-8],'A-09':[-7,-8],'A-10':[-6,9],
  'A-11':[-5,17],'A-12':[-10,3],'A-13':[10,0],'A-14':[-6,-12],
  'B-01':[-2,10],'B-02':[9,-2],'B-03':[0,10],'B-04':[-10,3],
  'C-10':[-9,8],'C-04':[-10,0],'D-04':[-10,0],'D-10':[-2,10],'D-02':[-5,-10]
}
function call(c,s,id,[dx,dy],legacy=false){
  const [x,y]=at(c,s),k=c.color
  const h=legacy?3.73:3.45
  return rule(x,y,x+dx,y+dy,white,.95)+rule(x,y,x+dx,y+dy,k,.32)+circ(x,y,1.13,k,white,.35)+
    num(x+dx,y+dy,id,k,h)
}
function lineSheet(c,i){
  const f=facts[i],p=c.path,k=c.color,box=guide[i],jobs=cuts.filter(q=>q.line===c.id)
  let s=grid()
  for(const o of circuits)if(o!==c)s+=plan(drawPath(trace(o.path),'#ced7ce',3.4))
  for(const bridge of spans)if(bridge.route===c)s+=plan(drawPath(trace(p,bridge.from,bridge.to),'#d6b271',31))
  const stop=c.stop
  s+=station(c,35)+track(c,9.6)+profile(c,f)
  for(const [j,part] of jobs.entries()){
    const t=p.at(part.start),q=adjust[part.id]??[-10.2*Math.sin(t.a),10.2*Math.cos(t.a)]
    s+=call(c,part.start,part.id.slice(-2),q)
    if(j%2===0||i===1)s+=arrow(c,part.mid)
  }
  const [x,y]=at(c,0),[dx,dy]=box.start
  s+=rule(x,y,x+dx,y+dy,ink,.37)+circ(x,y,.89,white,ink,.47)+label(x+dx,y+dy+1.2,'s 0',ink,3.19)
  const a=box.x,b=box.y
  s+=rect(a-2,b-15.5,71.25,54.64,white,line,.24,.8)+
    txt(a,b-9.06,'R   '+box.radii,3.46,k,700)+txt(a,b-3.69,'Y   '+mm(f.min)+' – '+mm(f.max)+'  mm',3.29,ink,600)+
    artLabel(box.shot,a,b,67.2,30.13,box.name)+
    rect(a-2,b+39.1,90.08,15.4,white,line,.24,.8)+lines(a,b+45.56,box.notes,5.04,3.05,ink)
  s+=head(340,43.33,'裁切對照','Flex track',k)+txt(340,50.7,'段號    料號    里程         淨長     預切長',3.05,fog)+
    rect(340,53.37,65.05,7.24,k)
  const table=(y,values,color=ink,bold=400)=>values.map((t,j)=>right([349.12,358.2,374.77,390.69,403][j],y,t,3.22,color,bold)).join('')
  s+=table(58.33,['ID','#','s','Net','Cut'],white,600)
  jobs.forEach((q,j)=>{
    const y=60.64+j*7.2
    if(j%2===0)s+=rect(340,y,65,7.2,'#f0f4ef')
    s+=table(y+4.99,[q.id.slice(-2),q.stick,mm(q.start),mm(q.length),q.blank],q.stick===37?red:ink,q.stick===37?700:400)
  })
  const stock=sum(jobs,q=>q.blank)
  const h=63.5+jobs.length*7.2
  s+=rule(340,h-1.81,405,h-1.81,k,.38)+txt(340,h+4,'總長   /   Total',3.22,fog)+
    right(390.69,h+4,mm(f.length),3.23,ink,700)+right(403,h+4,stock,3.23,ink,700)
  s+=lines(340,h+12,[
    '圓點為裁切段起點。# 指原料編號。','s 是從零點起算的水平里程。','淨長沿坡度計算。預切含外軌及鋸縫。','Dots mark starts. # is the stock ID.','s measures plan distance from zero.','Net follows the grade. Cut includes','extra outer rail and '+saw+' mm saw loss.'
  ],5.13,3.16)
  if(i===0||i===3)s+=lines(340,h+51.3,['A-14 與 D-10 共用第 37 根原料。','Stick 37 serves A-14 and D-10.'],5.04,3.17,red)
  if(i===1)s+=artLabel('viaduct',340.4,164.8,64.6,35.3,'鐘堡石拱橋   /   Kronenbrücke')
  s+=rule(340,229,405,229,k,.33)+head(340,236.63,stop.title[0],stop.title[1],k)
  const h0=p.at(stop.s)
  s+=lines(340,244.6,[
    '月台   /   Platform     '+stop.length+' mm','中心   /   Centre        s '+mm(stop.s),'Y   '+mm(h0.y)+' mm    •    '+slug(h0),
    '淨軌   /   Installed      '+m(f.length)+' m'
  ],7,3.44,ink)
  page(c.id+'    '+c.name[0],c.name[1]+'   /   '+stop.title[1],
    '以起點依序試排，彎軌就位後分開修整左右軌。     •     Arrows follow increasing s. Lay out each bend and trim the two rails separately after fitting.',s)
}

const leads=[[9,8],[-10,-6],[-7,-9],[-11,-6],[10,-5],[10,9],[-5,8],[10,2],[11,6],[9,6],[-10,-2],[-10,-4],[-11,4],[-8,9]]
function electrics(){
  let s=grid()
  for(const c of circuits)s+=track(c,3.7,'#afbeb2')
  const pairs=[...wiring]
  assert.equal(pairs.length,leads.length)
  for(const [id,q] of pairs){
    const c=lineOf(id[2])
    const points=q.route.map(([x,,z])=>xy({x,z}).map(n).join(' '))
    s+=drawPath('M'+points.join('L'),white,1.09)+drawPath('M'+points.join('L'),c.color,.6)
  }
  for(const [i,c] of circuits.entries()){
    const [x,y]=xy({x:xs[i],z:packZ})
    s+=rect(x-6.2,y-18.1,6.6,2.36,c.color,white,.24)+rule(x-4.36,y-15.76,x-4.36,y-6.25,c.color,.52)
    s+=rect(x-6.9,y-6.25,13.8,12.5,c.color,white,.4,.58)+mid(x,y+1.62,c.id,4.4,white,700)
  }
  for(const [j,[id,q]] of pairs.entries()){
    const cut=id.slice(2),c=lineOf(id[2]),[x,,z]=q.route[0],[u,v]=xy({x,z}),[a,b]=leads[j]
    s+=rule(u,v,u+a,v+b,c.color,.41)+circ(u,v,1.5,c.color,white,.37)+rect(u+a-5.41,v+b-2.89,10.82,5.78,c.color,white,.28,.82)+
      mid(u+a,v+b+1.04,cut,3.1,white,700)
  }
  s+=head(340,43.33,'供電線對','Track feeds')+lines(340,50.84,['起點             放樣圖             線長'],5,3.04,fog)+
    rect(340,53.45,65.05,7.4,ink)+txt(342,58.6,'Feed',3.34,white,700)+mid(372,58.6,'Tile',3.34,white,700)+right(402.4,58.6,'mm',3.34,white,700)
  pairs.forEach(([id,q],i)=>{
    const y=61+i*7.74,c=lineOf(id[2]),[x,,z]=q.route[0]
    if(i%2===0)s+=rect(340,y,65,7.74,'#f0f4ef')
    s+=txt(342,y+5.4,id,3.32,c.color,700)+mid(372,y+5.4,slug({x,z}),3.3)+right(402.5,y+5.4,mm(q.length),3.3)
  })
  const len=sum(pairs,([,p])=>p.length)
  s+=rule(340,170.25,405,170.25,ink,.43)+txt(341,177.84,'雙芯線估計   Total pair cable',3.23,ink,600)+txt(341,187.23,m(len)+' m',6.19,ink,700)
  s+=lines(340,195.82,[
    '每路含 110 mm 引線與整線預留。','清單加 15% 共 '+m(len*1.15)+' m。','Allow 110 mm per run for tails and','a loop. The parts list adds 15%.','Other circuits are separate.'
  ],5.11,3.23)
  s+=rule(340,221.4,405,221.4,ink,.34)+head(340,229.37,'接軌片','Rail joiners')+
    txt(341,240.55,'Atlas 2539',4.27,ink,700)+right(405,240.55,feeds.size+' 對  /  pairs',3.81)+
    txt(341,249.43,'Atlas 2535',4.27,ink,700)+right(405,249.43,2*(cuts.length-feeds.size)+' 片  /  pcs',3.81)+
    lines(341,258.76,['每個接點只算一次。','Count each joint once at the start','of its outgoing flex section.'],5.12,3.18)
  s+=rule(15,217,329,217,ink,.43)+head(17,225,'接點讀法','Feed IDs')+
    lines(17,233.39,['W-A-02 位於 A-02 的起點。','圖上標號省略 W，與裁切段號對應。','俯視桌下，因此左右方向與軌道圖一致。','W-A-02 goes to the start of cut A-02.','Map labels omit W. Look down through the','board. Keep left and right as on sheet 01.'],5.67,3.28,ink)
  s+=rule(118,222,118,269)+head(124,225,'操作側','Controller shelf')+
    lines(124,233.39,['架面 Y = '+deck+'，控制器中心 Z = '+(packZ+depth/2)+'。','線路色表示所屬控制器。交叉處無接點。','架空線為造景，列車由鋼軌供電。','Controller Z '+(packZ+depth/2)+' mm. Colours identify','independent circuits. Crossovers do not join.','Rails power trains. Catenary is decorative.'],5.67,3.26,ink)
  s+=rule(228,222,228,269)+head(234,225,'試裝前','Before fitting')+
    lines(234,233.39,['線路為估算路徑。先確認支柱、抽屜及檢修空間。','依控制器說明確認負載、線徑、極性及保護。','圖中未繪市電、燈光或號誌接線。','Check posts, drawers and service routes first.','Verify rating, gauge, polarity and protection','with the controller manual. Mains omitted.'],5.67,3.26,ink)
  page('桌下配線與供電接點','Four independent rail circuits   /   Cable estimates',
    '俯視圖，線條只表示走線與所屬迴路。     •     The paths show approximate cable runs. Each coloured connection represents a pair of wires.',s)
}

function structures(){
  let s=grid()
  for(const c of circuits)s+=track(c,6.34,'#93a59b')
  const joints=[[-10,10],[7,-13],[11,5],[-3,-11],[-11,-6],[8,9],[-10,7],[6,-9],[8,-8],[-12,-6],[-9,10],[1,11]]
  for(const bridge of spans){
    const {route:c,from,to}=bridge
    s+=plan(drawPath(trace(c.path,from,to),brass,26)+drawPath(trace(c.path,from,to),white,4))
  }
  const labels=[[-1,11],[-1,10],[-20,-9],[8,10],[1,11],[1,-10],[-11,6],[9,-9]]
  for(const [i,q] of spans.entries()){
    const [x,y]=at(q.route,(q.from+q.to)*.5),[a,b]=labels[i]
    s+=rule(x,y,x+a,y+b,brass,.51)+rect(x+a-4.65,y+b-3,9.3,6,ink,white,.38,.67)+mid(x+a,y+b+1.1,'S'+(i+1),3.24,white,700)
  }
  for(const [i,{route:c,s:a}] of tunnels.entries())s+=call(c,a,i+1,joints[i],true)
  s+=head(340,43.25,'洞口','Portals')+lines(340,50.32,['位置由中心線與洞門交點決定。','Take coordinates at track centre.'],5.09,3.14,fog)
  s+=rect(340,59.38,65,7.24,ink)
  const table=(y,v,k,b)=>v.map((t,j)=>right([346,361.7,376.35,388.42,403.19][j],y,t,3.17,k,b)).join('')
  s+=table(64.4,['ID','X','Z','Y','Tile'],white,600)
  for(const [i,{route:c,s:a}] of tunnels.entries()){
    const p=c.path.at(a),j=Math.floor(i/2),y=66.62+j*22.52
    if(i%2===0)s+=rect(340,y,65,7.53,'#f1f5ef')+txt(342,y+5.23,c.id+'   /   '+portalNames[j],3.34,c.color,700)
    s+=table(y+12.51+(i%2)*6.77,[i+1,mm(p.x+width/2),mm(p.z+depth/2),mm(p.y),slug(p)],ink)
  }
  s+=rule(340,202.01,405,202.01,ink,.42)+artLabel('portal',340,207,65,34.4,'雙線洞口   /   Talberg I + II')+
    lines(340,255.42,['同色圓標依序為進出洞口。','Follow increasing s. Odd IDs enter','a tunnel and even IDs leave it.'],5.54,3.21)
  s+=rule(15,217,329,217,ink,.43)+head(16,225,'橋面範圍','Bridge decks')
  const kind={iron:'鋼拱 / Steel',lattice:'桁架 / Truss',stone:'石拱 / Stone',wood:'木構 / Timber'}
  for(let j=0;j<2;j++){
    const x=16+j*158.58
    const row=(y,v,k=ink,b=400)=>v.map((t,i)=>txt(x+[2,12,22,62,94,117,138][i],y,t,3.28,k,b)).join('')
    s+=rect(x,229.22,154.52,7.2,ink)+row(234.25,['ID','線','橋名 / Bridge','結構 / Type','起 s / From','迄 s / To','淨長 L'],white,600)
    for(let i=0;i<4;i++){
      const index=4*j+i,y=236.42+i*8.33,{route:c,from,to,style,id}=spans[index]
      if(i%2===0)s+=rect(x,y,154.52,8.33,'#f1f5ef')
      s+=row(y+5.68,['S'+(1+index),c.id,id,kind[style],mm(from),mm(to),mm(installed(c.path,from,to))],c.color,600)
    }
  }
  page('六座隧道與八段橋面','Tunnel portals   /   Bridge limits',
    'L 表示沿坡道中心線量得的橋面長，橋台位置仍需試配。     •     L follows the graded rail centre. Check each bearing position against the deck before fitting.',s)
}

function access(){
  const [rw,rh,rd]=room.room,[,h]=room.table,{x:doorX,width:w}=room.door
  const W=rw/20,D=rd/20,x=24,y=52,u=x+W,v=y+D,cx=x+W/2,cy=y+D/2
  const X=cx-width/40,Z=cy-depth/40,U=cx+width/40,V=cy+697/20
  const door=cx+doorX/20-w/40
  let s=rect(x,y,W,D,paper,ink,.68)+dim(x,45,u,45,rw)+dim(16,v,16,y,rd)+
    rect(door,v-1,w/20,2,white)+rule(door,v,door+w/20,v,red,.78,'1.42 1.1')+
    dim(door,v+6.51,door+w/20,v+6.51,w)+txt(door+w/20+2.8,v+7.7,'門位假設   /   Door position assumed',3.47,red,600)+
    rect(u-8.275,cy-45.6,8.275,91.2,'#d0d8d0',fog)+rect(cx-1698/20,y,52,6.95,'#a28b6d')+rect(cx+608/20-58.45,y,116.9,1.71,'#bc9966')+
    block(X,Z,.05,path(contour,'#fefefa',ink,7))
  for(const sg of [-1,1]){
    const px=cx+sg*1018/20,pz=cy-64/20
    s+=rect(px-12.7,pz-19.95,25.4,39.9,'#e6ded0','#8d693d',.31)
  }
  for(const c of circuits)s+=block(X,Z,.05,drawPath(trace(c.path),c.color,6.61))
  for(const r of frames){
    for(const [a,,b] of r.feet){
      const ux=cx+a/20,uy=cy+b/20
      s+=rotate(ux,uy,r.yaw/deg,rect(ux-.45,uy-.85,.9,1.7,r.line.color))
    }
  }
  s+=rect(cx-19,cy+(483-157)/20,38,15.7,'#ede1c7',brass,.37)+
    mid(cx,cy+25.2,'A      B      C      D',3.24,ink,700)+
    dim(X,Z-5.3,U,Z-5.3,width)+dim(x,cy,X,cy,(rw-width)/2)+dim(U,cy-16,u,cy-16,(rw-width)/2)+dim(U,cy+5,u-8.275,cy+5,'325.5')+
    dim(cx-26,Z,cx-26,y,(rd-depth)/2)+dim(cx+55,v,cx+55,V,rd/2-697)+
    dim(cx+11.12,v,cx+11.12,cy+640/20,rd/2-640)+label(cx-14,v-14.8,'操作側  /  Front',ink,3.52)+
    mid(cx,61.34,'後牆   /   Panorama wall',3.57,ink,700)+rule(231,39,231,270.5)
  s+=head(16,229.43,'實際空間','Site check')+
    lines(16,238.48,[
      '尺寸量至牆面，未扣腳板、窗百葉與展示架。','窗下凸緣深 165.5 mm，右側投影間距只剩 325.5 mm。','桌板須分段搬入。先試拆山體，再決定接縫與支撐。','Aisles exclude skirting, shutters and wall fixtures.','At the sill the right gap narrows to 325.5 mm in plan.','Plan transport joints and test removable terrain first.'
    ],5.67,3.18,ink)
  s+=rule(122,226,122,269)+head(129,229.43,'讀取放樣圖','A4 sheets')+
    lines(129,238.48,[
      '遊戲內從零件位置開啟原寸紙樣。','一格有四張，每張對應 190.5 × 190.5 mm。','編號順序為左後、右後、左前、右前。','Open a full-size template from a part location.','Each cell uses four 190.5 mm square tiles,','numbered from back left in reading order.'
    ],5.67,3.18,ink)
  s+=head(239,44.36,'檢修俯視圖','Riser feet and service access')+
    lines(239,53.4,[
      '色塊表示支架底座。兩座標準櫃體為 508 × 798 mm，未計把手與收邊。',
      'Coloured marks locate feet. Two 508 × 798 mm cabinets exclude handles and trim.'
    ],5.74,3.49,ink)
  s+=rect(239,65.51,165.7,8.44,ink)
  const row=(y,v,k=ink,b=400)=>v.map((t,i)=>txt(242+[0,25,55,87,126][i],y,t,3.37,k,b)).join('')
  s+=row(71.18,['線 / Line','架 / Frames','柱 / Posts','最短 / Min','最長 / Max'],white,700)
  for(const [j,c] of circuits.entries()){
    const a=frames.filter(r=>r.line===c),l=a.map(r=>r.post),yy=73.95+j*7.83
    if(j%2===0)s+=rect(239,yy,165.7,7.83,'#f1f5ef')
    s+=row(yy+5.5,[c.id,a.length,sum(a,f=>f.feet.length),mm(Math.min(...l)),mm(Math.max(...l))],c.color,700)
  }
  s+=rule(239,105.6,405,105.6,ink,.28)+row(112.48,['總計',frames.length,sum(frames,f=>f.feet.length),'柱長 / Post length (mm)'],ink,700)+
    head(239,125.4,'軌頂標高','Railhead elevations above floor')
  // Vertical gauge at 1:20. Text is offset by leaders to show near levels.
  const top=197.2,bx=254.5
  s+=rule(bx,top,bx,top-66.3,ink,.68)+rule(240,top,404,top,ink,.32)
  const bars=[
    [h+facts[1].max,136.39,'B   眺望台站   /   Belvedere'],
    [h+facts[0].max,145.56,'A   鐵橋   /   Steel arch'],
    [h+facts[0].min,154.82,'A   岩廊站   /   Felsgalerie'],
    [h,163.5,'C · D   鷹谷站   /   Falkental'],
    [h-240,172.27,'底板上面   /   Baseboard top'],
    [h+deck,181.02,'操作盤   /   Controller shelf'],
    [0,193.31,'地板   /   Floor']
  ]
  for(const [a,b,t] of bars){
    const v=top-a/20
    s+=rule(246,v,bx+3,v,ink,.32)+rule(bx+3,v,bx+14,b-1.2,fog,.22)+
      right(288,b,mm(a),3.75,ink,700)+txt(297,b,t,3.71,ink,600)
  }
  s+=head(239,210.66,'空間假設','Assumed room')+
    txt(239,221.34,rw+' × '+rd+' × '+rh+' mm',6,ink,700)+right(404,221.34,fixed(rw*rd/1e6,2)+' m²',6,ink,700)+
    lines(239,232.5,[
      '沿桌面中央凹口站立時，先量可及深度。遊戲的檢修模式能一次隱藏造景，',
      '實體需規劃小塊活動山體、接線插頭和搬運分段。門位與屋高均為假設值。',
      'Measure comfortable reach at the recess. Service view hides the scenery in one',
      'step. Plan individual lift-out sections, keyed connectors and transport joints on',
      'the real table. Confirm room and door dimensions before sizing any modules.'
    ],6.49,3.58,ink)
  page('房間、支架與檢修空間','Room and access study   /   Vertical datum',
    '本頁改用 1∶20。側牆間距僅為名義尺寸。     •     This sheet uses 1∶20. Measure the actual room and obstructions before laying out the table.',s,20)
}

overview()
circuits.forEach(lineSheet)
electrics()
structures()
access()
assert.equal(cutPlan.length,37)
assert.equal(pages.length,8)
const out=(file,data)=>writeFile(join(dir,file),data)
await mkdir(dir,{recursive:true})
const html=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<title>Falkental • 鷹谷 02 | Layout atlas</title>
<style>
@page{size:420mm 297mm;margin:0}*{box-sizing:border-box}body{background:#d4d9d5;margin:0}
svg{display:block;margin:1.25rem auto;box-shadow:0 2px 14px #142f2838}
@media screen and (max-width:1587px){svg{width:100%;height:auto}}
@media print{body{background:white}svg{break-after:page;margin:0;box-shadow:none}svg:last-child{break-after:auto}}
</style><body>${pages.join('')}</body></html>`
await out('atlas.html',html)
await out('track-plan.svg',pages[0])
const run=await openBrowser(1588,1123)
try{
  const {page:p}=run
  await p.setContent(html)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(i=>i.decode()))
  })
  const issues=await p.evaluate(()=>[...document.querySelectorAll('svg')].flatMap((svg,j)=>{
    const seen=[],errors=[]
    for(const t of svg.querySelectorAll('text')){
      const {x,y,width:w,height:h}=t.getBBox(),title=t.textContent
      if(!Number.isFinite(w)||x<5||x+w>414||y<4||y+h>293)errors.push('margin '+title)
      if(t.closest('g[transform^="rotate"]'))continue
      for(const q of seen){
        if(x<=q.x+q.w+.05&&x+w>=q.x-.05&&Math.min(y+h,q.y+q.h)-Math.max(y,q.y)>.98)
          errors.push(q.title+' / '+title)
      }
      seen.push({x,y,w,h,title})
    }
    return errors.map(s=>'p.'+(j+1)+' '+s)
  }))
  if(issues.length)console.warn(issues)
  await p.pdf({path:join(dir,'layout-A3.pdf'),printBackground:true,preferCSSPageSize:true})
  if(proof)for(let i=0;i<pages.length;i++)await p.locator('svg').nth(i).screenshot({path:join(dir,'sheet-'+(i+1)+'.png')})
  assert.deepEqual(run.errors,[])
  if(!proof)assert.deepEqual(issues,[], 'Check printed label spacing')
  console.log('Drafted',pages.length,'A3 sheets ·',issues.length,'text warnings')
}finally{await run.browser.close()}

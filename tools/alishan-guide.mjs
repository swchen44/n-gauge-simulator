// Print from the actual running line, snapshot and bill. The route numbers
// match on both sheets and the thumbnail overlays use model millimetres.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {room} from '../src/rooms/03/room.ts'
import {width,depth,path,stations,bridges,tunnels,stockLength} from '../src/rooms/03/tracks.ts'
import {cuts,stockUsed} from '../src/rooms/03/alignment.ts'
import {cutCSV} from '../src/rooms/03/schedule.ts'
import {joints} from '../src/rooms/03/wiring.ts'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import plan from '../src/rooms/03/plan.generated.json' with {type:'json'}

const dir=process.argv[2]||'dist'
const bill=new Bill(room.products,opening(plan.items))
const row=sku=>bill.rows.get(sku)
const pine='#123c35',ink='#1b4039',grey='#485e56',wine='#a73925',gold='#956027'
const paper='#fffdf7',rule='#bdc9be',mist='#f0f3e9'
const font='Noto Sans TC, Microsoft JhengHei, sans-serif',serif='Noto Serif TC, PMingLiU, serif'
const roman='Georgia, serif'
const n=x=>Number(x.toFixed(3)),id=i=>String(i+1).padStart(2,'0')
const photos=await Promise.all(['alishan-fenqihu','alishan','alishan-sunrise'].map(async name=>
  'data:image/jpeg;base64,'+(await readFile('docs/photos/'+name+'.jpg')).toString('base64')))
const fileBase='https://afrch.forest.gov.tw/'
const label=(x,y,body,size=3.15,color=ink,weight=400,anchor='start',face=font,spacing=0)=>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}" font-family="${face}" letter-spacing="${spacing}">${body}</text>`
const link=(x,y,caption,url)=>`<a href="${url}">${label(x,y,caption,2.83,pine,600)}</a>`
const line=(x,y,u,v,color=rule,w=.23,extra='')=>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${w}" ${extra}/>`
const box=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`
const photo=(src,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${src}" preserveAspectRatio="xMidYMid slice"/>`
const badge=(i,x,y,r=3.29,legend=false)=>{
  const stop=stations[i],color=stop.fold?wine:stop.dwell?pine:paper
  const outline=stop.fold?wine:pine
  const mark=stop.fold?
    `<path d="M0 ${-r*1.26}L${r*1.26} 0 0 ${r*1.26} ${-r*1.26} 0Z"/>`:`<circle r="${r}"/>`
  return `<g transform="translate(${n(x)} ${n(y)})">
    <g fill="${color}" stroke="${paper}" stroke-width="1.12">${mark}</g>
    <g fill="${color}" stroke="${outline}" stroke-width=".29">${mark}</g>
    ${legend?'':label(0,.97,id(i),2.86,color===paper?pine:paper,700,'middle','Arial')}</g>`
}
function head(title,line2){
  return box(0,0,297,210,paper)+box(12,8,13,15,pine)+
    label(18.5,13,'ROOM',1.96,'#f3ce88',600,'middle','Arial',.2)+
    label(18.5,20.53,'03',6.86,paper,600,'middle',roman)+
    label(30,19.42,title,8.9,ink,700,'start',serif,.35)+
    label(285,12.8,'ALISHAN   FOREST   RAILWAY',3.43,gold,700,'end',roman,.38)+
    label(285,20.5,line2,3.17,ink,500,'end')+line(12,26,285,26,pine,.44)
}
function footer(num,note){
  return line(12,194.85,285,194.85)+label(12,201.7,note,2.85,grey)+
    label(285,201.7,'N GAUGE SIMULATOR     /     03      •      '+num+'   /   2',2.97,pine,600,'end',roman,.16)
}
const points=[
  ['奮起湖','1,403 m','選「坐車窗邊」，看月台上的鐵路便當攤。','過了山城，茶壟之間漸漸多了柳杉。'],
  ['神木','2,138 m','老神木倒臥在月台邊。下車走進巨木步道，','從溪水抬頭望去，紅檜的枝葉在頭頂交疊。'],
  ['祝山','2,451 m','沿著弧形月台找出口，走上有燈的階梯。','在觀日坪面向玉山山脈，等晨光穿過雲海。']
]
function first(){
  let s=head('從嘉義到祝山','阿里山森林鐵路　 /　上山手帖　　20 站　·　4 次折返')
  for(const [i,[title,m,a,b]] of points.entries()){
    const x=12+92*i
    s+=photo(photos[i],x,30,89,50.0625)+label(x,88.3,title,5.1,pine,700,'start',serif)
    s+=label(x+89,88.3,m,3.73,gold,600,'end',roman)+label(x,95.06,a,3.38)+label(x,100.51,b,3.38)
  }
  s+=line(12,105,285,105)+label(12,112.7,'沿線海拔',4.55,ink,700,'start',serif)
  s+=label(35,112.7,'公尺　 /　依站序等距排列，分道海拔為約值',2.9,grey)
  for(const [example,k,x] of [['chiayi','停靠',201],['luman','通過',225],['first','換端折返',249]])
    s+=badge(stations.findIndex(q=>q.id===example),x,111.3,1.84,true)+label(x+4,112.43,k,3.01,ink,600)
  const xy=stations.map((q,i)=>[n(25+i*(254.5/21)),n(150.8-q.altitude*.01231)])
  s+=`<defs><linearGradient id="tree" x1="0%" x2="100%" y1="0%" y2="0%">
    <stop offset="0%" stop-color="#dfdb91"/><stop offset="37%" stop-color="#c8d794"/>
    <stop offset="74%" stop-color="#94bc95"/><stop offset="100%" stop-color="#608f83"/>
  </linearGradient></defs>`
  const trace='M'+xy.map(p=>p.join(' ')).join('L')
  s+=`<path d="${trace} L279.5 151.5 H25Z" fill="url(#tree)" opacity=".7"/>`
  for(const [m,k] of [[0,'0'],[1000,'1,000'],[2000,'2,000']]){
    const h=150.8-m*.01231
    s+=line(24.8,h,284,h,'#aec2b8',.19,'stroke-dasharray=".9 .68"')
    s+=label(19.4,h+.94,k,2.81,grey,500,'end',roman)
  }
  s+=`<path d="${trace}" fill="none" stroke="${pine}" stroke-width=".7" stroke-linejoin="round"/>`
  for(const [i,[x,y]] of xy.entries()){
    const q=stations[i],color=q.fold?wine:pine
    if(y<146)s+=line(x,y,x,152.3,'#849b8a',.2)
    // Leave a small gap between the two long switchback names.
    const nameX=x+(q.id==='first'?-.63:q.id==='second'?.63:0)
    s+=badge(i,x,y,2.96)+label(nameX,158.1,q.title[0],q.title[0].length>3?2.77:2.92,color,q.dwell?700:500,'middle')+
      label(x,163.43,String(q.altitude),3.06,grey,500,'middle',roman)
  }
  s+=label(25,130.7,'平原稻田　→　竹林與樟樹　→　茶園與柳杉　→　高山檜林',3.14,pine,600)
  s+=box(12,168,273,18.9,mist)+box(12,168,1.3,18.9,pine)
  s+=label(17,175.3,'第一次上山',3.58,pine,700)+label(41,175.3,'選房間 03，等紅色列車從嘉義發車。1× 約 8 分 33 秒，點站名旁的倍率切到 6×，約 1 分 25 秒就能到山頂。',3.19)
  s+=label(17,182.48,'搭乘提示',3.58,pine,700)+label(41,182.48,'點「沿線選站」可從任一站上車。按 V 坐窗邊，Q、E 換側，J 鳴笛。步道可拖曳環視、雙指縮放，日出可以重播。',3.19)
  s+=link(12,192.28,'實景參考　林鐵處沿線導覽 ↗',fileBase+'0000275')
  s+=link(61,192.28,'奮起湖 ↗',fileBase+'0000091')
  s+=link(84,192.28,'神木站 ↗',fileBase+'0000096')
  s+=link(107,192.28,'巨木群步道 ↗','https://recreation.forest.gov.tw/Trail/RT?tr_id=094&amp;typ=1')
  s+=link(136,192.28,'阿里山站 ↗',fileBase+'0000097')
  s+=link(163,192.28,'祝山站 ↗',fileBase+'0000100')
  s+=label(285,192.28,'本頁照片均為遊戲截圖',2.86,grey,400,'end')
  return s+footer(1,'實際乘車須在阿里山站轉搭祝山線。桌上模型讓同一列車接續上山。停靠方式和日出時間供遊戲演示。')
}

// The camera that makes plan.photo is orthographic. Its edges coincide with
// the four edges of the table. Crop neither the photograph nor the lines.
const scale=16,left=(297-width/scale)/2,top=32
const point=s=>{
  const {x,z}=path.at(s)
  return [n(left+(x+width*.5)/scale),n(top+(z+depth*.5)/scale)]
}
function segment(from,to,colour,stroke,extra=''){
  const steps=Math.ceil((to-from)/5)
  const d=Array.from({length:steps+1},(_,i)=>point(from+(to-from)*i/steps).join(' ')).join('L')
  return `<path d="M${d}" fill="none" stroke="${colour}" stroke-width="${stroke}" stroke-linejoin="round" ${extra}/>`
}
function second(){
  let s=head('把山放上模型桌','阿里山森林鐵路　 /　軌道路線與用料　　N 規　·　9 mm')
  const W=width/scale,D=depth/scale,end=left+W,bottom=top+D
  s+=line(left,29.4,end,29.4,grey)+line(left,28.1,left,30.7,grey)+line(end,28.1,end,30.7,grey)
  s+=box(132,27,33,4.85,paper)+label(148.5,30.37,'4,000 mm',3.34,pine,700,'middle',roman)
  s+=line(19.1,top,19.1,bottom,grey)+line(17.8,top,20.4,top,grey)+line(17.8,bottom,20.4,bottom,grey)
  s+=`<g transform="translate(19.1 94.5) rotate(-90)">${box(-15,-2.4,30,4.85,paper)}${label(0,1.03,'2,000 mm',3.34,pine,700,'middle',roman)}</g>`
  s+=photo(plan.photo,left,top,W,D)
  s+=`<rect x="${left}" y="${top}" width="${W}" height="${D}" fill="#092220" opacity=".22"/>`
  const track='#ffdf78',bridge='#a9eff6',bore='#fffdf0'
  const start=stations[0].s,finish=stations.at(-1).s
  s+=segment(start,finish,'#102825',1.34,'opacity=".88"')
  let a=start
  for(const [first,last] of tunnels){
    s+=segment(a,first,track,.71)
    s+=segment(first,last,bore,.68,'stroke-dasharray="1.28 1"')
    a=last
  }
  s+=segment(a,finish,track,.71)
  for(const span of bridges)s+=segment(span.lo,span.hi,bridge,1.04)
  const names={
    chiayi:[3,4],beimen:[3,4],luman:[3,4],zhuqi:[3,4],mulu:[3,4],zhangnaoliao:[3,4],
    dulishan:[-7,-12],liyuan:[-10.3,5],jiaoliping:[-7,5],shuisheliao:[-7,5],
    fenqihu:[-7,5],duolin:[-5,5],shizilu:[5,-3],pingzhena:[-7,-12],
    first:[3.4,-13.6],second:[-24,-7.3],erwanping:[4.7,1],shenmu:[5.2,-3.6],
    alishan:[-5.3,5],zhaoping:[5.2,1],duigaoyue:[5.2,1],zhushan:[5.3,-3.6]
  }
  const route=Array.from({length:Math.ceil((finish-start)/4)},(_,i)=>point(start+i*4))
  const stops=stations.map(stop=>point(stop.s))
  for (const [i,stop] of stations.entries()){
    const [x,y]=stops[i]
    assert(names[stop.id],'Missing route label '+stop.id)
    const [dx,dy]=names[stop.id],lx=n(x+dx),ly=n(y+dy),w=stop.title[0].length*3.4+4.1
    const clearance=([a,b])=>Math.hypot(Math.max(lx-a,a-lx-w,0),Math.max(ly-b,b-ly-6.8,0))
    assert(lx>=left&&ly>=top&&lx+w<=end&&ly+6.8<=bottom,stop.id+' label outside table')
    assert(route.every(p=>clearance(p)>.8)&&stops.every(p=>clearance(p)>4.2),stop.id+' label touches railway')
    s+=box(lx,ly,w,6.8,'#133629')+label(lx+w/2,ly+4.69,stop.title[0],3.28,paper,650,'middle')
    s+=badge(i,x,y,stop.id==='liyuan'||stop.id==='first'?2.93:3.29)
  }
  s+=box(84,92.4,44,8,pine)+line(87,96.4,93,96.4,track,.75)+label(94.5,97.49,'路線',2.89,paper,500)
  s+=line(102.5,96.4,108.5,96.4,bore,.74,'stroke-dasharray="1.2 .85"')+label(110,97.49,'隧道',2.89,paper,500)
  s+=line(118,96.4,121,96.4,bridge,.96)+label(122.2,97.49,'橋',2.89,paper,500)
  s+=`<g transform="translate(280.2 94.5) rotate(90)">${label(0,1,'桌面俯視　 /　編號與第 1 頁相同　 /　下方為模型桌正面',3.04,grey,500,'middle')}</g>`
  const kg=row('2500'),pairs=row('2539'),cable=row('250-01-25')
  const details=[
    ['行車路線',`行車線約 ${(path.length/1e3).toFixed(2)} m　·　最小半徑 ${path.minR} mm`,
      `最大設計坡度 3.1%，含 ${tunnels.length} 段隧道、${bridges.length} 座橋。`,'先試做一段折返，確認推行時車鉤與車輪穩定。'],
    ['可撓軌　Atlas 2500',`${cuts.length} 段約 ${kg.used.toFixed(2)} m　·　預計 ${stockUsed.length} 支`,
      `每支 ${stockLength} mm，已計入外軌餘量和鋸路。`,'含側線，共用軌只計一次。四組道岔另行自製。'],
    ['接軌與供電',`${joints.length} 處接軌　·　雙芯線約 ${cable.used.toFixed(2)} m`,
      `一般接軌片 2535 用 ${row('2535').used} 片，另有 ${pairs.used} 對`,'2539 供電接軌片。實際長度依控制盒位置調整。']
  ]
  for(const [i,[title,note,a,b]] of details.entries()){
    const x=12+92*i
    if(i)s+=line(x-3.5,163.1,x-3.5,188.9)
    s+=label(x,166.48,title,4.54,pine,700,'start',serif)+label(x,173.79,note,3.58,wine,650)
    s+=label(x,181.22,a,3.12)+label(x,187,b,3.12)
  }
  s+=label(12,192.6,'依預設阿里山號編組估算。請在配件圖鑑查用量、位置和自製件代號。裁切前按實體車輛、道岔和接線位置試排。',2.77,grey)
  s+=label(285,192.6,'A4 橫式原尺寸列印　 /　圖面 1∶16',2.82,pine,600,'end')
  return s+footer(2,'車體與地景按 1∶150 設計。實車軌距 762 mm，模型配合家用 N 規底盤使用 9 mm 軌道。圖上行車線僅供試擺。')
}

const pageOf=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm">${body}</svg>`
const html=`<!doctype html><html lang="zh-TW"><meta charset="utf-8"><title>03　阿里山森林鐵路｜上山手帖與模型桌</title>
<style>@page{size:A4 landscape;margin:0}body{margin:0}svg{display:block;break-after:page}svg:last-child{break-after:auto}a{text-decoration:underline;text-decoration-color:#93aaa0}</style>
<body>${pageOf(first())}${pageOf(second())}</body></html>`
await mkdir(dir,{recursive:true})
const {browser,page,errors}=await openBrowser(1130,800)
try{
  await page.setContent(html)
  await page.evaluate(()=>document.fonts.ready)
  const issues=await page.evaluate(()=>{
    const out=[]
    for(const text of document.querySelectorAll('text')){
      const root=text.ownerSVGElement.getBoundingClientRect(),r=text.getBoundingClientRect()
      if(r.left<root.left||r.top<root.top||r.bottom>root.bottom||r.right>root.right)out.push(text.textContent)
    }
    return out
  })
  assert.deepEqual(issues,[])
  assert.deepEqual(errors,[])
  const result=await page.pdf({preferCSSPageSize:true,printBackground:true})
  assert.equal(result.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,2)
  await writeFile(join(dir,'Alishan-03.pdf'),result)
  await writeFile(join(dir,'N-03-zh-TW.csv'),bill.csv(0))
  await writeFile(join(dir,'N-03-Atlas-2500-zh-TW.csv'),cutCSV(0))
  console.log('Alishan-03.pdf',result.length,'bytes, two sheets,',bill.total.length,'used products and',cuts.length,'cuts')
}finally{await browser.close()}

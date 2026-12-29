// An A4 ride booklet and measured map for the current playable layout.
// The review mock-up in docs/bellcourt has a separate drawing package.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {positionsCSV,printGuide} from './room-print.mjs'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {room} from '../src/rooms/05/room.ts'
import {width,depth,boards,cuts,feeders,railSKU,railTotal,roads} from '../src/rooms/05/tracks.ts'
import {refs} from '../src/rooms/05/stock.ts'
import {cutCSV} from '../src/rooms/05/schedule.ts'
import plan from '../src/rooms/05/plan.generated.json' with {type:'json'}

const target=process.argv.slice(2).find(s=>!s.startsWith('--'))||'dist'
await mkdir(target,{recursive:true})
const items=opening(plan.items),bill=new Bill(room.products,items)
const count=sku=>bill.rows.get('bc-'+sku).used
const navy='#153e33',tidal='#216857',gold='#8c5b1f',red='#a5372c',paper='#fffaf0',slate='#4a5850',rule='#c4bda6'
const sans='Microsoft JhengHei, Noto Sans TC, sans-serif',serif='PMingLiU, Noto Serif TC, serif',roman='Georgia, serif'
const images={}
for(const id of ['bellcourt','bellcourt-viaduct','bellcourt-meet','bellcourt-academy']){
  images[id]='data:image/webp;base64,'+(await readFile('docs/photos/'+id+'.webp')).toString('base64')
}
function text(x,y,str,size=3.39,color=navy,weight=500,align='start',font=sans){
  return `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" font-weight="${weight}" fill="${color}" text-anchor="${align}">${str}</text>`
}
const line=(x,y,a,b,color=rule,w=.21,attrs='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" stroke-width="${w}" ${attrs}/>`
const pane=(x,y,w,h,c=navy)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const img=(x,y,w,h,id)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${images[id]||id}" preserveAspectRatio="xMidYMid slice"/>`
const link=(x,y,url,label)=>`<a href="${url}">${text(x,y,label,3.08,tidal,650)}</a>`
const head=(label,sub)=>pane(0,0,297,210,paper)+pane(12,9,14,14)+
  text(19,13.62,'R O O M',2.15,'#ecc48a',600,'middle','Arial')+text(19,20.58,'05',6.35,paper,600,'middle',roman)+
  text(31,19.56,label,8.6,navy,700,'start',serif)+text(285,13,'B E L L C O U R T      /      1 9 0 5',3.34,gold,650,'end',roman)+
  text(285,20.75,sub,3.38,navy,550,'end')+line(12,26.2,285,26.2,navy,.39)
const footer=(p,caption)=>line(12,194,285,194)+text(12,200.43,caption,2.91,slate)+
  text(285,200.43,'N GAUGE SIMULATOR      /      05       •       '+p+'   /   2',2.94,navy,600,'end',roman)
const dot=(x,y,s,c=red,r=3.32)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width=".42"/>`+
  text(x,y+1.03,s,2.89,paper,700,'middle','Arial')

function journey(){
  let s=head('鐘庭總站，開往星潮學院','倫敦　／　蒸汽特快　／　英國 N 規　1∶148')
  s+=img(12,31,171,88,'bellcourt')+pane(12,119,171,9)+
    text(17,125,'子午郵車駛入玻璃拱棚。按 A 控制內環星潮號，按 B 控制外環郵車。',3.46,paper,600)
  s+=text(191,37,'一點鐘的星形車票',6.57,navy,700,'start',serif)+
    text(191,44.4,'開啟第五房，按「搭星潮號」。',3.62,slate)
  s+=line(195,52,195,109,rule,.41)
  const stops=[
    ['鐘庭總站','等蒸汽散開，抬頭看鐵拱和大鐘。'],
    ['左窗　／　西敏宮','越過屋頂，找找摩天輪和河上的拖船。'],
    ['右窗　／　報時所','紅球落下後，等倒影穿過票上的星孔。'],
    ['湖畔　／　星潮學院','下車走上石階，在柱廊後找行星儀。']
  ]
  for(const [i,[name,hint]] of stops.entries()){
    const y=53+17.3*i
    s+=dot(195,y,i+1,i===2?red:navy,3.31)+text(202,y+1.14,name,4.47,navy,700)+text(202,y+7.32,hint,3.5,slate)
  }
  s+=pane(190,117,95,11,'#f0e2c4')+text(194,123.8,'散步選單可重播報時。按「結束旅程」回原車。',3.45,navy,700)
  const cards=[
    ['bellcourt-viaduct','九孔橋下的麵包巷','在橋下轉身，看列車從二樓窗前駛過。'],
    ['bellcourt-meet','泰晤士橋上會車','選同名旅程，看兩列蒸汽火車擦身而過。'],
    ['bellcourt-academy','通往星空的最後一站','從湖邊月台上樓，走到黃銅星圖下。']
  ]
  for(const [i,[photo,title,caption]] of cards.entries()){
    const x=12+i*92.5
    s+=img(x,133,88,42,photo)+text(x,181.52,title,4.15,gold,700)+text(x,187.82,caption,3.36,slate)
  }
  return s+footer(1,'原創虛構路線　／　5 全景　6 俯視　F 跟車　V 車窗　Q 與 E 換側　J 鳴笛　L 頭燈　I 車內燈')
}

function drawing(){
  const k=20,ox=23.5,oz=36
  const X=x=>ox+x/k,Z=z=>oz+z/k
  const a=width/k,b=depth/k
  let s=head('從模型桌到工作檯','桌面 5,000 × 2,200 mm　／　圖幅 1∶20　／　軌距 9 mm')
  s+=img(ox,oz,a,b,plan.photo)
  const grid='stroke-dasharray="1.1 1.1" stroke-opacity=".78"'
  for(let x=0;x<=width;x+=500){
    s+=line(X(x),oz,X(x),oz+b,paper,.29,grid)
    if(x<width)s+=text(X(x+250),33.1,String.fromCharCode(65+x/500),3.61,navy,700,'middle',roman)
  }
  for(let z=0;z<=depth;z+=500){
    s+=line(ox,Z(z),ox+a,Z(z),paper,.31,grid)
    const v=Z(z+Math.min(500,depth-z)/2)+1.1
    for(const u of [ox-5.67,ox+a+5.67])s+=text(u,v,z/500+1,3.71,navy,700,'middle',roman)
  }
  s+=`<rect x="${ox}" y="${oz}" width="${a}" height="${b}" fill="none" stroke="${navy}" stroke-width=".31"/>`
  // The two traces are 1.8 mm apart on paper. Draw the feed labels
  // outside the tracks with leaders ending at their exact coordinates.
  const colour={A:'#ffdb73',B:'#ff8762'},pins={A:navy,B:red}
  for(const path of [...room.circuits.map(c=>c.path),...roads]){
    const count=Math.ceil(path.length/9)
    const points=Array.from({length:count+1},(_,i)=>{
      const {x,z}=path.at(i/count*path.length)
      return X(x+width/2).toFixed(3)+','+Z(z+depth/2).toFixed(3)
    }).join(' ')
    s+=`<polyline fill="none" stroke="${colour[path.id]??'#e9f7ff'}" stroke-width=".63" points="${points}"/>`
  }
  for(const [i,[x,z]] of [[1035,1779],[2105,1510],[3130,1862],[4015,1138]].entries())
    s+=dot(X(x),Z(z),i+1,navy,3.16)
  const offset=[[0,-7],[0,-7],[-4,7],[6,5],[-4,7],[0,7],[5,8],[-6,-5]]
  for(const [i,{at,path,id}] of feeders.entries()){
    const x=X(at.x+width/2),z=Z(at.z+depth/2),[dx,dz]=offset[i]
    const c=pins[path.id]
    s+=line(x,z,x+dx,z+dz,paper,.96)+line(x,z,x+dx,z+dz,c,.45)
    s+=`<circle cx="${x}" cy="${z}" r=".7" fill="${c}" stroke="white" stroke-width=".28"/>`
    s+=dot(x+dx,z+dz,id.slice(2),c,3.37)
  }
  for(const [i,n] of ['鐘庭總站','麵包巷','紅球報時所','星潮學院'].entries())
    s+=dot(16+i*36,153.57,i+1,navy,2.8)+text(21+i*36,154.64,n,3.41,navy,700)
  for(const [i,name] of ['A','B'].entries()){
    const x=162+i*38
    s+=line(x,153.57,x+7.6,153.57,colour[name],1.2)
    s+=text(x+9,154.64,i?'B 外環 R486':'A 內環 R450',3.22,pins[name],700)
  }
  s+=text(239,154.64,'A1–B4 為供電點',3.18,slate)
  s+=line(12,159.6,285,159.6)
  const [inner,outer]=room.circuits.map(c=>(c.path.length/1000).toFixed(3)),total=(railTotal/1000).toFixed(3)
  const rail=bill.rows.get(railSKU)
  assert.equal(rail.packs,boards.length)
  assert.equal(rail.locations.length,cuts.length)
  s+=text(12,166.36,'A 線 '+inner+' m　／　B 線 '+outer+' m　／　含展示軌 '+total+' m　／　線距 36 mm',3.95,navy,700)
  s+=text(12,173.46,'PECO '+railSKU+'　914 mm × '+rail.packs+' 支，裁成 '+cuts.length+' 段。每段預留 1 mm 鋸路，另計外軌增量。',3.55)
  s+=text(12,180.51,'一般接軌片 '+count('joint')+' 組、供電接軌片 '+count('feed')+' 組、展示車擋 '+count('buffer')+' 個。座標從左後角量起，最後一排深 200 mm。',3.55)
  s+=text(12,187.48,'原廠與史料',3.1,slate)+link(37,187.48,refs.rail,'彈性軌')+link(60,187.48,refs.station,'聖潘克拉斯車站')+
    link(99,187.48,refs.wheel,'伯爵宮大摩天輪')+link(137,187.48,refs.ball,'格林威治報時球')+link(176,187.48,refs.academy,'牛津天文台')
  s+=text(213,166.36,'列印校準　／　模型 1,000 mm',3.44,navy,700)
  for(let i=0;i<4;i++)s+=pane(213+12.5*i,171.12,12.5,2.79,i%2?'#b08d5b':navy)
  s+=text(213,180.51,'上方全長應為 50 mm',3.22,slate)+text(213,187.48,'A4 橫式，原尺寸列印',3.22,slate)
  return s+footer(2,'bc- 為自製圖號。圖面按兩列開場列車估算，請先試排，確認曲線、月台、車鉤、供電與實車間隙。')
}
const pdf=await printGuide('05　倫敦鐘庭｜星潮號隨行手冊',journey(),drawing(),'.work/room05')
const positions=positionsCSV(items,bill,width,depth,'可拆景觀下')
const cutsText=cutCSV(0)
for(const [name,data] of [
  ['London-05.pdf',pdf],['N-05-zh-TW.csv',bill.csv(0)],['N-05-positions-zh-TW.csv',positions],
  ['N-05-PECO-SL-300F-zh-TW.csv',cutsText]
])await writeFile(join(target,name),data)
console.log('London-05.pdf',pdf.length,'bytes,',bill.total.length,'used products,',items.length,'placements,',cuts.length,'lengths')

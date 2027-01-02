// Two A4 landscape sheets with a 1:20 plan of the actual model table.
// All photographs come from the same renderer as the interactive room.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {positionsCSV,printGuide} from './room-print.mjs'
import {opening} from '../src/core/opening.ts'
import {gridStep} from '../src/core/locations.ts'
import {Bill} from '../src/core/bill.ts'
import {cutCSV,profileCSV,feederCSV,stakes} from '../src/rooms/08/schedule.ts'
import {room} from '../src/rooms/08/room.ts'
import {width,depth,roads,cuts,total,feeders,marketCount} from '../src/rooms/08/tracks.ts'
import {refs} from '../src/rooms/08/stock.ts'
import plan from '../src/rooms/08/plan.generated.json' with {type:'json'}

const target=process.argv.slice(2).find(s=>!s.startsWith('--'))||'dist'
await mkdir(target,{recursive:true})
const items=opening(plan.items),bill=new Bill(room.products,items)
const red='#a33720',ink='#173d35',paper='#fffcf4',slate='#415a61',line='#bad0cf',white='#f8fcfb'
const roman='Georgia, serif',sans='Microsoft JhengHei, Noto Sans TC, sans-serif',serif='PMingLiU, Noto Serif TC, serif'
const images={}
for(const id of ['maeklong','maeklong-ferry','maeklong-salt','maeklong-window']){
  images[id]='data:image/webp;base64,'+(await readFile('docs/photos/'+id+'.webp')).toString('base64')
}
const text=(x,y,label,size=3.56,color=ink,weight=500,align='start',font=sans)=>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${label}</text>`
const rect=(x,y,w,h,fill=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const rule=(x,y,x1,y1,c=line,t=.22)=>`<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="${t}"/>`
const photo=(x,y,w,h,id,mode='xMidYMid slice')=>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${images[id]??id}" preserveAspectRatio="${mode}"/>`
function header(page,title,side){
  return rect(0,0,297,210,paper)+rect(12,9,14,14,'#09665f')+text(19,18.7,'08',6.89,white,660,'middle',roman)+
    text(30,19.5,title,7.77,ink,700,'start',serif)+text(285,14,'M A E   K L O N G     /     T H A I L A N D',3.48,red,700,'end',roman)+
    text(285,21,side,3.27,slate,500,'end')+rule(12,194,285,194)+text(285,200.5,'N  GAUGE  SIMULATOR      /      08     •     '+page,3.18,ink,600,'end',roman)
}
function travel(){
  let s=header('1','泰國　美功鐵道市場','美功  →  班廉  ⇢  馬哈猜  →  翁威揚')+
    photo(12,29,169,94.7,'maeklong')+rect(12,113.7,169,10,'#123d36')+
    text(17,120.4,'11:30     /     MAE KLONG     →     BAN LAEM',3.91,white,660,'start',roman)+
    text(176,120.4,'美功線　1227 號',3.4,'#ffd892',680,'end')+
    text(189,35,'等車尾過去，市集就回來了',5.52,ink,720,'start',serif)+
    text(189,44,'打開 Mae-Klong.html。按「重播收傘」看車頭。',3.63,red,650)+
    text(189,51,'棚子一對對收起來，魚和青檸隨著推車退到兩邊。')+
    text(189,57.4,'車尾過去，再回頭看，攤位已經推回老地方。')+
    rule(189,63,285,63)+
    text(189,72,'27',5.92,'#09665f',680,'start',roman)+text(199,71.6,'對活動棚架',4.22,ink,680)+
    text(189,80,'左上數字是收妥的棚架對數。按「保持收棚」，')+
    text(189,86.4,'看看藏在棚下的路面。按「恢復自動」讓攤販')+
    text(189,92.8,'重新開市。選「逛市場」，拖動進度條細看魚攤。')+
    '<a href="'+refs.market+'">'+text(189,101,'收傘市場的故事 ↗',3.36,red,670)+'</a>'+
    '<a href="'+refs.train+'">'+text(242,101,'兩段鐵路與渡船 ↗',3.36,red,670)+'</a>'+
    rule(189,106,285,106)+
    text(189,114,'V 到窗邊，Q、E 換側，W、A、S、D 在車內移動。',3.44)+
    text(189,121,'F 跟車，5 看全景，6 看俯視圖。手機請橫放。',3.44)
  const stops=[
    ['maeklong-window','01　第二車靠窗','按「美功之旅」，選「第二車的水果攤」。','拖曳環顧，朝車尾看棚布重新連成一片。'],
    ['maeklong-ferry','02　到對岸換一班車','選 A 線，按「搭渡船」從班廉出發。','按「轉乘對岸列車」到馬哈猜。從 B 線可搭回來。'],
    ['maeklong-salt','03　繞過白色鹽丘','選「水藍號・穿越鹽田」。到「配件圖鑑」找','抽水風車，可以逐座定位，或一鍵取消標記。']
  ]
  for(const [k,[id,title,a,b]] of stops.entries()){
    const x=12+k*92.5
    s+=photo(x,131,88,34.5,id)+text(x,173.4,title,4.43,red,700)+text(x,181,a,3.34)+text(x,187.1,b,3.34)
  }
  return s+text(12,200.5,'取材自泰國美功與馬哈猜鐵道。站距、雙環線、街道和列車編組為模型改編。水藍號為原創車款。',3.15,slate)
}

function drawing(){
  const scale=20,w=width/scale,h=depth/scale,x=(297-w)/2,y=32
  const X=value=>148.5+value/scale,Y=value=>y+h/2+value/scale
  let s=header('2','兩岸模型桌　配置與用量','桌面 4,600 × 1,880 mm　｜　場景約 1∶150　｜　軌距 9 mm')+
    photo(x,y,w,h,plan.photo,'none')+rect(x,y,w,h,'#e6f3ff16')
  const step=gridStep(width)/scale
  for(let i=0;i<w;i+=step){
    s+=text(x+i+Math.min(w-i,step)/2,y-2.3,String.fromCharCode(65+i/step),3.2,slate,680,'middle',roman)
    if(i)s+=rule(x+i,y,x+i,y+h,'#53697e80',.21)
  }
  for(let j=0;j<h;j+=step){
    s+=text(x-1.99,y+j+Math.min(h-j,step)/2+1,String(j/step+1),3.2,slate,680,'end',roman)
    if(j)s+=rule(x,y+j,x+w,y+j,'#53697e80',.21)
  }
  const f=v=>v.toFixed(3)
  for(const [i,{path,route}] of roads.entries()){
    const track='M '+path.samples(7).map(p=>f(X(p.x))+' '+f(Y(p.z))).join(' L ')+' Z'
    const {color}=route
    for(const [c,size] of [['#ffffff',1.26],[color,.68]])s+='<path d="'+track+'" fill="none" stroke="'+c+'" stroke-width="'+size+'"/>'
    const u=X(i?1703:-265),v=Y(i?525:548),d=i?-1:1
    s+='<path d="M '+u+' '+(v-1.08)+' l '+(3.7*d)+' 1.08 l '+(-3.7*d)+' 1.08 z" fill="'+color+'"/>'
    for(const {p} of feeders.filter(q=>q.cut.path===path)){
      s+='<circle cx="'+X(p.x)+'" cy="'+Y(p.z)+'" r="1.13" fill="#f6b52b" stroke="#113444" stroke-width=".39"/>'
    }
  }
  for(const [u,v,label] of [[-1480,358,'美功 B3'],[-790,731,'收傘市場'],[-1490,-50,'金塔'],[-725,-416,'鹽田'],
    [349,-205,'班廉 F2'],[1180,-205,'馬哈猜 G2'],[776,148,'渡船'],[1550,706,'翁威揚 H3']]){
    const len=label.replace(' ','').length*3.37+6
    s+=rect(X(u)-len/2,Y(v)-3.16,len,6.32,ink)+text(X(u),Y(v)+1.12,label,3.25,white,650,'middle')
  }
  const used=id=>bill.rows.get(id).used
  const note=(x,top,title,lines)=>{
    s+=text(x,top,title,4.36,ink,710)
    lines.forEach((label,i)=>s+=text(x,top+7+i*6.26,label,3.32))
  }
  s+=text(13,134,'A　美功線 →',3.64,roads[0].route.color,700)+text(49,134,'B　馬哈猜線 ←',3.64,roads[1].route.color,700)+
    text(89,134,'金點為饋電點。每格 500 mm，末欄寬 100 mm，最前排深 380 mm。',3.26,slate)+
    rule(231,132.1,281,132.1,ink,.44)+rule(231,130.5,231,133.9,ink,.42)+rule(281,130.5,281,133.9,ink,.42)+
    text(256,136.7,'校準尺 50 mm',2.96,ink,630,'middle')+rule(12,140,285,140)
  note(13,149,'兩圈共 '+(total/1000).toFixed(3)+' m',[
    'PECO SL-300F　914 mm × '+bill.rows.get('SL-300F').packs+' 支，裁成 '+cuts.length+' 段。',
    '第 1 支共用於 MK-A-01 和 MK-A-09。',
    'A 最小半徑 338 mm，B 最小半徑 280 mm。',
    '鋼軌接片 '+used('mk-joint')+' 枚。兩座 190 mm 橋上無接縫。',
    '各圈獨立控制、各有 3 處饋電。先試排再裁切。'
  ])
  note(104,149,'靠近市集的直線段',[
    '攤位在 C3、D3、C4、D4，中心間距 24 mm。',
    marketCount+' 對棚架、'+used('mk-crate')+' 台推車。朝班廉看，左 L、右 R。',
    '圖鑑搜尋 MK-S01L 至 MK-S27R 定位攤位。',
    '模擬限速 16 km/h，收棚動作由車頭觸發。',
    '實作先用紙板測試車體、車門和推車淨空。'
  ])
  note(197,149,'空間與模型取捨',[
    '四邊各留約 1 m，房間約 6.62 × 3.92 m。',
    '實車為米軌，模型選用現成 9 mm 軌道。',
    '兩線各繞一圈，不跨塔欽河，乘客改搭船。',
    '車站、車輛、攤棚和渡船等為自製估值。',
    '表列用量以開場編組為準，換車可重新匯出。'
  ])
  return s+text(12,200.5,'印圖 1∶20　｜　橫式 A4 原尺寸列印，先量校準尺。從桌面左後角起算，X 向右、Z 向前，軌頂為零。',3.11,slate)
}

const pdf=await printGuide('08　泰國・美功鐵道市場｜兩岸隨行手冊',travel(),drawing(),'.work/room08')
const positions=positionsCSV(items,bill,width,depth,'造景下方')
assert.equal(bill.rows.get('SL-300F').packs,new Set(cuts.map(q=>q.stockNo)).size)
assert.equal(items.filter(q=>q.sku==='SL-300F').length,cuts.length)
assert.equal(bill.rows.get('mk-feed').locations.length,feeders.length)
assert.equal(bill.rows.get('mk-stall').locations.length,marketCount*2)
const data={'Mae-Klong-08.pdf':pdf,'N-08-zh-TW.csv':bill.csv(0),'N-08-positions-zh-TW.csv':positions,
  'N-08-track-zh-TW.csv':cutCSV(0),'N-08-profile-zh-TW.csv':profileCSV(0),'N-08-feeders-zh-TW.csv':feederCSV(0)}
for(const [filename,content] of Object.entries(data))await writeFile(join(target,filename),content)
console.log('Mae Klong guide, 1:20 plan,',items.length,'placements,',cuts.length,'cuts,',roads.flatMap(stakes).length,'elevations and',feeders.length,'feeds')

// A4 landscape travel notes and an orthographic 1:20 print of the model table.
// All photographs come from the same renderer as the interactive room.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {positionsCSV,printGuide} from './room-print.mjs'
import {opening} from '../src/core/opening.ts'
import {gridStep} from '../src/core/locations.ts'
import {Bill} from '../src/core/bill.ts'
import {csv} from '../src/core/purchase.ts'
import {room} from '../src/rooms/06/room.ts'
import {width,depth,depotX,gallupX,front,radius,half,spacing,feeders,spanX,trackLength} from '../src/rooms/06/tracks.ts'
import {refs} from '../src/rooms/06/stock.ts'
import plan from '../src/rooms/06/plan.generated.json' with {type:'json'}

const target=process.argv.slice(2).find(s=>!s.startsWith('--'))||'dist'
await mkdir(target,{recursive:true})
const items=opening(plan.items),bill=new Bill(room.products,items)
const red='#a43922',ink='#153b39',paper='#fffaf0',brass='#ad672b',slate='#485b55',line='#d2c6ad',white='#fffcf3'
const roman='Georgia, serif',sans='Microsoft JhengHei, Noto Sans TC, sans-serif',serif='PMingLiU, Noto Serif TC, serif'
const images={}
for(const id of ['red-mesa','mesa-dome','mesa-diner','mesa-bridge']){
  images[id]='data:image/webp;base64,'+(await readFile('docs/photos/'+id+'.webp')).toString('base64')
}
const text=(x,y,label,size=3.56,color=ink,weight=500,align='start',font=sans)=>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${label}</text>`
const rect=(x,y,w,h,fill=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const rule=(x,y,x1,y1,c=line,t=.22)=>`<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="${t}"/>`
const photo=(x,y,w,h,id,mode='xMidYMid slice')=>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${images[id]??id}" preserveAspectRatio="${mode}"/>`
function header(page,title,side){
  return rect(0,0,297,210,paper)+rect(12,9,14,14,red)+text(19,18.7,'06',6.89,white,660,'middle',roman)+
    text(30,19.5,title,7.77,ink,700,'start',serif)+text(285,14,'S A N T A   F E     /     R E D   M E S A',3.48,red,700,'end',roman)+
    text(285,21,side,3.27,slate,500,'end')+rule(12,194,285,194)+text(285,200.5,'N  GAUGE  SIMULATOR      /      06     •     '+page,3.18,ink,600,'end',roman)
}
function travel(){
  let s=header('1','美國西部　紅岩落日','新墨西哥州　｜　1951 年春　｜　超級酋長號')+
    photo(12,29,170,95,'red-mesa')+rect(12,114,170,10,ink)+
    text(17,120.7,'第 17 次西行特快　　ALBUQUERQUE    →    GALLUP',3.54,white,650)+
    text(177,120.7,'NO. 17',3.64,'#f6ca79',700,'end',roman)+
    text(190,35,'從穹頂看夕陽',5.7,ink,700,'start',serif)+
    text(190,43,'點「17:15 紅岩落日」坐上第 7 車。',3.77,red,680)+
    text(190,49.5,'看左窗，先向月台道別。列車過橋後，夕陽照上岩壁。')+
    text(190,56,'天色暗了，再找找公路旅館的霓虹燈。')+
    rule(190,61,285,61)+
    text(190,71,'17:15',6.1,red,690,'start',roman)+text(213,70.8,'阿布奎基發車',4.19,ink,700)+
    text(190,79,'10 分鐘的停靠結束，兩台 F7 帶著銀色客車開向西方。',3.48)+
    text(190,91,'19:42',6.1,red,690,'start',roman)+text(213,90.8,'通過蓋洛普',4.19,ink,700)+
    text(190,99,'這班車不停靠本站。預設行程約 2 分 27 秒。',3.48)+
    '<a href="'+refs.timetable+'">'+text(190,106,'查閱 1951 年 3 月列車時刻表 ↗',3.36,red,660)+'</a>'+
    rule(190,111,285,111)+
    text(190,117.7,'按 V 到窗邊，Q、E 換側。拖曳環看，雙指縮放。',3.43)+
    text(190,124,'按 F 跟車。按 5 看全景，6 看俯視圖。',3.43)
  const stops=[
    ['mesa-dome','01　穹頂上的紅岩','501 號穹頂車的玻璃窗高過車頂。走到中央走道，','沿車身往前或往後走，就會下到普通客室。'],
    ['mesa-diner','02　晚餐與夕陽','第 8 車的雙人桌已經擺好餐具。想看星空，','可換到臥鋪，或到尾車看漸漸遠去的雙線。'],
    ['mesa-bridge','03　鋼橋上的會車','點 A 控制客車，點 B 控制貨車。選「守車瞭望台」','就能從列車最後方看過整列車的屋頂。']
  ]
  for(const [k,[id,title,a,b]] of stops.entries()){
    const x=12+k*92.5
    s+=photo(x,131,88,34.5,id)+text(x,173.4,title,4.43,red,700)+text(x,181,a,3.34)+text(x,187.1,b,3.34)
  }
  return s+text(12,200.5,'「西部之旅」另有 1956 年的船長號與 2926 號紀念專列。各趟獨立體驗，場景與編組均經縮編。',3.13,slate)
}

function drawing(){
  const scale=20,w=width/scale,h=depth/scale,x=(297-w)/2,y=34
  const X=value=>148.5+value/scale,Y=value=>y+h/2+value/scale
  let s=header('2','紅岩模型桌　配置與用量','桌面 5,260 × 2,060 mm　｜　N 規 1∶160　｜　軌距 9 mm')+
    photo(x,y,w,h,plan.photo,'none')+rect(x,y,w,h,'#fbf2e22e')
  const step=gridStep(width)/scale
  for(let i=0;i<w;i+=step){
    s+=text(x+i+Math.min(w-i,step)/2,y-2.3,String.fromCharCode(65+i/step),3.2,slate,680,'middle',roman)
    if(i)s+=rule(x+i,y,x+i,y+h,'#fff8dc96',.21)
  }
  for(let j=0;j<h;j+=step){
    s+=text(x-1.99,y+j+Math.min(h-j,step)/2+1,String(j/step+1),3.2,slate,680,'end',roman)
    if(j)s+=rule(x,y+j,x+w,y+j,'#fff8dc96',.21)
  }
  for(const [i,tag] of ['A','B'].entries()){
    const pad=spacing*i
    const sx=X(-half-pad-radius),sy=Y(-front-pad)
    const color=room.circuits[i].color
    const ring=`x="${sx}" y="${sy}" width="${2*(half+radius+pad)/scale}" height="${2*(front+pad)/scale}" rx="${radius/scale}"`
    s+='<rect '+ring+' fill="none" stroke="#fff5e2" stroke-width="1.22"/><rect '+ring+' fill="none" stroke="'+color+'" stroke-width=".66"/>'
    const u=X(1390),v=Y(front+pad),d=i?-1:1
    s+='<path d="M '+u+' '+(v-1.36)+' l '+(4*d)+' 1.36 l '+(-4*d)+' 1.36 z" fill="'+color+'"/>'
    for(const {at} of feeders.filter(f=>f.path.id===tag)){
      s+='<circle cx="'+X(at.x)+'" cy="'+Y(at.z)+'" r="1.27" fill="#f8d270" stroke="#251d18" stroke-width=".4"/>'
    }
  }
  for(const [u,v,label] of [[depotX,527,'阿布奎基'],[gallupX,-500,'蓋洛普'],[-732,15,'66 號公路'],[-1980,0,'牧場'],[spanX,550,'乾河谷鋼橋'],[1700,-187,'紅岩峽谷']]){
    const len=label.length*3.55+6
    s+=rect(X(u)-len/2,Y(v)-3.4,len,6.8,ink)+text(X(u),Y(v)+1.22,label,3.36,white,650,'middle')
  }
  s+=text(17,144.3,'A　西行客車 →',3.69,red,700)+text(54,144.3,'B　東行貨車 ←',3.69,'#17647a',700)+
    text(93,144.3,'金點為供電接頭。每格 500 mm，右緣及前緣為餘幅。',3.44,slate)+
    rule(228,142.7,278,142.7,ink,.46)+rule(228,141,228,144.5,ink,.42)+rule(278,141,278,144.5,ink,.42)+
    text(253,149,'校準尺 50 mm',3.03,ink,630,'middle')+rule(12,153,285,153)
  const count=sku=>bill.rows.get(sku)
  s+=text(12,161,'兩圈鋪軌',4.35,ink,700)+text(87,161,'共 '+(trackLength/1000).toFixed(2)+' m',3.18,slate,600,'end')+
    text(102,161,'分路供電',4.35,ink,700)+text(192,161,'開場編組與空間',4.35,ink,700)
  for(const [i,sku] of ['20-000','20-040','20-160'].entries()){
    const row=count(sku),base=169+i*7.7
    s+=text(12,base,sku,3.67,red,700,'start',roman)+text(33,base,['直線 248 mm','直線 62 mm','R481 × 15°'][i],3.43)+
      text(87,base,row.used+' 段　'+row.packs+' 包',3.45,ink,600,'end')
  }
  return s+text(102,169,'每圈各 1 台調速器、1 組三路分接線。',3.44)+
    text(102,176.7,'24-818 供電接頭 4 組，24-825 延長線 4 條。',3.44)+
    text(102,184.4,'後側兩條支路各接兩條，線長已預留 10%。',3.44)+
    text(192,169,'A 線 10 輛，含兩台機車。B 線 12 輛，含守車。',3.44)+
    text(192,176.7,'四周各留 950 mm，可先試擺 7.16 × 3.96 m。',3.44)+
    text(192,184.4,'nm- 為自製代碼。實作前請先試裝並核對規格。',3.44)+
    text(12,200.5,'印圖 1∶20　｜　橫式 A4 原尺寸列印。請先量校準尺。位置表從左後角起算，車上物件僅標示開場位置。',3.12,slate)
}

const pdf=await printGuide('06　紅岩落日｜超級酋長號隨行手冊',travel(),drawing(),'.work/room06')
const positions=positionsCSV(items,bill,width,depth,'造景下方')
const tracks=room.circuits.flatMap(({path,id})=>path.pieces.map(({s,sku,length,origin:p,sweep,id:key})=>[
  id,key,sku,+(s.toFixed(4)),+(length.toFixed(4)),
  +(p.x+width/2).toFixed(4),+(p.z+depth/2).toFixed(4),+(p.a*180/Math.PI).toFixed(3),
  +(sweep*180/Math.PI).toFixed(3),feeders.find(q=>q.path===path&&Math.abs(q.s-s)<.00001)?.id??''
]))
assert.equal(tracks.length,128)
assert.equal(tracks.filter(q=>q.at(-1)).length,4)
const segments=csv([['線別','軌段編號','品號','起點里程 mm','長度 mm','起點距左 mm','起點距後 mm','起點方向 °','轉角 °','起點供電組'],...tracks])
for(const [filename,data] of [['Red-Mesa-06.pdf',pdf],['N-06-zh-TW.csv',bill.csv(0)],['N-06-positions-zh-TW.csv',positions],['N-06-track-zh-TW.csv',segments]]){
  await writeFile(join(target,filename),data)
}
console.log('Red Mesa travel notes, 1:20 drawing,',items.length,'positions and',tracks.length,'track pieces')

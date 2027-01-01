// A4 landscape travel notes and an orthographic 1:20 print of the model table.
// All photographs come from the same renderer as the interactive room.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {positionsCSV,printGuide} from './room-print.mjs'
import {opening} from '../src/core/opening.ts'
import {gridStep} from '../src/core/locations.ts'
import {Bill} from '../src/core/bill.ts'
import {cutCSV,profileCSV,feederCSV,stakes} from '../src/rooms/07/schedule.ts'
import {room} from '../src/rooms/07/room.ts'
import {width,depth,roads,boards,cuts,feeders,bridgeStart,bridgeLength,bridgeZ,total,step as spacing} from '../src/rooms/07/tracks.ts'
import {refs} from '../src/rooms/07/stock.ts'
import plan from '../src/rooms/07/plan.generated.json' with {type:'json'}

const target=process.argv.slice(2).find(s=>!s.startsWith('--'))||'dist'
await mkdir(target,{recursive:true})
const items=opening(plan.items),bill=new Bill(room.products,items)
const red='#934322',ink='#113747',paper='#f9fbf8',slate='#415a61',line='#bad0cf',white='#f8fcfb'
const roman='Georgia, serif',sans='Microsoft JhengHei, Noto Sans TC, sans-serif',serif='PMingLiU, Noto Serif TC, serif'
const images={}
for(const id of ['ofoten','ofoten-summer','ofoten-bridge','ofoten-camp']){
  images[id]='data:image/webp;base64,'+(await readFile('docs/photos/'+id+'.webp')).toString('base64')
}
const text=(x,y,label,size=3.56,color=ink,weight=500,align='start',font=sans)=>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${label}</text>`
const rect=(x,y,w,h,fill=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const rule=(x,y,x1,y1,c=line,t=.22)=>`<line x1="${x}" y1="${y}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="${t}"/>`
const photo=(x,y,w,h,id,mode='xMidYMid slice')=>
  `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${images[id]??id}" preserveAspectRatio="${mode}"/>`
function header(page,title,side){
  return rect(0,0,297,210,paper)+rect(12,9,14,14,'#0e6573')+text(19,18.7,'07',6.89,white,660,'middle',roman)+
    text(30,19.5,title,7.77,ink,700,'start',serif)+text(285,14,'O F O T B A N E N     /     6 8 °   N',3.48,red,700,'end',roman)+
    text(285,21,side,3.27,slate,500,'end')+rule(12,194,285,194)+text(285,200.5,'N  GAUGE  SIMULATOR      /      07     •     '+page,3.18,ink,600,'end',roman)
}
function travel(){
  let s=header('1','北歐　極光雪國鐵道','納爾維克  →  卡特拉特　｜　峽灣與礦石之路')+
    photo(12,29,169,94.7,'ofoten')+rect(12,113.7,169,10,ink)+
    text(17,120.4,'NARVIK    →    KATTERAT   /   GÁTTERAK',3.95,white,640,'start',roman)+
    text(176,120.4,'極光列車　69 型',3.4,'#afe9d9',700,'end')+
    text(189,35,'從港口的燈火出發',5.6,ink,700,'start',serif)+
    text(189,44,'打開 Ofoten.html，按「追極光」坐到第二車窗邊。',3.72,red,670)+
    text(189,51,'雪廊的柱影一根根掠過。等窗外開闊了，抬頭看，')+
    text(189,57.4,'山脊上方會浮出第一道綠光。')+
    rule(189,63,285,63)+
    text(189,72,'373 m',5.76,'#0e6573',670,'start',roman)+text(213,72,'沒有公路的山中站',4.32,ink,700)+
    text(189,80,'實景的卡特拉特站沒有公路通達。遊戲中約 90 秒',3.57)+
    text(189,86.4,'後抵達，按「已到站・前往營火」沿木棧道散步。',3.57)+
    text(189,92.8,'在觀景台拖曳環看，按「坐進車廂」繼續旅程。',3.57)+
    '<a href="'+refs.north+'">'+text(189,101,'追光列車的實景行程 ↗',3.44,red,660)+'</a>'+
    '<a href="'+refs.cargo+'">'+text(242,101,'從礦場到海港 ↗',3.44,red,660)+'</a>'+
    rule(189,106,285,106)+
    text(189,114,'V 到窗邊，Q、E 換側，W、A、S、D 在車內移動。',3.44)+
    text(189,121,'F 跟車，5 看全景，6 看俯視圖。手機請橫放。',3.44)
  const stops=[
    ['ofoten-summer','01　午夜的另一種光','在「雪景與礦列」切到午夜太陽。再選回極夜，','試試晴天和暴風雪中的同一片天空。'],
    ['ofoten-bridge','02　誰先過橋','按「北境之旅」選峽灣鋼橋會車。切到 B 線，','在 IORE 駕駛室看對向客車從雪廊駛出。'],
    ['ofoten-camp','03　還想多待一會','隨時按「下車散步」直達車站。拖動進度條，','停在火邊。按「結束旅程」回到先前的列車。']
  ]
  for(const [k,[id,title,a,b]] of stops.entries()){
    const x=12+k*92.5
    s+=photo(x,131,88,34.5,id)+text(x,173.4,title,4.43,red,700)+text(x,181,a,3.34)+text(x,187.1,b,3.34)
  }
  return s+text(12,200.5,'場景取材自挪威奧福特線與瑞典礦運鐵路。地形、雙環線與觀景台為模型改編，紅色夏季列車為想像配色。',3.12,slate)
}

function drawing(){
  const scale=20,w=width/scale,h=depth/scale,x=(297-w)/2,y=30
  const X=value=>148.5+value/scale,Y=value=>y+h/2+value/scale
  let s=header('2','峽灣模型桌　配置與用量','桌面 5,400 × 2,480 mm　｜　N 規 1∶160　｜　軌距 9 mm')+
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
    const u=X(bridgeStart+bridgeLength*.6),v=Y(bridgeZ-spacing*i),d=i?-1:1
    s+='<path d="M '+u+' '+(v-1.08)+' l '+(3.7*d)+' 1.08 l '+(-3.7*d)+' 1.08 z" fill="'+color+'"/>'
    for(const {p} of feeders.filter(q=>q.path===path)){
      s+='<circle cx="'+X(p.x)+'" cy="'+Y(p.z)+'" r="1.13" fill="#f6b52b" stroke="#113444" stroke-width=".39"/>'
    }
  }
  for(const [u,v,label] of [[-1405,383,'納爾維克 C4'],[-1428,1061,'礦港 C5'],[365,745,'龍巴克峽灣'],[754,-1034,'卡特拉特 G1'],[-1170,-653,'雙洞隧道'],[1460,96,'馴鹿雪原']]){
    const len=label.replace(' ','').length*3.37+6
    s+=rect(X(u)-len/2,Y(v)-3.16,len,6.32,ink)+text(X(u),Y(v)+1.12,label,3.25,white,650,'middle')
  }
  s+=text(13,161,'A　客車 →',3.7,roads[0].route.color,700)+text(46,161,'B　礦列 ←',3.7,roads[1].route.color,700)+
    text(79,161,'金點為饋電點。每格 500 mm，最右欄寬 400 mm，最前排深 480 mm。',3.39,slate)+
    rule(231,159.6,281,159.6,ink,.44)+rule(231,157.9,231,161.3,ink,.42)+rule(281,157.9,281,161.3,ink,.42)+
    text(256,164,'校準尺 50 mm',2.96,ink,630,'middle')+rule(12,166,285,166)
  const used=id=>bill.rows.get(id).used
  const notes=[
    [13,'兩圈共 '+(total/1000).toFixed(3)+' m','PECO SL-300F　914 mm × '+boards.length+' 支，裁成 '+cuts.length+' 段。','第 26 支共用於 A-010 和 B-013。','接片 '+used('of-joint')+' 枚，兩環分別供電，各設 4 處饋電。'],
    [104,'軌頂高程','A　R515 起，抬升 98 mm，最大坡度 2.46%。','B　R461 起，抬升 53 mm，最大坡度 1.49%。','鋼橋每線 3 跨，每跨 260 mm，橋上無接縫。'],
    [197,'空間與實作','四邊各留 1 m，房間約 7.40 × 4.48 m。','先試裝自製件，再檢查曲線與上坡牽引力。','開場 24 節礦車，可選 12、36 或 68 節。']
  ]
  for(const [x,title,...rows] of notes){
    s+=text(x,172,title,4.31,ink,710)
    rows.forEach((label,i)=>s+=text(x,178.7+i*5.94,label,3.34))
  }
  return s+text(12,200.5,'印圖 1∶20　｜　橫式 A4 原尺寸列印，先量校準尺。由左後角起算，軌頂以納爾維克為零。用量均需實物試排。',3.11,slate)
}

const pdf=await printGuide('07　極光雪國鐵道｜奧福特線隨行手冊',travel(),drawing(),'.work/room07')
const positions=positionsCSV(items,bill,width,depth,'造景下方')
assert.equal(bill.rows.get('SL-300F').packs,boards.length)
assert.equal(items.filter(q=>q.sku==='SL-300F').length,cuts.length)
assert.equal(bill.rows.get('of-feed').locations.length,feeders.length)
const data={'Ofoten-07.pdf':pdf,'N-07-zh-TW.csv':bill.csv(0),'N-07-positions-zh-TW.csv':positions,
  'N-07-track-zh-TW.csv':cutCSV(0),'N-07-profile-zh-TW.csv':profileCSV(0),'N-07-feeders-zh-TW.csv':feederCSV(0)}
for(const [filename,content] of Object.entries(data))await writeFile(join(target,filename),content)
console.log('Ofoten guide, 1:20 plan,',items.length,'placements,',cuts.length,'cuts,',roads.flatMap(stakes).length,'elevations and',feeders.length,'feeds')

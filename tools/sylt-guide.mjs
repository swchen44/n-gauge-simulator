// Two A4 sheets, derived from the same scene, bill and route geometry
// that a player sees when opening Room 04 without changing the stock.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {positionsCSV,printGuide} from './room-print.mjs'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {room} from '../src/rooms/04/room.ts'
import {width,depth,supply} from '../src/rooms/04/tracks.ts'
import {wiring} from '../src/rooms/04/wiring.ts'
import {coastSites} from '../src/rooms/04/chart.ts'
import {refs} from '../src/rooms/04/stock.ts'
import plan from '../src/rooms/04/plan.generated.json' with {type:'json'}

const target=process.argv[2]||'dist'
await mkdir(target,{recursive:true})
const items=opening(plan.items),bill=new Bill(room.products,items)
const row=sku=>bill.rows.get(sku)
const inks={navy:'#103943',tidal:'#177580',gold:'#906326',red:'#b34031',paper:'#fffdf6',slate:'#465e60',rule:'#afc9c6'}
const {navy,tidal,gold,red,paper,slate,rule}=inks
const sans='Microsoft JhengHei, Noto Sans TC, sans-serif',serif='PMingLiU, Noto Serif TC, serif',roman='Georgia, serif'
const images={}
for(const id of ['sylt','sylt-low','sylt-high','sylt-1927','sylt-car']){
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
  text(19,13.62,'R O O M',2.15,'#ecc48a',600,'middle','Arial')+text(19,20.58,'04',6.35,paper,600,'middle',roman)+
  text(31,19.56,label,8.6,navy,700,'start',serif)+text(285,13,'S Y L T     /     N O R D S E E',3.34,gold,650,'end',roman)+
  text(285,20.75,sub,3.38,navy,550,'end')+line(12,26.2,285,26.2,navy,.39)
const footer=(p,caption)=>line(12,194,285,194)+text(12,200.43,caption,2.91,slate)+
  text(285,200.43,'N GAUGE SIMULATOR      /      04       •       '+p+'   /   2',2.94,navy,600,'end',roman)
const dot=(x,y,s,c=red,r=3.32)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width=".42"/>`+
  text(x,y+1.03,s,2.89,paper,700,'middle','Arial')
function journey(){
  let s=head('把汽車開上火車','尼比爾　 Niebüll　　 →　　 韋斯特蘭　 Westerland (Sylt)')
  s+=img(12,30,145,75,'sylt')
  s+=text(164,37,'從大陸到敘爾特島',5.98,navy,700,'start',serif)
  s+=line(167.4,46,167.4,76,rule,.46)
  for(const [i,[a,b]] of [
    ['在第 04 間房點「開車上火車」。','看黃色小車從報到區開上雙層運車車廂。'],
    ['離開月台，從黃車裡看北海。','「看前方」會轉向機車，也可以拖曳環顧四周。'],
    ['到站後跟著黃車開往島上。','選「再搭一次」重播，或結束旅程回到原來的編組。']
  ].entries()){
    const y=46+i*15
    s+=dot(167.4,y,i+1,tidal)+text(174,y+1.06,a,3.63,navy,700)+text(174,y+6.86,b,3.21,slate)
  }
  s+=img(164,87,32,18,'sylt-car')+text(200,92,'V　窗邊　　F　跟車　　M　聲音　　J　鳴笛',3.28,navy,600)+
    text(200,97.96,'5　全景　　6　俯視　　滾輪　拉近或退後',3.28,navy,600)+
    text(200,103.98,'手機橫放，單指旋轉，雙指平移或縮放。',3.09,slate)
  const notes=[
    ['sylt-low','退潮時，找出分岔的潮溝','按潮位，選「低潮」和「看潮溝」。','沿著泥灘上銀藍色的水道，找長嘴水鳥。','瓦登海國家公園的潮汐介紹',refs.tidal],
    ['sylt-high','漲潮時，看木樁沒入水中','拖動潮位滑桿，或直接選「滿潮」。','注意海水與軌道之間還差多少高度。','敘爾特的汽車運輸列車',refs.auto],
    ['sylt-1927','1927 年 6 月 1 日','按「1927」，到克蘭克斯比爾站迎車。','人群和花環取材自老照片，車型為年代想像。','德國聯邦檔案館　Bild 102-04340',refs.history]
  ]
  for(const [i,[id,title,a,b,caption,url]] of notes.entries()){
    const x=12+i*92
    s+=img(x,111,89,49,id)+text(x,167.97,title,4.91,navy,700,'start',serif)+
      text(x,174.62,a,3.34)+text(x,180.36,b,3.34)+link(x,188.33,url,caption)
  }
  return s+footer(1,'點綠色文字可開啟實景資料。選「隨時間」時，潮汐依房間時鐘每 12 小時 25 分循環一次。實際潮時請另查當地潮汐表。')
}

function layout(){
  assert.equal(width,5000);assert.equal(depth,1500)
  const scale=20,x0=(297-width/scale)/2,y0=35
  const X=x=>148.5+x/scale,Y=z=>y0+(depth/2+z)/scale
  const places=coastSites.map(p=>p.sku)
  let s=head('雙線海堤模型桌','5,000 × 1,500 mm　 /　N　1∶160　 /　軌距 9 mm　 /　圖面 1∶20')
  s+=img(x0,y0,width/scale,depth/scale,plan.photo)
  const guide=(x,y,u,v)=>line(x,y,u,v,'white',.38,'stroke-dasharray="1.54 1.45" opacity=".71"')
  for(let i=0;i<10;i++){
    const x=x0+i*25
    if(i)s+=guide(x,y0,x,110)
    s+=text(x+12.5,32.74,String.fromCharCode(65+i),3.35,navy,700,'middle',roman)
  }
  for(let i=0;i<3;i++){
    const y=y0+25*i
    if(i)s+=guide(x0,y,273.5,y)
    for(const x of [18.08,278.92])s+=text(x,y+13.8,i+1,3.52,navy,650,'middle',roman)
  }
  const colors={A:red,B:tidal}
  for(const {id,path} of room.circuits){
    const points=Array.from({length:601},(_,i)=>{
      const q=path.at(path.length*i/600)
      return X(q.x).toFixed(3)+','+Y(q.z).toFixed(3)
    }).join(' ')
    for(const [t,c] of [[1.09,'white'],[.75,colors[id]]]){
      s+=`<polyline points="${points}" fill="none" stroke="${c}" stroke-width="${t}" stroke-linejoin="round"/>`
    }
  }
  for(const [i,sku] of places.entries()){
    const [x,,z]=row(sku).locations[0].pos
    s+=dot(X(x),Y(z),i+1,navy,3.1)
  }
  for(const {x,z,line:id,id:key} of supply){
    const a=X(x),b=Y(z),u=a+(id==='A'?-5.8:5.8),v=b+(z>0?9:8)
    const c=colors[id]
    s+=line(a,b,u,v,paper,1.31)+line(a,b,u,v,c,.61)+dot(u,v,key.slice(2),c,3.28)
    s+=`<circle cx="${a}" cy="${b}" r=".93" stroke="white" stroke-width=".35" fill="${c}"/>`
  }
  for(const [i,label] of ['尼比爾','克蘭克斯比爾','利斯特東燈塔','韋斯特蘭','捕蝦船'].entries()){
    const x=[26,66,119,169,214][i]
    s+=dot(x,115.7,i+1,navy,2.79)+text(x+4.38,116.88,label,3.25,navy,650)
  }
  s+=text(273.5,116.88,'每格 500 mm',3.17,slate,550,'end')+line(12,122,285,122)
  for(const [i,id] of ['A','B'].entries()){
    const q=room.circuits[i],color=colors[id],sku=i?'20-132':'20-140'
    const x=12+93*i
    const count=p=>q.path.pieces.filter(item=>item.sku===p).length
    const straight=count('20-000')
    assert.equal(straight,30)
    assert.equal(count(sku),row(sku).used)
    s+=text(x,130.58,id+(i?'　內圈往大陸':'　外圈往敘爾特'),4.93,color,700,'start',serif)+
      text(x+85,130.58,(q.path.length/1000).toFixed(3)+' m',3.87,color,700,'end',roman)
    s+=text(x,138.36,'20-000　248 mm 直軌 × '+straight,3.47)+
      text(x,144.54,sku+'　'+(i?'R348　45°':'R381　30°')+' 彎軌 × '+count(sku),3.47)
    for(const [j,feed] of supply.filter(p=>p.line===id).entries()){
      const run=wiring.get(feed.id)
      s+=text(x,153.09+6.13*j,feed.id.slice(2)+'　約 '+Math.round(run.length).toLocaleString('en-US')+' mm　延長線 × '+run.extension,3.42,color,600)
    }
    s+=line(x,164.16,x+85,164.16)
  }
  for(const x of [101,194])s+=line(x,126,x,162.88)
  s+=text(198,130.58,'雙線合計',4.93,navy,700,'start',serif)
  for(const [i,label] of [
    '直軌 '+row('20-000').packs+' 包，兩種彎軌共 '+(row('20-132').packs+row('20-140').packs)+' 包。',
    '22-018BK 調速器、22-082 電源各 2。',
    '24-818 供電接頭 '+row('24-818').used+' 組，24-833 分接線 2 條。',
    '24-825 延長線共 '+row('24-825').used+' 條，每條 900 mm。'
  ].entries())s+=text(198,[138.36,144.54,153.09,159.22][i],label,3.37)
  s+=line(198,164.16,285,164.16)
  s+=text(12,171.51,'試擺順序',4.21,navy,700,'start',serif)+text(12,178.52,'先試排兩圈，複查會車間隙、車鉤和裝卸台。再檢查供電方向，預留可掀開的回程蓋。',3.37)+
    text(12,184.62,'每圈配一台控制器。各路長度含桌下走線，扣除原引線前另留一成餘裕估算延長線。',3.37)
  s+=text(207,171.51,'列印校準　 /　模型 1,000 mm',3.47,navy,700)
  for(let i=0;i<4;i++)s+=pane(207+i*12.5,177.26,12.5,2.71,i%2?'#89b3ac':navy)
  s+=text(207,185.46,'上方全長應為 50 mm',3.04,slate)
  return s+footer(2,'以 A4 橫式原尺寸列印。依開場模型估算，位置表為物件參考點。實體海面只選一種潮位，水材按 1 mm 薄層計。')
}

const positions=positionsCSV(items,bill,width,depth)
const pdf=await printGuide('04　北海潮汐鐵道｜敘爾特隨行手帖',journey(),layout(),'.work/room04')
await writeFile(join(target,'Sylt-04.pdf'),pdf)
await writeFile(join(target,'N-04-zh-TW.csv'),bill.csv(0))
await writeFile(join(target,'N-04-positions-zh-TW.csv'),positions)
console.log('Sylt-04.pdf',pdf.length,'bytes, two sheets,',bill.total.length,'used products,',items.length,'unique installations')

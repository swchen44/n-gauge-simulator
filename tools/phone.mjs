// Started explicitly by the person at the computer. The LAN listener knows
// about exactly one in-memory file. The QR page exists only on loopback.
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { fileURLToPath, pathToFileURL } from 'node:url'
import qrcode from 'qrcode-generator'

const loopback='127.0.0.1'
// The travel pack bundles this helper next to the single-file player.
const gameURL=new URL(typeof __PORTABLE_GAME__==='undefined'?'../dist/index.html':'./index.html',import.meta.url)
export function connections(adapters=networkInterfaces()){
  const rows=[]
  for(const [name,addresses] of Object.entries(adapters)){
    for(const entry of addresses??[]){
      if(entry.internal||entry.family!=='IPv4')continue
      const [a,b]=entry.address.split('.').map(Number)
      if(!(a===10||a===172&&b>=16&&b<=31||a===192&&b===168))continue
      const weight=/vpn|virtual|vmware|host.only|vethernet|tunnel|wsl|hyper.v/i.test(name)?2:/wi.?fi|wireless|wlan|無線/i.test(name)?0:1
      rows.push({name,address:entry.address,weight})
    }
  }
  return rows.sort((a,b)=>a.weight-b.weight)
}

function scan(url){
  const qr=qrcode(0,'M')
  qr.addData(url);qr.make()
  return qr.createSvgTag({cellSize:8,margin:32,scalable:true})
}
const rooms=[['01','水瀨川','MINASEGAWA'],['02','鷹谷','FALKENTAL'],['03','阿里山','ALISHAN'],['04','敘爾特','SYLT'],['05','倫敦鐘庭','BELLCOURT'],['06','美國西部','RED MESA'],['07','極光雪國','OFOTEN'],['08','美功鐵道市場','MAE KLONG']]
function landing(origin,local,room){
  const game=origin+'?room='+room
  const guide=origin+'?guide'+(room==='01'?'':'&room='+room)
  const link=guide.replace('&','&amp;')
  return `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>N Gauge · 連上手機</title>
  <style>
    *{box-sizing:border-box}body{margin:0;display:grid;min-height:100vh;place-items:center;background:#103831;color:#153e35;font:16px/1.65 "Segoe UI","Microsoft JhengHei",sans-serif}
    main{margin:1rem;padding:24px 32px;border-radius:14px;max-width:640px;text-align:center;background:#fffbed}
    h1{font-size:26px;margin:8px 0}small{color:#77552d;font-weight:600;letter-spacing:.08em}
    svg{display:block;width:min(78vw,290px);margin:auto}a{color:#124638}p{margin:8px 0 12px}
    aside{color:#8b3818;font-weight:600}section{margin-top:19px;border-top:1px solid #d8daca;padding-top:12px;font-size:14px}
    code{padding:1px 4px;border-radius:4px;background:#eee6d1}
    summary{cursor:pointer}details{margin-top:16px}details p{font-size:14px}
    main{max-width:min(100vw - 2rem,640px);padding:24px clamp(12px,5vw,32px)}
    nav{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0 auto 14px}
    nav a{min-width:0;padding:5px clamp(2px,1.3vw,10px);flex:1;border-radius:5px;color:#124638;border:1px solid #cbcabc;
      text-decoration:none;font-weight:600;line-height:1.35}
    nav span{display:block;font-size:clamp(9px,2.45vw,12px)}
    @media(max-width:570px){nav{font-size:13px;display:grid;grid-template-columns:1fr 1fr}nav span{letter-spacing:-.35px}}
    @media(max-width:360px){nav span{display:none}}
    nav [aria-current=true]{background:#164d41;color:#ffe3ad}
    svg{max-width:100%}a{overflow-wrap:anywhere}
  </style></head><body><main><nav aria-label="選擇房間 · Choose a room">
    ${rooms.map(([id,title,en])=>`<a href="?room=${id}" aria-current="${room===id}">${id}　${title}<span>${en}</span></a>`).join('')}
  </nav>
  <h1>橫放手機或平板</h1>
  ${local?'<aside>本機測試模式 · This computer only</aside>':''}
  <p>連到這台電腦所在的 Wi-Fi，用相機掃描下方圖碼。<br>Connect to the same Wi-Fi, scan and turn to landscape.</p>
  <div id="gameCode">${scan(game)}</div>
  <a id="link" href="${game}">${game}</a>
  <details><summary>只查配件、用量與位置 · 2D parts guide</summary>
    <p>舊裝置可用平面圖，直接查看開場配置。<br>Open the starting layout without 3D.</p>
    <div id="guideCode">${scan(guide)}</div>
    <a id="guideLink" href="${link}">${link}</a>
  </details>
  <section>同網路可連到此位址的裝置可開啟遊戲。要停止分享，請在執行視窗按 <code>Ctrl+C</code>。<br>
  Devices that can reach this address can open the game. Press <code>Ctrl+C</code> in the terminal to stop sharing.
  </section></main></body></html>`
}
export async function servePhone({address=loopback,port=5183,game=gameURL}={}){
  const local=address===loopback
  if(!local&&!connections().some(n=>n.address===address))throw Error('請選擇本機的區域網路位址。 Select a local network address.')
  const file=await readFile(game),small=gzipSync(file,{level:5})
  let pages,origin
  const servers=[]
  function listen(host,port){
    return new Promise((ok,fail)=>{
      const server=createServer((request,response)=>{
        const path=request.url.split('?')[0]
        response.setHeader('X-Content-Type-Options','nosniff')
        response.setHeader('Cache-Control','no-store')
        response.setHeader('Referrer-Policy','no-referrer')
        if(!['HEAD','GET'].includes(request.method)){response.writeHead(405);response.end();return}
        const isPage=host===loopback&&path==='/phone'
        if(!isPage&&path!=='/'&&path!=='/index.html'){response.writeHead(404);response.end();return}
        const zip=!isPage&&/\bgzip\b/.test(request.headers['accept-encoding']??'')
        const room=isPage?new URLSearchParams(request.url.split('?')[1]).get('room'):null
        const data=isPage?(pages?.get(room)??pages?.get('01')):zip?small:file
        if(!data){response.writeHead(503);response.end();return}
        response.setHeader('Content-Type','text/html; charset=utf-8')
        response.setHeader('Content-Length',data.byteLength)
        response.setHeader('Vary','Accept-Encoding')
        if(zip)response.setHeader('Content-Encoding','gzip')
        response.end(request.method==='HEAD'?undefined:data)
      })
      server.once('error',fail)
      server.listen(port,host,()=>{servers.push(server);ok(server.address().port)})
    })
  }
  function close(){for(const server of servers){server.close();server.closeAllConnections()}}
  try{
    const chosen=await listen(address,port)
    origin='http://'+address+':'+chosen+'/'
    pages=new Map(rooms.map(([id])=>[id,Buffer.from(landing(origin,local,id))]))
    if(!local)await listen(loopback,chosen)
    return {origin,qr:'http://'+loopback+':'+chosen+'/phone',close}
  }catch(error){close();throw error}
}
async function main(args){
  const list=connections()
  if(args.includes('--list')){
    console.table(list.map(({name,address})=>({name,address})))
    return
  }
  const local=args.includes('--local')
  const preferred=args.find(k=>k.startsWith('--address='))?.slice(10)??list.find(n=>n.weight<2)?.address
  const address=local?loopback:preferred
  if(!address)throw Error('找不到實體網路。連上 Wi-Fi 或使用 npm run phone -- --list。 No local network found.')
  console.log('正在開啟遊戲　'+fileURLToPath(gameURL))
  const room=args.includes('--maeklong')?'08':args.includes('--ofoten')?'07':args.includes('--mesa')?'06':args.includes('--london')?'05':args.includes('--sylt')?'04':args.includes('--alishan')?'03':args.includes('--alpine')?'02':'01'
  const query=room==='01'?'':'?room='+room
  const server=await servePhone({address,port:Number(process.env.PORT)||(room==='08'?5189:room==='07'?5188:room==='06'?5187:room==='05'?5186:room==='04'?5185:room==='03'?5184:5183)})
  console.log('手機或平板　Landscape  '+server.origin+query)
  console.log('電腦開啟掃碼頁　Scan here  '+server.qr+query)
  console.log(local?'僅供本機測試　Local only':'同網路裝置可開啟此遊戲。 Other devices on this network can load the game.')
  console.log('Ctrl+C 停止　Stop')
  process.once('SIGINT',server.close)
  process.once('SIGTERM',server.close)
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
}

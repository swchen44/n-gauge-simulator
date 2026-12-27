// Read-only localhost preview. Linked TS/MJS sources are plain text.
import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat,realpath} from 'node:fs/promises'
import {resolve,relative,sep,extname,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
const staged=!!process.argv[2]
const home=await realpath(staged?resolve(process.argv[2]):fileURLToPath(new URL('../',import.meta.url)))
const entry=staged?'/':'/docs/index.html'
const port=Number(process.env.PORT)||5181
const content={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8',
  '.ts':'text/plain; charset=utf-8','.mjs':'text/plain; charset=utf-8',
  '.csv':'text/csv; charset=utf-8','.json':'application/json; charset=utf-8',
  '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.zip':'application/zip','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8',
  '.svg':'image/svg+xml','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'
}
createServer(async(req,res)=>{
  try{
    if(req.method!=='GET'&&req.method!=='HEAD')throw Error()
    const u=new URL(req.url,'http://127.0.0.1:'+port)
    if(!staged&&(u.pathname==='/'||u.pathname==='/docs'||u.pathname==='/docs/')){
      res.writeHead(302,{Location:'/docs/index.html'+u.search});res.end();return
    }
    if(u.pathname==='/favicon.ico'){res.writeHead(204);res.end();return}
    const suffix=u.pathname.endsWith('/')?'index.html':''
    const name=await realpath(resolve(home,decodeURIComponent(u.pathname.slice(1))+suffix))
    const path=relative(home,name)
    if(isAbsolute(path)||path.split(sep).some(p=>p.startsWith('.')||p.includes(':')))throw Error()
    const rel=path.split(sep).join('/')
    const type=content[extname(name).toLowerCase()]
    const code=/^(src|test|tools)\/.*\.(ts|mjs)$/.test(rel)
    if(!type||!(staged||/^(docs|reference)\//.test(rel)||code||rel==='dist/index.html'||rel==='README.md'))throw Error()
    const info=await stat(name)
    if(!info.isFile())throw Error()
    const range=req.headers.range
    let start=0,end=info.size-1
    if(range){
      const pair=/^bytes=(\d*)-(\d*)$/.exec(range)
      if(pair){
        if(pair[1])start=Number(pair[1])
        if(pair[2]&&pair[1])end=Math.min(end,Number(pair[2]))
        if(!pair[1]&&pair[2])start=Math.max(0,info.size-Number(pair[2]))
      }
      if(!pair||!pair[1]&&!pair[2]||start>end||!Number.isSafeInteger(start)){
        res.writeHead(416,{'Content-Range':'bytes */'+info.size});res.end();return
      }
    }
    res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,'X-Content-Type-Options':'nosniff',
      'Accept-Ranges':'bytes',...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+info.size}:{}),
      'Cache-Control':'no-cache','Referrer-Policy':'no-referrer'})
    if(req.method==='HEAD')res.end()
    else{
      const stream=createReadStream(name,{start,end})
      res.on('close',()=>stream.destroy())
      stream.on('error',()=>res.destroy()).pipe(res)
    }
  }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('N Gauge · http://127.0.0.1:'+port+entry))

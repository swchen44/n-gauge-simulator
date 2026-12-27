import http from 'node:http'
import {build} from 'esbuild'
import {styles} from './styles.mjs'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const home=fileURLToPath(new URL('../',import.meta.url))
const port=Number(process.env.PORT)||5180
http.createServer(async (req,res)=>{
  const page=new URL(req.url,'http://localhost').pathname
  const send=(mime,body)=>{res.writeHead(200,{'Content-Type':mime+'; charset=utf-8','Cache-Control':'no-store'});res.end(body)}
  try{
    if(page==='/app.js'){
      const b=await build({entryPoints:[home+'src/main.ts'],bundle:true,format:'iife',write:false,target:'es2022',sourcemap:'inline',sourcesContent:false,charset:'utf8',define:{__PLAYDROP__:'false'}})
      send('application/javascript',b.outputFiles[0].contents)
    }else if(page==='/'||page==='/index.html')send('text/html',await readFile(home+'index.html'))
    else if(page==='/style.css')send('text/css',await styles())
    else if(page==='/favicon.ico'){res.writeHead(204);res.end()}
    else {res.writeHead(404);res.end()}
  }catch(e){res.writeHead(500);res.end(String(e))}
}).listen(port,'127.0.0.1',()=>console.log('N Gauge  http://127.0.0.1:'+port))

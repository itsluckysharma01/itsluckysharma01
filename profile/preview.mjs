import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
createServer(async(req,res)=>{
  const path=req.url==='/'?'/preview.html':req.url
  if(!/^\/(preview\.html|cards\/[a-z0-9-]+\.svg)$/.test(path)) return res.writeHead(404).end()
  try {
    const body=await readFile('profile'+path)
    res.writeHead(200,{'Content-Type':path.endsWith('svg')?'image/svg+xml':'text/html; charset=utf-8'}).end(body)
  } catch {res.writeHead(404).end()}
}).listen(4173,'127.0.0.1')

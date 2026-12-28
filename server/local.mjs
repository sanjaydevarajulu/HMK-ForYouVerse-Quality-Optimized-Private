import {createServer} from 'node:http'
import {randomUUID,randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {api} from './http.mjs'
import {versionedBank} from '../ops/manifest.mjs'
import {resolve,extname,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
export function database(map,persist=()=>{}){
 let pending=Promise.resolve()
 return fn=>{
  const next=pending.then(async()=>{
   const changes=new Map(),result=await fn({get:k=>structuredClone(map.get(k)),set:(k,v)=>changes.set(k,structuredClone(v))})
   if(changes.size){persist(new Map([...map,...changes]));for(const [k,v] of changes)map.set(k,v)}
   return result
  })
  pending=next.catch(()=>{})
  return next
 }
}
export function fixtures(){
 const map=new Map([['invited/practice',{enabled:true}],['invited/owner',{enabled:true}],['roles/owner',{active:true,role:'owner'}]])
 for(const [k,q] of versionedBank())map.set(k,q)
 return map
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const origin='http://127.0.0.1:3131',root=resolve('build/local'),file=process.env.HMK_TEMP==='1'?null:'.rehearsal.local'
 const db=fixtures(),keyFile='.rehearsal-key.local'
 if(file&&!existsSync(keyFile))writeFileSync(keyFile,randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'})
 const secret=file?readFileSync(keyFile,'utf8'):randomBytes(32).toString('hex')
 if(file&&existsSync(file))for(const [k,v] of JSON.parse(readFileSync(file)))db.set(k,v)
 const run=database(db,map=>{
  if(!file)return
  writeFileSync(file+'.tmp',JSON.stringify([...map].filter(([k])=>!k.startsWith('questions/'))),{mode:0o600})
  renameSync(file+'.tmp',file)
 })
 const tokens=new Map()
 const types={'.js':'application/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.xml':'application/xml'}
 const day=Number(process.env.HMK_DAY||1)
 if(!Number.isInteger(day)||day<0||day>86)throw Error('Use a rehearsal day from 0 to 86')
 createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,origin),path=url.pathname
   if(req.headers.host!=='127.0.0.1:3131'||url.origin!==origin||req.headers.origin&&req.headers.origin!==origin)throw Error()
   res.setHeader('Cache-Control','no-store')
   res.setHeader('Cross-Origin-Resource-Policy','same-origin')
   if(path==='/practice'&&req.method==='POST'&&req.headers.origin===origin&&req.headers['x-local']==='yes'){
    const token=randomUUID(),uid=url.searchParams.has('owner')?'owner':'practice'
    tokens.set(token,uid);return res.end(JSON.stringify({uid,token}))
   }
   if(path.startsWith('/api/')){
    const clock=()=>Date.UTC(2027,0,day)+Date.now()%86400000-19800000
    const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='GET'?{}:{body:req,duplex:'half'})})
    const out=await api(request,{origin,secret,clock,run,authenticate:t=>({uid:tokens.get(t),auth_time:Math.floor(clock()/1000),iat:Math.floor(clock()/1000)})})
    res.writeHead(out.status,Object.fromEntries(out.headers));return res.end(await out.text())
   }
   if(['/play','/admin','/game','/game/'].includes(path)){res.writeHead(302,{Location:path==='/admin'?'/admin/':'/play/'});return res.end()}
   const f=resolve(root,'.'+path+(path.endsWith('/')?'index.html':!extname(path)?'.html':''))
   const rel=relative(root,f)
   if(rel.startsWith('..')||isAbsolute(rel))throw Error()
   const data=readFileSync(f)
   res.setHeader('Content-Type',(types[extname(f)]||'text/plain')+(/\.(html|js|css)$/.test(f)?';charset=utf-8':''))
   res.end(data)
  }catch{res.writeHead(404);res.end()}
 }).listen(3131,'127.0.0.1',()=>console.log(origin+' • rehearsal only • day '+day))
}

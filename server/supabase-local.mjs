// Local-first server backed by a Supabase project (hosted or `supabase start`).
// Serves the allowlisted `build/dev` artifact and the same /api/v1 contract as production.
import {createServer} from 'node:http'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {resolve,extname,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import pg from 'pg'
import {environment,supabaseApi,memoryLimit,poolOptions} from './supabase.mjs'

export function loadEnv(file){
 if(!file||!existsSync(file))return false
 for(const line of readFileSync(file,'utf8').split(/\r?\n/)){
  const m=/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
  if(!m||line.trim().startsWith('#'))continue
  const value=m[2].replace(/^(['"])(.*)\1$/,'$2')
  if(process.env[m[1]]===undefined)process.env[m[1]]=value
 }
 return true
}

export function envForLocal(){
 return {
  MODE:'local',
  ORIGIN:process.env.ORIGIN||'http://127.0.0.1:3131',
  SUPABASE_URL:process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY,
  DATABASE_URL:process.env.DATABASE_URL,
  RECEIPT_SECRET:process.env.RECEIPT_SECRET,
  PUSH_SECRET:process.env.PUSH_SECRET
 }
}

const types={'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.wasm':'application/wasm','.xml':'application/xml','.txt':'text/plain','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg'}

export function startServer(){
 const env=envForLocal()
 try{
  environment(env)
  if(!process.env.DATABASE_URL)throw Error('DATABASE_URL missing')
  if(!/^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(env.ORIGIN))throw Error('Local ORIGIN must be loopback http')
 }catch(e){
  console.error('Supabase local server needs SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL and RECEIPT_SECRET (>=32 chars).')
  console.error('Create .env.supabase.local from ops/supabase.env.example'+(e?.message?' ('+e.message+')':'.'))
  process.exit(1)
 }
 const root=resolve(process.env.HMK_BUILD_DIR||'build/dev'),port=Number(new URL(env.ORIGIN).port||3131)
 const pool=new pg.Pool({...poolOptions(process.env.DATABASE_URL),max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:10000})
 const limit=memoryLimit({max:Number(process.env.RATE_LIMIT||240)})
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,env.ORIGIN),path=url.pathname
   res.setHeader('Cache-Control','no-store')
   res.setHeader('Cross-Origin-Resource-Policy','same-origin')
   if(req.headers.host!==new URL(env.ORIGIN).host||url.origin!==env.ORIGIN||req.headers.origin&&req.headers.origin!==env.ORIGIN){res.writeHead(403);return res.end()}
   if(path.startsWith('/api/')){
    const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='GET'||req.method==='HEAD'?{}:{body:req,duplex:'half'})})
    const out=await supabaseApi(request,{env,pool,limit})
    res.writeHead(out.status,Object.fromEntries(out.headers));return res.end(req.method==='HEAD'?undefined:await out.text())
   }
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
   if(['/play','/admin','/game','/game/'].includes(path)){res.writeHead(302,{Location:path==='/admin'?'/admin/':'/play/'});return res.end()}
   const candidate=resolve(root,'.'+path+(path.endsWith('/')?'index.html':!extname(path)?'.html':''))
   const rel=relative(root,candidate)
   if(rel.startsWith('..')||isAbsolute(rel)||!existsSync(candidate)||statSync(candidate).isDirectory())throw Error()
   res.setHeader('Content-Type',(types[extname(candidate)]||'text/plain')+(/\.(html|js|mjs|css|json|xml|txt)$/.test(candidate)?';charset=utf-8':''))
   res.end(req.method==='HEAD'?undefined:readFileSync(candidate))
  }catch(e){
   if(res.headersSent){res.end();return}
   const api=/^\/api(?:\/|$)/.test(req.url||'')
   res.writeHead(api?503:404,api?{'Content-Type':'application/json'}:undefined)
   res.end(api?JSON.stringify({error:'Unavailable'}):undefined)
  }
 })
 server.listen(port,'127.0.0.1',()=>console.log(env.ORIGIN+' • Supabase local • '+root))
 return server
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 loadEnv(process.env.HMK_ENV_FILE||'.env.supabase.local')
 startServer()
}

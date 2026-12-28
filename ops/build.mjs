import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {BANK} from '../server/domain.mjs'
const sha=x=>createHash('sha256').update(x).digest('hex')
const mode=process.argv[2], local=mode==='local',dev=mode==='dev',prod=mode==='production'
assert(['local','dev','staging','production'].includes(mode))
assert(fs.readFileSync('public/src/sakura-map.js','utf8').startsWith(fs.readFileSync('server/terrain.mjs','utf8')),'Terrain parity')
const bank=fs.readFileSync('private/journey-questions.json')
assert.equal(sha(bank),BANK)
const original=JSON.parse(bank),out=new Map()
for(const list of ['public','extras']){
 const files=fs.readFileSync('ops/'+list+'.list','utf8').trim().split('\n')
 if(list==='public')assert.equal(files.length,131)
 for(const path of files){
  assert(/^(public|overlay|site)\/[a-zA-Z0-9._ /()-]+$/.test(path)&&!path.includes('..')&&!fs.lstatSync(path).isSymbolicLink(),path)
  if(['public/src/advanced-codes.js','public/src/puzzles.js','public/src/puzzle-ui.js','public/src/cloud-config.js','public/sw.js'].includes(path))continue
  out.set(path.replace(/^(public|overlay)\//,'play/').replace(/^site\//,''),fs.readFileSync(path))
 }
}
if(!local&&process.env.HMK_VAPID_PUBLIC){
 assert(/^[\w-]{87}$/.test(process.env.HMK_VAPID_PUBLIC))
 out.set('play/src/sync.js',String(out.get('play/src/sync.js')).replace('changePush(write,enabled,null)','changePush(write,enabled,'+JSON.stringify(process.env.HMK_VAPID_PUBLIC)+')'))
}
if(local){
 out.set('play/src/login.js',fs.readFileSync('ops/local-login.js'))
 out.set('admin/identity.js',`export const mode='local';export async function getToken(){return (await (await fetch('/practice?owner',{method:'POST',headers:{'X-Local':'yes'}})).json()).token}`)
}else{
 // Supabase build: inject the public project URL + anon (publishable) key. Secrets stay server-side.
 const url=(process.env.HMK_SUPABASE_URL||process.env.SUPABASE_URL||'').replace(/\/$/,'')
 const anonKey=(process.env.HMK_SUPABASE_ANON_KEY||process.env.SUPABASE_ANON_KEY||'').trim()
 const origin=process.env.HMK_ORIGIN||(dev?'http://127.0.0.1:3131':undefined)
 const hosted=/^https:\/\/[a-z0-9][a-z0-9-]{4,}\.supabase\.co$/.test(url)
 const loopback=dev&&/^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(url)
 assert(hosted||loopback,'HMK_SUPABASE_URL must be https://<project-ref>.supabase.co'+(dev?' or a loopback URL in dev mode':''))
 assert(anonKey.length>=20&&!/\s/.test(anonKey),'HMK_SUPABASE_ANON_KEY is required')
 assert(origin===(prod?'https://foryouverse.in':dev?'http://127.0.0.1:3131':'https://staging.foryouverse.in'),'Unexpected HMK_ORIGIN')
 assert(dev||process.env.HMK_QA==='off','Set HMK_QA=off for staging/production builds')
 out.set('play/src/cloud-config.js','export default '+JSON.stringify({url,anonKey}))
 out.set('admin/identity.js',fs.readFileSync('ops/identity.js'))
}
const canonical=prod?'https://foryouverse.in':local||dev?'http://127.0.0.1:3131':'https://staging.foryouverse.in'
const pages=[['','Her Magical Kingdom','Discover a 3D garden of cherry blossoms, daily puzzles and magical journeys. Entry is by invitation.'],['privacy','Privacy','Sign-in identifies your account. Progress and submitted answers are private. Device storage supports recovery. Use the sync control to review pending submissions. Contact the person who invited you for access or deletion requests.'],['support','Support','Use a current browser with WebGL. If a save is pending, reconnect and choose Sync before clearing site data. For account help, contact your invitation sender. Never share passwords.']]
for(const [path,title,desc] of pages){
 const url=canonical+'/'+path
 out.set(path?path+'.html':'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="canonical" href="${url}"><meta name="description" content="${desc}"><meta name="robots" content="noindex"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${canonical}/play/icon512.png"><link rel="icon" href="/play/icon.svg"><link rel="stylesheet" href="/theme.css"></head><body><main><img src="/play/icon.svg" alt="" width="74"><br><small>FOR YOU VERSE</small><h1>${title}</h1><p>${desc}</p><a class="go" href="/play/">${local?'Open local rehearsal':'Enter the kingdom'}</a><nav><a href="/">Home</a><a href="/privacy">Privacy</a><a href="/support">Support</a></nav></main></body></html>`)
}
out.set('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n')
out.set('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(([p])=>'<url><loc>'+canonical+'/'+p+'</loc></url>').join('')+'</urlset>')
const m=JSON.parse(out.get('play/manifest.webmanifest'))
m.scope='./';m.start_url='./'
for(const size of [192,512])m.icons.push({src:'icon'+size+'.png',sizes:size+'x'+size,type:'image/png',purpose:'any maskable'})
out.set('play/manifest.webmanifest',JSON.stringify(m))
out.set('play/index.html',String(out.get('play/index.html')).replace('initial-scale=1','initial-scale=1,viewport-fit=cover').replace('<head>','<head><meta name="robots" content="noindex">'))
// Keep navigation recoverable when the shell is cached but its module graph isn't.
const shell=String(out.get('play/index.html')).replace('<div id="root"></div>',`<div id="root"><main class="kingdom-loading" role="status"><img src="./icon.svg" width="74" alt="">Preparing your kingdom…<div id="reconnect" hidden>Reconnect to finish loading. Your local saves stay on this device. <a href="./" style="color:inherit">Retry</a></div></main></div>`).replace('type="module" src=',`type="module" onerror="document.getElementById('reconnect')?.removeAttribute('hidden')" src=`)
out.set('play/index.html',shell)
const manifest=()=>Object.fromEntries([...out].map(([p,b])=>[p,sha(b)]))
const version=sha(JSON.stringify(manifest())).slice(0,16)
out.set('play/sw.js',String(out.get('play/sw.js')).replace('REVISION',version))
for(const [path,content] of out){
 const b=Buffer.from(content)
 assert(!/advanced-codes|\.map$|private|\.env|\.pem|\.log|\.zip|tests|\.rules/.test(path))
 for(const q of Object.values(original).flat())assert(!b.includes(q.question),'Private question in '+path)
 for(const token of ['BEGIN PRIVATE KEY','generatedCodes','localAtelier','_rehearse','TEST MODE •','codeValid','sourceMappingURL=data:'])assert(!b.includes(token),path+' '+token)
 if(!local&&!dev){
  assert(!b.includes('/practice'),path+' /practice')
  // The vendored Supabase client lists loopback hosts for its own URL check; app code must not.
  if(!path.startsWith('play/vendor/'))assert(!b.includes('127.0.0.1'),path+' 127.0.0.1')
 }
}
const dir='build/'+mode
if(fs.existsSync(dir))for(const file of fs.readdirSync(dir,{recursive:true}))if(fs.statSync(dir+'/'+file).isFile())assert(out.has(file.replaceAll('\\','/')),'Unexpected file '+file)
for(const [path,b] of out){assert(!fs.existsSync(dir+'/'+path)||!fs.lstatSync(dir+'/'+path).isSymbolicLink());const file=dir+'/'+path;fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.writeFileSync(file,b)}
const hashes=files=>Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(f))]))
fs.writeFileSync(dir+'.manifest.json',JSON.stringify({version,mode,decision:'NO-GO',schema:1,bank:BANK,static:manifest(),api:hashes(['functions/api/v1/[[path]].js','server/supabase.mjs','server/supabase-local.mjs','server/domain.mjs','server/http.mjs','server/notifications.mjs','server/terrain.mjs','package-lock.json',...fs.readFileSync('ops/public.list','utf8').trim().split('\n').filter(x=>x.endsWith('.js'))])},null,2))
console.log(mode,version,out.size,'allowlisted files. Review only.')

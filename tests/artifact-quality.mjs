import assert from 'node:assert/strict'
import {readFileSync as read,readdirSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
const sha=b=>createHash('sha256').update(b).digest('hex')
const js=p=>JSON.parse(read(p,'utf8'))
const bank=js('private/journey-questions.json')
for(const mode of ['local','staging','production']){
 const root='build/'+mode+'/', manifest=js('build/'+mode+'.manifest.json')
 const files=readdirSync(root,{recursive:true}).filter(p=>statSync(root+p).isFile())
 assert.deepEqual(files.sort(),Object.keys(manifest.static).sort())
 for(const f of files){
  const data=read(root+f)
  assert.equal(sha(data),manifest.static[f],f)
  assert(!/\.map$|\.log$|\.pem$|\.env|\.zip$|\.local|\/tests\/|private\/|service.account|\.rules$/.test(f),f)
  for(const token of ['thewish4u.in','-----BEGIN PRIVATE KEY','RECEIPT_SECRET','AUTH_WEB_KEY','generatedCodes','_rehearse'])assert(!data.includes(token),f)
  if(mode!=='local')for(const token of ['/practice','127.0.0.1','Enter practice kingdom'])assert(!data.includes(token),f)
  for(const q of Object.values(bank).flat())assert(!data.includes(q.question),f)
 }
 for(const [path,digest] of Object.entries(manifest.api))assert.equal(sha(read(path)),digest,path)
 const sw=read(root+'play/sw.js','utf8')
 assert(sw.includes(manifest.version)&&!sw.includes('skipWaiting')&&!sw.includes('.glb\''))
 assert(read(root+'play/index.html','utf8').includes('noindex'))
 assert.equal(js(root+'play/manifest.webmanifest').start_url,'./')
 assert(read(root+'play/src/sakura-map.js','utf8').startsWith(read('server/terrain.mjs','utf8')))
 if(mode!=='local'){
  const hosted=mode==='production'
  const origin='https://'+(hosted?'':'staging.')+'foryouverse.in'
  const config=read(root+'play/src/cloud-config.js','utf8')
  assert.equal(JSON.parse(config.slice('export default '.length)).projectId,'her-magical-kingdom'+(hosted?'':'-staging'))
  assert(read(root+'index.html','utf8').includes(origin+'/play/icon512.png'))
  assert(read(root+'sitemap.xml','utf8').includes(origin))
 }
 console.log('PASS',mode,manifest.version,files.length,'bytes verified against manifest, environment, no private bank, API parity')
}

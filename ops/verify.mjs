import {spawnSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const run=(file,target,env={},failure=false)=>{
 const r=spawnSync(process.execPath,[file,target].filter(Boolean),{env:{PATH:process.env.PATH,...env},encoding:'utf8'})
 if(failure)assert(r.status>0)
 else {if(r.status!==0)throw Error('Failed '+file);process.stdout.write(r.stdout)}
}
const anon='test-anon-key-0123456789abcdef'
const stage={HMK_QA:'off',HMK_ORIGIN:'https://staging.foryouverse.in',HMK_SUPABASE_URL:'https://demo-staging.supabase.co',HMK_SUPABASE_ANON_KEY:anon}
const dev={HMK_SUPABASE_URL:'http://127.0.0.1:54321',HMK_SUPABASE_ANON_KEY:anon}
for(const [target,env] of [
 ['production',{}],['staging',{}],
 ['production',stage],['staging',{...stage,HMK_QA:'on'}],
 ['staging',{...stage,HMK_ORIGIN:'https://foryouverse.in'}],
 ['staging',{...stage,HMK_SUPABASE_URL:'https://example.com'}],
 ['staging',{...stage,HMK_SUPABASE_ANON_KEY:'short'}],
 ['dev',{}],['dev',{...dev,HMK_ORIGIN:'https://staging.foryouverse.in'}],
])run('ops/build.mjs',target,env,true)
console.log('PASS 9 rejected environment builds')
const targets=[['local',{}],['dev',dev],['staging',stage]]
if(process.argv.includes('--review-production')){
 targets.push(['production',{HMK_QA:'off',HMK_ORIGIN:'https://foryouverse.in',HMK_SUPABASE_URL:'https://demo-production.supabase.co',HMK_SUPABASE_ANON_KEY:anon}])
}
for(const [mode,env] of targets){
 const manifest=()=>readFileSync('build/'+mode+'.manifest.json','utf8')
 run('ops/build.mjs',mode,env);const first=manifest();run('ops/build.mjs',mode,env);assert.equal(manifest(),first)
 const dir='build/'+mode+'/'
 const m=JSON.parse(first)
 for(const [file,hash] of Object.entries(m.static)){
  const data=readFileSync(dir+file)
  assert.equal(createHash('sha256').update(data).digest('hex'),hash)
  if(mode!=='local')for(const text of ['Preview growth','11:11 preview','/practice','_studio.js','localAtelier','advanced-codes.js','testLevelPicker'])assert(!data.includes(text),file)
 }
 for(const path of readFileSync('ops/extras.list','utf8').trim().split('\n')){
  const dest=path.replace(/^overlay\//,'play/').replace(/^site\//,'')
  if(dest==='play/src/login.js'&&mode==='local')continue
  const raw=readFileSync(path)
  assert.deepEqual(readFileSync(dir+dest),path==='overlay/sw.js'?Buffer.from(String(raw).replace('REVISION',m.version)):raw,dest)
 }
 assert(!m.static['play/src/puzzles.js'])
 assert(!m.static['play/src/advanced-codes.js'])
 for(const icon of JSON.parse(readFileSync(dir+'play/manifest.webmanifest')).icons)assert(m.static['play/'+icon.src])
 assert(!/admin|play|api/.test(readFileSync(dir+'sitemap.xml','utf8')))
 assert(readFileSync(dir+'index.html','utf8').includes('noindex'))
 const {buildSync}=await import('esbuild')
 buildSync({entryPoints:[dir+'play/src/main.js',dir+'admin/owner.js','functions/api/v1/[[path]].js'],outdir:'unused',format:'esm',bundle:true,write:false,external:['three','react','react-dom/client','pg','https://*']})
 console.log('PASS '+mode+' deterministic manifests, asset and module graph checks')
}
for(const dir of ['server','ops','overlay','site','functions'])for(const file of readdirSync(dir,{recursive:true}).filter(f=>/\.m?js$/.test(f)))run('--check',dir+'/'+file)
console.log('PASS JS syntax')

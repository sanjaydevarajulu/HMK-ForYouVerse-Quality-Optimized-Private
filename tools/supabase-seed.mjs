// Seed the private Supabase document store: 170 approved questions, invitations and the owner role.
// Usage:
//   node tools/supabase-seed.mjs validate
//   node tools/supabase-seed.mjs apply --owner <auth-uid> [--invite <auth-uid>]... [--db <url>] [--allow-remote]
//   node tools/supabase-seed.mjs invite <auth-uid> [--owner] [--db <url>] [--allow-remote]
//   node tools/supabase-seed.mjs revoke <auth-uid> [--db <url>] [--allow-remote]
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import pg from 'pg'
import {versionedBank} from '../ops/manifest.mjs'
import {poolOptions} from '../server/supabase.mjs'
import {loadEnv} from '../server/supabase-local.mjs'

const uidOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(s)
export function questionDocs(){
 const rows=versionedBank()
 if(rows.length!==170)throw Error('Expected 170 question records')
 return rows.map(([path,data])=>[path,data])
}
export function seedPlan({owner,invite=[],revoke=[]}={}){
 const docs=new Map(questionDocs())
 const inviteOne=uid=>{if(!uidOK(uid))throw Error('Invalid UID');docs.set('invited/'+uid,{enabled:true})}
 if(owner){if(!uidOK(owner))throw Error('Invalid owner UID');inviteOne(owner);docs.set('roles/'+owner,{active:true,role:'owner'})}
 for(const uid of invite)inviteOne(uid)
 for(const uid of revoke){if(!uidOK(uid))throw Error('Invalid UID');docs.set('invited/'+uid,{enabled:false})}
 return [...docs]
}
const UPSERT='INSERT INTO hmk_docs(path,data) VALUES ($1,$2::jsonb) ON CONFLICT (path) DO UPDATE SET data=EXCLUDED.data, updated_at=now()'
const isLocal=url=>/^postgres(ql)?:\/\/[^@]*@(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?\//.test(url||'')

async function apply(docs,{url,allowRemote}){
 if(!url)throw Error('DATABASE_URL or --db is required')
 if(!isLocal(url)&&!allowRemote)throw Error('Refusing to write to a remote database without --allow-remote')
 let host='?'
 try{host=new URL(url).host}catch{}
 console.log('Writing '+docs.length+' documents to '+host+' …')
 const client=new pg.Client(poolOptions(url))
 await client.connect()
 try{
  await client.query('BEGIN')
  for(const [path,data] of docs)await client.query(UPSERT,[path,JSON.stringify(data)])
  await client.query('COMMIT')
 }catch(e){
  try{await client.query('ROLLBACK')}catch{}
  if(e?.code==='42P01'||e?.code==='3F000')throw Error('Table public.hmk_docs is missing. Run supabase/migrations/20261221000001_hmk_docs.sql first.')
  throw e
 }finally{await client.end().catch(()=>{})}
 console.log('Done. '+docs.length+' documents saved (questions, invitations, roles only).')
}

async function main(argv){
 const [cmd='validate',...rest]=argv
 const flags={},invite=[],revoke=[],pos=[]
 for(let i=0;i<rest.length;i++){
  const a=rest[i]
  if(a==='--owner')flags.owner=rest[++i]
  else if(a==='--invite')invite.push(rest[++i])
  else if(a==='--revoke')revoke.push(rest[++i])
  else if(a==='--db')flags.db=rest[++i]
  else if(a==='--allow-remote')flags.allowRemote=true
  else if(a.startsWith('--'))throw Error('Unknown option '+a)
  else pos.push(a)
 }
 if(cmd==='validate'){
  const docs=questionDocs()
  console.log('Validated '+docs.length+' question documents against the pinned private bank.')
  return
 }
 loadEnv(process.env.HMK_ENV_FILE||'.env.supabase.local')
 const url=flags.db||process.env.DATABASE_URL
 if(cmd==='apply'){
  await apply(seedPlan({owner:flags.owner,invite}),{url,allowRemote:flags.allowRemote})
 }else if(cmd==='invite'){
  const uid=pos[0];if(!uidOK(uid))throw Error('Usage: invite <auth-uid> [--owner]')
  const docs=seedPlan({owner:flags.owner?uid:undefined,invite:flags.owner?[]:[uid]})
  await apply(docs.filter(([path])=>path==='invited/'+uid||path==='roles/'+uid),{url,allowRemote:flags.allowRemote})
 }else if(cmd==='revoke'){
  const uid=pos[0];if(!uidOK(uid))throw Error('Usage: revoke <auth-uid>')
  await apply(seedPlan({revoke:[uid]}),{url,allowRemote:flags.allowRemote})
 }else throw Error('Unknown command '+cmd)
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main(process.argv.slice(2))

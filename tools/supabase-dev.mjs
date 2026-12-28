// Local Supabase development launcher:
//   .env.supabase.local (ignored) -> build/dev (allowlisted artifact) -> server/supabase-local.mjs
import {spawnSync} from 'node:child_process'
import {loadEnv} from '../server/supabase-local.mjs'

const file=process.env.HMK_ENV_FILE||'.env.supabase.local'
const loaded=loadEnv(file)
const url=process.env.SUPABASE_URL||process.env.HMK_SUPABASE_URL
const anonKey=process.env.SUPABASE_ANON_KEY||process.env.HMK_SUPABASE_ANON_KEY
if(!url||!anonKey){
 console.error('Missing Supabase client values. '+(loaded?'Loaded '+file+' but SUPABASE_URL or SUPABASE_ANON_KEY is empty.':'Create '+file+' from ops/supabase.env.example and fill SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL and RECEIPT_SECRET.'))
 process.exit(1)
}
process.env.SUPABASE_URL=url
process.env.SUPABASE_ANON_KEY=anonKey
const built=spawnSync(process.execPath,['ops/build.mjs','dev'],{stdio:'inherit',env:process.env})
if(built.status)process.exit(built.status||1)
const {startServer}=await import('../server/supabase-local.mjs')
startServer()

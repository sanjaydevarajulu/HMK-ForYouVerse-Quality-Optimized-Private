// Cloudflare Pages Function entry backed by Supabase Auth + Postgres (pg over Hyperdrive/connection string).
// Bindings: SUPABASE_URL, SUPABASE_ANON_KEY, DATABASE_URL, ORIGIN, MODE, QA, RECEIPT_SECRET, optional TESTERS/PUSH_SECRET.
import pg from 'pg'
import {environment,supabaseApi,memoryLimit,poolOptions} from '../../../server/supabase.mjs'
let pool,limit
export function onRequest({request,env}){
 const unavailable=()=>Response.json({error:'Unavailable'},{status:503,headers:{'cache-control':'no-store'}})
 try{environment(env)}catch{return unavailable()}
 if(!env.DATABASE_URL)return unavailable()
 pool??=new pg.Pool({...poolOptions(env.DATABASE_URL),max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:10000})
 limit??=memoryLimit({max:120})
 return supabaseApi(request,{env,pool,limit})
}

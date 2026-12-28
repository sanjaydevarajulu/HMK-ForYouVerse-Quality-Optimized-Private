// Synthetic Supabase/Functions environment boundary: wrong origins, projects/keys,
// QA flags and missing database bindings must fail closed with 503.
import {environment} from '../server/supabase.mjs'
import {onRequest} from '../functions/api/v1/[[path]].js'
import assert from 'node:assert/strict'
for(const production of [false,true]){
 const origin='https://'+(production?'':'staging.')+'foryouverse.in'
 const e={MODE:production?'production':'staging',ORIGIN:origin,QA:'off',SUPABASE_URL:'https://demo-'+(production?'production':'staging')+'.supabase.co',SUPABASE_ANON_KEY:'test-anon-key-0123456789abcdef',RECEIPT_SECRET:'x'.repeat(32),DATABASE_URL:''}
 const request=new Request(origin+'/api/v1/session')
 const unavailable=await onRequest({request,env:e})
 assert.equal(unavailable.status,503)
 assert.equal(unavailable.headers.get('cache-control'),'no-store')
 environment({...e,DATABASE_URL:'postgresql://u:p@aws.pooler.supabase.com:6543/postgres'})
 const fake={...e,DATABASE_URL:'postgresql://u:p@aws.pooler.supabase.com:6543/postgres'}
 for(const change of [
  {ORIGIN:'https://wrong.invalid'},
  {SUPABASE_URL:'https://example.com'},
  {SUPABASE_URL:'http://127.0.0.1:54321'},
  {SUPABASE_ANON_KEY:'short'},
  {RECEIPT_SECRET:'short'},
  {QA:'on'},
  {MODE:'local',ORIGIN:'https://staging.foryouverse.in'},
 ]){
  assert.throws(()=>environment({...fake,...change}),x=>x.status===503,JSON.stringify(change))
  assert.equal((await onRequest({request,env:{...fake,...change}})).status,503)
 }
}
console.log('PASS synthetic Supabase origins, project/key isolation and unavailable 503 response')

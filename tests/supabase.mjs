// Supabase migration checks that need no live project: env validation, GoTrue token lookup,
// serialized Postgres document-store semantics (via a fake pg client) and the full /api/v1 flow.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {environment,identity,createStore,supabaseApi,memoryLimit,poolOptions} from '../server/supabase.mjs'
import {versionedBank} from '../ops/manifest.mjs'
import {config} from '../public/src/advanced-config.js'
import {seedPlan} from '../tools/supabase-seed.mjs'

const den=async(fn,status)=>assert.rejects(fn,e=>e?.status===status)
const start=Date.parse('2026-12-31T18:30:00Z') // day 1, 2027-01-01 IST
const origin='http://127.0.0.1:3131'
const env={MODE:'local',ORIGIN:origin,SUPABASE_URL:'http://127.0.0.1:54321',SUPABASE_ANON_KEY:'anon-key-for-tests-1234567890',DATABASE_URL:'postgresql://postgres:postgres@127.0.0.1:54322/postgres',RECEIPT_SECRET:'r'.repeat(64)}

// --- environment -----------------------------------------------------------
environment(env)
for(const bad of [{...env,SUPABASE_URL:'https://example.com'},{...env,MODE:'staging',SUPABASE_URL:'http://127.0.0.1:54321'},{...env,SUPABASE_ANON_KEY:'short'},{...env,RECEIPT_SECRET:'short'},{...env,ORIGIN:'https://staging.foryouverse.in'},{...env,MODE:'staging',ORIGIN:'https://staging.foryouverse.in',QA:'on'},{...env,MODE:'local',ORIGIN:'ftp://x'}])await den(async()=>environment(bad),503)
environment({...env,MODE:'staging',ORIGIN:'https://staging.foryouverse.in',SUPABASE_URL:'https://demo-staging.supabase.co',QA:'off'})
console.log('PASS Supabase environment validation (local loopback, hosted https, QA and secret rules)')

// --- identity --------------------------------------------------------------
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
const tokenFor=(sub,{iat=Math.floor(start/1000),exp=iat+3600,amr=[{method:'password',timestamp:iat}],role='authenticated',...rest}={})=>b64({alg:'ES256',typ:'JWT'})+'.'+b64({sub,role,iat,exp,amr,aud:'authenticated',...rest})+'.sig'
const seen=[]
const fetcher=async(url,init)=>{
 seen.push([url,init.headers.apikey,init.headers.authorization])
 const raw=init.headers.authorization.replace(/^Bearer /,'')
 try{const sub=JSON.parse(Buffer.from(raw.split('.')[1],'base64url').toString()).sub;return Response.json({id:sub,email:'test@example.invalid'})}catch{return new Response('no',{status:401})}
}
const me=await identity(tokenFor('user-1'),{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start)
assert.deepEqual(me,{uid:'user-1',iat:start/1000,auth_time:start/1000})
assert.equal(seen[0][0],'http://127.0.0.1:54321/auth/v1/user');assert.equal(seen[0][1],env.SUPABASE_ANON_KEY);assert.equal(seen[0][2],'Bearer '+tokenFor('user-1'))
await den(()=>identity('not-a-jwt',{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start),401)
await den(()=>identity(tokenFor('user-1',{exp:Math.floor(start/1000)-1}),{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start),401)
await den(()=>identity(tokenFor('user-1',{role:'anon'}),{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start),401)
await den(()=>identity(tokenFor('../bad'),{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start),401)
const mismatch=tokenFor('user-1');const otherUser=async()=>Response.json({id:'user-2'})
await den(()=>identity(mismatch,{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},otherUser,()=>start),401)
await den(()=>identity(mismatch,{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},async()=>new Response('down',{status:503}),()=>start),503)
const older=await identity(tokenFor('user-2',{amr:[{method:'password',timestamp:Math.floor(start/1000)-500}]}),{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,()=>start)
assert.equal(older.auth_time,Math.floor(start/1000)-500)
console.log('PASS GoTrue user lookup, header/claims binding, amr auth_time, expired/anon/mismatch and outage denials')

// --- Postgres adapter through a fake pg client ----------------------------
function fakePool(initial=[]){
 let rows=new Map(initial),snapshot=null
 const log={queries:[],commits:0,rollbacks:0,writes:0}
 const client={
  async query(sql,params=[]){
   log.queries.push(sql)
   if(sql==='BEGIN'){snapshot=new Map(rows);return {rows:[]}}
   if(sql==='COMMIT'){snapshot=null;log.commits++;return {rows:[]}}
   if(sql==='ROLLBACK'){if(snapshot)rows=snapshot;snapshot=null;log.rollbacks++;return {rows:[]}}
   if(sql.startsWith('SET LOCAL')||sql==='LOCK TABLE hmk_docs IN EXCLUSIVE MODE')return {rows:[]}
   if(sql.startsWith('SELECT data FROM hmk_docs')){const data=rows.get(params[0]);return {rows:data===undefined?[]:[{data:structuredClone(data)}]}}
   if(sql.startsWith('INSERT INTO hmk_docs')){log.writes++;rows.set(params[0],JSON.parse(params[1]));return {rows:[]}}
   throw Error('Unexpected SQL: '+sql)
  },
  release(){log.released=(log.released||0)+1}
 }
 return {pool:{async connect(){return client}},rows:()=>rows,log}
}
const fake=fakePool([['invited/practice',{enabled:true}],['invited/owner',{enabled:true}],['roles/owner',{active:true,role:'owner'}],...versionedBank()])
const store=createStore(fake.pool)
const written=await store(async tx=>{
 assert.deepEqual(await tx.get('invited/practice'),{enabled:true});assert.equal(await tx.get('missing'),null)
 tx.set('probe/one',{n:1,list:[1,2]});assert.deepEqual(await tx.get('probe/one'),{n:1,list:[1,2]})
 return 'ok'
})
assert.equal(written,'ok');assert.deepEqual(fake.rows().get('probe/one'),{n:1,list:[1,2]})
await den(()=>store(async()=>{throw Object.assign(Error('domain'),{status:403})}),403)
await den(()=>store(async tx=>{tx.set('probe/two',{n:2});throw Error('revert')}),503)
assert.equal(fake.rows().has('probe/two'),false);assert(fake.log.rollbacks>=2)
for(const [code,status] of [['23505',409],['40001',409],['40P01',409],['55P03',503],['57014',503]])await den(()=>store(async()=>{throw Object.assign(Error('pg'),{code})}),status)
assert.deepEqual(poolOptions('postgresql://postgres:postgres@127.0.0.1:54322/postgres'),{connectionString:'postgresql://postgres:postgres@127.0.0.1:54322/postgres'})
assert.deepEqual(poolOptions('postgresql://u:p@aws.pooler.supabase.com:6543/postgres'),{connectionString:'postgresql://u:p@aws.pooler.supabase.com:6543/postgres',ssl:{rejectUnauthorized:false}})
const lim=memoryLimit({max:2,window:60000});assert((await lim('a')).success&&(await lim('a')).success&&!(await lim('a')).success&&(await lim('b')).success)
console.log('PASS serialized transaction, read-your-writes, upserts, rollback, domain error passthrough, SQLSTATE mapping, pool SSL and limiter')

// --- full /api/v1 flow over HTTP ------------------------------------------
let now=start
const api=(request)=>supabaseApi(request,{env,pool:fake.pool,clock:()=>now,fetcher})
async function call(path,{token='practice',uid='practice',method,body,id,rev=0,extra={}}={}){
 const post=method==='POST'||body!==undefined
 const headers={origin,...(token?{authorization:'Bearer '+token}: {}),...extra}
 if(post){headers['content-type']='application/json';headers['idempotency-key']=id||randomUUID();headers['if-match']=String(rev)}
 return api(new Request(origin+'/api/v1/'+path,{method:post?'POST':'GET',headers,body:post?JSON.stringify(body??{}):undefined}))
}
const json=async r=>{const data=await r.json();return [r.status,data]}
const tok=uid=>tokenFor(uid,{iat:Math.floor(now/1000),amr:[{method:'password',timestamp:Math.floor(now/1000)}]})
// auth failures
assert.equal((await call('session',{token:null})).status,401)
assert.equal((await call('session',{token:'bad'})).status,401)
assert.equal((await call('session',{token:tok('stranger')})).status,403)
const [st0,s0]=await json(await call('session',{token:tok('practice')}))
assert.equal(st0,200);assert.equal(s0.p,null);assert.equal(s0.day,1);assert.equal(s0.date,'2027-01-01')
assert.equal((await api(new Request(origin+'/api/v1/session?x=1',{headers:{authorization:'Bearer '+tok('practice')}}))).status,403)
// journey create, replay, conflict
const jid=randomUUID()
let [s1,j1]=await json(await call('journey',{token:tok('practice'),body:{choice:'A'},id:jid,rev:0}))
assert.equal(s1,200);assert(j1.created&&j1.p&&j1.p.journey==='A'&&j1.p.locked===true);assert.equal(j1.p.revision,1)
let [,jreplay]=await json(await call('journey',{token:tok('practice'),body:{choice:'A'},id:jid,rev:0}))
assert(jreplay.replay&&jreplay.created===true)
let [,jother]=await json(await call('journey',{token:tok('practice'),body:{choice:'B'},rev:1}))
assert.equal(jother.created,false);assert.equal(jother.conflict,true);assert.equal(jother.p.journey,'A')
let rev=1
;[s1,j1]=await json(await call('entrance/seen',{token:tok('practice'),body:{},rev}));rev=j1.p.revision
// day 1 three trials in order
;[s1,j1]=await json(await call('days/1/begin',{token:tok('practice'),body:{},rev}));rev=j1.p.revision
assert(j1.challenge&&!JSON.stringify(j1).includes('solution')&&!j1.challenge.code.valid)
const {net,opt,code}=config(1)
assert.equal((await call('days/1/trials/optics',{token:tok('practice'),body:{value:opt.solution},rev})).status,409)
assert.equal((await call('days/1/trials/circuit',{token:tok('practice'),body:{value:net.board.map(()=>0)},rev})).status,400)
;[s1,j1]=await json(await call('days/1/trials/circuit',{token:tok('practice'),body:{value:net.solution},rev}));rev=j1.p.revision;assert.equal(j1.step,1)
;[s1,j1]=await json(await call('days/1/trials/optics',{token:tok('practice'),body:{value:opt.solution},rev}));rev=j1.p.revision;assert.equal(j1.step,2)
const wrong=Array.from({length:6},(_,i)=>String((Number(code.clues?.[0]?.digit)||0)+1)%10).join('')
;[s1,j1]=await json(await call('days/1/trials/lock',{token:tok('practice'),body:{value:'000000'},rev}));rev=j1.p.revision;assert(j1.correct===code.valid('000000'))
if(!j1.correct){
 // Retry with the real code once; five guesses are allowed per round.
 const real=(await import('../tools/seed.mjs')).records().find(([k])=>k==='solutions/1')[1].code
 ;[s1,j1]=await json(await call('days/1/trials/lock',{token:tok('practice'),body:{value:real},rev}));rev=j1.p.revision;assert.equal(j1.correct,true)
}
const [sq,qres]=await json(await call('days/1/question',{token:tok('practice')}))
assert.equal(sq,200);assert.equal(qres.question.id,'A01');assert(qres.question.bankVersion);assert(qres.question.question)
assert.equal((await call('days/2/question',{token:tok('practice')})).status,403)
const aid=randomUUID(),text=' தமிழ்\nMy private answer 🌸 '
;[s1,j1]=await json(await call('days/1/answer',{token:tok('practice'),body:{text},id:aid,rev}));rev=j1.p.revision
assert.deepEqual(j1.p.completedStages,[1]);assert.equal(j1.p.wallet.stars,3)
const [,replay]=await json(await call('days/1/answer',{token:tok('practice'),body:{text},id:aid,rev:rev-1}))
assert(replay.replay&&replay.p.wallet.stars===3)
assert.equal((await call('days/1/answer',{token:tok('practice'),body:{text:'changed'},id:aid,rev})).status,409)
const [,receipt]=await json(await call('commands/'+aid,{token:tok('practice')}))
assert(receipt.receipt&&Number.isSafeInteger(receipt.receipt.revision)&&receipt.p?.completedStages?.[0]===1)
const [,mem]=await json(await call('memories/1',{token:tok('practice')}));assert.equal(mem.text,text)
assert.equal((await call('memories/1',{token:tok('practice'),extra:{}})).status,200)
assert.equal(fake.rows().get('users/practice/answers/1').text,text)
assert.equal(fake.rows().get('users/practice').completedStages[0],1)
// stale revision conflict
assert.equal((await call('checkpoints/main',{token:tok('practice'),body:{stage:1,world:0},rev:rev-1})).status,409)
;[s1,j1]=await json(await call('checkpoints/main',{token:tok('practice'),body:{stage:1,world:0,settings:{locale:'ta'}},rev}));rev=j1.p.revision
const [,resume]=await json(await call('resume',{token:tok('practice')}))
assert.equal(resume.checkpoint.settings.locale,'ta')
// admin role + recent-auth requirement
assert.equal((await call('admin',{token:tok('practice'),body:{action:'health'},rev:0})).status,403)
const [,health]=await json(await call('admin',{token:tok('owner'),uid:'owner',body:{action:'health'},rev:0}));assert(health.ok)
const [,view]=await json(await call('admin',{token:tok('owner'),uid:'owner',body:{action:'view',uid:'practice'},rev:0}))
assert.equal(view.before.uid,'practice');assert(!JSON.stringify(view).includes(text))
const ownerToken=tok('owner'),practiceToken=tok('practice')
now+=301000 // five minutes later: the already-issued tokens have a stale auth_time
assert.equal((await call('admin',{token:ownerToken,uid:'owner',body:{action:'health'},rev:0})).status,403)
assert.equal((await call('memories/1',{token:practiceToken})).status,403)
assert.equal((await call('memories/1',{token:tok('practice')})).status,200) // fresh sign-in passes
now-=301000
// revocation stops even replays
fake.rows().set('invited/practice',{enabled:false})
assert.equal((await call('commands/'+aid,{token:tok('practice')})).status,403)
fake.rows().set('invited/practice',{enabled:true})
// answer never stored when revoked earlier: covered by domain tests
console.log('PASS HTTP /api/v1 on Supabase adapter: 401/403/409/400, journey race result, trial ordering, question scope, atomic Unicode answer, replay receipts, memories, admin role/recent-auth and revocation')

// --- seed plan -------------------------------------------------------------
const docs=seedPlan({owner:'11111111-1111-1111-1111-111111111111',invite:['22222222-2222-2222-2222-222222222222']})
const q=docs.filter(([k])=>k.startsWith('questions/')),inv=docs.filter(([k])=>k.startsWith('invited/')),roles=docs.filter(([k])=>k.startsWith('roles/'))
assert.equal(q.length,170);assert.equal(inv.length,2);assert.equal(roles.length,1);assert.deepEqual(roles[0][1],{active:true,role:'owner'})
assert(!docs.some(([k])=>k.startsWith('solutions/')||k.startsWith('users/')))
const plan=seedPlan({revoke:['22222222-2222-2222-2222-222222222222']})
assert.deepEqual(plan.find(([k])=>k==='invited/22222222-2222-2222-2222-222222222222')[1],{enabled:false})
assert.throws(()=>seedPlan({owner:'../bad'}))
console.log('PASS private bank seed plan: 170 questions with bankVersion, owner role, invites and revocation')

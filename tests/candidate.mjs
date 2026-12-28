import {records} from '../tools/seed.mjs'
const solutions=new Map(records())
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {fixtures,database} from '../server/local.mjs'
import {execute,BANK} from '../server/domain.mjs'
import {api} from '../server/http.mjs'
import {config} from '../public/src/advanced-config.js'
import {activities} from '../public/src/activities.js'
import {worlds,dayIndex} from '../public/src/rules.js'
import {stops} from '../public/src/sakura-map.js'
import {inspect,seal,open} from '../ops/recovery.mjs'
const start=Date.parse('2026-12-31T18:30:00Z'),at=n=>start+86400000*(n-1)
assert.equal(dayIndex(start-1),0);assert.equal(dayIndex(at(86)-1),85)
assert.equal(dayIndex(at(86)),86)
const db=fixtures(),run=database(db)
let uid='practice',now=start
const profile=()=>db.get('users/'+uid)
const call=(path,body,id=body?randomUUID():undefined,rev=profile()?.revision||0,user=uid)=>run(tx=>execute(tx,{uid:user,auth_time:now/1000,iat:now/1000},path,body,id,rev,now,JSON.stringify([path,body])))
const denied=async(fn,s)=>assert.rejects(fn,e=>e.status===s)
await denied(call('session',undefined,undefined,0,'unknown'),403)
await denied(call('admin',{action:'health'}),403)
await denied(call('journey',{choice:'A',uid:'owner'}),400)
const race=await Promise.all([call('journey',{choice:'A'}),call('journey',{choice:'B'})])
assert(race[0].created&&race[1].conflict&&race[1].p.journey==='A')
await call('entrance/seen',{})
await denied(call('days/2/begin',{}),403)
await denied(call('days/1/question'),403)
await denied(call('days/1/trials/lock',{value:'000000'}),409)
await denied(call('shop',{item:'crown'}),409)
await denied(call('checkpoints/main',{stage:1,world:0,pose:{x:0,z:27,yaw:0}}),400)
await call('checkpoints/main',{stage:1,world:0,settings:{locale:'ta'}})
await denied(call('checkpoints/main',{stage:1,world:0},randomUUID(),0),409)
assert.equal((await call('resume')).checkpoint.settings.locale,'ta')
console.log('PASS identity, branch race, calendar boundaries, checkpoint, puzzle and wallet denial')
for(const journey of ['A','B']){
 if(journey==='B'){
  uid='second';db.set('invited/'+uid,{enabled:true});now=start;await call('journey',{choice:'B'})
 }
 for(let n=1;n<=85;n++){
  now=at(n)
  const route='days/'+n+'/',{net,opt}=config(n)
  const initial=await call(route+'begin',{})
  assert(!JSON.stringify(initial).includes('solution')&&!initial.challenge.code.valid)
  if(n===1){
   await denied(call(route+'trials/circuit',{value:net.board.map(()=>0)}),400)
   await denied(call(route+'trials/optics',{value:opt.solution}),409)
  }
  await call(route+'trials/circuit',{value:net.solution})
  await denied(call(route+'trials/optics',{value:{...opt.solution,999:0}}),400)
  await call(route+'trials/optics',{value:opt.solution})
  if(n===1){
   for(let i=1;i<=5;i++)assert.equal((await call(route+'trials/lock',{value:'000000'})).guesses,i)
   await denied(call(route+'trials/lock',{value:'000000'}),400)
   await call(route+'round',{})
  }
  assert((await call(route+'trials/lock',{value:solutions.get('solutions/'+n).code})).correct)
  const q=(await call(route+'question')).question
  assert.equal(q.id,journey+String(n).padStart(2,'0'));assert.equal(q.bankVersion,BANK)
  assert.equal(q.date,new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10))
  if(n===1){
   await denied(call(route+'answer',{text:' \n'}),400)
   await denied(call(route+'answer',{text:'x'.repeat(12001)}),400)
  }
  const body={text:n===2?'x'.repeat(12000):' தமிழ்\n Test 🌸 '},id=randomUUID()
  await call(route+'answer',body,id)
  const ack=await call('commands/'+id)
  assert(ack.receipt&&ack.p.wallet.stars===3*n)
  assert((await call(route+'answer',body,id)).replay)
  await denied(call(route+'answer',{text:'different'},id),409)
  await denied(call(route+'answer',{text:'different'}),403)
  assert.equal(db.get('users/'+uid+'/answers/'+n).text,body.text)
 }
 const p=(await call('resume')).p
 assert.equal(p.wallet.gems,12);assert.equal(p.completedStages.length,85)
 await call('shop',{item:'crown'});await denied(call('shop',{item:'crown'}),409)
 await call('gifts',{item:'birthday'});await denied(call('gifts',{item:'birthday'}),409)
 now=at(86);await denied(call('days/85/begin',{}),403)
 assert.equal((await call('session')).p.completedStages.length,85)
}
console.log('PASS 170 question IDs/dates, 510 trial accepts, five-guess reset, immutable multiline answers, receipts, capped gifts and purchases')
assert.deepEqual([worlds.length,activities.flat().length,stops.length],[6,22,11])
for(const [world,list] of activities.entries())for(const a of list){
 const route='activities/'+a.id+'/',{session}=await call(route+'start',{world})
 now+=a.seconds*1000
 await call(route+'finish',{world,session});await call(route+'finish',{world,session})
}
assert.equal(Object.keys(profile().stamps).length,22)
uid='missed';db.set('invited/'+uid,{enabled:true});now=at(8)
await call('journey',{choice:'B'})
for(let n=1;n<=5;n++){
 now=at(7+n)
 await call('days/'+n+'/recover',{})
 await denied(call('days/6/recover',{}),403)
}
now=at(13);await denied(call('days/6/recover',{}),403)
const adm=body=>call('admin',body,randomUUID(),0,'owner')
const a={action:'adjust',uid:'second',stars:1,gems:0,reason:'correction'}
const {before}=await adm(a)
assert(!JSON.stringify(before).includes('text'))
await adm({...a,revision:before.revision,profileRevision:before.profileRevision,confirm:true})
assert.equal([...db.keys()].filter(k=>k.startsWith('audit/')).length,1)
db.set('invited/'+uid,{enabled:false});await denied(call('session'),403)
console.log('PASS 22 activity lifecycles and replays, five recovery reservations, owner adjustment and revocation')
const rows=[...db].filter(([k])=>!k.startsWith('questions/')&&!k.startsWith('solutions/'))
const password=randomUUID(),data=seal(rows,password)
assert.deepEqual(open(data,password),rows)
assert.throws(()=>open(data,randomUUID()));assert.throws(()=>open(data,password,'production'))
data[50]^=1;assert.throws(()=>open(data,password))
assert.equal(inspect(rows.filter(([k])=>k!=='users/second/answers/1')).quarantine.length,1)
assert.deepEqual(inspect(rows),inspect(rows))
console.log('PASS encrypted synthetic restore, wrong key, corruption, wrong environment and quarantine')
const origin='https://example.invalid',headers={authorization:'Bearer example',origin}
async function http(path,overrides={}){
 return api(new Request(origin+'/api/v1/'+path,{headers,...overrides}),{origin,authenticate:()=>({uid:'practice'}),run,secret:password})
}
assert.equal((await http('session')).status,200)
assert.equal((await http('session?qa=1')).status,403)
assert.equal((await http('session',{headers:{...headers,origin:'https://wrong.invalid'}})).status,403)
assert.equal((await http('session',{headers:{}})).status,401)
assert.equal((await http('users/second/answers/1')).status,404)
assert.equal((await http('session',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'x'.repeat(65537)})).status,413)
assert.equal((await http('session')).headers.get('cache-control'),'private, no-store')
console.log('PASS local HTTP origin, size, UID scope, no-store and QA exclusion')
import {nextEvent,lease,deliveryResult,subscription} from '../server/notifications.mjs'
import {requireOK} from '../server/domain.mjs'
const device=randomUUID(),key=randomUUID()
const push={device,enabled:true,subscription:{endpoint:'https://fcm.googleapis.com/example',keys:{auth:'a'.repeat(22),p256dh:'b'.repeat(87)}}}
await run(tx=>subscription(tx,'practice',push,start,key,requireOK))
const job=db.get('subscriptions/'+device)
assert(!JSON.stringify(job).includes('googleapis.com'))
assert.equal(new Date(job.due).toISOString(),'2027-01-01T05:41:00.000Z')
assert.equal(new Date(nextEvent(job.due).due).toISOString(),'2027-01-01T17:41:00.000Z')
assert.equal(new Date(nextEvent(nextEvent(job.due).due).due).toISOString(),'2027-01-01T18:30:00.000Z')
assert(await run(tx=>lease(tx,device,job.due)))
assert.equal(await run(tx=>lease(tx,device,job.due)),undefined)
assert.equal(deliveryResult(job,410,job.due).enabled,false)
assert(deliveryResult(job,503,job.due).retryAt>job.due)
await denied(run(tx=>subscription(tx,'second',push,start,key,requireOK)),403)
await run(tx=>subscription(tx,'practice',{device,enabled:false},start,key,requireOK))
assert(!db.get('subscriptions/'+device).sealed)
uid='practice'
assert.equal((await call('memories/1')).id,'A01')
await denied(call('memories/86'),403)
assert.equal((await adm({uid,action:'history'})).page.length,8)
console.log('PASS private memory scope, owner day pagination, encrypted push opt-out, UTC timing, lease, retry and expiry logic')

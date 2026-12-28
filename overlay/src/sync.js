// One authenticated transport and queue per mounted identity.
import React,{useState,useEffect} from 'react'
import {changePush} from './devices.js'
import {walkable} from './sakura-map.js'
import {challengeCache} from './advanced-config.js'
const h=React.createElement
export async function request(account,path,op,signal){
 const headers={Authorization:'Bearer '+await account.getIdToken()}
 if(op)Object.assign(headers,{'Content-Type':'application/json','Idempotency-Key':op.id,'If-Match':String(op.revision)})
 let r=await fetch('/api/v1/'+path,{method:op?'POST':'GET',headers,cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(16000)]),body:op?JSON.stringify(op.body):undefined})
 if(r.status===401&&!signal.aborted){
  headers.Authorization='Bearer '+await account.getIdToken(true)
  r=await fetch('/api/v1/'+path,{method:op?'POST':'GET',headers,cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(16000)]),body:op?JSON.stringify(op.body):undefined})
 }
 if(!r.ok)throw Object.assign(Error('Sync failed'),{status:r.status})
 return r.json()
}
async function outbox(uid){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('hmk-v1-'+encodeURIComponent(uid),1)
  req.onupgradeneeded=()=>req.result.createObjectStore('pending',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 const act=(method,value)=>new Promise((resolve,reject)=>{
  const t=db.transaction('pending','readwrite'),s=t.objectStore('pending')
  const r=value===undefined?s[method]():s[method](value)
  t.oncomplete=()=>resolve(r.result);t.onabort=()=>reject(t.error)
 })
 return {all:()=>act('getAll'),save:x=>act('put',x),remove:id=>act('delete',id),close:()=>db.close()}
}
export async function session(account,signal,report){
 const box=await outbox(account.uid),epoch=crypto.randomUUID()
 let state,pending=Promise.resolve(),dirty,last,board
 const call=(path,op)=>request(account,path,op,signal)
 function accept(data){
  signal.throwIfAborted()
  if(data.p&&(data.p.uid!==account.uid||data.p.schemaVersion!==1||data.p.seasonId!=='2027'||!Number.isSafeInteger(data.p.revision)))throw Error('Incompatible account')
  if(!state||!state.p||data.p?.revision>=state.p.revision)state={...state,...data}
  return data
 }
 const refresh=async()=>accept(await call('session'))
 async function confirmed(op){
  await box.remove(op.id)
  report((await box.all()).length?'Pending saves · review':'Saved · '+new Date().toLocaleTimeString())
 }
 async function send(op,recover=false){
  report('Saving…')
  for(let i=0;i<3;i++){
   signal.throwIfAborted()
   try{
    if(i||recover){
     const ack=accept(await call('commands/'+op.id))
     if(ack.receipt){
      await confirmed(op)
      return {...ack,...ack.receipt,created:false}
     }
    }
    const result=accept(await call(op.path,op))
    await confirmed(op)
    return result
   }catch(e){
    if(e.status===401||e.status===403){if(e.status===403&&!op.path.endsWith('/answer'))await box.remove(op.id);report('Access or day unavailable');throw e}
    if(e.status>=400&&e.status<500&&e.status!==429){
     if(e.status===409)await refresh()
     if(!op.path.endsWith('/answer'))await box.remove(op.id)
     report('Save conflict · refresh before retrying');throw e
    }
    if(i===2||!navigator.onLine){report('Offline or unavailable · retry pending');throw e}
    await new Promise(resolve=>setTimeout(resolve,400*2**i))
   }
  }
 }
 function serial(fn){const r=pending.then(fn);pending=r.catch(()=>{});return r}
 async function restore(){
  report('Synchronizing…')
  await refresh()
  const entries=(await box.all()).sort((a,b)=>a.at-b.at)
  for(const op of entries){
   if(op.uid!==account.uid)throw Error('Wrong account')
   try{await send(op,true)}catch(e){if(![409,403,400].includes(e.status))throw e}
  }
  if(entries.length)await refresh()
  report((await box.all()).length?'Pending save · review before logout':'Synced')
 }
 const write=(path,body={})=>serial(async()=>{
  signal.throwIfAborted()
  const op={uid:account.uid,epoch,id:crypto.randomUUID(),revision:state.p?.revision||0,at:Date.now(),path,body}
  if(path==='checkpoints/main'){
   const queue=await box.all()
   if(queue.some(x=>x.path===path))throw Error('Pending checkpoint')
  }
  if(new TextEncoder().encode(JSON.stringify(body)).length>65536)throw Error('Too large')
  if(path!=='subscription'&&(!path.endsWith('/answer')||confirm('Keep this submitted answer on this device until the server confirms it?')))await box.save(op)
  return send(op)
 })
 const retry=()=>serial(restore).catch(()=>report('Save failed · retry'))
 let checkpointBusy=false
 const flush=()=>{
  if(!dirty||checkpointBusy||signal.aborted)return
  const payload=dirty();if(!payload)return
  const fingerprint=JSON.stringify(payload)
  if(last!==fingerprint){
   checkpointBusy=true
   write('checkpoints/main',payload).then(()=>last=fingerprint).catch(()=>{}).finally(()=>{checkpointBusy=false})
  }
 }
 try{await restore();signal.throwIfAborted()}catch(e){box.close();throw e}
 const timer=setInterval(flush,45000)
 addEventListener('online',retry);addEventListener('pagehide',flush)
 signal.addEventListener('abort',()=>{clearInterval(timer);removeEventListener('online',retry);removeEventListener('pagehide',flush);box.close();challengeCache.clear()},{once:true})
 const runs=new Map()
 const refreshDay=async()=>{
  await retry()
  if(!signal.aborted)report('Calendar refreshed · reopen to resume')
 }
 const midnight=setTimeout(refreshDay,86400000-(Date.parse(state.time)+19800000)%86400000+1000)
 signal.addEventListener('abort',()=>clearTimeout(midnight),{once:true})
 return {
  async exportMemories(){
   if(!confirm('Download private answers in plain text on this trusted device?'))return
   const answers=[]
   for(const n of state.p.completedStages)answers.push(await call('memories/'+n))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,journey:state.p.journey,answers},null,2)],{type:'application/json'}))
   a.download='private-memories.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  },
  push:enabled=>changePush(write,enabled,null),
  get day(){return state.day},get checkpoint(){return state.checkpoint},
  lookup:async()=>state.p,lock:choice=>write('journey',{choice}),seen:()=>write('entrance/seen').then(r=>r.p),
  visit:n=>write('days/'+n+'/visit').then(r=>r.p),recover:n=>write('days/'+n+'/recover').then(r=>r.p),
  question:async(_,n)=>(await call('days/'+n+'/question')).question,answer:(n,text)=>write('days/'+n+'/answer',{text}),
  async begin(n){
   let r=await write('days/'+n+'/begin')
   if(!r.challenge)r=await write('days/'+n+'/begin')
   challengeCache.set(n,{...r.challenge,step:r.step,guesses:r.guesses,checkpoint:state.checkpoint?.stage===n?state.checkpoint:null})
  },
  trial:(n,kind,value)=>write('days/'+n+'/'+(kind==='round'?'round':'trials/'+kind),value===undefined?{}:{value}),
  async unlock(n){if(!state.p.keys.includes(n))throw Error('Locked');return state.p},
  purchase:(path,item)=>write(path,{item}).then(r=>r.p),
  cancel(world,id){runs.delete(world+':'+id)},
  start(world,id){if(runs.has(world+':'+id))return;runs.set(world+':'+id,write('activities/'+id+'/start',{world}).catch(()=>null))},
  async finish(world,id){const result=runs.get(world+':'+id);runs.delete(world+':'+id);const run=await result;if(run)return write('activities/'+id+'/finish',{world,session:run.session})},
  setBoard(n,{board:b,mirrors,elapsed}){board={n,b,mirrors,elapsed}},
  track(stage,world,ref,s,active){
   dirty=()=>{
    if(!active||stage>state.day)return
    const {locale,graphics,miniSound,royalMusic,weather}=s
    const payload={stage,world,settings:{locale,graphics,miniSound,royalMusic,weather}}
    const snap=ref.current?.snapshot()
    if(world===0&&snap?.world===0&&walkable(snap.position.x,snap.position.z))payload.pose={x:snap.position.x,z:snap.position.z,yaw:snap.yaw}
    if(board?.n===stage)Object.assign(payload,{board:board.b,mirrors:board.mirrors,elapsed:board.elapsed})
    return payload
   }
  },retry,flush,
  async beforeLeave(fn){
   try{
    await pending
    const list=await box.all()
    if(list.length&&!confirm('You have pending saves on this device. Return with the same account to sync them. Leave now?'))return
    fn()
   }catch{if(confirm('Unable to verify saves. Leave anyway?'))fn()}
  },
  async review(){
   const list=await box.all()
   if(!list.length)return retry()
   for(const op of list)if(confirm('Discard pending '+op.path+' on this device? This cannot undo a server save.'))await box.remove(op.id)
   await retry()
  }
 }
}
export function Authorized({Game,account,...props}){
 const [store,set]=useState(null),[message,status]=useState('Checking invitation…'),[key,reload]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  session(account,controller.signal,s=>{if(!controller.signal.aborted)status(s)}).then(set).catch(e=>{if(!controller.signal.aborted)status(e.status===403?'Invitation required':e.status===409?'Account needs review':'Connection unavailable')})
  return()=>controller.abort()
 },[account.uid,key])
 return h(React.Fragment,null,store&&h(Game,{...props,account,store,qa:false,onLogout:()=>store.beforeLeave(props.onLogout)}),
  h('aside',{className:store?'quality-sync':'kingdom-loading'},
   !store&&h('img',{src:'./icon.svg',width:64,alt:''}),
   h('span',{role:'status'},message),' ',store?h('button',{onClick:()=>store.review().catch(()=>status('Retry failed'))},'Sync'):h(React.Fragment,null,h('button',{onClick:()=>reload(x=>x+1)},'Retry'),h('button',{onClick:props.onLogout},'Sign out'))))
}

import {subscription} from './notifications.mjs'
import {dayIndex,worlds,initial} from '../public/src/rules.js'
import {profile,mergeProgress,questionId} from '../public/src/journey-store.js'
import {config} from '../public/src/advanced-config.js'
import {networkCheck,trace,rot} from '../public/src/expert-engine.js'
import {buy,mystery,claim} from '../public/src/royal-rewards.js'
import {getActivity} from '../public/src/activities.js'
import {walkable} from './terrain.mjs'

export const BANK='3ce593b504a6f991cd987f56e5b9e119ededd58a409a130a46f7ea90e4d911e1'
export const requireOK=(ok,status=400)=>{if(!ok)throw Object.assign(Error('Request rejected'),{status})}
const check=requireOK
const stage=n=>Number.isInteger(n)&&n>=1&&n<=85
const uidOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(s)
const fields=(obj,...names)=>check(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>names.includes(k)))
const emptyWallet=()=>({stars:0,lifetimeStars:0,gems:0,royalItems:[],royalClaims:{},mysteryCount:0})
const validText=t=>typeof t==='string'&&t.trim()&&t.length<=12000&&t.isWellFormed()
const puzzle=n=>{
 const {net:{solution:a,...net},opt:{solution:b,...opt},code:{clues},...meta}=config(n)
 return {...meta,net,opt,code:{clues}}
}
function validBoard(n,board){
 const {net}=config(n)
 return Array.isArray(board)&&board.length===net.board.length&&board.every((x,i)=>
  net.fixed.includes(i)?x===net.board[i]:[0,1,2,3].some(k=>rot(net.board[i],k)===x))
}
function validMirrors(n,m){
 const b=config(n).opt.board
 return m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length===Object.keys(b).length&&Object.keys(b).every(i=>[0,1].includes(m[i]))
}
function snapshot(body,day){
 fields(body,'stage','world','pose','settings','board','mirrors','elapsed')
 const {stage:n,world,pose,settings,board,mirrors,elapsed}=body
 check(stage(n)&&n<=day&&world===worlds.findIndex(w=>n<=w[2]))
 if(pose!==undefined){
  fields(pose,'x','z','yaw')
  check(world===0&&[pose.x,pose.z,pose.yaw].every(Number.isFinite)&&walkable(pose.x,pose.z)&&Math.abs(pose.yaw)<=Math.PI*2)
 }
 if(settings!==undefined){
  fields(settings,'locale','graphics','miniSound','royalMusic','weather')
  for(const [k,v] of Object.entries(settings))check(k==='locale'?['en','ta'].includes(v):k==='graphics'?['low','medium','high','auto','ultra'].includes(v):typeof v==='boolean')
 }
 if(board!==undefined)check(validBoard(n,board)&&validMirrors(n,mirrors)&&Number.isSafeInteger(elapsed)&&elapsed>=0)
 else check(mirrors===undefined&&elapsed===undefined)
 return body
}
export function validate(p,uid){
 check(p.uid===uid&&p.locked===true&&['A','B'].includes(p.journey)&&stage(p.currentStage),409)
 for(const a of [p.keys,p.completedStages,p.recoveries,p.recoveryDays])check(Array.isArray(a)&&new Set(a).size===a.length&&a.every(stage),409)
 check(p.completedDays.length===p.completedStages.length&&p.completedStages.every((n,i)=>p.keys.includes(n)&&stage(p.completedDays[i])&&p.completedDays[i]>=n),409)
 check(p.recoveries.length<=5&&p.recoveries.length===p.recoveryDays.length&&p.recoveries.every((n,i)=>p.recoveryDays[i]>n),409)
}
async function admin(tx,actor,b,id,time){
 fields(b,'uid','action','revision','stars','gems','reason','confirm','profileRevision','cursor')
 check(uidOK(b.uid)&&b.uid!==actor)
 const base='users/'+b.uid, path='invited/'+b.uid
 const inv=await tx.get(path), p=await tx.get(base), w=await tx.get(base+'/wallet/main')
 const rev=inv?.revision||0
 const before={profileRevision:p?.revision??null,uid:b.uid,enabled:inv?.enabled===true,revision:rev,stage:p?.currentStage??null,completed:p?.completedStages.length||0,updatedAt:p?.updatedAt??null,stars:w?.stars??null,gems:w?.gems??null}
 if(b.action==='view')return {before}
 if(b.action==='history'){
  const cursor=b.cursor??0
  check(Number.isInteger(cursor)&&cursor>=0&&cursor<85)
  const page=[]
  for(let n=cursor+1;n<=Math.min(85,cursor+8);n++){
   const doc=await tx.get(base+'/days/'+n)
   if(doc)page.push({day:n,step:doc.step,completed:!!doc.completedAt,started:doc.started})
  }
  return {before,page,next:cursor+8<85?cursor+8:null}
 }
 check(['approve','revoke','adjust','clearCheckpoint'].includes(b.action))
 const after={...before,revision:rev+1}
 if(b.action==='adjust'){
  check(w&&[b.stars,b.gems].every(x=>Number.isInteger(x)&&Math.abs(x)<=100))
  after.stars+=b.stars;after.gems+=b.gems
  check(after.stars>=0&&after.gems>=0)
 }else if(b.action==='clearCheckpoint'){check(p);after.checkpoint='reset'}
 else after.enabled=b.action==='approve'
 if(!b.confirm)return {before,after}
 check(b.confirm===true&&['support','correction','security','invitation'].includes(b.reason))
 const audit='audit/'+actor+'_'+id
 check(!await tx.get(audit)&&rev===b.revision&&(p?.revision??null)===b.profileRevision,409)
 tx.set(path,{...inv,revision:rev+1,enabled:after.enabled,updatedAt:time,...(b.action==='revoke'?{validAfter:Math.floor(Date.parse(time)/1000)+1}:{})})
 if(b.action==='adjust'||b.action==='clearCheckpoint'){
  tx.set(base,{...p,revision:p.revision+1,updatedAt:time})
  if(b.action==='adjust'){
   tx.set(base+'/wallet/main',{...w,stars:after.stars,gems:after.gems})
   tx.set(base+'/ledger/admin-'+id,{stars:b.stars,gems:b.gems,at:time})
  }else tx.set(base+'/snapshots/main',{reset:true})
 }
 tx.set(audit,{actor,before,after,action:b.action,reason:b.reason,at:time})
 return {after}
}
export async function execute(tx,{uid,auth_time,iat},route,body={},id,expected,now=Date.now(),mac,pushKey){
 check(uidOK(uid),403)
 const time=new Date(now).toISOString(), date=new Date(now+19800000).toISOString().slice(0,10), day=dayIndex(now)
 const inv=await tx.get('invited/'+uid)
 check(inv?.enabled===true&&(!inv.validAfter||auth_time>=inv.validAfter),403)
 const base='users/'+uid,get=key=>tx.get(base+'/'+key),put=(key,v)=>tx.set(base+'/'+key,v)
 const write=id!==undefined
 if(write)check(typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)&&typeof mac==='string')
 if(route==='admin'){
  const r=await tx.get('roles/'+uid)
  check(write&&r?.active===true&&r.role==='owner'&&now/1000-auth_time<=300&&auth_time<=now/1000,403)
  if(body.action==='health')return {ok:true};return admin(tx,uid,body,id,time)
 }
 let p=await tx.get(base),wallet=await get('wallet/main')
 if(p){
  validate(p,uid)
  check(p.schemaVersion===1&&p.seasonId==='2027'&&Number.isSafeInteger(p.revision)&&wallet,409)
 }
 const result=(extra={})=>({day,date,time,p:p?{...p,wallet}:null,...extra})
 const match=route.match(/^days\/(\d{1,2})\/(begin|recover|visit|trials\/(?:circuit|optics|lock)|round|answer|question)$/)
 const n=Number(match?.[1]),op=match?.[2]
 if(match)check(stage(n)&&String(n)===match[1])
 if(!write){
  if(['resume','session'].includes(route))return result({checkpoint:await get('snapshots/main')})
  if(/^memories\/[1-9]\d?$/.test(route)){
   const n=Number(route.split('/')[1])
   check(p&&p.completedStages.includes(n)&&now/1000-auth_time<=300&&auth_time<=now/1000,403)
   const a=await get('answers/'+n)
   check(a?.uid===uid&&a.questionId===questionId(p.journey,n),409)
   return {day:n,id:a.questionId,text:a.text,submittedAt:a.submittedAt}
  }
  if(/^commands\/[a-f0-9-]{36}$/.test(route)){
   const receipt=await get(route)
   return result({receipt:receipt?{revision:receipt.revision,...receipt.outcome}:null})
  }
  check(op==='question',404)
 }else{
  const receipt=await get('commands/'+id)
  if(receipt){check(receipt.mac===mac,409);return result({...receipt.outcome,replay:true})}
  if(route!=='journey')check(p&&p.revision===expected,409)
 }
 const outcome={}
 if(route==='journey'){
  fields(body,'choice');check(['A','B'].includes(body.choice))
  if(p)return result({created:false,conflict:p.journey!==body.choice})
  p={...profile(uid,body.choice,time),schemaVersion:1,revision:0,seasonId:'2027',stamps:{}}
  wallet=emptyWallet();outcome.created=true
 }else{
  check(p,403)
  const award=async(key,next)=>{
   check(!await get('ledger/'+key),409)
   put('ledger/'+key,{stars:next.stars-wallet.stars,gems:next.gems-wallet.gems,at:time})
   wallet=next
  }
  if(route==='subscription'){
   fields(body,'enabled','subscription','device')
   await subscription(tx,uid,body,now,pushKey,check)
  }else if(route==='entrance/seen'){fields(body);p.introSeen=true}
  else if(route==='checkpoints/main'){
   put('snapshots/main',{...snapshot(body,day),version:1,baseRevision:expected,at:time})
  }else if(route==='shop'||route==='gifts'){
   fields(body,'item');check(typeof body.item==='string'&&body.item.length<=32)
   const s={...mergeProgress(initial(),p),...wallet,activityStamps:{}}
   const next=route==='gifts'?claim(s,body.item,day):body.item==='mystery'?mystery(s):buy(s,body.item)
   check(next!==s,409)
   const item=body.item==='mystery'?next.lastMystery:body.item
   await award(route+'-'+item,{...wallet,stars:next.stars,royalItems:next.royalItems,royalClaims:next.royalClaims,mysteryCount:next.mysteryCount,lastMystery:next.lastMystery||null})
   put((route==='shop'?'items/':'collectibles/')+item,{at:time})
  }else if(/^activities\/[a-z-]+\/(start|finish)$/.test(route)){
   fields(body,'world','session')
   const [,name,action]=route.split('/'),w=body.world,a=getActivity(w,name)
   check(Number.isInteger(w)&&w>=0&&a&&day>(worlds[w-1]?.[2]||0))
   const key=w+':'+name
   if(action==='start'){put('activities/'+name,{start:now,id});outcome.session=id}
   else{
    const run=await get('activities/'+name)
    check(run&&run.id===body.session&&now-run.start>=a.seconds*1000&&now-run.start<3600000,409)
    if(!p.stamps[key]){p.stamps[key]=true;put('collectibles/'+key,{at:time})}
   }
  }else{
   check(match,404)
   if(op==='visit'){fields(body);check(n<=day,403);p.currentStage=n}
   else if(op==='recover'){
    fields(body)
    check(n<day&&day<=85&&!p.completedStages.includes(n)&&!p.recoveries.includes(n)&&p.recoveries.length<5&&!p.recoveryDays.includes(day)&&!await get('recoveries/'+date),403)
    p.recoveries.push(n);p.recoveryDays.push(day);put('recoveries/'+date,{stage:n,at:time})
   }else{
    check(day<=85&&(day===n||n<day&&p.recoveries.includes(n))&&!p.completedStages.includes(n),403)
    const path='days/'+n,d=await get(path)||{step:0,guesses:0,challengeVersion:1}
    check(d.challengeVersion===1,409)
    if(op==='begin'){
     fields(body);d.started??=time
     outcome.step=d.step;outcome.guesses=d.guesses
    }else if(op==='question'||op==='answer'){
     check(d.step===3&&p.keys.includes(n),403)
     const qid=questionId(p.journey,n),q=await tx.get('questions/'+qid)
     check(q?.id===qid&&q.day===n&&q.journey===p.journey&&q.bankVersion===BANK,503)
     if(op==='question')return {question:q}
     fields(body,'text');check(validText(body.text))
     check(!await get('answers/'+n),409)
     put('answers/'+n,{text:body.text,day:n,uid,journey:p.journey,questionId:qid,bankVersion:BANK,submittedAt:time})
     p.completedStages.push(n);p.completedDays.push(day);p.currentStage=Math.min(85,n+1);d.completedAt=time
     await award('completion-'+n,{...wallet,stars:wallet.stars+3,lifetimeStars:wallet.lifetimeStars+3,gems:wallet.gems+Number(p.completedStages.length%7===0)})
    }else{
     check(d.started,409)
     const {opt,code}=config(n)
     if(op==='round'){fields(body);check(d.step===2);d.guesses=0}
     else{
      check(op===['trials/circuit','trials/optics','trials/lock'][d.step],409)
      fields(body,'value');const v=body.value
      if(d.step===0)check(validBoard(n,v)&&networkCheck(v).won)
      if(d.step===1)check(validMirrors(n,v)&&trace(v,opt.walls,opt.emitters,opt.n).every(b=>b.won))
      if(d.step===2){
       check(typeof v==='string'&&/^\d{6}$/.test(v)&&d.guesses<5)
       d.guesses++;outcome.correct=code.valid(v)
       if(outcome.correct){p.keys.push(n);d.keyAt=time}
      }
      if(outcome.correct!==false)d.step++
     }
     outcome.step=d.step;outcome.guesses=d.guesses
    }
    put(path,d)
   }
  }
 }
 p.updatedAt=time;p.revision++
 tx.set(base,p);if(route==='journey'||route==='shop'||route==='gifts'||op==='answer')put('wallet/main',wallet)
 put('commands/'+id,{mac,revision:p.revision,outcome,at:time})
 return result({...outcome,...(op==='begin'?{challenge:puzzle(n)}:{})})
}

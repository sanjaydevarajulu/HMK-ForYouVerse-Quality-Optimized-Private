import {createCipheriv,createDecipheriv,randomBytes,scryptSync,createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {BANK,validate} from '../server/domain.mjs'
import {questionId} from '../public/src/journey-store.js'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
export function inspect(rows){
 const db=new Map(rows),counts={},quarantine=[],legacy=[]
 assert.equal(rows.length,db.size)
 const users=[...db.keys()].filter(k=>/^users\/[^/]+$/.test(k))
 for(const key of db.keys()){
  if(key.startsWith('users/'))assert(db.has(key.split('/').slice(0,2).join('/')),'Orphan document')
 }
 for(const base of users){
  const p=db.get(base),uid=base.slice(6),id=digest(uid)
  try{
   assert(/^[\w-]{1,128}$/.test(uid))
   validate(p,uid)
   const docs=rows.filter(([k])=>k.startsWith(base+'/'))
   const answers=docs.filter(([k])=>k.startsWith(base+'/answers/'))
   assert.equal(answers.length,p.completedStages.length)
   for(const n of p.completedStages){
    const a=db.get(base+'/answers/'+n)
    assert(a.uid===uid&&a.journey===p.journey&&a.day===n&&a.questionId===questionId(p.journey,n))
    assert(typeof a.text==='string'&&a.text.trim()&&a.text.length<=12000&&a.text.isWellFormed())
    assert(!a.bankVersion||a.bankVersion===BANK)
   }
   if(p.schemaVersion===undefined){legacy.push(id);continue}
   assert.equal(p.schemaVersion,1);assert.equal(p.seasonId,'2027')
   for(const [i,n] of p.recoveries.entries()){
    const date=new Date(Date.UTC(2027,0,p.recoveryDays[i])).toISOString().slice(0,10)
    assert.equal(db.get(base+'/recoveries/'+date)?.stage,n)
   }
   const w=db.get(base+'/wallet/main'),ledger=docs.filter(([k])=>k.startsWith(base+'/ledger/'))
   for(const unit of ['stars','gems']){
    assert(Number.isSafeInteger(w[unit])&&w[unit]>=0)
    assert.equal(w[unit],ledger.reduce((sum,[,d])=>sum+d[unit],0))
   }
   for(const n of p.completedStages)assert(db.has(base+'/ledger/completion-'+n))
   assert.equal(w.lifetimeStars,p.completedStages.length*3)
   assert.equal(new Set(w.royalItems).size,w.royalItems.length)
   for(const item of w.royalItems)assert(db.has(base+'/items/'+item))
   counts[id]={documents:docs.length+1,answers:answers.length,hash:digest(answers)}
  }catch{quarantine.push(id)}
 }
 return {counts,legacy,quarantine,documents:db.size,digest:digest(rows),bank:BANK}
}
export function seal(rows,password,environment='local'){
 const report=inspect(rows)
 assert(!report.legacy.length&&!report.quarantine.length,'Reconciliation required')
 assert(password?.length>=16&&environment==='local')
 const salt=randomBytes(16),nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',scryptSync(password,salt,32),nonce)
 const data=Buffer.concat([cipher.update(JSON.stringify({version:1,environment,report,rows})),cipher.final()])
 return Buffer.concat([salt,nonce,cipher.getAuthTag(),data])
}
export function open(buf,password,environment='local'){
 const decipher=createDecipheriv('aes-256-gcm',scryptSync(password,buf.subarray(0,16),32),buf.subarray(16,28))
 decipher.setAuthTag(buf.subarray(28,44))
 const data=JSON.parse(Buffer.concat([decipher.update(buf.subarray(44)),decipher.final()]))
 assert(data.environment===environment&&environment==='local'&&data.version===1)
 assert.deepEqual(data.report,inspect(data.rows))
 return data.rows
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [, ,cmd,src,dest]=process.argv
 const rows=cmd==='restore'?open(readFileSync(src),process.env.HMK_BACKUP_PASSWORD):JSON.parse(readFileSync(src))
 const result=inspect(rows)
 if(cmd==='backup')writeFileSync(dest,seal(rows,process.env.HMK_BACKUP_PASSWORD),{mode:0o600,flag:'wx'})
 else if(cmd==='restore')writeFileSync(dest,JSON.stringify(rows),{mode:0o600,flag:'wx'})
 else assert.equal(cmd,'inspect')
 console.log('Documents',rows.length,'quarantine',result.quarantine.length,'legacy review',result.legacy.length,'digest',result.digest)
}

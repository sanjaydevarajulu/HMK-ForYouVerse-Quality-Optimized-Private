const allowed=/^(?:fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)?push\.apple\.com)$/
const bytes=new TextEncoder()
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x)))
export function nextEvent(now){
 const midnight=Math.floor((now+19800000)/86400000)*86400000-19800000
 for(const [kind,minutes] of [['wish-am',671],['wish-pm',1391],['daily',1440]]){
  const due=midnight+minutes*60000
  if(due>now)return {due,kind}
 }
}
export function deliveryResult(job,status,now){
 if([404,410].includes(status))return {...job,enabled:false,sealed:null}
 if(status>=200&&status<300)return {...job,...nextEvent(now),attempts:0}
 const attempts=job.attempts+1
 if(attempts>=3||now-job.due>=180000)return {...job,...nextEvent(now),attempts:0}
 return {...job,attempts,retryAt:now+10000*2**attempts}
}
export async function subscription(tx,uid,body,now,key,check){
 const {device,enabled,subscription:s}=body
 check(typeof device==='string'&&/^[a-f0-9-]{36}$/.test(device)&&typeof enabled==='boolean')
 const path='subscriptions/'+device,old=await tx.get(path)
 check(!old||old.uid===uid,403)
 if(!enabled){tx.set(path,{uid,enabled:false,at:now});return}
 check(key?.length>=32,503)
 check(s&&typeof s.endpoint==='string'&&s.endpoint.length<2048&&typeof s.keys?.auth==='string'&&typeof s.keys.p256dh==='string')
 const url=new URL(s.endpoint)
 check(url.protocol==='https:'&&allowed.test(url.hostname)&&!url.port&&!url.username&&!url.password)
 check(/^[\w-]{20,32}$/.test(s.keys.auth)&&/^[\w-]{80,100}$/.test(s.keys.p256dh))
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const secret=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes.encode(key)),'AES-GCM',false,['encrypt'])
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes.encode(uid+'/'+device)},secret,bytes.encode(JSON.stringify({endpoint:s.endpoint,auth:s.keys.auth,p256dh:s.keys.p256dh})))
 tx.set(path,{uid,enabled,at:now,timezone:'Asia/Kolkata',...nextEvent(now),attempts:0,sealed:{iv:b64(iv),value:b64(ciphertext)}})
}
// Input is a bounded page from a future approved scheduler. No sender is registered.
export async function lease(tx,device,now){
 const job=await tx.get('subscriptions/'+device)
 if(!job?.enabled||job.due>now||job.retryAt>now||now-job.due>180000)return
 if(!(await tx.get('invited/'+job.uid))?.enabled)return
 const event=job.kind+'-'+job.due,path='deliveries/'+event+'-'+device
 const prior=await tx.get(path)
 if(prior?.sent||prior?.until>now)return
 tx.set(path,{until:now+30000})
 return {event,path,job}
}

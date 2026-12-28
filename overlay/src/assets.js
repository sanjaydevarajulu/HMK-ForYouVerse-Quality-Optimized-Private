// Retain bounded source bytes only. Scene instances own decoded GPU resources.
const sources=new Map()
let total=0
export async function acquire(url,signal){
 signal?.throwIfAborted()
 const key=String(url)
 let shared=sources.get(key)
 if(!shared){
  const cancel=new AbortController()
  shared={cancel,refs:0}
  shared.promise=fetch(key,{signal:AbortSignal.any([cancel.signal,AbortSignal.timeout(25000)])})
   .then(r=>{if(!r.ok)throw Error('Asset unavailable');return r.arrayBuffer()})
   .then(bytes=>{
    if(cancel.signal.aborted)throw cancel.signal.reason
    shared.size=bytes.byteLength;total+=shared.size
    return bytes
   }).catch(err=>{if(sources.get(key)===shared)sources.delete(key);throw err})
  sources.set(key,shared)
 }
 shared.refs++
 const drop=()=>{
  if(--shared.refs)return
  if(!shared.size&&sources.get(key)===shared){
   sources.delete(key);shared.cancel.abort()
  }
  for(const [id,entry] of sources){
   if(total<=12*1024*1024)break
   if(!entry.refs&&entry.size){total-=entry.size;sources.delete(id)}
  }
 }
 if(signal?.aborted){drop();return Promise.reject(signal.reason)}
 signal?.addEventListener('abort',drop,{once:true})
 return shared.promise.finally(()=>{
  if(!signal?.aborted){signal?.removeEventListener('abort',drop);drop()}
 })
}
export const forget=url=>{
 const k=String(url),old=sources.get(k)
 if(old?.size){total-=old.size;sources.delete(k)}
}
export const yieldForPaint=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0))

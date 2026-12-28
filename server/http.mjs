import {execute,requireOK as check} from './domain.mjs'
export async function api(request,{origin,authenticate,run,secret,pushKey,clock=Date.now}){
 const send=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'}})
 try{
  const u=new URL(request.url),h=request.headers
  check(u.origin===origin&&(!h.has('origin')||h.get('origin')===origin)&&!u.search&&u.pathname.startsWith('/api/v1/'),403)
  const route=u.pathname.slice(8),post=request.method==='POST'||request.method==='PUT'
  check(post||request.method==='GET',405)
  const auth=h.get('authorization')
  check(auth?.startsWith('Bearer '),401)
  const user=await authenticate(auth.slice(7),route)
  let body={},id,revision,mac
  if(post){
   check(h.get('origin')===origin&&h.get('content-type')==='application/json')
   check(Number(h.get('content-length'))<=65536,413)
   const reader=request.body?.getReader();check(reader)
   let size=0,s='',decoder=new TextDecoder('utf-8',{fatal:true})
   while(true){
    const {value,done}=await reader.read();if(done)break
    size+=value.length;check(size<=65536,413)
    s+=decoder.decode(value,{stream:true})
   }
   body=JSON.parse(s+decoder.decode())
   id=h.get('idempotency-key');revision=Number(h.get('if-match'))
   check(id&&h.has('if-match')&&Number.isSafeInteger(revision))
   const utf=new TextEncoder(),key=await crypto.subtle.importKey('raw',utf.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
   mac=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,utf.encode(JSON.stringify([user.uid,route,body]))))))
  }
  const result=await run(tx=>execute(tx,user,route,body,id,revision,clock(),mac,pushKey))
  return send(result)
 }catch(e){const status=e.status||(e instanceof SyntaxError?400:503);return send({error:status===409?'Refresh required':status===503?'Unavailable':'Request denied'},status)}
}

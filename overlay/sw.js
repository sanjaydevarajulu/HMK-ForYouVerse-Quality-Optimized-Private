const name='kingdom-play-REVISION', shell=['./','./icon.svg','./manifest.webmanifest','./src/login.css?v=123','./src/style.css?v=123','./src/awakening.css?v=123']
const base=new URL(self.registration.scope)
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(shell))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith('kingdom-play-')&&k!==name)
 for(const k of old.slice(0,-1))await caches.delete(k)
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||e.request.headers.has('authorization'))return
 const rel=u.pathname.slice(base.pathname.length)
 if(rel&&!/^(?:(src|vendor|art)\/[\w.\/-]+\.(?:js|css|glb|png|webp)|manifest\.webmanifest|icon[\w.-]+|index\.html)$/.test(rel))return
 e.respondWith((async()=>{
  const c=await caches.open(name)
  const hit=await c.match(e.request)
  if(hit&&!e.request.headers.has('range'))return hit
  let r
  try{r=await fetch(e.request)}catch{
   if(e.request.mode==='navigate')return (await c.match('./'))||new Response('Reconnect to reopen the kingdom.',{status:503})
   return Response.error()
  }
  if(r.ok&&!r.redirected&&!/private|no-store/i.test(r.headers.get('cache-control')||'')&&!e.request.headers.has('range'))await c.put(e.request,r.clone()).catch(()=>{})
  return r
 })())
})
self.addEventListener('push',event=>{
 const id=event.data?.text()
 if(!/^[a-z0-9-]{1,64}$/.test(id||''))return
 event.waitUntil(self.registration.showNotification('Her Magical Kingdom',{body:'A moment awaits in the kingdom.',tag:id,icon:'./icon.svg'}))
})
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow(base.href))})

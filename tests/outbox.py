"""Temporary HMK_TEMP server. Discard all synthetic state after this test."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage'])
 ctx=b.new_context(service_workers='block')
 p=ctx.new_page()
 origin='http://127.0.0.1:3131'
 p.goto(origin+'/play/')
 setup="""async owner=>{
 const {session}=await import('./src/sync.js')
 const {uid,token}=await(await fetch('/practice'+(owner?'?owner':''),{method:'POST',headers:{'X-Local':'yes'}})).json()
 window.person={uid,getIdToken:async()=>token}
 window.epoch=new AbortController()
 window.server=await session(person,epoch.signal,m=>window.message=m)
 return (await server.lookup())?.journey
 }"""
 assert p.evaluate(setup,False)==None
 assert p.evaluate("""async()=>{
  const {request}=await import('./src/sync.js')
  let refreshed=0,frames=0,done=false
  requestAnimationFrame(function tick(){if(!done){frames++;requestAnimationFrame(tick)}})
  const fetchOriginal=window.fetch
  try{
   window.fetch=async(url,o)=>{await new Promise(r=>setTimeout(r,180));return new Response('{}',{status:o.headers.Authorization==='Bearer expired'?401:200})}
   await request({getIdToken:f=>f? (++refreshed,'fresh'):'expired'},'session',null,epoch.signal)
   return refreshed===1&&frames>=2
  }finally{done=true;window.fetch=fetchOriginal}
 }""")
 print('PASS delayed 401 refresh and concurrent frame callbacks')
 lost=[]
 def drop(r):
  if lost:return r.continue_()
  response=r.fetch()
  assert response.status==200
  lost.append(1)
  r.abort()
 p.route('**/api/v1/journey',drop)
 assert p.evaluate("async()=> (await server.lock('B')).p.journey")=='B'
 assert len(lost)==1
 print('PASS lost confirmation ACK resolved by receipt')
 ctx.set_offline(True)
 assert p.evaluate("async()=>{try{await server.seen();return false}catch{return message.includes('pending')}}")
 p.evaluate('epoch.abort()')
 ctx.set_offline(False)
 assert p.evaluate(setup,True)==None
 p.evaluate('epoch.abort()')
 assert p.evaluate(setup,False)=='B'
 assert p.evaluate("async()=> (await server.lookup()).introSeen")
 print('PASS offline IndexedDB queue, account switch and replay')
 q=b.new_page(service_workers='block')
 q.goto(origin+'/play/')
 assert q.evaluate(setup,False)=='B'
 assert q.evaluate("async()=> (await server.lookup()).introSeen")
 assert p.evaluate("""async()=>{await server.visit(1);return true}""")
 assert q.evaluate("""async()=>{try{await server.visit(1);return false}catch(e){return e.status===409}}""")
 print('PASS independent browser context canonical load and stale revision rejection')
 b.close()

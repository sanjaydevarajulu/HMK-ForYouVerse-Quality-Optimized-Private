"""Temporary HMK_TEMP server. Discard all synthetic state after this test."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 ctx=b.new_context(service_workers='block',viewport={'width':480,'height':300},reduced_motion='reduce')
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
 p.set_default_timeout(300000)
 assert p.evaluate("async()=>{await server.lock('B');await server.seen();const profile=await server.visit(32);epoch.abort();return profile.currentStage}")==32
 models=[]
 errors=[]
 p.on('request',lambda r:models.append(r.url.split('/')[-1]) if '.glb' in r.url else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.get_by_text('Enter practice kingdom').click()
 p.wait_for_selector('.scene canvas')
 p.wait_for_selector('.awakening',state='detached')
 assert not p.locator('.path-A').count()
 assert p.get_by_text('Love Garden',exact=True).count()
 assert not errors,errors
 print('Models',models)
 assert len(models)==1 and 'princess-123-' in models[0]
 print('PASS generated Journey B stage 32 without speculative Cherry requests')
 b.close()

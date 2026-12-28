"""Observe real checkpoint writes with a delayed response on a disposable practice server."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':480,'height':300},service_workers='block',reduced_motion='reduce')
 page.set_default_timeout(360000)
 page.route('https://**',lambda r:r.abort())
 source=Path('build/local/play/src/main.js').read_text().replace('worldRef.current = mounted;', 'window.currentWorld=mounted;window.activeSession=store;worldRef.current=mounted;')
 page.route('**/src/main.js*',lambda r:r.fulfill(body=source,content_type='application/javascript'))
 page.goto('http://127.0.0.1:3131/play/')
 page.evaluate("""async()=>{
 const {session}=await import('./src/sync.js')
 const {token,uid}=await(await fetch('/practice',{method:'POST',headers:{'X-Local':'yes'}})).json()
 localStorage.setItem('hmk-account:practice:hmk-qa-expert-all85-v1',JSON.stringify({graphics:'low',timeMode:'afternoon'}))
 const c=new AbortController(),s=await session({uid,getIdToken:async()=>token},c.signal,()=>{})
 await s.lock('A');await s.seen();c.abort()
 }""")
 page.get_by_text('Enter practice kingdom').click()
 page.wait_for_selector('.scene canvas')
 page.wait_for_selector('.awakening',state='detached')
 result=page.evaluate("""async()=>{
   const frame=()=>new Promise(requestAnimationFrame),key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
   for(let i=0;i<5;i++)await frame()
   key('keydown','KeyD')
   for(let i=0;i<3;i++)await frame()
   key('keyup','KeyD')
   const fetchOriginal=window.fetch, report={frames:0,changes:0},snap=()=>currentWorld.snapshot().position
   let waiting=false,done=false
   window.fetch=async(...args)=>{
    const res=await fetchOriginal(...args)
    if(!String(args[0]).endsWith('/checkpoints/main'))return res
    report.http=res.status;report.start=performance.now();waiting=true
    await new Promise(r=>setTimeout(r,12000))
    waiting=false;report.end=performance.now();done=true
    return res
   }
   const start=performance.now()
   activeSession.flush()
   while(!waiting&&!done&&performance.now()-start<20000)await frame()
   const from=snap()
   key('keydown','KeyW')
   while(waiting){
    await frame()
    if(waiting){report.frames++;if(from.distanceTo(snap())>.01)report.changes++}
   }
   key('keyup','KeyW');window.fetch=fetchOriginal
   return report
 }""")
 print('checkpoint response probe',result)
 Path('docs/quality-sprint/evidence/moving-save.json').write_text(json.dumps(result))
 assert result.get('http')==200 and result['changes']>0
 print('PASS avatar moved before delayed checkpoint acknowledgement')
 browser.close()

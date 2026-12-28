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
 import subprocess,json
 # The solution fixture never enters the build or a test report.
 trials=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
 import {config} from './public/src/advanced-config.js'
 import {records} from './tools/seed.mjs'
 const {net,opt}=config(1)
 console.log(JSON.stringify([net.solution,opt.solution,new Map(records()).get('solutions/1').code]))
 """]))
 p.evaluate("""async t=>{
 await server.lock('A')
 server.track(1,0,{current:{snapshot:()=>({world:0,position:{x:-13,z:13},yaw:.1})}},{locale:'en',graphics:'medium',miniSound:true,royalMusic:true,weather:true},true)
 server.flush();server.flush()
 await server.seen()
 await server.begin(1)
 for(const [i,k] of ['circuit','optics','lock'].entries())await server.trial(1,k,t[i])
 }""",trials)
 p.evaluate('window.confirm=()=>true')
 ctx.set_offline(True)
 assert p.evaluate("""async()=>{try{await server.answer(1,'தமிழ்\\nSynthetic');return false}catch{return message.includes('pending')}}""")
 assert p.evaluate("""async()=>{let logout=false;window.confirm=()=>false;await server.beforeLeave(()=>logout=true);return !logout}""")
 print('PASS offline answer queued and pending logout cancellable')
 p.evaluate('epoch.abort()')
 ctx.set_offline(False)
 assert p.evaluate(setup,False)=='A'
 assert p.evaluate("""async()=>{const profile=await server.lookup();return profile.completedStages.filter(n=>n===1).length===1}""")
 assert p.evaluate('server.checkpoint?.stage===1&&server.checkpoint.pose.x===-13')
 print('PASS reconnected single completion and confirmed checkpoint')
 b.close()

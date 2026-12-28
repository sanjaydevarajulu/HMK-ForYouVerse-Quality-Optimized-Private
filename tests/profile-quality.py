"""Loopback diagnostic only. No instrumentation is emitted to the build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,time
base=Path('build/local/play/src')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':480,'height':300},reduced_motion='reduce',service_workers='block')
 p.set_default_timeout(300000)
 p.route('https://**',lambda r:r.abort())
 p.add_init_script("""localStorage.setItem('hmk-account:practice:hmk-qa-expert-all85-v1',JSON.stringify({graphics:'low',timeMode:'afternoon'}))
 window.measure={app:0,compileShader:[],linkProgram:[],render:[],long:[],requests:[]}
 new PerformanceObserver(l=>measure.long.push(...l.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask'})
 const gl=WebGL2RenderingContext.prototype
 for(const key of ['compileShader','linkProgram']){
  const orig=gl[key]
  gl[key]=function(...args){const t=performance.now();try{return orig.apply(this,args)}finally{measure[key].push(performance.now()-t)}}
 }
 const plainFetch=window.fetch
 window.fetch=async function(...args){
  const path=String(args[0]);if(!path.startsWith('/api/'))return plainFetch(...args)
  const t=performance.now()
  if(path.endsWith('checkpoints/main'))await new Promise(r=>setTimeout(r,7000))
  const res=await plainFetch(...args);measure.requests.push([path.split('/').at(-1),res.status,t,performance.now()-t]);return res
 }""")
 def route(r):
  name=r.request.url.split('?')[0].split('/')[-1]
  js=(base/name).read_text()
  if name=='main.js':
   js=js.replace('  const [world, setWorld]',"  measure.app++;window.qaSession=store;\n  const [world, setWorld]").replace('worldRef.current = mounted;', 'window.worldProbe=mounted;worldRef.current = mounted;')
  if name=='world.js':
   js=js.replace('function renderFrame(){clearForeground();','function renderFrame(){clearForeground();').replace('el.append(renderer.domElement);','''el.append(renderer.domElement);
    const draw=renderer.render.bind(renderer)
    renderer.render=(...args)=>{const t=performance.now();draw(...args);measure.render.push([t,performance.now()-t,renderer.info.render.calls])}''')
  if name=='living-princess.js':
   js=js.replace('const {scene}=await new GLTFLoader().parseAsync(data.slice(0),\'\');',"""const start=performance.now(),{scene}=await new GLTFLoader().parseAsync(data.slice(0),'');measure.parse=performance.now()-start;""")
  r.fulfill(body=js,content_type='application/javascript')
 for name in ['main','world','living-princess']:p.route('**/src/'+name+'.js*',route)
 c=p.context.new_cdp_session(p)
 trace=[]
 c.on('Tracing.dataCollected',lambda evt:trace.extend([e['name'],e['dur']] for e in evt['value'] if e.get('name') in ('MajorGC','MinorGC') and e.get('dur')))
 c.send('Tracing.start',{'categories':'devtools.timeline,v8','transferMode':'ReportEvents'})
 p.goto('http://127.0.0.1:3131/play/')
 p.get_by_text('Enter practice kingdom').wait_for()
 p.evaluate("measure.shell=performance.now()")
 p.get_by_text('Enter practice kingdom').click()
 p.locator('.path-A').click()
 p.get_by_text('Begin My Journey',exact=True).click()
 p.wait_for_selector('.awakening',state='detached')
 p.wait_for_timeout(2200)
 print('entered')
 p.evaluate("""()=>{measure.ready=performance.now();measure.appStart=measure.app;measure.origin=worldProbe.snapshot().position.toArray()
 qaSession.flush(); window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}))
 requestAnimationFrame(function watch(){if(!measure.firstMove){if(Math.abs(worldProbe.snapshot().position.x-measure.origin[0])>.001)measure.firstMove=performance.now();else requestAnimationFrame(watch)}})
 }""")
 p.wait_for_timeout(14000)
 p.evaluate("window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}))")
 p.wait_for_timeout(2100)
 c.send('Tracing.end')
 p.wait_for_timeout(1200)
 d=p.evaluate("()=>({...measure,end:performance.now(),finish:worldProbe.snapshot().position.toArray()})")
 d['gcMicroseconds']=trace
 Path('docs/quality-sprint/evidence/profile.json').write_text(json.dumps(d))
 print('ready',d['ready'],'app renders',d['app'],'parse',d.get('parse'),'GC events',len(trace),'movement',d.get('firstMove'),'api',d['requests'])
 b.close()

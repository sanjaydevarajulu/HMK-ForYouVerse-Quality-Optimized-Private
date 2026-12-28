from playwright.sync_api import sync_playwright
import time,json
origin='http://127.0.0.1:3131'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':390,'height':760},reduced_motion='reduce')
 p.set_default_timeout(120000)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('error',str(e)[:140])))
 p.on('response',lambda r:print('failed',r.status,r.url.split('?')[0]) if r.status>=400 else None)
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
 for path in ('/','/privacy','/support','/admin/'):
  assert p.goto(origin+path).status==200
  if path=='/admin/':
   p.locator('form').wait_for(timeout=8000)
   p.fill('[name=uid]','practice');p.click('form button');p.wait_for_selector('#result:not(:empty)')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('PASS public routes and local owner view')
 p.goto(origin+'/play/')
 p.evaluate("""()=>{window.framesMs=[];window.longWork=[];new PerformanceObserver(l=>longWork.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask'});let a;requestAnimationFrame(function tick(t){if(a)framesMs.push(t-a);a=t;requestAnimationFrame(tick)})}""")
 t=time.monotonic()
 p.get_by_text('Enter practice kingdom').click(timeout=8000)
 p.wait_for_function("document.querySelector('.path-A')||document.querySelector('.scene canvas')&&!document.querySelector('.awakening')")
 if p.locator('.path-A').count():
  p.locator('.path-A').click();p.get_by_text('Choose Again',exact=True).click()
  p.locator('.path-B').click();p.get_by_text('Begin My Journey',exact=True).click()
  print('PASS portrait choose A cancel and confirm B')
 p.wait_for_selector('.awakening',state='detached')
 p.wait_for_selector('.scene canvas')
 print('PASS canvas ready',round(time.monotonic()-t,1))
 p.set_viewport_size({'width':740,'height':390})
 p.wait_for_timeout(1700)
 print('metrics',p.evaluate("""()=>{const s=framesMs.slice().sort((a,b)=>a-b);return [s.length,s[Math.floor(s.length*.5)],s[Math.floor(s.length*.95)],longWork.length,performance.getEntriesByType('resource').reduce((a,x)=>a+x.transferSize,0)]}"""))
 print('controls',p.locator('button').all_text_contents()[:15])
 assert p.evaluate("document.querySelectorAll('.scene canvas').length===1")
 assert not errors
 assert p.evaluate("""async()=>{await navigator.serviceWorker.ready;return !(await caches.keys()).length||!(await Promise.all((await caches.keys()).map(async k=>(await(await caches.open(k)).keys()).some(r=>r.url.includes('/api/'))))).some(Boolean)}""")
 print('PASS landscape canvas and no API cache')
 b.close()

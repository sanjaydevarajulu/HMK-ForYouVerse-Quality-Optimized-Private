"""Unmodified normal-motion local release, system clock, no seeking."""
from playwright.sync_api import sync_playwright
import time,json,pathlib
out=pathlib.Path('docs/quality-sprint/evidence')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':560,'height':350},reduced_motion='no-preference')
 p.set_default_timeout(210000)
 errors=[]
 p.on('pageerror',lambda err:(errors.append(str(err)),print('ERROR',str(err)[:145])))
 p.on('console',lambda m:print('console',m.text[:170]) if m.type=='error' else None)
 p.on('requestfailed',lambda r:print('failed',r.url.split('/')[-1][:70]))
 p.add_init_script("""localStorage.setItem('hmk-account:practice:hmk-qa-expert-all85-v1',JSON.stringify({graphics:'low',timeMode:'afternoon'}))
 window.sample={frames:[],long:[],phases:[]};new PerformanceObserver(l=>sample.long.push(...l.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask'})
 let prev=0;requestAnimationFrame(function measure(t){if(prev)sample.frames.push(Math.round(t-prev));prev=t;requestAnimationFrame(measure)})""")
 t=time.monotonic();p.goto('http://127.0.0.1:3131/play/')
 p.get_by_text('Enter practice kingdom').click()
 print('login',time.monotonic()-t)
 p.locator('.path-A').click()
 p.get_by_text('Begin My Journey',exact=True).click()
 print('confirm',time.monotonic()-t)
 then=time.monotonic()
 p.evaluate("()=>{sample.frames=[];sample.long=[]}")
 p.wait_for_timeout(5200)
 p.screenshot(path=out/'film.jpg',quality=80,timeout=90000)
 p.wait_for_selector('.awakening',state='detached',timeout=800000)
 wall=time.monotonic()-then
 data=p.evaluate("""()=>({...sample,resources:performance.getEntriesByType('resource').filter(x=>x.name.endsWith('.glb')||x.name.includes('/api/')).map(x=>[x.name.split('/').pop(),Math.round(x.duration),x.transferSize])})""")
 data['wall']=wall
 (out/'normal-film.json').write_text(json.dumps(data))
 print('film finished',wall,len(data['frames']),max(data['frames']),len(data['long']))
 assert p.locator('.scene canvas').count()==1
 assert not errors
 p.screenshot(path=out/'arrival.jpg',quality=86)
 b.close()

"""Run with build/staging and an evidence directory. Network restricted to this fixture."""
exec(open('tests/quality.py').read().split('def run(b):')[0])
origin='http://127.0.0.1:%d'%srv.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage'])
 c=b.new_context()
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
 p=c.new_page()
 p.goto(origin+'/play/')
 p.locator('.hmk-login').wait_for(timeout=45000)
 p.evaluate('async()=>{await navigator.serviceWorker.ready}')
 assert not p.get_by_text('Enter practice kingdom').count()
 for w,h in [(320,568),(360,800),(390,844),(430,932),(740,390),(768,1024),(1366,768),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h})
  p.wait_for_timeout(140)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  print('PASS login width',w,h)
  if w in (390,740):p.screenshot(path=out/f'stage-{w}.jpg',full_page=True)
 urls=p.evaluate("async()=> (await Promise.all((await caches.keys()).map(async k=>(await(await caches.open(k)).keys()).map(r=>r.url)))).flat()")
 assert urls and all('/play/' in u and not u.endswith('.glb') for u in urls)
 print('PASS initial cache',len(urls))
 c.set_offline(True)
 p.reload(wait_until='domcontentloaded')
 p.wait_for_selector('#reconnect:not([hidden]),.hmk-login',timeout=25000)
 print('PASS offline recovery UI')
 b.close()
srv.shutdown()

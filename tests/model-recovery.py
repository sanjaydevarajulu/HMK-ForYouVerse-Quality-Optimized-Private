"""HMK_TEMP only. Fail both attempts and use the rendered retry button."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':560,'height':350},reduced_motion='no-preference',service_workers='block')
 p.set_default_timeout(180000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://**',lambda r:r.abort())
 models=[]
 def fail(r):
  models.append(r.request.url.split('/')[-1])
  if len(models)<=2:r.abort()
  else:r.continue_()
 p.route('**/princess-123-*.glb',fail)
 p.add_init_script("""localStorage.setItem('hmk-account:practice:hmk-qa-expert-all85-v1',JSON.stringify({graphics:'low',timeMode:'afternoon'}))""")
 p.goto('http://127.0.0.1:3131/play/')
 p.get_by_text('Enter practice kingdom').click()
 p.get_by_text('Retry loading',exact=True).wait_for()
 assert len(models)==2 and not p.locator('.scene canvas').count()
 p.screenshot(path='docs/quality-sprint/evidence/recovery.jpg')
 p.get_by_text('Retry loading',exact=True).click()
 p.locator('.path-A').click()
 p.get_by_text('Choose Again',exact=True).click()
 assert len(models)==3 and len(set(models))==1 and not errors,errors
 print('PASS two interrupted rig requests, visible retry, one new request and usable selection')
 b.close()

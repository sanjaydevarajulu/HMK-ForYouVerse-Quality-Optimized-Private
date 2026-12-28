"""From project root with public/ served on port 3122. Test-only RAF stepping on slow software WebGL."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
OUT=Path('docs/screenshots')
def start(p,w=1024,h=624,qa=True,stepped=True,reduced=False,prepare=None):
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':w,'height':h},ignore_https_errors=True,service_workers='block' if stepped else 'allow',reduced_motion='reduce' if reduced else 'no-preference')
 page.set_default_timeout(180000)
 page.on('console',lambda m: print(m.type,m.text[:650]) if m.type in ['warning','error'] and 'favicon' not in m.text else None)
 page.on('pageerror',lambda e:print('JSERROR',e))
 page.on('requestfailed',lambda r:print('failed',r.url.split('?')[0],r.failure))
 if qa:page.add_init_script("""const k='hmk-account:local-qa-saran-v1:hmk-qa-expert-all85-v1'; if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({graphics:'low',timeMode:'afternoon',stars:7,activityStamps:{'0:tea':true}}));""")
 if os.getenv('RIG'):page.route('**/fairy-tale-princess-base.glb',lambda r:r.fulfill(path=os.environ['RIG'],content_type='model/gltf-binary',headers={'access-control-allow-origin':'*'}))
 if stepped:
  code=Path('public/src/world.js').read_text().replace('frame=requestAnimationFrame(animate);','').replace(' }animate();',''' }animate();
    window.hmk={princessRig,avatar,inspect:v=>inspection=v,restore:()=>{inspection=null;centerCamera()},setNight:night=>opts.timeMode=night?'night':'afternoon',
    tickLogic(n){const old=renderer.render;renderer.render=()=>{};for(let i=0;i<n;i++)animate(prev+85);renderer.render=old;},
    advanceActivity(seconds){for(let i=0;i<260&&parkRun&&(!parkRun.approachDone||parkRun.elapsed<seconds);i++)this.tickLogic(1);},
    stage:nodes[0],camera,controls,renderer,gate,scene,parkGroups,beginActivity,stopActivity,get live(){return !!film},get ready(){return rigReady&&(!cherryAssets||cherryAssets.ready)},
    get run(){return parkRun},step(dt=0){while(dt>.20001&&gate?.active){gate.tick(.2,this.ready);dt-=.2;}animate(prev+Math.max(0,dt)*1000);return [gate?.phase,gate?.t,gate?.age,gate?.clock,camera.position.toArray()]},
    runFrames(n){for(let i=0;i<n;i++)animate(prev+50);}};
  ''')
  page.route('**/src/world.js',lambda r:r.fulfill(body=code,content_type='application/javascript'))
 if prepare:prepare(page)
 page.goto('http://127.0.0.1:3122/'+('?qa=1' if qa else ''),wait_until='domcontentloaded')
 return b,page
def login(page):
 page.wait_for_selector("input[placeholder=Username]")
 page.locator('input').first.fill('saran')
 page.locator('input').nth(1).fill('saran')
 page.locator('.hmk-enter').click()

 page.wait_for_function('!!window.hmk?.gate && !hmk.gate.busy')
 print('mounted',page.evaluate('[hmk.gate.phase,hmk.gate.error,hmk.avatar.position.toArray(),hmk.stage.position.toArray(),hmk.camera.aspect]'))
 page.wait_for_function('hmk.ready')
 print('rig ready',page.locator('.scene-hud').text_content()[:140])
def step(page,s=0):
 print('frame',page.evaluate('(s)=>hmk.step(s)',s))
def capture(page,name):
 if name=='18-stage':
  page.evaluate("""()=>{const a=document.querySelector('.farewell')?.getAnimations()[0]; if(a){a.pause();a.currentTime=260;}}""")
 else: page.evaluate("async()=>{await Promise.all(document.getAnimations().filter(a=>a.effect?.target?.closest('.awakening') && a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))) }")
 page.wait_for_timeout(120)
 page.screenshot(path=str(OUT/(name+'.png')),timeout=90000)
 print('captured',name)
if __name__=='__main__':
 import runpy
 runpy.run_path(str(Path(__file__).with_name('expedition.py')),run_name='__main__')

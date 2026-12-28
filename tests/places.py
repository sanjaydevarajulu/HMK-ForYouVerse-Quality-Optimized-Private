"""Review-only camera placements. No simulation time override or public QA URL."""
exec(open('tests/quality.py').read().split('def run(b):')[0])
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':480,'height':300},service_workers='block')
 p.set_default_timeout(180000)
 p.on('pageerror',lambda e:print('ERROR',str(e)[:160]))
 p.route('https://**',lambda r:r.abort())
 p.goto('http://127.0.0.1:%d/play/'%srv.server_port)
 for w,h in [] if os.getenv('SOAK') else [(320,568),(360,800),(390,844),(430,932),(740,390),(768,1024),(1366,768),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h})
  p.get_by_text('Enter practice kingdom').wait_for()
  print('login',w,h,p.evaluate('document.documentElement.scrollWidth-innerWidth'))
  if w in (390,740):p.screenshot(path=out/f'login-{w}.jpg')
 p.set_viewport_size({'width':256,'height':160} if os.getenv('SOAK') else {'width':480,'height':300})
 code=(root/'play/src/world.js').read_text().replace('return {snapshot,resume,','window.view={renderer,camera,avatar,controls,parkGroups,ready:()=>cherryAssets.ready};return {snapshot,resume,')
 p.route('**/probe.js',lambda r:r.fulfill(body=code,content_type='application/javascript'))
 p.evaluate("""async()=>{const {mountWorld}=await import('./src/probe.js');document.body.innerHTML='<div id="box" style="position:fixed;inset:0"></div>'
 window.game=mountWorld(box,()=>{},0,{},1,{graphics:'low',timeMode:'afternoon',onPrincessStatus:s=>window.rig=s})}""")
 p.wait_for_function("window.rig&&rig!=='loading'&&view.ready()")
 if os.getenv('SOAK'):
  p.evaluate('t=>window.duration=t',int(os.getenv('SOAK_SECONDS','1800'))*1000)
  p.evaluate("""()=>{window.samples=[];window.startTime=performance.now();const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));let prev
   function patrol(){
    const t=performance.now()-startTime
    const code=['KeyW','KeyD','KeyS','KeyA'][Math.floor(t/5500)%4]
    if(prev!==code){if(prev)key('keyup',prev);key('keydown',code);prev=code}
    const {renderer,avatar,camera}=view
    if(!samples.length||t-samples.at(-1)[0]>5000)samples.push([Math.round(t),renderer.info.render.frame,renderer.info.memory.geometries,renderer.info.memory.textures,performance.memory.usedJSHeapSize,...avatar.position.toArray()])
    if(t<window.duration)requestAnimationFrame(patrol);else{key('keyup',prev);window.done=true}
   }
   patrol()
  }""")
  while True:
   p.wait_for_timeout(30000)
   data=p.evaluate('()=>({samples,done:!!window.done})')
   (out/'soak.json').write_text(json.dumps(data))
   print('soak',data['samples'][-1])
   if data['done']:break
  p.evaluate('game.dispose()')
  b.close()
  sys.exit()
 if os.getenv('STRESS'):
  p.evaluate("""async()=>{const log=[],a=view.avatar;window.results=log
   for(let i=0;i<10;i++){
    if(!game.beginActivity(i%2?'dream-swing':'petal'))throw Error('activity rejected')
    await new Promise(requestAnimationFrame);game.stopActivity();game.suspend(true);game.suspend(false)
   }
   game.returnToCheckpoint();await new Promise(requestAnimationFrame)
   const start=performance.now()
   let j=0,prev
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
   while(performance.now()-start<120000){
    const code=['KeyW','KeyA','KeyS','KeyD'][Math.floor(j/7)%4]
    if(code!==prev){if(prev)key('keyup',prev);key('keydown',code);prev=code}
    if(j%12===0)game.update({timeMode:j%24?'night':'afternoon',weatherMode:j%24?'rain':'auto',magicEffects:['Fireflies','Petals','Princess Aura','Butterflies']})
    view.camera.position.x+=Math.sin(j*.5)*.11;view.controls.update()
    await new Promise(requestAnimationFrame)
    log.push([Math.round(performance.now()-start),...a.position.toArray(),view.renderer.info.memory.geometries,view.renderer.info.memory.textures,performance.memory.usedJSHeapSize]);j++
   }
   key('keyup',prev);game.blockInput(true);game.blockInput(false)
  }""")
  log=p.evaluate('window.results')
  print('PASS ten starts/cancels',len(log),log[0],log[-1])
  (out/'stress.json').write_text(json.dumps(log))
 for name in ['petal','dream-swing','blossom-show','wish','valley','rainbow','aurora','medium','high']:
  if os.getenv('ONLY') and name not in os.getenv('ONLY').split(','):continue
  print('capture',name)
  p.evaluate("""async id=>{game.update({timeMode:id==='aurora'?'night':id==='rainbow'?'morning':'afternoon',graphics:['medium','high'].includes(id)?id:'low',magicEffects:['Rainbow','Aurora Sky']});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}""",name)
  data=p.evaluate("""id=>{const {camera,parkGroups}=view;const g=parkGroups.get(id)
   if(g){const {x,y,z}=g.position;camera.position.set(x+2,y+3.8,z+8.8);if(id==='petal')camera.position.set(x+6,y+3.3,z-5);if(id==='blossom-show')camera.position.set(x-5,y+3.6,z+5.4);camera.lookAt(x,y+1.8,z)}
   else if(id==='valley'){camera.position.set(8,16,24);camera.lookAt(0,1,0)}
   else if(['rainbow','aurora'].includes(id)){camera.position.set(0,7,0);camera.lookAt(7.4,11,6.1)}
   return game.capturePhoto().split(',')[1]}""",name)
  (out/('place-'+name+'.png')).write_bytes(base64.b64decode(data))
 p.evaluate('game.dispose()')
 b.close()
srv.shutdown()

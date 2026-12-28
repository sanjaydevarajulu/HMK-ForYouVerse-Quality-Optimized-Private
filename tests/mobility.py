"""Real clock canvas video and WebGL lifecycle on generated local modules only."""
exec(open('tests/quality.py').read().split('def run(b):')[0])
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':440,'height':278},has_touch=True,service_workers='block')
 p.set_default_timeout(420000)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('JS error',str(e)[:170])))
 p.route('https://**',lambda r:r.abort())
 p.goto('http://127.0.0.1:%d/play/'%srv.server_port)
 code=(root/'play/src/world.js').read_text().replace('return {snapshot,resume,','window.view={renderer,camera,avatar,controls,parkGroups,ready:()=>!cherryAssets||cherryAssets.ready};return {snapshot,resume,')
 p.route('**/probe.js',lambda r:r.fulfill(body=code,content_type='application/javascript'))
 p.evaluate("""async()=>{const {mountWorld}=await import('./src/probe.js');document.body.innerHTML='<div class="scene-wrap world-only"><div class="scene" id="box" style="position:fixed;inset:0;width:100vw;height:100vh"></div></div>'
 window.events=[];window.contexts=[];
 window.enter=w=>{window.rig='loading';window.game=mountWorld(box,()=>{},w,{},[1,16,32,46,60,75][w],{graphics:'low',timeMode:'afternoon',onContext:s=>contexts.push(s),onActivity:s=>events.push(s.status),onPrincessStatus:s=>window.rig=s})}
 enter(0)}""")
 p.wait_for_function("rig!=='loading'&&view.ready()&&!document.querySelector('.valley-stick').hidden")
 print('ready',p.evaluate('view.avatar.position.toArray()'))
 p.evaluate("""()=>{const stream=view.renderer.domElement.captureStream(12);window.rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:900000});window.parts=[];rec.ondataavailable=e=>parts.push(e.data);rec.start()}""")
 pad=p.locator('.valley-stick').bounding_box()
 c=p.context.new_cdp_session(p)
 def touches(pts,phase):
  c.send('Input.dispatchTouchEvent',dict(type=phase,touchPoints=[dict(x=x,y=y,id=i) for i,x,y in pts]))
 x,y=pad['x']+pad['width']/2,pad['y']+pad['height']/2
 for i in range(3):
  touches([(1,x,y)],'touchStart')
  touches([(1,x+26,y)],'touchMove')
  p.wait_for_timeout(850)
  touches([],'touchEnd')
 p.keyboard.down('d')
 p.mouse.move(330,96);p.mouse.down()
 for i in range(4):p.mouse.move(305-i*26,96+i*4)
 p.mouse.up()
 p.keyboard.up('d')
 p.evaluate("()=>{game.exploreCamera();game.returnToCheckpoint()}")
 assert p.evaluate("game.beginActivity('petal')")
 p.wait_for_timeout(4000)
 p.evaluate('game.stopActivity()')
 data=p.evaluate("""async()=>{const done=new Promise(r=>rec.onstop=r);rec.stop();await done;rec.stream.getTracks().forEach(t=>t.stop());const f=new FileReader();const url=new Promise(r=>f.onload=()=>r(f.result));f.readAsDataURL(new Blob(parts));return (await url).split(',')[1]}""")
 (out/'movement.webm').write_bytes(base64.b64decode(data))
 print('gesture and camera sequence',p.evaluate('[events,view.avatar.position.toArray(),document.querySelector(".valley-stick i").style.transform]'))
 p.set_viewport_size({'width':320,'height':536})
 p.wait_for_function('view.camera.aspect<1')
 p.screenshot(path=out/'portrait.jpg')
 p.set_viewport_size({'width':536,'height':320})
 p.wait_for_function('view.camera.aspect>1')
 p.screenshot(path=out/'landscape.jpg')
 p.evaluate('game.suspend(true)')
 before=p.evaluate('view.renderer.info.render.frame')
 p.wait_for_timeout(900)
 assert p.evaluate('view.renderer.info.render.frame')==before
 p.evaluate('game.suspend(false)')
 p.wait_for_function('n=>view.renderer.info.render.frame>n',arg=before)
 print('PASS suspended frame count, resumed rendering and rotation')
 p.evaluate("""()=>{window.loss=view.renderer.getContext().getExtension('WEBGL_lose_context');loss.loseContext()}""")
 p.wait_for_function('contexts.includes(false)')
 p.evaluate('loss.restoreContext()')
 p.wait_for_function('contexts.at(-1)===true&&view.renderer.info.render.frame>0')
 print('PASS context restoration')
 for w in [3,4,5,1,2,0,3,4,5,0]:
  p.evaluate("""w=>{game.dispose();enter(w)}""",w)
  p.wait_for_function("rig!=='loading'&&view.ready()&&view.renderer.info.render.frame>1")
  assert p.locator('canvas').count()==1
  print('transition',w,p.evaluate('[view.renderer.info.memory,performance.memory.usedJSHeapSize]'))
 p.evaluate('game.dispose()')
 assert p.locator('canvas').count()==0
 assert not errors,errors
 print('PASS ten actual world transitions, one canvas and final removal')
 b.close()
srv.shutdown()

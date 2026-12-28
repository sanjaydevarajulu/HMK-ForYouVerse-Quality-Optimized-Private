"""Real RAF samples of generated /play/ modules, with isolated runner access to rendering counters."""
from playwright.sync_api import sync_playwright
import sys,os,json,time,pathlib,http.server,threading,functools
P=pathlib.Path
root=P(sys.argv[1]).resolve()
out=P(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
def run(b):
 page=b.new_page(viewport={'width':640,'height':390},service_workers='block',device_scale_factor=1)
 page.set_default_timeout(160000)
 page.on('pageerror',lambda e:print('ERROR',str(e)[:140]))
 page.on('requestfailed',lambda r:print('FAILED',r.url.split('/')[-1]))
 page.route('https://**',lambda r:r.abort())
 page.goto('http://127.0.0.1:%d/play/'%srv.server_port)
 page.screenshot(path=out/'login.jpg')
 code=(root/'play/src/world.js').read_text().replace('return {snapshot,resume,','window.view={renderer,camera,scene,avatar,parkGroups,controls,foregroundTrees,nodes,ready:()=>!cherryAssets||cherryAssets.ready};return {snapshot,resume,')
 page.route('**/quality-world.js',lambda r:r.fulfill(body=code,content_type='application/javascript'))
 page.evaluate("""async()=>{window.mount=(await import('./src/quality-world.js')).mountWorld;
 document.body.innerHTML='<div id="container" style="position:fixed;inset:0"></div>'
 window.long=[];new PerformanceObserver(l=>long.push(...l.getEntries().map(e=>[Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask'})}""")
 for label,w in [('cold',0),('warm',0)]+[(str(i),i) for i in range(1,6)]:
  if os.getenv('WORLDS') and label not in os.getenv('WORLDS').split(','):continue
  print('mount',label)
  page.evaluate("""w=>{window.instance?.dispose();window.ms=0;window.long=[];window.t0=performance.now();
  window.instance=mount(container,()=>{},w,{},[1,16,32,46,60,75][w],{graphics:'low',timeMode:'afternoon',followCamera:true,onPrincessStatus:s=>{if(s!=='loading'){window.ms=performance.now()-t0;window.character=s}}});window.init=performance.now()-t0}""",w)
  page.wait_for_function('window.ms&&view.ready()')
  page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  def shot(name):
   page.screenshot(path=out/(name+'.jpg'),quality=86,timeout=60000)
  shot(label)
  data=page.evaluate("""async duration=>{const {renderer,avatar,camera}=view;const start=performance.now(),frames=[],stats=[];let prev=await new Promise(requestAnimationFrame);
  while(performance.now()-start<duration||frames.length<3){const t=await new Promise(requestAnimationFrame);frames.push(Math.round((t-prev)*10)/10);prev=t;stats.push({...renderer.info.render})}
  return {init,ms,character,start:start-t0,frames,long,stats:stats.at(-1),mem:renderer.info.memory,heap:performance.memory?.usedJSHeapSize,position:avatar.position.toArray(),eye:camera.position.toArray(),transfer:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)}}""",20000 if w==0 else 3500)
  print(label,data['ms'],data['stats'],data['frames'][:5])
  (out/(label+'.json')).write_text(json.dumps(data))
  if label=='warm' and not os.getenv('SKIP_STILLS'):
   for mode in ['evening','night']:
    page.evaluate("m=>instance.inspect({light:m})",mode);page.wait_for_timeout(1600);shot(mode)
   page.evaluate("()=>instance.inspect({light:'afternoon'})")
   for id in ['dream-swing','petal','wish','blossom-show']:
    page.evaluate("""id=>{const {camera,controls,parkGroups}=view,g=parkGroups.get(id);instance.exploreCamera();controls.target.copy(g.position);controls.target.y+=1.1;camera.position.copy(g.position);camera.position.y+=4;camera.position.z+=9;controls.update()}""",id)
    page.wait_for_timeout(700);shot(id)
 page.close()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 run(b);b.close()
srv.shutdown()

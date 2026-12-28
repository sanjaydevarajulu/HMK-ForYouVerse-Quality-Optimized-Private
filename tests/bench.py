"""Checkpoint benchmark using the same RAF and render path at both revisions."""
from playwright.sync_api import sync_playwright
import sys,os,json,time,pathlib,http.server,threading,functools
project=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(project/'public')))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 page=b.new_page(viewport=dict(width=640,height=390),service_workers='block')
 page.on('pageerror',lambda e:print(e))
 page.goto('http://127.0.0.1:%d/?qa=1'%server.server_port)
 code=(project/'public/src/world.js').read_text().replace(' }animate();',''' }animate();window.view={renderer,camera,scene,avatar,parkGroups,controls,foregroundTrees,nodes}
 ''')
 page.route('**/src/bench-world.js',lambda r:r.fulfill(body=code,content_type='application/javascript'))
 page.evaluate("""async()=>{const {mountWorld}=await import('/src/bench-world.js');document.body.innerHTML='<div id="container" style="position:fixed;inset:0"></div>';
 const then=performance.now();window.instance=mountWorld(container,()=>{},0,{},1,{graphics:'low',timeMode:'afternoon',followCamera:true,onPrincessStatus:s=>{if(s!=='loading'){window.ms=performance.now()-then;window.character=s}}})}""")
 page.wait_for_function('window.character',timeout=120000)
 print(page.evaluate("""()=>{let {parkGroups,foregroundTrees,avatar,camera}=view;return [character,ms,avatar.position.toArray(),camera.position.toArray(),[...parkGroups].map(([k,g])=>[k,...g.position.toArray(),g.rotation.y]),foregroundTrees.map(t=>[t.position.x,t.position.z,t.scale.x])]}"""))
 print(page.evaluate("""async()=>{let times=[],stats=[],{renderer,avatar}=view;
 for(let i=0;i<10;i++){times.push(await new Promise(requestAnimationFrame));stats.push({...renderer.info.render});}
 let durations=times.slice(2).map((t,i)=>t-times[i+1]),tri=0,draw=0;
 avatar.traverseVisible(o=>{if(o.isMesh){tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;draw++}});
 return {durations,avg:8000/(times.at(-1)-times[1]),calls:stats.at(-1),avatarTriangles:tri,meshes:draw,textures:renderer.info.memory.textures}}"""))
 b.close()
server.shutdown()

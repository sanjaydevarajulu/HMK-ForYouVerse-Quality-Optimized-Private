exec(open('tests/bench.py').read().split(" page.goto")[0].replace("640,height=390","520,height=600")+"""
 page.route('**/look',lambda r:r.fulfill(body=(project/'public/index.html').read_text().split('<body>')[0]+'<body style="margin:0">',content_type='text/html'))
 page.goto('http://127.0.0.1:%d/look'%server.server_port)
 page.on("console",lambda m:print(m.text[:180]) if m.type=='error' else None)
 page.evaluate('''async()=>{const T=await import("three"),{GLTFLoader}=await import("three/addons/loaders/GLTFLoader.js")
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,520/600,.01,15),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(520,600);document.body.append(renderer.domElement);renderer.setClearColor(0x796381);
 let a=new T.HemisphereLight(0xfff6ff,0xffc8e1,1.65),b=new T.DirectionalLight(0xfff7e3,1.81),r=new T.DirectionalLight(0xffdcf6,3);b.position.set(2,3,4);r.position.set(-2,2,-3);scene.add(a,b,r)
 window.render=async(level,y,d,ang,tilt=0)=>{
 if(window.p)scene.remove(window.p);const root=window.p=(await new GLTFLoader().loadAsync('/art/princess-123-'+level+'.glb')).scene;scene.add(root);
 camera.position.set(d*Math.sin(ang),y+d*tilt,d*Math.cos(ang));camera.lookAt(0,y,0);renderer.render(scene,camera);return renderer.info.render.triangles}
 }''')
 for name,lev,y,d,ang in [('face','high',1.593,.82,0),('side','high',1.593,.82,1.34),('full','high',.91,3.93,.15),('back','low',.91,3.93,3.14)]:
  print(name,page.evaluate(f'render("{lev}",{y},{d},{ang})'));page.screenshot(path='/tmp/'+name+'.jpg')
 b.close()
""")

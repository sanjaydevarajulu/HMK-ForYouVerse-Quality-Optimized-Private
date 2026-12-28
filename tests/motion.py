"""Fixed-step Chromium capture of the private in-game inspection camera."""
from browser import *
import base64, subprocess, tempfile
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
 b,page=start(p,460,512)
 page.evaluate("""async()=>{
  const {profile}=await import('/src/journey-store.js');
  const uid='local-qa-saran-v1',s=profile(uid,'A',Date.now());s.introSeen=true;
  localStorage.setItem('hmk-account:'+uid+':v122-local-practice',JSON.stringify(s));
 }""")
 login(page);step(page,2.51)
 for i in range(96):
  data=page.evaluate("""i=>{
    const t=i/12,e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},f=e((t-1.25)/1.24);
    const pose=t<2.17?'IDLE':t<3.72?'WALK':t<5?'RUN':t<6.3?'IDLE':'CELEBRATE';
    hmk.inspect({height:1.578-.637*f,distance:.697+2.62*f,yaw:.08+.47*t-2.98*e((t-4.92)/2.37),pitch:.075,pose,wind:pose==='RUN'?.86:.26});
    hmk.step(1/12);return hmk.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
  }""",i)
  (Path(tmp)/('%03d.jpg'%i)).write_bytes(base64.b64decode(data))
  if i%12==0:print('sample',i)
 b.close()
 subprocess.run(['ffmpeg','-y','-v','error','-framerate','12','-i',tmp+'/%03d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','docs/character-motion.mp4'],check=True)
 print('PASS 96 stepped game canvas frames')

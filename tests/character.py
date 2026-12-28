from expedition import *
def run():
 with sync_playwright() as p:
  b,page=start(p,720,660)
  page.evaluate("""async()=>{
   const {profile}=await import('/src/journey-store.js');
   const uid='local-qa-saran-v1',s=profile(uid,'A',Date.now());s.introSeen=true;
   localStorage.setItem('hmk-account:'+uid+':v122-local-practice',JSON.stringify(s));
   localStorage.setItem('hmk-account:'+uid+':hmk-qa-expert-all85-v1',JSON.stringify({graphics:'medium',timeMode:'afternoon'}))
  }""")
  login(page);step(page,2.52);step(page)
  # Suppress UI for character details. Retain the park, lights, controls and actual camera.
  page.add_style_tag(content='main .world-only>:not(.scene),.scene>:not(canvas),body>details{visibility:hidden!important}')
  def view(name,yaw=0,height=1.59,distance=.643,pitch=.043,pose='IDLE',light='afternoon',n=5,wind=.21,flash=False):
   print('shot',name)
   page.evaluate('([v,n])=>{hmk.inspect(v);hmk.tickLogic(n);hmk.step(.04)}',[dict(height=height,distance=distance,pitch=pitch,yaw=yaw,pose=pose,light=light,wind=wind,flash=flash),n])
   shoot(page,'princess-'+name)
  view('front');view('left',-1.45);view('right',1.45);view('quarter',.58);view('above',.1,pitch=.36);view('below',.04,pitch=-.29)
  view('eyes',0,1.6,.30,0);view('nose',.43,1.57,.302);view('smile',.15,pose='HAPPY');view('blink',pose='BLINK')
  view('day',.108,.91,3.075);view('back',2.77,.91,3.055);view('hair',2.72,1.385,1.346)
  view('dress',.32,.715,2.25);view('night',-.24,1.527,.958,light='night')
  view('walk',.773,.92,3.2,pose='WALK');view('run',.69,.92,3.2,pose='RUN',wind=.86)
  view('turn',.67,.92,3.2,pose='TURN');view('stop',.7,.92,3.2,n=3);view('wind',3.14,1.31,1.62,wind=1.34)
  view('celebrate',.21,1.14,2.81,pose='CELEBRATE',flash=True)
  page.evaluate('()=>{hmk.restore();hmk.setNight(false)}')
  for name in ['wish','dream-swing']:
   data=page.evaluate("""id=>{if(!hmk.beginActivity(id))throw Error('activity');hmk.advanceActivity(3.4);hmk.step(.06);
     const anchor=hmk.run.g.userData.rideAnchor;return [hmk.run.id,hmk.run.approachDone,hmk.run.elapsed,hmk.princessRig.state,anchor&&hmk.avatar.position.distanceTo(anchor.getWorldPosition(hmk.avatar.position.clone()))]}""",name)
   print('ACTIVITY',data);assert data[1] and data[2]>=3 and (name=='wish' or data[-1]<.00001)
   shoot(page,name)
   view(name+'-detail',.32,.58 if name=='dream-swing' else 1.25,2.48 if name=='dream-swing' else 1.8,.06,'AUTO')
   page.evaluate('()=>{hmk.restore();hmk.stopActivity();hmk.tickLogic(5);hmk.step(.1)}')
  page.evaluate('()=>{hmk.setNight(true);hmk.beginActivity("petal");hmk.advanceActivity(3.2);hmk.step(.06)}')
  shoot(page,'fireworks')
  print('PASS character inspection, Wish Tree and seat pivot')
  b.close()
if __name__=='__main__':run()

from browser import *
with sync_playwright() as p:
 b,page=start(p,780,440)
 page.evaluate("""async()=>{
   const {profile}=await import('/src/journey-store.js');
   const uid='local-qa-saran-v1',s=profile(uid,'B',Date.now());
   s.currentStage=32;s.introSeen=true;s.completedStages=[5];s.keys=[5];s.completedDays=[5];
   localStorage.setItem('hmk-account:'+uid+':v122-local-practice',JSON.stringify(s));
 }""")
 login(page)
 page.wait_for_function('hmk.stage.userData.level===32&&hmk.ready')
 assert page.evaluate('hmk.gate.returning && !document.querySelector(".path-A")')
 step(page,2.5)
 assert page.evaluate('hmk.controls.enabled&&!hmk.live&&hmk.avatar.position.distanceTo(hmk.stage.position)<1.2')
 print('PASS Journey B resume at actual Love Garden checkpoint 32, prior completion and active controls',page.evaluate('[hmk.stage.userData.level,hmk.gate.profile.completedStages]'))
 b.close()

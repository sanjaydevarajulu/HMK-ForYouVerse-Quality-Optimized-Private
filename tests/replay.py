from expedition import *
with sync_playwright() as p:
 b,page=start(p,402,764)
 page.set_default_timeout(150000)
 page.evaluate("""async()=>{
  const {profile}=await import('/src/journey-store.js');
  const uid='local-qa-saran-v1',s=profile(uid,'B',Date.now());
  s.currentStage=32;s.introSeen=true;s.completedStages=[5];s.keys=[5];s.completedDays=[5];
  localStorage.setItem('hmk-account:'+uid+':v122-local-practice',JSON.stringify(s));
 }""")
 login(page)
 page.wait_for_function('hmk.stage.userData.level===32&&hmk.ready')
 step(page,2.52)
 assert page.evaluate('hmk.gate.returning && hmk.gate.choice==="B"&&!hmk.live')
 shoot(page,'mobile-garden-32')
 page.evaluate("""()=>{window.original=hmk;window.saved=JSON.stringify(hmk.gate.profile);
  hmk.avatar.position.x+=.23;window.before=hmk.avatar.position.toArray()}""")
 page.locator('nav button').last.evaluate("el=>el.click()")
 page.get_by_text('Replay Royal Awakening',exact=True).evaluate("el=>el.click()")
 page.wait_for_function('window.hmk!==original&&hmk.live&&hmk.ready')
 step(page,.4)
 print('replay',page.evaluate('[hmk.gate.phase,hmk.gate.choice,hmk.gate.profile.currentStage]'))
 assert page.evaluate('hmk.gate.playingAgain&&hmk.gate.choice==="B"&&hmk.gate.ready&&hmk.stage.userData.level===1')
 page.locator('body>details summary').click()
 page.locator('body>details button').filter(has_text='35s').click()
 assert page.evaluate('hmk.gate.paused&&hmk.gate.t===35')
 step(page);shoot(page,'inspector')
 page.locator('body>details summary').click()
 for sec in [6.8,12.45,19.4,27.15,32.4,37.45,41.35,44.4,46.3,51.8,53.3,54.52,58.65]:
  page.evaluate("x=>{hmk.gate.seek(x);hmk.step()}",sec)
  shoot(page,'mobile-%02d'%sec)
 page.set_viewport_size(dict(width=844,height=390));page.wait_for_timeout(450)
 for sec in [19.4,36.6,53.25]:
  page.evaluate("x=>{hmk.gate.seek(x);hmk.step()}",sec)
  shoot(page,'landscape-%02d'%sec)
 page.get_by_text('Skip Intro',exact=True).click()
 page.evaluate("()=>{window.rep=hmk;hmk.step(.9)}")
 page.wait_for_function('hmk!==rep && hmk.ready && hmk.stage.userData.level===32')
 print('resumed',page.evaluate('[before,hmk.avatar.position.toArray(),rep.gate.phase,rep.live,JSON.stringify(rep.gate.profile)===saved]'))
 assert page.evaluate('!rep.live&&!hmk.live&&hmk.controls.enabled&&JSON.stringify(rep.gate.profile)===saved&&JSON.stringify(hmk.avatar.position.toArray())===JSON.stringify(before)')
 print('PASS Journey B return, replay from world 3, select-free inspector seek, portrait and landscape, skip, exact checkpoint restoration, progress unchanged')
 b.close()

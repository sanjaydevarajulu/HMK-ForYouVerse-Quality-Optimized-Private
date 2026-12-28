"""Local sandbox lifecycle. No real identity or private content."""
from browser import *
def click(page,selector):
 page.locator(selector).first.evaluate('el=>el.click()')
def check(page,expr):
 assert page.evaluate(expr),expr
def test():
 with sync_playwright() as p:
  b,page=start(p,432,768)
  login(page);step(page,3.4);capture(page,'mobile-portals')
  page.locator('.royal-controls button').first.click()
  check(page,'!hmk.gate.audio.enabled')
  page.locator('.path-B').click();step(page,.6)
  page.evaluate("""()=>{const s=hmk.gate.store;window.savedLock=s.lock;window.calls=0;s.lock=async c=>{calls++;throw Error('offline')};}""")
  page.locator('.seal-shade button').first.evaluate('el=>{el.click();el.click()}')
  page.get_by_text('Retry',exact=True).wait_for()
  check(page,'calls===1 && hmk.gate.t===-1 && !hmk.gate.profile && hmk.gate.choice==="B"')
  page.evaluate('()=>{hmk.gate.store.lock=savedLock}')
  page.get_by_text('Retry',exact=True).click()
  step(page,6.4);capture(page,'20-memories')
  check(page,'hmk.gate.profile.journey==="B" && !hmk.gate.profile.introSeen')
  page.reload(wait_until='domcontentloaded');login(page)
  check(page,'hmk.gate.returning && !document.querySelector(".path-A") && hmk.gate.choice==="B"')
  step(page,1.8);step(page,.71)
  check(page,'!hmk.live && hmk.controls.enabled && hmk.gate.phase==="GAMEPLAY_ACTIVE" && hmk.renderer.getPixelRatio()<=1')
  check(page,'hmk.parkGroups.size===8 && hmk.beginActivity("dream-swing")')
  page.evaluate('()=>hmk.stopActivity()')
  print('PASS mute, failed lock, double click, retry, Journey B, interrupted reload, return, controls and Dream Swing start/cancel')
  # Start the engineering UI from a real saved network and laser solution, enter code manually.
  page.evaluate("""async()=>{
   const {config,freshLevel,advanceTrial}=await import('/src/advanced-config.js');
   const {net,opt}=config(1);
   const s=advanceTrial(1,advanceTrial(1,{...freshLevel(1),board:net.solution,mirrors:opt.solution}));
   localStorage.setItem('hmk-account:local-qa-saran-v1:hmk-expert-level1-v1',JSON.stringify(s));
  }""")
  page.get_by_text('Level 1 · Challenge',exact=True).first.evaluate('e=>e.click()')
  page.locator('.ex-code input').fill('735682')
  page.get_by_text('Unlock gate',exact=True).click()
  page.get_by_text('Open secret question →',exact=True).click()
  field=page.locator('#private-letter')
  field.wait_for(timeout=9000)
  text='  தமிழ்\nLove & friendship\n\nTanglish  '
  field.fill(text)
  page.get_by_text('Review my response',exact=True).click()
  assert page.locator('.letter-review').text_content()==text
  page.evaluate("""()=>{const s=hmk.gate.store;window.commit=s.answer;s.answer=async()=>{throw Error('offline')};}""")
  page.get_by_text('Confirm & save',exact=True).click()
  page.locator('.royal-question [role=alert]').wait_for()
  check(page,'hmk.gate.profile.completedStages.length===0')
  page.evaluate('()=>{hmk.gate.store.answer=commit}')
  page.get_by_text('Confirm & save',exact=True).evaluate('e=>{e.click();e.click()}')
  page.locator('.victory-overlay').wait_for()
  check(page,"""(()=>{const s=JSON.parse(localStorage.getItem('hmk-account:local-qa-saran-v1:hmk-qa-expert-all85-v1'));return s.stars===10&&s.done[1]===3&&s.activityStamps['0:tea']&&!JSON.stringify(localStorage).includes('Tanglish')})()""")
  print('PASS saved circuit and laser, interactive code, review, preserved line breaks, offline answer, retry, victory, existing stamp and exactly three new stars')
  page.get_by_text('Sign out',exact=True).first.evaluate('e=>e.click()')
  page.locator('.hmk-login').wait_for()
  print('PASS local logout')
  b.close()
if __name__=='__main__':test()

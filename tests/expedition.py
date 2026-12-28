from browser import *
import time
def shoot(page,name):
 page.wait_for_timeout(300)
 page.screenshot(path=str(OUT/(name+'.jpg')),quality=91,timeout=90000)
def begin(page,choice='A'):
 login(page)
 for dt,name in [(1.12,'invitation'),(1.42,'flap'),(.72,'portals')]:
  step(page,dt);shoot(page,name)
 page.locator('.path-B').click();step(page,.51);shoot(page,'confirm')
 page.get_by_text('Choose Again',exact=True).click()
 page.locator('.path-'+choice).click();step(page,.52)
 page.get_by_text('Begin My Journey',exact=True).click()
 page.wait_for_function('hmk.gate.t>=0')
 step(page,.03)
 assert page.evaluate('hmk.gate.ready')
if __name__=='__main__':
 with sync_playwright() as p:
  b,page=start(p,800,480)
  begin(page)
  for t in range(61):
   step(page,1 if t else .03)
   shoot(page,'film-%02d'%t)
  print('gameplay',page.evaluate('[hmk.live,hmk.gate.phase,hmk.avatar.position.toArray(),hmk.stage.position.toArray(),hmk.controls.enabled,hmk.scene.children.length]'))
  assert page.evaluate('!hmk.live && hmk.controls.enabled && hmk.gate.phase==="GAMEPLAY_ACTIVE" && hmk.avatar.position.distanceTo(hmk.stage.position)<1.2')
  b.close()

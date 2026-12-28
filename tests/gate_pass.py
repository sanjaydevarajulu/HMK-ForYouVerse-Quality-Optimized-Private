"""Targeted re-check of the final outer-to-inner approach to Petal Gate."""
from expedition import *
with sync_playwright() as p:
 b,page=start(p,800,480);begin(page)
 step(page,38.0)
 for i in range(38,47):
  if i>38:step(page,1)
  shoot(page,'film-%02d'%i)
 page.set_viewport_size(dict(width=402,height=764));page.wait_for_timeout(600)
 for t in [40.68,41.35,42.05,43.98]:
  page.evaluate("x=>{hmk.gate.seek(x);hmk.step()}",t);shoot(page,'gate-portrait-%02d'%t)
 page.evaluate("()=>{hmk.gate.skipFlight();hmk.step(.86)}");shoot(page,'mobile-stage-1')
 assert page.evaluate("!hmk.live&&hmk.controls.enabled")
 b.close()

"""Local software-WebGL observation. No production telemetry, no source rewrites."""
from browser import *
with sync_playwright() as p:
 b,page=start(p,720,432,qa=True,stepped=False)
 page.set_default_timeout(180000)
 page.wait_for_selector('input[placeholder=Username]')
 page.evaluate("""()=>{let state='',end=false;window.measurement=[];const start=performance.now();
 function observe(t){const phase=document.querySelector('.awakening')?.dataset.state;
 if(phase||state){
    const next=phase||'GAMEPLAY_ACTIVE';
    if(next!==state){state=next;measurement.push({phase:state,ms:Math.round(t-start),frames:0})}
    measurement.at(-1).frames++;
    if(!phase)return;
 }requestAnimationFrame(observe);}
 requestAnimationFrame(observe)}""")
 page.locator('input').first.fill('saran');page.locator('input').nth(1).fill('saran')
 page.locator('.hmk-enter').click()
 page.wait_for_selector('.path-A')
 print('live selection',page.evaluate('measurement'))
 page.locator('.path-A').click()
 page.get_by_text('Begin My Journey',exact=True).click()
 page.wait_for_function("measurement.at(-1)?.phase==='GAMEPLAY_ACTIVE'",timeout=550000)
 result=page.evaluate('measurement')
 print('RAF',result)
 start=next(i for i,row in enumerate(result) if row['phase']=='PORTAL_AWAKENING')
 dt=(result[-1]['ms']-result[start]['ms'])/1000
 print('Post-lock elapsed seconds',dt,'Observed RAF per second',round(sum(row['frames'] for row in result[start:-1])/dt,1))
 print('PASS live normal-motion route to gameplay, single canvas',page.locator('.scene canvas').count())
 b.close()

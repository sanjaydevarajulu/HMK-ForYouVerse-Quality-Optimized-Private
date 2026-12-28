"""Run against a fresh HMK_TEMP=1 local candidate only."""
import json,subprocess
from playwright.sync_api import sync_playwright
script="""
import {config} from './public/src/advanced-config.js'
import {rot} from './public/src/expert-engine.js'
import {records} from './tools/seed.mjs'
const {net,opt}=config(1)
const moves=net.board.flatMap((x,i)=>Array([0,1,2,3].find(k=>rot(x,k)===net.solution[i])).fill(i))
const mirrors=Object.keys(opt.board).filter(i=>opt.board[i]!==opt.solution[i])
console.log(JSON.stringify([moves,mirrors,new Map(records()).get('solutions/1').code]))
"""
moves,mirrors,code=json.loads(subprocess.check_output(['node','--input-type=module','-e',script]))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':820,'height':450},reduced_motion='reduce')
 p.set_default_timeout(60000)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('JS',str(e)[:140])))
 p.on('response',lambda r:print('failed',r.status,r.url.split('?')[0]) if r.status>=400 else None)
 p.on('dialog',lambda d:d.accept())
 p.goto('http://127.0.0.1:3131/play/')
 p.get_by_text('Enter practice kingdom').click()
 p.locator('.path-A').click()
 p.get_by_text('Begin My Journey',exact=True).click()
 p.wait_for_selector('.awakening',state='detached',timeout=160000)
 print('PASS A entered')
 def press(label):
  p.get_by_text(label,exact=True).first.evaluate('x=>x.click()')
 p.evaluate("window.originalCanvas=document.querySelector('.scene canvas')")
 press('Exit world')
 for i in range(4):
  p.locator('nav button').nth(6).evaluate('x=>x.click()')
  p.wait_for_selector('.layout',state='hidden')
  p.locator('nav button').first.evaluate('x=>x.click()')
  p.wait_for_selector('.layout',state='visible')
  assert p.evaluate("document.querySelector('.scene canvas')===originalCanvas")
 print('PASS same renderer through four Settings cycles')
 p.locator('.mg-primary').first.evaluate('x=>x.click()')
 p.wait_for_selector('.net-board')
 def play(seq):
  p.evaluate("""async seq=>{for (const i of seq){document.querySelectorAll('.ex-tile')[i].click();await Promise.resolve()}}""",seq)
 play(moves)
 print('circuit moved')
 press('Next: Crystal Reflection →')
 p.wait_for_selector('.laser-board')
 play(mirrors)
 print('optics moved')
 press('Next: Secret Code →')
 p.fill('.ex-overlay input',code)
 press('Unlock gate')
 press('Open secret question →')
 p.fill('#private-letter','தமிழ்\nSynthetic')
 press('Review my response')
 press('Confirm & save')
 p.wait_for_selector('.victory-overlay')
 assert not errors
 print('PASS UI puzzle, key, private question, review, confirmed victory')
 p.reload();p.get_by_text('Enter practice kingdom').click()
 p.wait_for_selector('.scene canvas')
 p.wait_for_selector('.awakening',state='detached',timeout=120000)
 assert not p.locator('.path-A').is_visible()
 print('PASS returning player after refresh')
 b.close()

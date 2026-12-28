import assert from 'node:assert/strict'
import {frameBudget} from '../build/local/play/src/performance.js'
import {swingAngle} from '../build/local/play/src/dream-swing.js'
import {smoothFactor} from '../public/src/camera-motion.js'
import {walkingStick} from '../build/local/play/src/sakura-controls.js'
const sample=frameBudget()
let tier='high'
for(let i=0;i<50;i++)tier=sample(tier,.05)
assert.equal(tier,'high')
for(let i=0;i<50;i++)tier=sample(tier,.05)
assert.equal(tier,'medium')
for(let i=0;i<320;i++)tier=sample(tier,1/60)
assert.equal(tier,'medium')
for(let i=0;i<500;i++)tier=sample(tier,1/60)
assert.equal(tier,'high')
for(let i=0;i<300;i++)tier=sample(tier,.5,true)
assert.equal(tier,'high')
assert(Math.abs(swingAngle(.001))<1e-8&&Math.abs(swingAngle(15.999))<1e-6)
globalThis.window=new EventTarget()
globalThis.document={createElement:()=>({style:{},append(){},setAttribute(){},remove(){}})}
const key=(type,code)=>window.dispatchEvent(Object.assign(new Event(type),{code}))
function move(rate){
 const avatar={rotation:{y:0},position:{x:0,z:0}}
 const stick=walkingStick({append(){}},{getAzimuthalAngle:()=>0},{manualStep:()=>true},avatar,()=>{})
 stick.step(.01,true);key('keydown','KeyW')
 for(let i=0;i<rate;i++)stick.step(1/rate,true)
 key('keyup','KeyW')
 for(let i=0;i<rate;i++)stick.step(1/rate,true)
 assert(!stick.step(.1,true))
 key('keydown','ArrowUp');window.dispatchEvent(new Event('blur'))
 assert(!stick.step(.1,true))
 stick.dispose()
 return -avatar.position.z
}
const distances=[15,30,60,120].map(move)
assert(Math.max(...distances)-Math.min(...distances)<.025)
console.log('PASS adaptive cooldown, blocked samples, ride endpoints, blur, keyboard release and distance',distances)
console.log('Camera follow step to 90% in milliseconds',...[8,11].map(k=>{let n=0,a=0;while(a<.9){a+=(1-a)*smoothFactor(1/60,k);n++}return Math.round(1000*n/60)}))

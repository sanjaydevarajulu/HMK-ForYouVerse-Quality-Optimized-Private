import assert from 'node:assert/strict'
import {acquire,forget} from '../build/local/play/src/assets.js'
let count=0
globalThis.fetch=async (url,{signal})=>{
 count++
 await new Promise(r=>setTimeout(r,4))
 signal.throwIfAborted()
 return {ok:url!=='bad',arrayBuffer:()=>new ArrayBuffer(url==='big'?13*1024*1024:4)}
}
const first=new AbortController()
const p=acquire('model',first.signal),q=acquire('model')
first.abort()
assert.equal(await q,await p)
await acquire('model')
assert.equal(count,1)
forget('model')
await acquire('model')
assert.equal(count,2)
const last=new AbortController()
const r=acquire('solo',last.signal)
last.abort()
await assert.rejects(r)
await acquire('solo')
for(let i=0;i<2;i++)await assert.rejects(acquire('bad'))
assert.equal(count,6)
await acquire('big')
await acquire('big')
assert.equal(count,8)
console.log('PASS shared source ownership, final abort, retries and byte cap')

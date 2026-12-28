import {getToken,mode} from './identity.js'
const form=document.querySelector('form'),get=id=>document.getElementById(id)
get('mode').textContent=mode.toUpperCase()
let preview
function reset(){get('next').hidden=true;get('commit').hidden=get('export').hidden=true;get('result').textContent='';preview=null}
async function run(body){
 reset()
 try{
  const r=await fetch('/api/v1/admin',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await getToken(),'Idempotency-Key':crypto.randomUUID(),'If-Match':'0'},body:JSON.stringify(body)})
  if(!r.ok)throw Error()
  const data=await r.json()
  form.hidden=false;get('status').textContent=body.confirm?'Change recorded':'Authorized owner'
  if(body.action==='health')return
  get('result').textContent=JSON.stringify(data,null,2)
  get('export').hidden=false
  if(data.next){get('next').hidden=false;get('next').onclick=()=>run({...body,cursor:data.next})}
  if(data.before&&data.after){preview={...body,revision:data.before.revision,profileRevision:data.before.profileRevision,confirm:true};get('commit').hidden=false}
 }catch{form.hidden=true;get('status').textContent='Access unavailable. Sign in again with an authorized owner account.'}
}
form.oninput=reset
form.onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form));run({...data,stars:+data.stars,gems:+data.gems})}
get('commit').onclick=()=>{if(preview&&confirm('Apply this change and write the audit record?'))run(preview)}
get('export').onclick=()=>{const link=document.createElement('a');link.download='review.json';link.href=URL.createObjectURL(new Blob([get('result').textContent]));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
run({action:'health'})

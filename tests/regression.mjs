import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const get=mod=>import(pathToFileURL(process.cwd()+'/public/src/'+mod+'.js'));
const {config,freshLevel,advanceTrial,submitTrialCode}=await get('advanced-config'), {generatedCodes}=await get('advanced-codes');
const {initial,dayIndex,status,unlockMini,submit,recover,finale,keyCount}=await get('rules');
const {activitiesFor,stampActivity,collectActivityToken}=await get('activities');
let s=initial();const jan=Date.parse('2027-01-01T00:00:00+05:30');
assert.equal(dayIndex(jan-1),0);assert.equal(dayIndex(Date.parse('2027-03-26T00:00:00+05:30')),85);
for(let n=1;n<=85;n++){
 let u=freshLevel(n);const {net,opt,code}=config(n);
 assert.equal(u.stage,0);
 u=advanceTrial(n,{...u,board:net.solution});assert.equal(u.stage,1);
 u=advanceTrial(n,{...u,mirrors:opt.solution});assert.equal(u.stage,2);
 let ans=n>1?generatedCodes[n].answer:String(Array.from({length:999999},(_,i)=>i+1).find(x=>code.valid(String(x))));
 assert.match(ans,/^\d{6}$/);assert(submitTrialCode(n,u,ans).won);
 assert.equal(status(s,n,0,jan,true),'available');assert.equal(status(s,n,n-1,jan),'locked');
 assert.equal(dayIndex(jan+(n-1)*86400000),n);
 assert.equal(submit(s,n,n,jan,true),s);s=unlockMini(s,n,n,jan);s=submit(s,n,n,jan,true);assert.equal(s.done[n],3);
}
assert.equal(keyCount(s),85);assert(finale(s,85));
let r=unlockMini(initial(),1,1,jan);for(let i=0;i<3;i++)r=submit(r,1,1,jan,false);
assert.equal(status(r,1,1,jan+1799999),'cooldown');assert.equal(status(r,1,1,jan+1800000),'available');
assert.equal(r.lives,5);r=recover(r,1,3);assert.equal(r.lives,4);assert.equal(recover(r,2,3),r);
assert.equal(activitiesFor(0).length,8);
const old={...s,parkTokens:{'0:0':true,'0:1':true},activityStamps:{'0:tea':true}};const next=stampActivity(old,0,'dream-swing');
assert.deepEqual(next,{...old,activityStamps:{'0:tea':true,'0:dream-swing':true}});assert.equal(stampActivity(next,0,'dream-swing'),next);
for(const w of [1,2]){let a=next;for(let i=0;i<3;i++)a=collectActivityToken(a,w,i);assert(a.activityStamps[w+':'+activitiesFor(w).find(a=>a.kind==='collect').id]);}
console.log('PASS',process.cwd(), '85 circuit/laser/code transitions, keys, gating, QA, IST, cooldown, recovery, stamp idempotence, other hunts');

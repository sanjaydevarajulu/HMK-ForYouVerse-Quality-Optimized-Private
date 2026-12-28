import assert from 'node:assert/strict';
import fs from 'node:fs';
import {phases,awakening} from '../public/src/awakening.js';
import {profile,mergeProgress,solved,qaHost,sandbox} from '../public/src/journey-store.js';
import {initial,dayIndex,finale,status} from '../public/src/rules.js';
import {config,freshLevel,advanceTrial,submitTrialCode} from '../public/src/advanced-config.js';
import {exportBackup,restoreBackup} from '../public/src/royal-backup.js';
import {accountStorage,importLegacy} from '../public/src/account-storage.js';
import {records} from '../tools/seed.mjs';
const docs=new Map(records());
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};};
function director(db,reduced=false){
  let g;const log=[phases[0]],events=[];
  const audio={step(){},cue(){},stop(){},unlock(){}};
  g=awakening({audio,reduced,connect:async()=>db,notify(){if(log.at(-1)!==g.phase)log.push(g.phase);},
    restore:(p,created)=>events.push([p.journey,created]),complete:()=>events.push('handed off')});
  function advance(seconds,ready=true){
    for(let i=0;i<Math.round(seconds*100);i++)g.tick(.01,ready);
  }
  return {g,events,log,advance};
}
for(const c of ['A','B']){
  const mem=storage(),db=sandbox('test',mem);
  let writes=0,fail=true;
  const {g,log,events,advance}=director({...db,async lock(choice){
    writes++;if(fail)throw Error('offline');return db.lock(choice);
  }});
  const loading=g.load();advance(10);assert.equal(g.phase,'SKY_REVEAL');
  await loading;advance(6);assert.equal(g.index,4);
  advance(120);assert.equal(g.index,4);g.skipFlight();assert.equal(g.skip,false);
  g.select('B');g.select('A');assert.equal(g.choice,'B');await g.confirm();assert.equal(writes,0);
  advance(.55);g.chooseAgain();assert.equal(g.index,4);
  g.select(c);advance(.52);await Promise.all([g.confirm(),g.confirm()]);
  assert.ok(g.error&&g.choice===c&&g.t===-1&&writes===1);
  fail=false;await Promise.all([g.confirm(),g.confirm()]);assert.equal(writes,2);
  assert.equal(g.phase,'CINEMATIC_PRELOAD');g.chooseAgain();g.select(c==='A'?'B':'A');assert.equal(g.choice,c);
  advance(20,false);assert.equal(g.t,0);assert.equal(g.phase,'CINEMATIC_PRELOAD');
  advance(60.12);assert.equal(g.phase,'GAMEPLAY_HANDOFF');assert(!events.includes('handed off'));
  g.presented();g.presented();assert.deepEqual(events,[[c,true],'handed off']);
  assert.deepEqual([...new Set(log)],phases);
  const previous=JSON.stringify(await db.lookup());
  g.replay({unlock(){},step(){},stop(){},cue(){}});advance(1);
  assert(g.playingAgain&&g.ready);const before=g.t;g.seek(49);assert.equal(g.t,before);
  g.qa=true;g.seek(49);advance(1);assert.equal(g.t,49);assert.equal(g.phase,'KINGDOM_PANORAMA');
  g.seek(12.4);assert.equal(g.phase,'BUTTERFLY_FORMATION');g.skipFlight();advance(.8);g.presented();
  assert.equal(JSON.stringify(await db.lookup()),previous);
  const back=director(db);await back.g.load();assert(back.g.returning&&back.g.choice===c);
  back.advance(2.39);assert(!back.g.finished);back.advance(.04);back.g.presented();
  assert.equal(back.g.index,phases.length-1);assert(!back.log.includes('JOURNEY_SELECTION'));
  const next=director(sandbox('test',storage()),true);await next.g.load();next.advance(3.1);
  next.g.select(c);next.advance(.55);await next.g.confirm();next.advance(2.45);next.g.presented();
  assert(next.g.index===phases.length-1&&!next.log.includes('ROYAL_CELEBRATION'));
  const short=director(sandbox('test',storage()));await short.g.load();short.advance(3.2);short.g.select(c);
  short.advance(.55);await short.g.confirm();short.g.skipFlight();short.advance(.75);short.g.presented();assert.equal(short.g.index,phases.length-1);
}
console.log('PASS all V123 states, indefinite wait, stale lookup barrier, cancel, early/double confirm, failed write, retry, world hold, gameplay barrier, both routes, interrupted return, reduced motion and skip');
const denied=director({lookup:async()=>{throw Object.assign(Error(),{code:'permission-denied'});}});
await denied.g.load();denied.advance(60);assert(denied.g.error&&denied.g.index===1&&!denied.g.missing);
const late=director(sandbox('test',storage()));const pending=late.g.load();late.g.dispose();await pending;
assert.equal(late.events.length,0);
const mem=storage(),key='hmk-qa-expert-all85-v1',uid=accountStorage('alice',mem);
const legacy={...initial(),stars:21,done:{1:2},owned:['Dress'],lifetime:40,lives:4,recovered:{4:true},activityStamps:{'0:tea':true}};
mem.setItem(key,JSON.stringify(legacy));importLegacy(uid,mem);
assert.equal(mem.getItem(key),uid.getItem(key));assert.equal(accountStorage('bob',mem).getItem(key),null);
const p={...profile('alice','B',0),keys:[1,2],completedStages:[1,2],completedDays:[1,2]};
const merged=mergeProgress(legacy,p);
assert.equal(merged.stars,24);assert.equal(merged.done[1],2);assert.equal(merged.lives,4);
assert.deepEqual(mergeProgress(merged,p),merged);assert.equal(merged.activityStamps['0:tea'],true);
const backup=exportBackup(legacy,uid);backup.state.journey='A';backup.state.miniDone={85:true};
mergeProgress(restoreBackup(backup,uid),p);assert(!p.keys.includes(85)&&p.journey==='B');
assert.equal(status({...initial(),miniDone:{85:true}},85,1,0),'locked');
globalThis.location={hostname:'example.com',search:'?qa=1'};assert.equal(qaHost(),false);
globalThis.location.hostname='localhost';assert.equal(qaHost(),false);globalThis.localAtelier={};assert.equal(qaHost(),true);delete globalThis.localAtelier;
console.log('PASS UID isolation, legacy copy, old star retention, idempotent merge, backup isolation, QA hostname boundary and launch gate');
for(const c of ['A','B']){
  let state=initial(),p=profile('u',c,0);
  const approved=JSON.parse(fs.readFileSync('private/journey-questions.json'))[c];
  for(let n=1;n<=85;n++){
    const q=approved[n-1],date=Date.parse(q.date+'T00:00:00+05:30');
    assert.deepEqual({...q,journey:c},docs.get('questions/'+q.id));
    assert.equal(dayIndex(date),n);assert.equal(dayIndex(date-1),n-1);
    const {net,opt}=config(n),proof=docs.get('solutions/'+n).code;
    const s=advanceTrial(n,advanceTrial(n,{...freshLevel(n),board:net.solution,mirrors:opt.solution}));
    assert.equal(solved(n,{...s,won:true,proof:'wrong'}),false);
    const won={...submitTrialCode(n,s,proof),proof};
    assert.ok(solved(n,won));assert.ok(!solved(n,{...won,board:net.board}));
    p.keys.push(n);p.completedStages.push(n);p.completedDays.push(n);
    state=mergeProgress(state,p);assert.equal(state.stars,3*n);
    assert.equal(finale(state,n),n===85);
  }
  assert.equal(state.gems,12);
}
console.log('PASS 170 original question records, dates and midnight boundaries, 85 trial proofs, 255 stars, 12 gems and birthday completion');

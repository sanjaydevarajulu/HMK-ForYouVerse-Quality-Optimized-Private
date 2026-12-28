import {dayIndex} from './rules.js';
import {config} from './advanced-config.js';
import {networkCheck,trace} from './expert-engine.js';

export const today = () => dayIndex(Date.now());
export const questionId = (choice,n) => choice + String(n).padStart(2,'0');
export const qaHost = () => !!globalThis.localAtelier && ['localhost','127.0.0.1','[::1]'].includes(location.hostname) && new URLSearchParams(location.search).get('qa')==='1';
export function profile(uid,journey,stamp) {
  if(!['A','B'].includes(journey))throw Error('Invalid journey');
  return {uid,journey,locked:true,chosenAt:stamp,updatedAt:stamp,currentStage:1,
    completedStages:[],completedDays:[],keys:[],recoveries:[],recoveryDays:[],introSeen:false};
}
export function solved(level,trial) {
  const {net,opt,code}=config(level);
  return trial?.won===true && trial.stage===2 && trial.board?.length===net.board.length &&
    networkCheck(trial.board).won && trace(trial.mirrors,opt.walls,opt.emitters,opt.n).every(b=>b.won) &&
    typeof trial.proof==='string' && code.valid(trial.proof);
}
function completion(p,n,day){
  return {completedStages:[...p.completedStages,n],completedDays:[...p.completedDays,day],currentStage:Math.min(n+1,85)};
}
export function mergeProgress(state,p) {
  if(!p)return state;
  // Keep earned stars, purchases, old rewards and device-only collectibles. Never synthesize an answer.
  const s={...state,done:{...state.done},miniDone:{...state.miniDone},completionDates:{...state.completionDates},
    attempts:{...state.attempts},recovered:{...state.recovered},recoveryDays:{...state.recoveryDays}};
  p.keys.forEach(n=>s.miniDone[n]=true);
  p.completedStages.forEach((n,i)=>{
    if(s.done[n])return;
    s.done[n]=3;s.stars+=3;s.lifetime+=3;
    if(Object.keys(s.done).length%7===0)s.gems++;
    s.attempts[n]={total:1,session:1,until:0};
    s.completionDates[n]=new Date(Date.UTC(2027,0,p.completedDays[i])).toISOString().slice(0,10);
  });
  p.recoveries.forEach((n,i)=>{s.recovered[n]=true;s.recoveryDays[p.recoveryDays[i]]=true;});
  s.lives=Math.max(0,Math.min(s.lives,5-Object.keys(s.recovered).length));
  return s;
}

// Cloud sync uses overlay/src/sync.js against /api/v1. This fallback keeps
// only the loopback QA sandbox; no Firebase SDK is loaded in this edition.
export async function connectStore(account,qa,storage){
  if(!qa||!qaHost())throw Error('Cloud sync uses the /api/v1 client');
  return sandbox(account.uid,storage);
}

// The loopback atelier can supply a private prompt. Only progress flags persist in rehearsal.
export function sandbox(uid,storage){
  const key='v122-local-practice', get=()=>JSON.parse(storage.getItem(key)||'null');
  const write=v=>{storage.setItem(key,JSON.stringify(v));return v;};
  const set=fields=>write({...get(),...fields});
  return {
    async lookup(){return get();},
    async lock(c){const p=get();return p?{p,created:false}:{p:write(profile(uid,c,Date.now())),created:true};},
    async seen(){return set({introSeen:true});},
    async visit(n){return set({currentStage:n});},
    async unlock(n,s){const p=get();if(p.keys.includes(n))return p;if(!solved(n,s))throw Error('Trials incomplete');return set({keys:p.keys.concat(n)});},
    async question(c,n){const p=get();if(p.journey!==c||!p.keys.includes(n))throw Error('Locked');if(globalThis.localAtelier?.prompt)return globalThis.localAtelier.prompt(c,n);return {id:questionId(c,n),question:'Local rehearsal · '+c+' · '+n+'\nWhat colour was the sky?'};},
    async answer(n,text){const p=get();if(!p.keys.includes(n)||!text.trim())throw Error('Locked');return {p:p.completedStages.includes(n)?p:set(completion(p,n,n))};}
  };
}

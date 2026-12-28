// Keep each account's on-device progress isolated. Never delete legacy progress.
const MAIN='hmk-qa-expert-all85-v1', OLD='hmk-qa-expert-level1-v1';
const keys=[MAIN,OLD,...Array.from({length:85},(_,i)=>i===0?'hmk-expert-level1-v1':`hmk-expert-all85-v1-level-${i+1}`)];
export function accountStorage(uid,storage=localStorage){if(typeof uid!=='string'||!uid)throw Error('Missing account ID');const prefix=`hmk-account:${encodeURIComponent(uid)}:`;return {getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,v),removeItem:k=>storage.removeItem(prefix+k)};}
export function hasLegacy(storage=localStorage){return keys.some(k=>storage.getItem(k)!==null);}
export function hasAccountProgress(scoped){return keys.some(k=>scoped.getItem(k)!==null);}
export function importLegacy(scoped,storage=localStorage){if(hasAccountProgress(scoped))throw Error('This account already has saved progress.');const written=[];try{for(const k of keys){const v=storage.getItem(k);if(v!==null){scoped.setItem(k,v);written.push(k);}}return written.length;}catch(e){for(const k of written)try{scoped.removeItem(k);}catch{}throw e;}}
export const DEMO_UID=null,copyAccountProgress=()=>{},demoCredentials=()=>false;
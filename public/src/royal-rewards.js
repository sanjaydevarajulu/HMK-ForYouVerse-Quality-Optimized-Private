import {petalGifts} from './petal-house.js';
import {worlds,questionUnlocked} from './rules.js';
import {activitiesFor} from './activities.js';
export const ITEMS=[['crown','Royal Crown',10,5],['wings','Butterfly Wings',15,10],['gown','Blossom Gown',20,15],['aura','Magical Aura',25,20]];
export const FORMS=['Original Princess','Blossom Princess','Ruby Princess','Rose Princess','Celestial Princess','Royal Queen','Eternal Queen'];
export const SYMBOLS=[3,9,15,27,45,60,85];
export const completeRange=(s,a,b,key=false)=>Array.from({length:b-a+1},(_,i)=>a+i).every(n=>key?questionUnlocked(s,n):!!s.done?.[n]);
export const kingdomDone=(s,i,key=false)=>completeRange(s,i?worlds[i-1][2]+1:1,worlds[i][2],key);
export const owns=(s,id)=>!!s.royalItems?.includes(id)||({crown:['Crown'],wings:['Fairy wings'],gown:['Dress','Royal gown'],aura:[]}[id]||[]).some(x=>s.owned?.includes(x));
export const count=s=>Array.from({length:85},(_,i)=>i+1).filter(n=>s.done?.[n]).length;
export function buy(s,id){const item=ITEMS.find(a=>a[0]===id);if(!item||owns(s,id)||!s.done?.[item[3]]||s.stars<item[2])return s;return {...s,stars:s.stars-item[2],royalItems:[...(s.royalItems||[]),id]};}
export function mystery(s,random=Math.random){const pool=ITEMS.filter(([id,,,n])=>!owns(s,id)&&s.done?.[n]);if(s.stars<12||!pool.length||(s.mysteryCount||0)>=Math.floor(count(s)/7))return s;const id=pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))][0];return {...s,stars:s.stars-12,mysteryCount:(s.mysteryCount||0)+1,royalItems:[...(s.royalItems||[]),id],lastMystery:id};}
export function equip(s,id){if(!owns(s,id))return s;return {...s,royalEquipped:{...s.royalEquipped,[id]:!s.royalEquipped?.[id]}};}
export function form(s,i){if(!Number.isInteger(i)||i<0||i>6||(i&&!kingdomDone(s,i-1)))return s;return {...s,royalForm:i};}
export function readPage(s,n){return s.done?.[n]?{...s,diaryRead:{...s.diaryRead,[n]:true}}:s;}
export function collectSymbol(s,n){return SYMBOLS.includes(n)&&s.diaryRead?.[n]&&s.done?.[n]?{...s,diarySymbols:{...s.diarySymbols,[n]:true}}:s;}
export function recordAnswer(s,n,now){const day=new Date(now+19800000).toISOString().slice(0,10);return {...s,completionDates:{...s.completionDates,[n]:day}};}
export function streak(s){const days=[...new Set(Object.values(s.completionDates||{}))].sort();let best=0,run=0,prev=-Infinity;for(const d of days){const t=Date.parse(d);if(!Number.isFinite(t))continue;run=t-prev===86400000?run+1:1;best=Math.max(best,run);prev=t;}return best;}
export function firstRun(s){let best=0,r=0;for(let n=1;n<=85;n++){r=s.done?.[n]&&s.attempts?.[n]?.total===1?r+1:0;best=Math.max(best,r);}return best;}
export function gifts(s,day){return [...petalGifts(s),...Object.entries(s.royal2048Gifts||{}).filter(([id,n])=>/^2048-\d{4}-\d{2}-\d{2}$/.test(id)&&Number.isInteger(n)&&n>0&&n<=4).map(([id,n])=>[id,'Royal 2048 Gift · '+id.slice(5),true,n]),['weekly','Weekly Mystery Gift',streak(s)>=7,3],['park','Royal Park Treasure',activitiesFor(0).filter(a=>a.id!=='petal-house').every(a=>s.activityStamps?.['0:'+a.id]),3],['gold','Golden Gift',firstRun(s)>=5,3],['wish','Special Wish Token',!!s.royalWishMoment,1],['secret','Secret Treasure',SYMBOLS.every(n=>s.diarySymbols?.[n]),5],...worlds.flatMap((w,i)=>[[`world${i}`,w[0]+' Royal Gift',kingdomDone(s,i),5],[`keys${i}`,w[0]+' Key Chest',kingdomDone(s,i,true),2]]),['birthday','Ultimate Birthday Gift',day>=85&&count(s)===85,10]];}
export function claim(s,id,day){const g=gifts(s,day).find(x=>x[0]===id);if(!g?.[2]||s.royalClaims?.[id])return s;return {...s,stars:s.stars+g[3],royalClaims:{...s.royalClaims,[id]:true}};}

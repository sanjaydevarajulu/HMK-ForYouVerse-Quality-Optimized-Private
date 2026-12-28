import {dayKey} from './royal-2048.js';
export const HOUSE_ID='petal-house';
export const TARGET=1000;
export function petalKind(r){return r<.90?'pink':r<.98?'gold':'diamond';}
export const petalValue=kind=>({pink:1,gold:5,diamond:10})[kind]||0;
export function dailyPetals(s,t){const day=dayKey(t),n=s.petalHouseDays?.[day];return {day,points:Number.isInteger(n)?Math.max(0,Math.min(TARGET,n)):0};}
export function catchPetal(s,kind,t){const v=petalValue(kind),{day,points}=dailyPetals(s,t);if(!v||points>=TARGET)return s;const next=Math.min(TARGET,points+v);return {...s,petalHouseDays:{...s.petalHouseDays,[day]:next},...(next===TARGET?{activityStamps:{...s.activityStamps,'0:petal-house':true}}:{})};}
export function petalGifts(s){return Object.entries(s.petalHouseDays||{}).filter(([d,p])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isInteger(p)&&p>=250&&p<=TARGET).sort(([a],[b])=>b.localeCompare(a)).flatMap(([d,p])=>Array.from({length:Math.floor(p/250)},(_,i)=>[`petal-${d}-${i+1}`,`Petal Shower · ${d} · ${(i+1)*250} points`,true,1]));}
export function newPetal(id,points,random=Math.random,initial=false){const kind=petalKind(random()),speed=1+Math.floor(points/250)*.13;return {id,kind,x:8+random()*84,drift:(random()-.5)*35,angle:random()*360,turn:random()<.5?-180:180,duration:(kind==='diamond'?4.5:kind==='gold'?6:8)+random()*3,delay:initial?-random()*5:0,speed};}

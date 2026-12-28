import React,{useEffect,useRef,useState} from 'react';
import {dailyPetals,catchPetal,newPetal,petalValue,TARGET} from './petal-house.js';
const h=React.createElement;
export function PetalHouse({state,setState,now,onExit}){
 const {day,points}=dailyPetals(state,now),earned=Math.floor(points/250),ta=state.locale==='ta',tr=(en,tm)=>ta?tm:en;
 const nextId=useRef(24),used=useRef(new Set()),pointsRef=useRef(points),closeRef=useRef(null),last=useRef({day,points});pointsRef.current=points;
 const [petals,setPetals]=useState(()=>Array.from({length:24},(_,i)=>newPetal(i,points,Math.random,true)));
 const [celebration,setCelebration]=useState(false);
 useEffect(()=>{closeRef.current?.focus();},[]);
 useEffect(()=>{if(last.current.day===day&&last.current.points<TARGET&&points===TARGET)setCelebration(true);last.current={day,points};},[day,points]);
 useEffect(()=>{if(!celebration)return;const t=setTimeout(()=>setCelebration(false),5000);return()=>clearTimeout(t);},[celebration]);
 function replace(id){setPetals(list=>list.map(p=>p.id===id?newPetal(nextId.current++,pointsRef.current):p));}
 function collect(p){if(used.current.has(p.id))return;used.current.add(p.id);replace(p.id);setState(s=>catchPetal(s,p.kind,Date.now()));}
 return h('section',{className:'ph-room',role:'dialog','aria-modal':true,'aria-label':'Petal Shower House',onKeyDown:e=>{if(e.key==='Escape'){e.stopPropagation();onExit();}}},
 h('header',{className:'ph-header'},h('div',null,h('small',null,'HER MAGICAL KINGDOM · DAILY CHALLENGE'),h('h2',null,tr('Petal Shower House','மலர் மழை இல்லம்'))),h('button',{ref:closeRef,type:'button',onClick:onExit},tr('Exit house','வெளியேறு'))),
 h('div',{className:'ph-stats'},h('div',null,h('small',null,tr('Daily points','தினசரி புள்ளிகள்')),h('strong',null,`${points} / ${TARGET}`)),h('div',null,h('small',null,tr('Gift stars earned','பரிசு நட்சத்திரங்கள்')),h('strong',null,`${earned} / 4 ★`))),
 h('div',{className:'ph-progress',role:'progressbar','aria-label':'Daily petal points','aria-valuenow':points,'aria-valuemax':TARGET},h('i',{style:{width:`${points/TARGET*100}%`}})),
 h('div',{className:'ph-milestones'},...[250,500,750,1000].map(n=>h('span',{key:n,className:points>=n?'ph-earned':''},`${n} ${points>=n?'✓':'★'}`))),
 h('div',{className:'ph-arena','aria-label':'Catch the falling petals'},h('div',{className:'ph-arch','aria-hidden':true}),h('div',{className:'ph-floor','aria-hidden':true}),h('div',{className:'ph-room-decor','aria-hidden':true},'✿ · ✦ · ✿'),...petals.map(p=>h('button',{key:p.id,type:'button',className:`ph-petal ph-${p.kind}`,style:{'--x':`${p.x}%`,'--drift':`${p.drift}px`,'--angle':`${p.angle}deg`,'--turn':`${p.turn}deg`,'--fall':`${p.duration/p.speed}s`,'--delay':`${p.delay}s`},'aria-label':`${p.kind} petal, ${petalValue(p.kind)} points`,onClick:()=>collect(p),onAnimationEnd:e=>{if(e.target===e.currentTarget&&e.animationName==='ph-fall')replace(p.id);}},h('i',{'aria-hidden':true}),h('b',null,p.kind==='pink'?'':`+${petalValue(p.kind)}`))),celebration&&h('div',{className:'ph-celebration',role:'status'},h('strong',null,'✦ 1,000 points! ✦'),h('span',null,'Four stars ready in Gifts'),...Array.from({length:18},(_,i)=>h('i',{key:i,style:{'--a':`${i*20}deg`,'--c':['#ffe59b','#f5a1cb','#b2e8ff'][i%3]}})))),
 h('footer',{className:'ph-footer'},h('div',{className:'ph-legend'},h('span',null,'Pink +1'),h('span',null,'Gold +5'),h('span',null,'Diamond +10')),h('p',{role:'status'},points===TARGET?tr('Daily target complete! Play for fun; collect your stars in Gifts.','இன்றைய இலக்கு முடிந்தது! பரிசுகளைப் பெறுங்கள்.'):tr('Tap the falling petals. Every 250 points unlocks a gift star.','விழும் இதழ்களைத் தொடுங்கள். ஒவ்வொரு 250 புள்ளிக்கும் ஒரு பரிசு.')),h('small',null,tr('No timer · progress saved · resets at midnight IST','நேர வரம்பு இல்லை · முன்னேற்றம் சேமிக்கப்படும் · நள்ளிரவு மீட்டமைப்பு'))),h('div',{className:'ph-door-transition','aria-hidden':true},h('i'),h('i')));
}

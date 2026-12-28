import React,{useState} from 'react'
import {Authorized} from './sync.js'
import {accountStorage} from './account-storage.js'
const h=React.createElement
export function LoginGate({Game}){
 const [account,set]=useState(null),[msg,status]=useState('Enter practice kingdom')
 async function enter(){
  try{
   const r=await fetch('/practice',{method:'POST',headers:{'X-Local':'yes'}})
   const {token,uid}=await r.json()
   set({uid,getIdToken:async()=>token,displayName:'Practice'})
  }catch{status('Reconnect to the local server and retry')}
 }
 if(account)return h(Authorized,{Game,account,storage:accountStorage(account.uid),onLogout:()=>set(null),onAccount:()=>set(null)})
 return h('main',{style:{minHeight:'100dvh',display:'grid',placeContent:'center',textAlign:'center',color:'#fff2dc',background:'radial-gradient(ellipse at 45% 115%,#b35c82,#412657 53%,#161433)'}},
  h('img',{src:'./icon.svg',width:80,style:{margin:'auto'}}),h('h1',{style:{font:'italic 36px Georgia',color:'inherit'}},'Her Magical Kingdom'),
  h('button',{style:{borderRadius:32,padding:'16px',background:'#f9dbac',color:'#4a233d'},onClick:enter},msg),
  h('p',null,'Local rehearsal · Use pretend answers only'))
}

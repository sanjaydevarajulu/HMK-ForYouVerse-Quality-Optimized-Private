import config from '../play/src/cloud-config.js'
import {createClient} from '../play/vendor/supabase.js'
const REMEMBER_KEY='hmk-remember'
const authStorage={
 getItem:k=>{try{return (localStorage.getItem(REMEMBER_KEY)!=='0'?localStorage:sessionStorage).getItem(k)}catch{return null}},
 setItem:(k,v)=>{try{(localStorage.getItem(REMEMBER_KEY)!=='0'?localStorage:sessionStorage).setItem(k,v)}catch{}},
 removeItem:k=>{try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}
}
const client=createClient(config.url,config.anonKey,{auth:{storage:authStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
export const mode=location.hostname==='foryouverse.in'?'production':'staging'
export async function getToken(){
 let {data,error}=await client.auth.getSession()
 if(error||!data.session||(data.session.expires_at&&data.session.expires_at*1000<Date.now()+15000)){
  const r=await client.auth.refreshSession();data=r.data;error=r.error
 }
 if(error||!data.session?.access_token)throw Error('Sign in again')
 return data.session.access_token
}

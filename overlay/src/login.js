import {Authorized} from './sync.js';
import {createClient} from '../vendor/supabase.js';
import React,{useEffect,useRef,useState} from 'react';
import config from './cloud-config.js';
import {accountStorage,hasLegacy,hasAccountProgress,importLegacy,DEMO_UID,copyAccountProgress,demoCredentials} from './account-storage.js';
const h=React.createElement;
const qaHost=()=>false;
const REMEMBER_KEY='hmk-remember';
const authStorage={
 getItem:k=>{try{return (localStorage.getItem(REMEMBER_KEY)!=='0'?localStorage:sessionStorage).getItem(k)}catch{return null}},
 setItem:(k,v)=>{try{(localStorage.getItem(REMEMBER_KEY)!=='0'?localStorage:sessionStorage).setItem(k,v)}catch{}},
 removeItem:k=>{try{localStorage.removeItem(k);sessionStorage.removeItem(k)}catch{}}
};
let client;
function connect(){
 if(!config?.url||!config?.anonKey)throw Error('Sign-in configuration is missing. Use the local rehearsal build or rebuild with Supabase settings.');
 client??=createClient(config.url,config.anonKey,{auth:{storage:authStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
 return client;
}
const providerName=p=>p==='email'?'password':p==='google'?'google.com':p;
function accountOf(user){
 if(!user)return null;
 const meta=user.user_metadata||{},providers=[...(user.app_metadata?.providers||[]),...(user.identities||[]).map(i=>i.provider)];
 return {uid:user.id,email:user.email||'',displayName:meta.display_name||meta.full_name||meta.name||meta.user_name||'',
  providerData:[...new Set(providers.filter(Boolean))].map(p=>({providerId:providerName(p)})),getIdToken:accessToken};
}
async function accessToken(force=false){
 const c=connect();
 let {data,error}=await c.auth.getSession();
 if(force||error||!data.session||(data.session.expires_at&&data.session.expires_at*1000<Date.now()+15000)){
  const r=await c.auth.refreshSession();data=r.data;error=r.error;
 }
 if(error||!data.session?.access_token)throw Object.assign(Error('Session expired. Sign in again.'),{status:401});
 return data.session.access_token;
}
const messages={
 invalid_credentials:'Incorrect email or password.',
 invalid_grant:'Email or password is incorrect, or the sign-in expired.',
 email_not_confirmed:'Confirm your email address, then log in.',
 email_exists:'Email already registered. Sign in with your existing account first.',
 user_already_exists:'Email already registered. Sign in with your existing account first.',
 weak_password:'Choose a stronger password (at least 6 characters).',
 over_request_rate_limit:'Too many attempts. Wait a moment and retry.',
 over_email_send_rate_limit:'Too many emails requested. Wait a moment and retry.',
 identity_already_exists:'This login method is already connected to your account.',
 manual_linking_disabled:'Connecting login methods is disabled in Supabase Authentication settings.',
 provider_disabled:'Enable Google in Supabase Authentication → Providers.',
 validation_failed:'Enter a valid email address.',
 signup_disabled:'New sign-ups are disabled. Ask the owner to enable sign-ups or invite your account.',
 otp_expired:'That sign-in link has expired. Request a new one.',
 flow_state_expired:'The sign-in session expired. Please try again.',
 flow_state_not_found:'The sign-in session expired. Please try again.',
 bad_code_verifier:'The sign-in session expired. Please try again.',
 same_password:'Choose a password you have not used for this account.'
};
const describe=e=>messages[e?.code]||(e?.message&&!/failed to fetch|load failed|networkerror/i.test(e.message)?e.message:'Unable to complete sign-in or account linking. Please retry.');
function cleanUrl(){
 try{const u=new URL(location.href);const q=['code','error','error_code','error_description','state','type','kind'];
  if([...q].some(k=>u.searchParams.has(k))||u.hash){for(const k of q)u.searchParams.delete(k);u.hash='';history.replaceState(null,'',u.pathname+u.search);}}catch{}
}
function GoogleMark(){return h('svg',{viewBox:'0 0 48 48',width:22,height:22,'aria-hidden':true},h('path',{fill:'#4285F4',d:'M43.6 20.5H24v7.9h11.2c-1 5.1-5.3 8-11.2 8A12.4 12.4 0 1 1 24 11.6c3 0 5.6 1 7.6 2.8l5.8-5.6A20.3 20.3 0 1 0 24 44c11.7 0 20-8.2 20-20 0-1.2-.1-2.4-.4-3.5Z'}),h('path',{fill:'#34A853',d:'M6.3 32.6A20 20 0 0 0 24 44c5.5 0 10.5-1.8 14-5.2l-6.3-4.9a12.3 12.3 0 0 1-19.4-5.6Z'}),h('path',{fill:'#FBBC05',d:'M12.3 28.3a12.5 12.5 0 0 1 0-8.6l-6.1-4.6a20 20 0 0 0 0 17.8Z'}),h('path',{fill:'#EA4335',d:'M24 11.6c3 0 5.6 1 7.6 2.8l5.8-5.6A20 20 0 0 0 6.2 15.1l6.1 4.6A12.4 12.4 0 0 1 24 11.6Z'}));}
export function LoginGate({Game}){
 const [session,S]=useState(undefined),[service,A]=useState(null),[error,E]=useState(''),[notice,N]=useState(''),[busy,B]=useState(false),[retry,R]=useState(0),[entered,V]=useState(false),[ta,T]=useState(false),[mode,M]=useState('signin'),[email,EM]=useState(''),[password,P]=useState(''),[name,D]=useState(''),[revision,REV]=useState(0),[showPassword,SP]=useState(false),[remember,RM]=useState(true),[recovery,REC]=useState(false);
 const tr=(a,b)=>ta?b:a;
 const previous=React.useRef(null);
 useEffect(()=>{let alive=true,off;E('');
  const hash=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);
  const returned=hash.get('error_description')||query.get('error_description')||hash.get('error')||query.get('error');
  if(returned)E(decodeURIComponent(returned.replaceAll('+',' ')));
  if(hash.get('type')==='recovery'||query.get('type')==='recovery'){REC(true);P('');}
  Promise.resolve().then(connect).then(c=>{
   if(!alive)return;A(true);
   c.auth.getSession().then(({data,error})=>{if(!alive)return;if(error)E(describe(error));S(accountOf(data.session?.user||null));if(data.session)cleanUrl();});
   const {data}=c.auth.onAuthStateChange((event,s)=>{if(!alive)return;S(accountOf(s?.user||null));if(s){cleanUrl();if(event==='PASSWORD_RECOVERY'){REC(true);P('');}if(event==='USER_UPDATED'){REV(x=>x+1);N('Account updated.');}}if(event==='SIGNED_OUT'){P('');REC(false);}});
   off=()=>data.subscription.unsubscribe();
  }).catch(e=>{if(alive){A(null);S(null);E(describe(e));}});
  return()=>{alive=false;off?.();};
 },[retry]);
 async function action(fn){if(busy)return;B(true);E('');N('');try{await fn();}catch(e){E(describe(e));}finally{B(false);}}
 function google(){return action(async()=>{const c=connect();
  try{localStorage.setItem(REMEMBER_KEY,remember?'1':'0')}catch{}
  const {error}=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});
  if(error)throw error;});}
 async function normal(e){e.preventDefault();let c;try{c=connect();}catch(err){E(describe(err));return;}return action(async()=>{
  try{localStorage.setItem(REMEMBER_KEY,remember?'1':'0')}catch{}
  if(mode==='register'){
   if(password.length<6){E('Use at least 6 characters.');return;}
   const {data,error}=await c.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim().slice(0,60)}}});
   if(error)throw error;
   if(!data.session){N('Account created. Confirm your email if asked, then log in.');M('signin');P('');return;}
   N('Account created. You can connect Google now.');
  }else{
   const {error}=await c.auth.signInWithPassword({email:email.trim(),password});
   if(error)throw error;
  }
  P('');
 });}
 function logout(){if(!service)return;return action(async()=>{const {error}=await connect().auth.signOut();if(error)throw error;V(false);M('signin');P('');});}
 function linkGoogle(){if(!service||!session)return;return action(async()=>{const {error}=await connect().auth.linkIdentity({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)throw error;});}
 function linkPassword(e){e.preventDefault();if(!service||!session)return;return action(async()=>{
  if(password.length<6){E('Use at least 6 characters.');return;}
  const c=connect();const {error}=await c.auth.updateUser({password});
  if(error)throw error;
  const {data}=await c.auth.getUser();if(data?.user)S(accountOf(data.user));
  REV(x=>x+1);P('');N('Password login connected. Both methods use the same account.');
 });}
 function resetPassword(){if(!service||!email.trim()){E('Enter your email first.');return;}return action(async()=>{const {error}=await connect().auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+location.pathname});if(error)throw error;N('If the account exists, check your email for a reset link.');});}
 function setNewPassword(e){e.preventDefault();if(!service||!session)return;return action(async()=>{
  if(password.length<6){E('Use at least 6 characters.');return;}
  const {error}=await connect().auth.updateUser({password});
  if(error)throw error;
  P('');REC(false);N('Password updated. Use it next time you sign in.');
 });}
 const active=session;
 const scoped=active?accountStorage(active.uid):null;
 let canImport=false;try{canImport=!!scoped&&hasLegacy()&&!hasAccountProgress(scoped);}catch{}
 const canCopyDemo=false;
 function transfer(which){if(!confirm('Copy saved progress into this account? Original progress stays unchanged.'))return;try{if(which==='demo')copyAccountProgress(accountStorage(DEMO_UID),scoped);else importLegacy(scoped);REV(x=>x+1);N('Progress copied successfully.');}catch(e){E(e.message);}}
 if(active&&entered&&busy&&previous.current)return previous.current;
 if(active&&entered){
  return h(React.Fragment,null,h(Authorized,{Game,key:active.uid,storage:scoped,account:active,qa:false,canImport,onAccount:()=>V(false),onLogout:logout,authError:error,authBusy:busy}),
    previous.current&&h('div',{className:'login-exit',inert:true,onAnimationEnd:e=>{if(e.target===e.currentTarget){previous.current=null;REV(n=>n+1);}}},previous.current));
 }
 const methods=session?.providerData?.map(x=>x.providerId)||[];
 const field=(label,value,onChange,props={})=>h('label',null,label,h('input',{value,onChange:e=>onChange(e.target.value),...props}));
 const changeMode=m=>{M(m);P('');SP(false);E('');N('');EM('');};
 const mark=(kind)=>h('svg',{viewBox:'0 0 24 24',width:23,height:23,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},kind==='mail'?h(React.Fragment,null,h('rect',{x:2,y:5,width:20,height:14,rx:3}),h('path',{d:'m3 7 9 7 9-7'})):kind==='lock'?h(React.Fragment,null,h('rect',{x:4,y:10,width:16,height:12,rx:3}),h('path',{d:'M8 10V6a4 4 0 0 1 8 0v4'})):h(React.Fragment,null,h('path',{d:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z'}),h('circle',{cx:12,cy:12,r:3}),kind==='hide'&&h('path',{d:'m3 3 18 18'})));
 const crown=h('svg',{viewBox:'0 0 180 64',width:180,height:64,'aria-hidden':true},h('path',{d:'M2 44Q30 16 54 48M126 48Q150 16 178 44',fill:'none',stroke:'#c58c44',strokeWidth:1.4}),h('path',{d:'m53 18 16 13 21-24 21 24 16-13-9 31H62Z',fill:'#e3ad60',stroke:'#a76c36',strokeWidth:1.5}),h('path',{d:'m90 9 8 14-8 13-8-13Z',fill:'#b32662',stroke:'#fff1ba',strokeWidth:1.6}),h('path',{d:'M62 52q28-9 56 0l-1 5q-27-8-54 0Z',fill:'#b87b40'}),...[53,90,127].map((x,i)=>h('circle',{key:x,cx:x,cy:i===1?5:17,r:3,fill:'#e4b76f'})));
 const inputField=(label,value,change,props,kind)=>h('label',{className:'hmk-field'},h('span',{className:'hmk-sr-only'},label),h('span',{className:'hmk-input-wrap'},mark(kind),h('input',{value,onChange:e=>change(e.target.value),placeholder:label,...props}),kind==='lock'&&h('button',{type:'button',className:'hmk-eye','aria-label':showPassword?tr('Hide password','கடவுச்சொல் மறை'):tr('Show password','கடவுச்சொல் காட்டு'),'aria-pressed':showPassword,onClick:()=>SP(v=>!v)},mark(showPassword?'hide':'eye'))));
 const surface=h('div',{className:'hmk-login'},h('div',{className:'hmk-login-art','aria-hidden':true}),h('div',{className:'hmk-login-petals','aria-hidden':true},...Array.from({length:12},(_,i)=>h('i',{key:i,style:{'--x':`${(i*37)%100}%`,'--delay':`${-(i*1.13)}s`,'--dur':`${8+i%6}s`}}))),h('section',{className:'hmk-login-card','aria-labelledby':'hmk-login-title'},h('button',{type:'button',className:'hmk-login-lang',onClick:()=>T(v=>!v)},ta?'English':'தமிழ்'),h('div',{className:'hmk-login-crown'},crown),h('h1',{id:'hmk-login-title'},mode==='register'&&!session?tr('Create Account','கணக்கு உருவாக்கு'):tr('Welcome Back','மீண்டும் வரவேற்கிறோம்')),h('p',{className:'hmk-login-sub'},tr('Log in to continue your magical journey','உங்கள் மாயப் பயணத்தைத் தொடருங்கள்')),
  session===undefined?h('p',{role:'status'},tr('Connecting to your kingdom…','ராஜ்ஜியத்துடன் இணைக்கிறது…')):session?recovery?h(React.Fragment,null,h('h2',null,tr('Set a new password','புதிய கடவுச்சொல்லை அமை')),h('p',{className:'hmk-login-email'},session.email),h('form',{className:'hmk-normal-form',onSubmit:setNewPassword},inputField(tr('New password','புதிய கடவுச்சொல்'),password,P,{type:showPassword?'text':'password',required:true,minLength:6,autoComplete:'new-password'},'lock'),h('button',{className:'hmk-enter',type:'submit',disabled:busy||!service},busy?tr('Please wait…','காத்திருக்கவும்…'):tr('Save new password','புதிய கடவுச்சொல்லைச் சேமி'))),h('p',{className:'hmk-login-note'},tr('You are signed in from the reset link. Choose a new password for future sign-ins.','மீட்டமைப்பு இணைப்பிலிருந்து உள்நுழைந்துள்ளீர்கள். அடுத்த உள்நுழைவுகளுக்கு புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்.'))):h(React.Fragment,null,h('h2',null,tr('Welcome, ','வரவேற்கிறோம், ')+(session.displayName||session.email||'Princess')),h('p',{className:'hmk-login-email'},session.email),h('div',{className:'hmk-methods'},'Connected: '+(methods.map(m=>m==='google.com'?'Google':m==='password'?'Email / password':m).join(' · ')||'Account')),h('button',{className:'hmk-enter',onClick:()=>V(true)},tr('Enter the Kingdom →','ராஜ்ஜியத்திற்குள் செல் →')),
  !methods.includes('google.com')&&h('button',{className:'hmk-google',disabled:busy,onClick:linkGoogle},h(GoogleMark),tr('Connect Google account','Google கணக்கை இணை')),
  !methods.includes('password')&&session.email&&h('form',{className:'hmk-normal-form',onSubmit:linkPassword},field(tr('Set a login password','கடவுச்சொல் அமை'),password,P,{type:'password',minLength:6,required:true,autoComplete:'new-password'}),h('button',{type:'submit',disabled:busy,className:'hmk-google'},tr('Enable email / password login','கடவுச்சொல் உள்நுழைவை இயக்கு'))),
  canImport&&h('button',{className:'hmk-import',onClick:()=>transfer('legacy')},tr('Import previous device progress','பழைய முன்னேற்றத்தை இறக்குமதி செய்')),canCopyDemo&&h('button',{className:'hmk-import',onClick:()=>transfer('demo')},tr('Copy local test progress','சோதனை முன்னேற்றத்தை நகலெடு')),h('button',{className:'hmk-import',disabled:busy,onClick:logout},tr('Use another account','வேறு கணக்கைப் பயன்படுத்து'))):h(React.Fragment,null,
  h('form',{className:'hmk-normal-form',onSubmit:normal},mode==='register'&&inputField(tr('Name','பெயர்'),name,D,{required:true,maxLength:60,autoComplete:'name'},'mail'),inputField(tr('Email address','மின்னஞ்சல்'),email,EM,{type:'email',required:true,autoComplete:'username'},'mail'),inputField(tr('Password','கடவுச்சொல்'),password,P,{type:showPassword?'text':'password',required:true,minLength:mode==='register'?6:undefined,autoComplete:mode==='register'?'new-password':'current-password'},'lock'),h('div',{className:'hmk-login-options'},h('label',{className:'hmk-remember'},h('input',{type:'checkbox',checked:remember,onChange:e=>RM(e.target.checked)}),tr('Remember me','நினைவில் கொள்')),mode==='signin'&&h('button',{type:'button',className:'hmk-import',disabled:!service||busy,onClick:resetPassword},tr('Forgot password?','கடவுச்சொல் மறந்துவிட்டதா?'))),h('button',{className:'hmk-enter',type:'submit',disabled:busy||!service},busy?tr('Please wait…','காத்திருக்கவும்…'):mode==='register'?tr('Create account','கணக்கு உருவாக்கு'):tr('Log In  →','உள்நுழை →'))),
  h('div',{className:'hmk-login-rule'},tr('Or log in with','அல்லது இதன் மூலம் உள்நுழை')),
  h('button',{className:'hmk-google',disabled:!service||busy,onClick:google},h(GoogleMark),tr('Continue with Google','Google மூலம் தொடரவும்')),
  h('div',{className:'hmk-signup'},mode==='signin'?tr("Don’t have an account?",'கணக்கு இல்லையா?'):tr('Already have an account?','ஏற்கனவே கணக்கு உள்ளதா?'),h('button',{type:'button',className:'hmk-import',onClick:()=>changeMode(mode==='signin'?'register':'signin')},mode==='signin'?tr('Sign Up','பதிவு செய்'):tr('Log In','உள்நுழை'))),
  !qaHost()&&!service&&h('button',{className:'hmk-import',onClick:()=>{S(undefined);R(n=>n+1);}},tr('Retry connection','மீண்டும் முயற்சி செய்'))),
  error&&h('p',{className:'hmk-login-error',role:'alert'},error),notice&&h('p',{className:'hmk-login-notice',role:'status'},notice),h('p',{className:'hmk-login-note'},tr('Linked login methods share the same saved progress on this device. Your journey and submitted letters follow your account.','இணைக்கப்பட்ட உள்நுழைவு முறைகள் இந்த சாதனத்தில் ஒரே முன்னேற்றத்தைப் பகிரும். பயணமும் பதில்களும் கணக்கில் சேமிக்கப்படும்.')),h('small',{className:'hmk-login-foot'},'HER MAGICAL KINGDOM · v1.2.3')));
 if(!active||!entered)previous.current=surface;
 return surface;
}

// Supabase edition of the trusted API: Supabase Auth token checks + Postgres document store.
// The game rules in ./domain.mjs are unchanged and run inside one serialized SQL transaction.
import {api} from './http.mjs'
import {requireOK as check} from './domain.mjs'

const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))
function claims(token){
 try{const part=token.split('.')[1];return JSON.parse(new TextDecoder().decode(decode(part)))}
 catch{return null}
}

// Hosted Supabase projects must use https. Loopback http is allowed only for MODE=local.
export function environment(e){
 const url=typeof e.SUPABASE_URL==='string'?e.SUPABASE_URL.replace(/\/$/,''):''
 const hosted=/^https:\/\/[a-z0-9][a-z0-9-]{4,}\.supabase\.co$/.test(url)
 const loopback=/^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(url)
 check(['local','staging','production'].includes(e.MODE),503)
 check(hosted||(e.MODE==='local'&&loopback),503)
 check(typeof e.SUPABASE_ANON_KEY==='string'&&e.SUPABASE_ANON_KEY.length>=20&&!/\s/.test(e.SUPABASE_ANON_KEY),503)
 check(typeof e.RECEIPT_SECRET==='string'&&e.RECEIPT_SECRET.length>=32,503)
 const canonical=e.MODE==='production'?'https://foryouverse.in':e.MODE==='staging'?'https://staging.foryouverse.in':null
 check(typeof e.ORIGIN==='string'&&(canonical?e.ORIGIN===canonical:/^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(e.ORIGIN)),503)
 if(e.MODE!=='local')check(e.QA==='off'&&e.MAINTENANCE!=='on',503)
}

// Validate a Supabase access token with GoTrue. Returns the shape expected by domain.execute().
export async function identity(token,{url,anonKey},fetcher=fetch,clock=Date.now){
 try{
  check(typeof token==='string'&&token.length<8192&&token.split('.').length===3,401)
  const claim=claims(token)
  check(claim&&typeof claim.sub==='string'&&/^[\w-]{1,128}$/.test(claim.sub),401)
  if(claim.role!==undefined)check(claim.role==='authenticated',401)
  const base=String(url).replace(/\/$/,'')
  const r=await fetcher(base+'/auth/v1/user',{headers:{apikey:anonKey,authorization:'Bearer '+token},signal:AbortSignal.timeout(5000)})
  if(!r.ok)check(false,r.status>=500?503:401)
  const user=await r.json()
  check(user?.id===claim.sub,401)
  const now=Math.floor(clock()/1000)
  if(claim.exp!==undefined)check(Number.isSafeInteger(claim.exp)&&claim.exp>now,401)
  if(claim.nbf!==undefined)check(Number.isSafeInteger(claim.nbf)&&claim.nbf<=now+5,401)
  const iat=Number.isSafeInteger(claim.iat)?claim.iat:now
  check(iat<=now+5,401)
  // Supabase access tokens carry amr timestamps for the authentication event. Fall back to iat.
  const stamps=Array.isArray(claim.amr)?claim.amr.map(x=>Number(x?.timestamp)).filter(t=>Number.isSafeInteger(t)&&t>0&&t<=iat):[]
  const auth_time=stamps.length?Math.min(...stamps):iat
  return {uid:user.id,iat,auth_time}
 }catch(e){check(false,e?.status===503?503:401)}
}

const BEGIN='BEGIN',SET_TIMEOUT="SET LOCAL statement_timeout='7000ms'",SET_LOCK="SET LOCAL lock_timeout='6500ms'",LOCK='LOCK TABLE hmk_docs IN EXCLUSIVE MODE'
const SELECT='SELECT data FROM hmk_docs WHERE path=$1'
const UPSERT='INSERT INTO hmk_docs(path,data) VALUES ($1,$2::jsonb) ON CONFLICT (path) DO UPDATE SET data=EXCLUDED.data, updated_at=now()'

// Build a transaction runner over a pg-style pool. Each transaction holds an exclusive table lock,
// so concurrent commands see the same serialized view the Firestore REST transaction loop provided.
export function createStore(pool){
 return async function transact(work){
  const client=await pool.connect()
  try{
   await client.query(BEGIN)
   await client.query(SET_TIMEOUT)
   await client.query(SET_LOCK)
   await client.query(LOCK)
   const writes=new Map()
   let result
   try{
    result=await work({
     async get(path){
      if(writes.has(path))return structuredClone(writes.get(path))
      const {rows}=await client.query(SELECT,[path])
      return rows[0]?structuredClone(rows[0].data):null
     },
     set(path,value){writes.set(path,structuredClone(value))}
    })
    for(const [path,value] of writes)await client.query(UPSERT,[path,JSON.stringify(value)])
    await client.query('COMMIT')
   }catch(e){
    try{await client.query('ROLLBACK')}catch{}
    throw e
   }
   client.release()
   return result
  }catch(e){
   if(e?.status){client.release();throw e}
   const retryable=['23505','40001','40P01'].includes(e?.code)
   client.release(e)
   throw Object.assign(Error('Store unavailable'),{status:retryable?409:503,cause:e})
  }
 }
}

// Small in-process limiter per verified UID. Hosted deployments can pass their own {limit(key)}.
export function memoryLimit({max=240,window=60000}={}){
 const hits=new Map()
 return async key=>{
  const now=Date.now(),list=(hits.get(key)||[]).filter(t=>t>now-window)
  if(list.length>=max){hits.set(key,list);return {success:false}}
  list.push(now);hits.set(key,list)
  if(hits.size>5000)hits.clear()
  return {success:true}
 }
}

export function supabaseApi(request,{env,pool,clock=Date.now,fetcher=fetch,limit}={}){
 const store=createStore(pool)
 return api(request,{
  origin:env.ORIGIN.replace(/\/$/,''),
  secret:env.RECEIPT_SECRET,
  pushKey:env.PUSH_SECRET,
  clock,
  run:fn=>store(fn),
  async authenticate(token,path){
   const user=await identity(token,{url:env.SUPABASE_URL,anonKey:env.SUPABASE_ANON_KEY},fetcher,clock)
   if(env.MODE==='staging'&&env.TESTERS&&!env.TESTERS.split(',').includes(user.uid))throw {status:403}
   if(limit&&!(await limit(user.uid+(path==='admin'?':admin':''))).success)throw {status:429}
   return user
  }
 })
}

// pg pool options from a connection string. Local/loopback Postgres has no TLS; remote Supabase needs it.
export function poolOptions(connectionString){
 const local=/^postgres(ql)?:\/\/[^@]*@(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?\//.test(connectionString||'')
 const sslmode=/[?&]sslmode=([a-z-]+)/.exec(connectionString||'')?.[1]
 return {connectionString,...(local?{}:sslmode?{}:{ssl:{rejectUnauthorized:false}})}
}

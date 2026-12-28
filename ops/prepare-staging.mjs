// Build only. Review mode uses inert Supabase identifiers and cannot authenticate.
import {execFileSync} from 'node:child_process'
const origin='https://staging.foryouverse.in'
const review=process.argv.includes('--review')
for(const [key,value] of Object.entries({HMK_ORIGIN:origin,HMK_QA:'off'})){
 if(process.env[key]&&process.env[key]!==value)throw Error('Check '+key)
 process.env[key]=value
}
if(review){
 process.env.HMK_SUPABASE_URL??='https://review.supabase.co'
 process.env.HMK_SUPABASE_ANON_KEY??='review-only-inert-public-key-000000'
}
if(!(process.env.HMK_SUPABASE_URL||process.env.SUPABASE_URL))throw Error('Set HMK_SUPABASE_URL and HMK_SUPABASE_ANON_KEY, or run with --review for offline checks.')
execFileSync(process.execPath,['ops/build.mjs','staging'],{stdio:'inherit'})

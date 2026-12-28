import {BANK} from '../server/domain.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {records} from '../tools/seed.mjs'
import assert from 'node:assert/strict'
export function versionedBank(){
 const data=readFileSync(new URL('../private/journey-questions.json',import.meta.url))
 assert.equal(createHash('sha256').update(data).digest('hex'),BANK)
 const rows=records().filter(([key])=>key.startsWith('questions/')).map(([key,q])=>[key,{...q,bankVersion:BANK}])
 assert.equal(new Set(rows.map(([key])=>key)).size,170)
 return rows
}
if(import.meta.main)console.log('Private seed validation',versionedBank().length,'records, bank',BANK)

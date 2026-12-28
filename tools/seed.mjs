import fs from 'node:fs';
import assert from 'node:assert/strict';
import {generatedCodes} from '../public/src/advanced-codes.js';
import {config} from '../public/src/advanced-config.js';
import {questionId} from '../public/src/journey-store.js';
export function records(){
  const data=JSON.parse(fs.readFileSync(new URL('../private/journey-questions.json',import.meta.url)));
  const docs=[];
  for(const journey of ['A','B']){
    assert.equal(data[journey].length,85);
    data[journey].forEach((q,i)=>{
      const day=i+1;
      assert.equal(q.id,questionId(journey,day));assert.equal(q.day,day);
      assert.equal(q.date,new Date(Date.UTC(2027,0,day)).toISOString().slice(0,10));
      assert.ok(q.question.trim());
      docs.push(['questions/'+q.id,{...q,journey}]);
      if(journey==='A'){
        const code=day===1?'735682':generatedCodes[day].answer;
        assert.ok(config(day).code.valid(code));
        docs.push(['solutions/'+day,{code}]);
      }
    });
  }
  return docs;
}
if(import.meta.main){
  const docs=records();
  console.log('Validated both banks, 170 IDs, dates and 85 trial codes.');
  if(process.argv[2])throw Error('Local validation only. Production writes are disabled.')
}

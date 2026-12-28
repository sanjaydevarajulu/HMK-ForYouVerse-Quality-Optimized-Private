import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const bank='private/journey-questions.json';
assert.equal(hash(bank),'3ce593b504a6f991cd987f56e5b9e119ededd58a409a130a46f7ea90e4d911e1');
assert.equal(hash('public/art/fairy-tale-princess-base.glb'),'1d9d228b3041a095418e920a8eb845ca53d2f211d923529cae7a8c6fd044d0a5');
const all=Object.values(JSON.parse(fs.readFileSync(bank))).flat();
const files=fs.readdirSync('public',{recursive:true}).filter(f=>!fs.statSync('public/'+f).isDirectory());
const worker=fs.readFileSync('public/sw.js','utf8').split('self.addEventListener')[0];
const [cache,precache]=vm.runInNewContext(worker+'\n;[CACHE,FILES]');
assert(cache.endsWith('-v123'));assert.equal(new Set(precache).size,precache.length);
for(const path of precache){
  assert(path.startsWith('./')&&!path.includes('..')&&!path.includes('private'));
  assert(fs.existsSync('public/'+path.split('?')[0]),path);
}
for(const name of files){
  assert(!/journey-questions|private|\.env|service.account|\.rules|\.pem/i.test(name));
  const file='public/'+name;
  const bytes=fs.readFileSync(file);
  assert(!bytes.includes('BEGIN PRIVATE KEY'));assert(!bytes.toString('latin1').toLowerCase().includes('saran'),name);
  for(const q of all)assert(!bytes.includes(q.question),'Question leaked in '+name);
  const rel=name.replaceAll('\\','/');
  if(rel.endsWith('.js')&&!rel.startsWith('vendor/')){
    const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    if(rel!=='sw.js')assert(precache.includes('./'+rel),rel);
  }
}
console.log('PASS '+files.length+' public files, source syntax, original bank and rig hashes, question isolation, '+precache.length+' unique local PWA entries');

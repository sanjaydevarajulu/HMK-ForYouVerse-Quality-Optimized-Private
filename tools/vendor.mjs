// Rebuild the pinned renderer and UI dependencies only. The game remains static ES modules.
import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
const dir='public/vendor';
fs.mkdirSync(dir,{recursive:true});
for(const name of ['three','react','react-dom','scheduler']){
  fs.copyFileSync('node_modules/'+name+'/LICENSE',dir+'/'+name+'-LICENSE.txt');
}
fs.copyFileSync('node_modules/@supabase/supabase-js/LICENSE',dir+'/supabase-LICENSE.txt');
await build({
  stdin:{contents:"export {default,useState,useRef,useEffect} from 'react';export {createRoot} from 'react-dom/client';",resolveDir:process.cwd()},
  bundle:true,format:'esm',minify:true,legalComments:'eof',outfile:dir+'/ui.js'
});
await build({
  stdin:{contents:"export {createClient} from '@supabase/supabase-js';",resolveDir:process.cwd()},
  bundle:true,format:'esm',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'},outfile:dir+'/supabase.js'
});
for(const name of ['three.core.min.js','three.module.min.js'])fs.copyFileSync('node_modules/three/build/'+name,dir+'/'+name);
const src='node_modules/three/examples/jsm/';
const copied=new Set();
function addon(name){
  if(copied.has(name))return;copied.add(name);
  const file=fs.readFileSync(src+name,'utf8');
  fs.mkdirSync(path.dirname(dir+'/'+name),{recursive:true});
  fs.writeFileSync(dir+'/'+name,file);
  for(const [,next] of file.matchAll(/from\s+['"](\.[^'"]+\.js)['"]/g))addon(path.join(path.dirname(name),next));
}
for(const file of fs.readdirSync('public/src').filter(x=>x.endsWith('.js'))){
  for(const [,name] of fs.readFileSync('public/src/'+file,'utf8').matchAll(/['"]three\/addons\/([^'"]+\.js)['"]/g))addon(name);
}
const dependencies=fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.js')).sort().map(x=>'./vendor/'+x.replaceAll('\\','/'));
const sw=fs.readFileSync('public/sw.js','utf8').replace(/const VENDOR=.*\n/,'').replace('const FILES=[...VENDOR,','const FILES=[');
fs.writeFileSync('public/sw.js','const VENDOR='+JSON.stringify(dependencies)+';\n'+sw.replace('const FILES=[','const FILES=[...VENDOR,'));
console.log('Packaged '+dependencies.length+' local dependencies.');

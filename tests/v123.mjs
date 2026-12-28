import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {travel,registry,stops} from '../public/src/expedition.js';
const source = fs.readFileSync('docs/results/baseline.txt','utf8').split('\n')[0];
const [, ,spawn,,features,trees]=JSON.parse(source.replaceAll("'",'"'));
const group=(x,y,z,yaw=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=yaw;return o;};
const park=new Map(features.map(([id,...p])=>[id,group(...p)]));
const obstacles=trees.map(([x,z,s])=>{const o=group(x,0,z);o.scale.setScalar(s);return o;});
const map=registry(park);
assert.equal(map.size,stops.length);
const start=group(...spawn,1.4055),look=start.position.clone();look.y+=.9;
const home=new T.Vector3(-20.13188754,3.9,17.32923);
for(const aspect of [.45,.78,1,1.67,2.3]){
 const camera=new T.PerspectiveCamera(40,aspect,.1,500);
 const path=travel(start,home,look,aspect,map,obstacles);
 const prev=new T.Quaternion(),peaks={};
 const last=new T.Vector3();
 let min=100,max=0,minTree=100;
 for(let frame=0;frame<=3600;frame++){
  const t=frame/60;
  path.update(camera,t);
  const d=camera.position.distanceTo(start.position);
  min=Math.min(min,d);
  assert(camera.position.y>1.35&&camera.fov>=35&&camera.fov<=80);
  for(const p of [camera.position,path.target,path.flight])assert(p.toArray().every(Number.isFinite));
  if(frame>0){const u=prev.angleTo(camera.quaternion)*3437.75;if(u>(peaks[Math.floor(t)]||0))peaks[Math.floor(t)]=Math.round(u);}prev.copy(camera.quaternion);
  if(frame>0)max=Math.max(max,camera.position.distanceTo(last)*60);
  if(t>18&&t<49)for(const tree of obstacles)if(camera.position.y<4*tree.scale.x){
   minTree=Math.min(minTree,Math.hypot(camera.position.x-tree.position.x,camera.position.z-tree.position.z));
  }
  last.copy(camera.position);
 }
 assert(Math.max(...Object.values(peaks))<140); console.log("Peak degrees per second",Math.max(...Object.values(peaks)));
 assert(camera.position.distanceTo(home)<1e-6);assert(path.target.distanceTo(look)<1e-6);
 assert(min>1.4&&max<36&&minTree>.4);
 console.log('Rail',aspect,'max units/s',max.toFixed(2),'min tree axis distance below canopy',minTree.toFixed(2));
}
for(const tier of ['low','medium','high']){
 const bytes=fs.readFileSync('public/art/princess-123-'+tier+'.glb');
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 const end=20+bytes.readUInt32LE(12),file=JSON.parse(bytes.subarray(20,end));
 assert.equal(file.skins[0].joints.length,50);
 assert.deepEqual(file.animations.map(a=>a.name),['Idle','Walk','Run']);
 let triangles=0;
 const morphs=new Set();
 for(const m of file.meshes){
  for(const target of m.extras?.targetNames||[])morphs.add(target);
  const p=m.primitives[0];triangles+=file.accessors[p.indices].count/3;
  const weights=file.accessors[p.attributes.WEIGHTS_0],joints=file.accessors[p.attributes.JOINTS_0];
  const w=end+8+file.bufferViews[weights.bufferView].byteOffset,j=end+8+file.bufferViews[joints.bufferView].byteOffset;
  assert(weights.count===joints.count);
  for(let k=0;k<weights.count;k++){
   let sum=0;
   for(let i=0;i<4;i++){
    const value=bytes.readFloatLE(w+k*16+i*4);assert(value>=0&&value<=1);
    assert(bytes[j+k*4+i]<50);sum+=value;
   }
   assert(Math.abs(sum-1)<1e-5);
  }
 }
 assert.equal(morphs.size,6);assert(triangles<75000);
 console.log('PASS',tier,triangles,'triangles, 50 joints, normalized weights, 3 clips and',...morphs);
}

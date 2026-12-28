import assert from 'node:assert/strict';
import {walkable,elevation,stops} from '../public/src/sakura-valley.js';
import {createNavigator} from '../public/src/explore-navigation.js';
const nav=createNavigator({radius:38,inside:walkable,obstacles:[]});
let last={x:-13,z:13};
for(const [name,x,z] of stops){
 const end={x,z};assert(nav.clear(end),name);
 const path=nav.plan(last,end);assert(path?.length,name);
 for(const p of path){assert(nav.segment(last,p),name);last=p}
 assert.deepEqual(last,end);
}
assert(!walkable(0,27)&&!walkable(-28,9)&&!walkable(35,0));
assert.equal(elevation(32,0),4);
for(const x of [-11,11])assert(elevation(x,27+1.25*Math.sin(.24*x))>2.8);
console.log('PASS 11 terrain routes, water boundaries, both arches and observation deck');
import {mazeTrail} from '../public/src/sakura-map.js';
const hedges=[];
for(let i=0;i<4;i++)for(let j=0;j<=16;j++)hedges.push({x:-29+(i%2?1:-1)+j*.4-3.2,z:3-i*2.1,r:.68});
for(let i=0;i<27;i++)for(const k of [-1,1])hedges.push({x:-29+4.52*k,z:4.85-i*.36,r:.59});
const garden=createNavigator({radius:38,inside:walkable,obstacles:hedges});
assert(mazeTrail.every((p,i)=>!i||garden.segment(mazeTrail[i-1],p)));
const gate=createNavigator({radius:22,inside:walkable,obstacles:[{x:-14.74,z:14.74,r:1.66}]});
const start={x:-13.58,z:14.52};
assert(!gate.clear(start));
assert(gate.manualStep(start,{x:-13.4,z:14.52}));
assert(!gate.manualStep(start,{x:-13.8,z:14.52}));
console.log('PASS maze waypoints and manual movement away from Petal Gate');

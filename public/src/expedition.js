import * as T from 'three';
import {V,tau,ease,clamp} from './royal-atelier.js';
import {CHERRY_STAGES} from './cherry-staging.js';

// Shape-preserving cubic interpolation in seconds. Bounded end slopes keep
// the eye above the ground and prevent overshoot on the portrait dolly.
export function track(rows){
 const speeds=rows.map((r,i)=>r.slice(1).map((x,k)=>{
  if(!i||i===rows.length-1)return 0;
  const l=rows[i-1],h=rows[i+1],a=(x-l[k+1])/(r[0]-l[0]),b=(h[k+1]-x)/(h[0]-r[0]);
  return a*b<=0?0:2*a*b/(a+b);
 }));
 return (time,out)=>{
  let j=1;while(j<rows.length-1&&time>rows[j][0])j++;
  const a=rows[j-1],b=rows[j],dt=b[0]-a[0],t=clamp((time-a[0])/dt),f=t*t*(3-2*t);
  for(let i=0;i<a.length-1;i++)out[i]=a[i+1]+(b[i+1]-a[i+1])*f+dt*t*(1-t)*((1-t)*speeds[j-1][i]-t*speeds[j][i]);
  return out;
 };
}
export const stops=[
 ['blossom-show',25,5,'jets','FOUNTAIN_SHOWCASE'],['wish',30,5,'wishes','WISH_TREE_SHOWCASE'],
 ['dream-swing',35,5,'swing','DREAM_SWING_SHOWCASE'],['petal',40,3,'shower','PETAL_GATE_SHOWCASE'],
 ['petal-house',43,2.6,'blossoms','ARCHITECTURE_SHOWCASE'],['tea',45.6,1.9,'lamps','ARCHITECTURE_SHOWCASE'],
 ['lanterns',47,2.6,'lamps','KINGDOM_PANORAMA'],['blossom-ride',47.45,2.27,'orbit','KINGDOM_PANORAMA']
];
export function registry(groups){
 const map=new Map();
 for(const [id,time,duration,effect,cue] of stops){
  const obj=groups.get(id);if(!obj)continue;
  const {height,radius}=CHERRY_STAGES[id],center=obj.getWorldPosition(V()),yaw=obj.rotation.y;
  function offset(x,y,z){return V(x,y,z).applyAxisAngle(V(0,1,0),yaw).add(center);}
  const target=offset(0,height*.47,0),approach=offset(0,3,radius+4),exit=offset(-radius,6,radius+3);
  map.set(id,{id,obj,time,duration,effect,cue,center,yaw,height,radius,offset,approach,exit,target,
   reset(){if(effect==='swing')obj.userData.resetRide?.();}});
 }
 return map;
}
export function travel(avatar,home,look,aspect,at,trees){
 const eye=[],guide=[],portrait=aspect<.85,wide=portrait?11:0;
 const side=V(Math.cos(avatar.rotation.y),0,-Math.sin(avatar.rotation.y));
 const fig=(x,y,z)=>avatar.position.clone().addScaledVector(side,x).addScaledVector(V(-side.z,0,side.x),z).add(V(0,y,0));
 const stop=id=>at.get(id),f=stop('blossom-show'),w=stop('wish'),s=stop('dream-swing'),p=stop('petal'),h=stop('petal-house'),g=stop('tea');
 const key=(t,position,target,fov,wing)=>{eye.push([t,...position,...target,fov]);guide.push([t,...(wing||target)]);};
 const air=V(0,0,0);
 key(0,V(7,52,21),V(0,0,-11),56);
 key(6,V(7,49,20),V(0,4,-10),53);
 // The portal still owns the first 15 seconds. Descend over the southern bridges
 // as the same cloud banks separate, keeping the guide in the view cone.
 key(14,V(-14,39,42),V(-6,3,22),56,V(-10,32,37));
 key(17,V(-12,21,38),V(-4,1,26),61,V(-10,15,32));
 key(19,V(-4,portrait?15:10,34),V(7,1,27),65,V(1,6,30));
 key(20.5,V(6,8,32),V(12,2,24),63,V(9,5,28));
 key(22,V(13,11,21),V(13,2,7),64,V(13,6,15));
 key(23.7,V(9,8,6),V(14,2,-4),61,V(11,5,0));
 key(25,f.offset(-7.3,3,-1.2),f.target,56+wide,f.offset(-2,2.3,0));
 key(26.2,f.offset(-4.5,2.65,2.3),f.target,52+wide,f.offset(-.26,1.99,0));
 key(27.6,f.offset(-2,3.2,6.45),f.target,56+wide,f.offset(.8,3.31,0));
 key(28.6,f.offset(1.1,5.5,7.25),f.target,58+wide,f.offset(0,4,1.3));
 key(29.35,V(12,11,0),V(4,5,-17),64,V(8,8,-6));
 key(30.22,V(9,12,-9),V(0,6,-29),59+wide,V(5,9,-18));
 key(31.5,V(1,10,-11),V(0,6,-29),57+wide,V(0,8,-21));
 key(32.6,V(-6,9,-10),V(0,6,-29),59+wide,V(-2,7,-23));
 key(33.65,V(-11,11,-6),V(-1,6,-27),62+wide,V(-5,9,-17));
 key(34.36,V(-13,10,-2),V(-12,4,-15),62,V(-13,7,-9));
 key(35.37,s.offset(2.6,5.34,7.45),s.target,59+wide,s.offset(1.5,3,3));
 key(36.45,s.offset(1.7,2.86,5.48),s.target,53+wide,s.offset(.38,1.94,.53));
 key(37.58,s.offset(-.52,1.64,5.21),s.target,55+wide,s.offset(-.32,2.65,.67));
 // Approach the outer side of Petal Gate so the exit points directly to the house.
 key(38.37,s.offset(-2.87,2.68,6.2),s.target,54+wide,s.offset(-1.2,2.13,1.2));
 key(39.13,V(-19.5,7.73,-.28),V(-15,2.26,-2),64,V(-17,5.23,-1.15));
 key(39.94,V(-22,8.52,11.14),V(-14.81,1.92,12.4),65,V(-18,5.6,11.9));
 key(40.6,p.offset(0,3.86,-6.02),p.target,59+wide,p.offset(.1,2.6,-3.16));
 key(41.29,p.offset(0,1.73,-3.65),p.offset(0,1.8,1),65+wide,p.offset(.28,2,-.79));
 key(42.07,p.offset(0,1.91,.18),p.offset(0,1.65,4),68,p.offset(-.11,1.64,2.18));
 key(42.72,p.offset(0,5.95,7.42),V(-1,2,2),69,V(-5.1,4,4));
 key(43.3,V(.91,8.98,-.97),V(11,2,-10),66,V(5.7,5.87,-4.65));
 key(43.95,h.offset(-7,6.64,8),h.target,65,V(10,5,-8));
 key(44.61,h.offset(-3.8,3.34,6.06),h.target,57+wide,h.offset(-1,2.6,2));
 key(45.18,h.offset(-5.11,6.64,6.98),h.target,61+wide,h.offset(-3,4,1.5));
 key(46.14,g.offset(2.5,5.1,8),g.target,58+wide,g.offset(.6,3.2,2.9));
 key(46.7,g.offset(-1.75,5.34,8.8),g.target,60+wide,g.offset(-.3,3.4,2));
 key(47.64,V(-5,14,-10),V(9.6,2,4.55),69,V(.6,9,-4.3));
 key(48.48,V(-9,26,-4),V(1,0,1),72,V(-6.35,19,-2));
 key(49.45,V(-8.4,11,9.94),fig(0,1,0),60,V(-10,8.32,11));
 key(50.37,fig(2,3.18,4.99),fig(0,1.06,0),46+wide,fig(.72,1.91,1.08));
 key(51.26,fig(1.92,1.44,2.82),fig(0,.96,0),40+wide*.7,fig(.78,1.21,.32));
 key(52.09,fig(1.21,1.31,2.33),fig(0,1.18,0),41+wide*.48,fig(-.32,1.52,.31));
 key(53.03,fig(.295,1.684,.964),fig(0,1.54,0),37+wide*.57,fig(-.22,1.64,.245));
 key(54.18,fig(-.12,1.64,.88),fig(0,1.567,.03),36+wide*.66,fig(.209,1.676,.16));
 key(55.04,fig(-1.51,1.784,2.97),fig(0,1.04,0),42+wide*.7,fig(.36,1.52,.395));
 key(56,fig(-3.3,4.43,1.15),fig(0,.97,0),47+wide*.5,fig(.2,1.59,.49));
 key(57.4,fig(-3.15,5.44,-3.43),fig(0,.88,0),48,fig(.485,2.351,.84));
 key(58.8,home,look,40,fig(-.34,4.65,2.63));
 key(60,home,look,40,fig(.7,7.18,5.3));
 const cam=track(eye),wing=track(guide),q=[],b=[];
 const target=V(),flight=V(),worldGuide=V();
 // Sample the rail ahead of time and spread any required canopy lift
 // across neighbouring samples, avoiding per-frame collision snaps.
 const lifts=new Float32Array(1201),samples=new Float32Array(1201);
 for(let i=385;i<1000;i++){
  cam(i*.05,q);
  const clearance=(x,z,r,top)=>{
   const dist=Math.hypot(q[0]-x,q[2]-z);
   if(dist<r+.6)samples[i]=Math.max(samples[i],(top-q[1])*ease((r+.6-dist)/.6));
  };
  for(const tree of trees)clearance(tree.position.x,tree.position.z,1.2*tree.scale.x,4.32*tree.scale.x+.6);
  for(const obj of at.values())if(obj!==p)clearance(obj.center.x,obj.center.z,obj.radius*.81,obj.height+.65);
 }
 for(let i=0;i<1201;i++)if(samples[i])for(let j=-10;j<=10;j++)lifts[i+j]=Math.max(lifts[i+j],samples[i]*ease(1-Math.abs(j)/11));
 // When an aim crosses underneath the eye, even a continuous Cartesian
 // spline can whip through 180 degrees. Filter unwrapped yaw and pitch
 // symmetrically over the transfers, preserving the portrait and endpoints.
 const headings=[],temp=V();
 let prevAngle=0;
 for(let i=0;i<=1200;i++){
  cam(i*.05,q);
  const x=q[3]-q[0],z=q[5]-q[2],y=q[4]-q[1]-lifts[i];
  const diff=Math.atan2(x,z)-prevAngle;
  prevAngle+=Math.atan2(Math.sin(diff),Math.cos(diff));
  headings.push([i*.05,prevAngle,Math.atan2(y,Math.hypot(x,z))]);
 }
 const steer=track(headings.map(([time,yaw,pitch],i)=>{
  const width=Math.round(24*Math.max(...[29.3,34.75,39.2,46.96,48.78].map(t=>ease((2.06-Math.abs(t-time))/.89))));
  if(!width)return [time,yaw,pitch];
  let a=0,b=0,total=0;
  for(let j=-width;j<=width;j++){
   const w=.5+.5*Math.cos(Math.PI*j/width),item=headings[i+j];
   a+=item[1]*w;b+=item[2]*w;total+=w;
  }
  return [time,a/total,b/total];
 }));
 const turn=[];
 return {target,flight,update(camera,t){
   cam(t,q);wing(t,b);camera.position.fromArray(q);
   const i=clamp(t/60)*1200,k=Math.floor(i);
   camera.position.y+=lifts[k]+((lifts[k+1]||0)-lifts[k])*(i-k);
   target.fromArray(q,3);
   if(t>27&&t<50.85){
    steer(t,turn);const [yaw,pitch]=turn,cos=Math.cos(pitch);
    temp.set(Math.sin(yaw)*cos,Math.sin(pitch),Math.cos(yaw)*cos).multiplyScalar(Math.max(2.2,camera.position.distanceTo(target)));
    target.copy(camera.position).add(temp);
   }
   camera.fov=q[6];camera.lookAt(target);camera.updateProjectionMatrix();
   worldGuide.fromArray(b);
   // Preserve a foreground lead on long transfers and come to rest on the actual object at each stop.
   const near=worldGuide.sub(camera.position).applyQuaternion(camera.quaternion.clone().invert());
   const distance=camera.position.distanceTo(target);
   near.z=-Math.min(Math.max(.35,distance*.87),Math.max(distance*.47,-near.z));
   const h=-near.z*Math.tan(camera.fov*Math.PI/360);
   near.x=Math.max(-h*aspect*.63,Math.min(h*aspect*.63,near.x+.108*Math.sin(t*4)));
   near.y=Math.max(-h*.58,Math.min(h*.58,near.y+.091*Math.sin(t*5.8)));
   flight.copy(near).applyQuaternion(camera.quaternion).add(camera.position);
 }};
}


// One pooled additive sprite pass shared by water, wishes, lamps, guide and embers.
export function enchant(a,parent,registry,low){
 const cap=low?680:1840,geo=a.keep(new T.BufferGeometry()),pos=new Float32Array(cap*3),rgb=new Float32Array(cap*3),size=new Float32Array(cap);
 for(const [key,data,n] of [['position',pos,3],['tint',rgb,3],['diameter',size,1]])geo.setAttribute(key,new T.BufferAttribute(data,n).setUsage(T.DynamicDrawUsage));
 const shader=a.keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{resolution:{value:600}},
  vertexShader:`attribute vec3 tint; attribute float diameter; varying vec3 colorV; uniform float resolution;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(resolution*diameter/max(.48,-p.z),.3,24.);colorV=tint;}`,
  fragmentShader:`varying vec3 colorV;void main(){vec2 v=gl_PointCoord-.5;float r=length(v)*2.;float star=pow(max(0.,1.-r),2.)+.36*exp(-abs(v.x*v.y)*145.)*max(0.,1.-r);gl_FragColor=vec4(colorV,star);}`}));
 const particles=new T.Points(geo,shader);particles.frustumCulled=false;parent.add(particles);
 const lamp=a.add(parent,new T.PointLight(0xffce74,0,9)),star=a.halo(parent,0xffdf84,0,0,0,1.4);
 const palette=[0xffd578,0xff86b9,0x8ae4ff,0xfff7de,0xc5a0ff].map(c=>new T.Color(c));
 const path=Array.from({length:38},()=>V()),golden=V();let count=0,last=-10;
 function dot(center,x,y,z,r,c){
  if(count>=cap)return;
  const i=count++,b=i*3;pos[b]=center.x+x;pos[b+1]=center.y+y;pos[b+2]=center.z+z;palette[c].toArray(rgb,b);size[i]=r;
 }
 function render(t,guide,height,small){
  count=0;star.visible=false;lamp.intensity=0;let active='';
  const n=small?147:388;
  const jump=t-last;
  if(jump<0||jump>.6)for(const item of path)item.copy(guide);
  else if(jump>0){
   const weight=1-Math.exp(-jump*66);
   for(let i=path.length-1;i>0;i--)path[i].lerp(path[i-1],weight);
  }
  path[0].copy(guide);last=t;
  const amount=ease(t-16)*(1-ease(t-57.9));
  const scale=amount*(1-.78*ease((t-50.7)/1.95)*(1-ease(t-54.35)));
  for(let i=0;i<path.length;i++)for(let k=0;k<2;k++){
   if(i>0&&path[i].distanceToSquared(path[0])<.003)continue;
   const u=i/path.length,r=(.018+u*.15)*scale;
   dot(path[i],r*Math.cos(i*7+k),r*Math.sin(t*4+i*4+k),r*Math.sin(i*9),(.024+.057*(1-u))*scale,k?0:3);
  }
  for(const o of registry.values()){
   const local=t-o.time,phase=local/o.duration,fade=ease(phase*4)*(1-ease((phase-.75)*4));
   if(o.effect==='swing')o.obj.userData.setRideProgress?.(Math.max(0,Math.min(5,local-1)),4);
   if(!fade)continue;
   active=o.id;lamp.position.copy(o.target);lamp.position.z+=1.16;lamp.intensity=fade*(3.9+.82*Math.sin(t*6));
   const water=o.effect==='jets',wish=o.effect==='wishes',shower=o.effect==='shower';
   if(wish&&local>=3){
    star.visible=true;golden.copy(o.center);golden.y=2+ease((local-3)/2)*6;star.position.copy(golden);star.material.opacity=fade;
   }
   for(let j=0;j<n;j++){
    const u=((j*.61803+local*(water?.714:.35))%1),theta=2.4*j+local*.67;
    let r=(.65+(j%13)/9),y=u*o.height,angle=theta,c=j%3?0:1;
    if(water){
     r=u*1.98;angle=j%11*tau/11+local*.29;
     y=.67+4*u*(1-u)*(1.68+1.8*fade);c=j%4===0?3:2;
     if(local>2.74&&j%2){
      const age=Math.max(0,local-2.74-j%5*.085);
      r=2.36*(1-Math.exp(-age*3));y=3.46+r*Math.cos(j*7.14)-1.2*age**2;c=j%5;
     }
    }else if(wish){r=(.9+u)*1.24;y=u*6;}
    else if(shower){y=4.46*(1-u);r=1.6+.64*Math.sin(theta*.9);c=j%2?1:3;}
    else if(o.effect==='lamps'||o.effect==='orbit'){r=2+.27*Math.cos(theta*7);y=1.8+1.8*u;}
    dot(o.center,r*Math.cos(angle),y,r*Math.sin(angle),(.045+.079*Math.sin(u*Math.PI))*fade,c);
   }
  }
  if(t>20&&t<25||t>47&&t<50){
   const k=t>47?47:20,f=ease(t-k)*(1-ease(t-(k===47?49:24)));
   for(let j=0;j<n*2;j++)dot(golden.set(0,0,0),Math.sin(j*3.23)*17,(j*.595+t*.29)%1*4+.4,Math.cos(j*7.02)*17,(.084+.17*Math.sin(t*4+j)**2)*f,j%2);
  }
  geo.setDrawRange(0,count);shader.uniforms.resolution.value=height;
  for(const attr of Object.values(geo.attributes))attr.needsUpdate=true;
  return {active,count};
 }
 return {render,clear(){for(const o of registry.values())o.reset();lamp.dispose();}};
}

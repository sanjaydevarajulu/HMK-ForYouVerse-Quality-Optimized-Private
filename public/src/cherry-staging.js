import {frameDistance} from './camera-motion.js';
// The local front of every stage is +Z. Values in world units, no UI state.
export const CHERRY_STAGES={
 'blossom-show':{radius:3.05,height:3.1,stop:3.70},
 'blossom-ride':{radius:3.3,height:4.0,stop:3.45},
 wish:{radius:1.9,height:4.0,stop:2.65},
 tea:{radius:2.65,height:4.55,stop:3.25},
 petal:{radius:3.6,height:3.8,stop:1.75},
 lanterns:{radius:2.5,height:3.65,stop:3.15},
 'dream-swing':{radius:2.65,height:4.45,stop:3.05},
 'petal-house':{radius:2.2,height:3.9,stop:2.65}
};
export const faceYaw=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
export function petBeside(p,yaw){return {x:p.x+Math.cos(yaw)*.72-Math.sin(yaw)*.44,z:p.z-Math.sin(yaw)*.72-Math.cos(yaw)*.44};}
export function cherryStage(id,center,route,rotation=0){
 const cfg=CHERRY_STAGES[id];const out=id==='petal'||id==='tea'||id==='petal-house'?rotation:faceYaw(center,route);const ux=Math.sin(out),uz=Math.cos(out);
 const entry={x:center.x+ux*cfg.stop,z:center.z+uz*cfg.stop};const exit={x:center.x-ux*1.75,z:center.z-uz*1.75};
 // On the public approach, just behind and to the side of the visitor. Never on the moving seat.
 const pet={x:entry.x+ux*.5-uz*.66,z:entry.z+uz*.5+ux*.66};
 return {entry,exit,pet,out,...cfg};
}
// Petal Gate only: arrive from the public front, enter the arch, turn and present to the front.
export function petalFrontFraction(samples,center,yaw){
 const ux=Math.sin(yaw),uz=Math.cos(yaw);let best=-1,score=Infinity;
 for(let i=0;i<samples.length;i++){const dx=samples[i].x-center.x,dz=samples[i].z-center.z,front=dx*ux+dz*uz;if(front<.55)continue;const lateral=dx*uz-dz*ux,v=Math.hypot(dx,dz)+Math.abs(lateral)*.45;if(v<score){score=v;best=i;}}
 if(best<0){for(let i=0;i<samples.length;i++){const v=Math.hypot(samples[i].x-center.x,samples[i].z-center.z);if(v<score){score=v;best=i;}}}return Math.max(0,best)/Math.max(1,samples.length-1);
}
export function petalEntrancePose(st,elapsed,seconds){
 const p=Math.max(0,Math.min(1,elapsed/seconds)),u=Math.sin(st.out),v=Math.cos(st.out),ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 // The entire presentation stays on the public side of the gate (local z >= .16).
 let z,yaw,walking;if(p<.30){z=st.stop+(.16-st.stop)*ease(p/.30);yaw=st.out+Math.PI;walking=true;}
 else if(p<.43){z=.16;yaw=st.out+Math.PI*(1-ease((p-.30)/.13));walking=false;}
 else if(p<.66){z=.16+.76*ease((p-.43)/.23);yaw=st.out;walking=true;}
 else{z=.92;yaw=st.out;walking=false;}
 return {x:st.entry.x+u*(z-st.stop),z:st.entry.z+v*(z-st.stop),yaw,walking,front:z};
}
export function petalCamera(st,avatar,landmark,aspect,elapsed,seconds,approached){
 const p=Math.max(0,Math.min(1,elapsed/seconds));const theta=st.out+(approached?.32+.12*Math.sin(p*Math.PI):.67),phi=1.16;
 // Portrait devices prioritize the gate and princess; keep side fireworks in view as space allows.
 const target={x:landmark.x+Math.sin(st.out)*.48,y:1.63,z:landmark.z+Math.cos(st.out)*.48};
 const width=aspect<.8?2.1:2.8,pts=[];for(const x of [-width,width])for(const z of [-1.3,1.5])for(const y of [.04,3.65])pts.push([landmark.x+Math.cos(st.out)*x+Math.sin(st.out)*z-target.x,y-target.y,landmark.z-Math.sin(st.out)*x+Math.cos(st.out)*z-target.z]);
 const radius=Math.max(6.8,frameDistance(pts,aspect,40,phi,theta,0,.84));return {target,radius,theta,phi,min:3.5,max:Math.max(28,radius*1.18)};
}
export function stageCamera(id,kind,mode,elapsed,seconds,aspect,avatar,landmark,yaw=0,scale=1,stage,approached=true){
 const cfg=CHERRY_STAGES[id];const st=stage||cherryStage(id,landmark,avatar);const s=Math.max(.4,Math.min(1.2,scale));
 if(id==='petal'&&mode!=='free')return petalCamera(st,avatar,landmark,aspect,elapsed,seconds,approached);
 if(mode==='free')return {target:{x:avatar.x,y:avatar.y+.95*s,z:avatar.z},radius:5.8,phi:1.2,theta:yaw+Math.PI,min:2.8,max:28};
 if(mode==='seat'&&(kind==='ride'||id==='tea'))return {target:{x:avatar.x,y:avatar.y+.95*s,z:avatar.z},radius:3.5,phi:1.20,theta:yaw+.55,min:2.6,max:8};
 if(!approached){return {target:{x:avatar.x+Math.sin(yaw)*.8,y:avatar.y+1.15,z:avatar.z+Math.cos(yaw)*.8},radius:aspect<.85?7.5:6.1,phi:1.22,theta:yaw+Math.PI,min:3.8,max:18};}
 const p=Math.max(0,Math.min(1,elapsed/Math.max(1,seconds)));
 // A controlled cinematic arc from the public approach, never an orbit through the fountain.
 const theta=st.out+.40+.17*Math.sin(p*2*Math.PI),phi=1.16;
 const target={x:(avatar.x+landmark.x)*.5,y:Math.max(1.1,cfg.height*.47),z:(avatar.z+landmark.z)*.5};
 const points=[];
 // Fit both the attraction silhouette and the princess (including feet) with room for HUD.
 for(const dx of [-cfg.radius,cfg.radius])for(const dz of [-cfg.radius,cfg.radius])for(const y of [.05,cfg.height])points.push([landmark.x+dx-target.x,y-target.y,landmark.z+dz-target.z]);
 for(const dx of [-.42*s,.42*s])for(const dz of [-.42*s,.42*s])for(const y of [avatar.y,avatar.y+1.95*s])points.push([avatar.x+dx-target.x,y-target.y,avatar.z+dz-target.z]);
 const radius=Math.max(7.2,frameDistance(points,aspect,40,phi,theta,0,.79));
 return {target,radius,phi,theta,min:3.8,max:Math.max(28,radius*1.18)};
}

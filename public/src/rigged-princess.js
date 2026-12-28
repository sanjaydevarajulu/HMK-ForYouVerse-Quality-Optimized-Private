import {mountRoyalHead} from './royal-head.js';
import {mountRegencyGown} from './regency-gown.js';
import {refineRoyalMaterials,attachRoyalJewel} from './royal-style.js';
// The same CC BY 4.0 Polyfork asset is now served locally. The existing avatar remains visible until loading succeeds.
export const PRINCESS_URL=new URL('../art/fairy-tale-princess-base.glb',import.meta.url).href;
export function chooseClip(clips,kind){return clips.find(c=>new RegExp(kind==='walk'?'walk|run':'idle|stand','i').test(c.name));}
export function mountRiggedPrincess(T,avatar,report=()=>{}){
 const fallback=[...avatar.children];let closed=false,model,mixer,actions={},active,last,rigBones=[],lastPose=[];
 report('loading');
 const clear=o=>{o?.traverse(n=>{n.geometry?.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]).filter(Boolean)){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});};
 (async()=>{try{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');if(closed)return;
 const loader=new GLTFLoader();
 const response=await fetch(PRINCESS_URL,{signal:AbortSignal.timeout?.(15000)});
 if(!response.ok)throw Error('Preview unavailable');
 const gltf=await loader.parseAsync(await response.arrayBuffer(),new URL('.',PRINCESS_URL).href);if(closed){clear(gltf.scene);return;}
 const root=gltf.scene;const box=new T.Box3().setFromObject(root),height=box.max.y-box.min.y;
 if(!Number.isFinite(height)||height<=0)throw new Error('Invalid model bounds');
 const holder=new T.Group();const scale=1.8/height;root.scale.multiplyScalar(scale);root.position.set(-((box.min.x+box.max.x)/2)*scale,-box.min.y*scale,-((box.min.z+box.max.z)/2)*scale);holder.add(root);
 holder.updateMatrixWorld(true);refineRoyalMaterials(T,root);
 let couture=false,garment=null;try{garment=mountRegencyGown(T,holder,root);couture=true;}catch(e){console.warn("Regency garment unavailable",e);}
 let sculpted=false;try{mountRoyalHead(T,holder,root);sculpted=true;if(garment?.head){for(const m of garment.head.children.slice(16))m.visible=false;}}catch(e){console.warn("Sculpted head unavailable",e);attachRoyalJewel(T,holder,root);}
 root.traverse(n=>{if(n.isBone)rigBones.push(n);if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});
 mixer=new T.AnimationMixer(root);for(const k of ['idle','walk']){const clip=chooseClip(gltf.animations,k);if(clip)actions[k]=mixer.clipAction(clip);}
 model=holder;avatar.add(holder);fallback.forEach(n=>n.visible=false);report(sculpted?(actions.walk&&actions.idle?'sculpted royal rig':'sculpted head · clips unavailable'):(couture?'regency rig · head fallback':'rigged · head fallback'));
 }catch(e){if(!closed){console.warn('Princess preview unavailable',e);report('fallback · model unavailable');}}})();
 const findBone=(side,re)=>rigBones.find(b=>{const n=b.name.toLowerCase().replace(/[^a-z0-9]/g,'');return re.test(n)&&(n.includes(side)||n.endsWith(side==='left'?'l':'r'));});
 function aim(b,dir,weight){if(!b)return;const child=b.children.find(c=>c.isBone&&c.position.lengthSq()>1e-8);if(!child)return;const worldQ=b.getWorldQuaternion(new T.Quaternion()),from=child.position.clone().normalize().applyQuaternion(worldQ),target=new T.Quaternion().setFromUnitVectors(from,dir.clone().normalize()).multiply(worldQ),parentQ=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.slerp(parentQ.invert().multiply(target),weight);b.updateWorldMatrix(true,true);}
 function seatPose(pose){if(!model||!pose)return;const hip=rigBones.find(b=>/hips|pelvis/i.test(b.name)&&!/end|tip/i.test(b.name));const upper=[],lower=[],arms=[],fore=[];for(const side of ['left','right']){upper.push(findBone(side,/thigh|upleg|upperleg/));lower.push(findBone(side,/calf|shin|lowerleg|(^|left|right)leg/));arms.push(findBone(side,/upperarm|shoulder|(^|left|right)arm/));fore.push(findBone(side,/forearm|lowerarm/));}for(const b of new Set([hip,...upper,...lower,...arms,...fore].filter(Boolean)))lastPose.push([b,b.position.clone(),b.quaternion.clone()]);avatar.updateWorldMatrix(true,true);const forward=new T.Vector3(0,0,1).applyQuaternion(avatar.getWorldQuaternion(new T.Quaternion()));if(hip&&upper.some(Boolean)){const p=hip.getWorldPosition(new T.Vector3());p.y-=.27;hip.position.copy(hip.parent.worldToLocal(p));hip.updateWorldMatrix(true,true);upper.forEach(b=>aim(b,forward.clone().add(new T.Vector3(0,-.18,0)),.80));lower.forEach(b=>aim(b,new T.Vector3(0,-1,0),.82));}if(!pose.done&&pose.gesture>0){const strength=pose.gesture;for(let i=0;i<2;i++){const b=arms[i],f=fore[i],side=i?1:-1;if(pose.id==='party'){const v=forward.clone().multiplyScalar(.30).add(new T.Vector3(Math.cos(avatar.rotation.y)*side*.65,.85,-Math.sin(avatar.rotation.y)*side*.65));aim(b,v,strength*.8);aim(f,v,strength*.8);}else if(i===1&&pose.handTarget&&b){const v=pose.handTarget.clone().sub(b.getWorldPosition(new T.Vector3()));aim(b,v,.8*strength);if(f)aim(f,pose.handTarget.clone().sub(f.getWorldPosition(new T.Vector3())),.9*strength);}else aim(b,forward.clone().add(new T.Vector3(0,-.3,0)),strength*.55);}}}
 return {tick(t,moving,pose){if(!mixer)return;for(const [b,p,q] of lastPose){b.position.copy(p);b.quaternion.copy(q);}lastPose=[];const dt=last===undefined?0:Math.min(.05,Math.max(0,(t-last)/1000));last=t;const next=actions[moving?'walk':'idle']||actions.idle||actions.walk;if(next&&next!==active){active?.fadeOut(.18);next.reset().fadeIn(.18).play();active=next;}mixer.update(dt);seatPose(pose);},dispose(){closed=true;if(model){mixer?.stopAllAction();mixer?.uncacheRoot(model.children[0]);avatar.remove(model);clear(model);}}};
}

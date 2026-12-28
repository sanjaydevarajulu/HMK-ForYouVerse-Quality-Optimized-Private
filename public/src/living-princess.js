import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const source=new Map(),sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
const tier=q=>['high','medium','low'].includes(q)?q:(navigator.hardwareConcurrency||4)<=4?'low':'medium';
export function preloadPrincess(q){
 const lod=tier(q);
 if(!source.has(lod))source.set(lod,fetch(new URL('../art/princess-123-'+lod+'.glb',import.meta.url),{signal:AbortSignal.timeout?.(25000)})
 .then(r=>{if(!r.ok)throw Error('Missing gown');return r.arrayBuffer()}).catch(e=>{source.delete(lod);throw e}));
 return source.get(lod);
}
export function livingPrincess(T,parent,quality,report){
 let dead=false,model,actor,time=0,wave=0,walk=0,run=0,yaw=0,turn=0,settle=0,party=0,blinkAt=3+Math.random()*3,twice=false;
 const bones={},face=[],spring={},blend={},root=new T.Group(),sockets=new T.Group();
 parent.add(root);root.add(sockets);
 const API={tick,dispose,retry:load,celebrate(){party=4},state:'LOADING',sockets};
 const point=new T.Vector3(),origin=new T.Vector3(),goal=new T.Vector3(),arm=new T.Vector3(),next=new T.Quaternion(),rot=new T.Quaternion();
 let eyes,busy=false,light;
 function release(scene){
  const disposed=new Set();
  scene.traverse(o=>{for(const item of [o.skeleton,o.geometry,o.material?.map,o.material])if(item&&!disposed.has(item)){disposed.add(item);item.dispose();}});
 }
 async function load(){
  if(dead||busy||model)return;
  busy=true;report('loading');
  try{
   const data=await preloadPrincess(quality);
   if(dead)return;
   const {scene}=await new GLTFLoader().parseAsync(data.slice(0),'');
   if(dead){release(scene);return;}
   scene.traverse(o=>{
    if(o.isBone)bones[o.name]=o;
    if(o.morphTargetInfluences)face.push(o);
    if(o.material?.name==='Hazel')eyes=o.material.map;
    if(o.material?.name==='Porcelain'||o.material?.name==='Skin'){
     // Keep the park's incident light. Soften upward bounce from bright stage lamps
     // and add a large diffuse portrait reflector in camera space.
     o.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
       #include <lights_fragment_end>
       float wrap=clamp(.52+.48*dot(normal,normalize(vec3(.48,.65,.7))),0.,1.);
       reflectedLight.directDiffuse*=.26+.14*normal.y;
       reflectedLight.indirectDiffuse += diffuseColor.rgb * (.065+.375*wrap*wrap);
       reflectedLight.directSpecular*=.42;
      `);
     };
    }
    if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;}
   });
   if(!bones.Head||!bones.Pleat0||!eyes){release(scene);throw Error('Invalid rig');}
   model=scene;actor=bones.Root;root.add(scene);
   light=new T.PointLight(0xffd1ae,0,2.3);light.position.set(.35,1.68,.64);root.add(light);
   yaw=parent.rotation.y;API.state='IDLE';report('Living Princess · '+tier(quality));
  }catch(e){source.delete(tier(quality));if(!dead){API.state='ERROR';report('retry');}}
  finally{busy=false;}
 }
 const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 function follow(name,target,k,dt,limit){
  const v=spring[name]??={x:0,d:0};
  for(let left=dt;left>0;left-=1/90){
   const d=Math.min(1/90,left);
   v.d+=(k*k*(target-v.x)-1.58*k*v.d)*d;v.x+=v.d*d;
   v.x=Math.min(limit,Math.max(-limit,v.x));
  }
  return v.x;
 }
 function aim(joint,end,to,mix){
  joint.updateWorldMatrix(true,false);end.updateWorldMatrix(true,false);
  origin.setFromMatrixPosition(joint.matrixWorld);arm.setFromMatrixPosition(end.matrixWorld).sub(origin).normalize();
  goal.copy(to).sub(origin).normalize();
  next.setFromUnitVectors(arm,goal).multiply(joint.getWorldQuaternion(rot));
  joint.quaternion.slerp(next.premultiply(joint.parent.getWorldQuaternion(rot).invert()),mix);
 }
 function tick(dt,{moving=false,fast=false,pose,run:activity,night=false,wind=.24,film=-1,guide,inspect={}}={}){
  if(!model||dead||document.hidden)return;
  dt=Math.min(.09,dt);time+=dt;party=Math.max(0,party-dt);
  const forced=inspect.pose,active=activity?.approachDone&&activity.id;
  const ride=active==='dream-swing'||forced==='SWING'||forced==='SIT';
  const angle=ride?(activity?.g.userData.rideAnchor.parent.rotation.x??.28*Math.sin(time*2)):0;
  const wish=active==='wish'||forced==='WISH',celebrate=party>0||forced==='CELEBRATE'||pose?.id==='party'&&!pose.done;
  const arrival=film>=49&&film<59,clock=arrival?film:time;
  if(forced&&forced!=='AUTO'){moving=['RUN','WALK'].includes(forced);fast=forced==='RUN';}
  const yawError=Math.atan2(Math.sin(parent.rotation.y-yaw),Math.cos(parent.rotation.y-yaw));
  const step=ride?yawError:yawError*(1-Math.exp(-dt*10));yaw+=step;
  turn=damp(turn,Math.max(-1,Math.min(1,step/Math.max(.001,dt)/5)),9,dt);
  root.rotation.y=yaw-parent.rotation.y+(forced==='TURN'?Math.sin(time*1.63)*1.47:0);
  if(moving)settle=.45;else settle=Math.max(0,settle-dt);
  const look=Math.sin(time*.74)*smooth((Math.sin(time*.56)-.1)*2);
  API.state=(forced!=='AUTO'&&forced)||(ride?'SWING':wish?'WISH':pose?.id&&!pose.done?'INTERACT':celebrate?'CELEBRATE':arrival?'HAPPY':moving?fast?'RUN':'WALK':Math.abs(turn)>.16?'TURN':settle?'STOP':Math.abs(look)>.35?'LOOK_AROUND':'IDLE');
  walk=damp(walk,moving?1:0,11,dt);run=damp(run,moving&&fast?1:0,7,dt);
  wave+=dt*(6.12+run*3.58);
  const sin=Math.sin,sway=sin(wave)*walk,bob=sin(wave*2)*walk,breath=sin(clock*1.73);
  const fade=(n,value,k=8)=>blend[n]=damp(blend[n]||0,value,k,dt);
  const prayer=fade('wish',wish?1:0),joy=fade('joy',celebrate?1:0),happy=arrival?smooth((film-52.1)/1.45):fade('happy',wish||celebrate||ride||forced==='HAPPY'?1:.14+.1*sin(time*1.3));
  const anticipation=arrival?smooth((film-50)*1.3)*(1-smooth((film-53.1)*1.15)):0;
  let blink=Math.max(0,1-Math.abs(time-blinkAt)/.119);
  if(time>blinkAt+.124){twice=!twice&&Math.random()<.19;blinkAt=time+(twice?.265:3+Math.random()*4);}
  if(arrival)blink=sat(1-Math.abs(film-53.48)/.132);
  if(wish)blink=Math.max(blink,prayer*.98);
  if(forced==='BLINK')blink=1;
  const weights={Blink:smooth(blink),Smile:happy,Wide:(1-blink)*(forced==='SURPRISED'?1:anticipation*.48),Sad:forced==='SAD'?1:0,Surprise:forced==='SURPRISED'?1:anticipation*.42,Sit:ride?1:0};
  for(const m of face)for(const name in m.morphTargetDictionary)m.morphTargetInfluences[m.morphTargetDictionary[name]]=weights[name]||0;
  let gaze=look*.26,pitch=-.018;
  if(arrival&&guide){
   parent.worldToLocal(point.copy(guide));gaze=Math.atan2(point.x,Math.max(.2,point.z))*.34;
   pitch=-Math.atan2(point.y-1.59,Math.hypot(point.x,point.z))*.35;
  }
  gaze=fade('gaze',Math.max(-.36,Math.min(.36,gaze)),6);
  pitch=fade('pitch',Math.max(-.19,Math.min(.19,pitch)),6);
  eyes.offset.set(-gaze*.18,pitch*.13);
  root.rotation.x=angle;
  model.position.y=ride?-.807:0;sockets.position.y=model.position.y;
  actor.position.y=.009*walk+.008*bob+.022*joy*(1+sin(time*9));
  bones.Pelvis.rotation.set(0,-.086*sway,.039*sway);
  bones.Spine.rotation.set(.104*run-.07*angle-.047*joy,.046*sway,.039*turn);
  bones.Chest.rotation.set(.015*breath+.046*prayer,.072*sway,.018*sin(clock*1.1));
  bones.Neck.rotation.set(pitch*.28,gaze*.38,0);
  bones.Head.rotation.set(pitch*.72-.067*run+.13*prayer+.018*breath,gaze*.62-.03*sway,.027*sin(clock*1.45)+.041*happy);
  light.intensity=(inspect.flash?.52:.045)+(night?.21:0)+.31*prayer+.14*joy*(1+sin(time*6))+.094*happy;
  for(const [s,k] of [['L',-1],['R',1]]){
   bones['Thigh'+s].rotation.x=ride?-1.51:k*sway*(.44+.29*run);
   bones['Shin'+s].rotation.x=ride?1.41+.19*angle:Math.max(0,k*Math.cos(wave))*walk*(.54+.42*run);
   bones['Foot'+s].rotation.x=ride?.18:-.12*k*sway;
   bones['UpperArm'+s].rotation.set(-k*sway*(.34+.2*run)-.095*prayer-.39*joy-(ride?.44:0),0,k*(.154+.026*breath+.11*run+joy*(1.41+.22*sin(time*7))+(ride&&forced!=='SIT'?.65:0)));
   bones['Forearm'+s].rotation.set(-.143-.79*run-.46*joy-(ride?.81:0),0,-k*.06);
   bones['Hand'+s].rotation.z=k*(.08+.15*joy*sin(time*8));
   bones['Fingers'+s].rotation.z=-.16*k;
   bones['Earring'+s].rotation.z=sin(clock*3.2)*.055-turn*.12;
   if(ride&&forced!=='SIT'){
    // Reach for the brass supports in pendulum space.
    aim(bones['UpperArm'+s],bones['Forearm'+s],model.localToWorld(new T.Vector3(.471*k,1.201,.032)),1);
    aim(bones['Forearm'+s],bones['Hand'+s],model.localToWorld(new T.Vector3(.787*k,1.31,-.05)),1);
   }else if(prayer>.01||pose?.handTarget&&k===1){
    const f=prayer>.01?prayer:pose.gesture;
    const toHand=prayer>.01?parent.localToWorld(new T.Vector3(k*.028,1.304,.292)):pose.handTarget;
    const elbow=parent.localToWorld(new T.Vector3(.228*k,1.109,.179));
    aim(bones['UpperArm'+s],bones['Forearm'+s],elbow,f);
    aim(bones['Forearm'+s],bones['Hand'+s],toHand,f);
   }
  }
  const breeze=inspect.wind??wind;
  for(const section of ['Back','SideL','SideR','FrameL','FrameR']){
   for(let i=0;i<3;i++){
    const id=section+i,lock=bones[id],front=section.startsWith('Frame'),k=front?-.38:1;
    const flow=.044*breeze*sin(clock*2.7-i*.7)+.028*sway+.064*turn;
    lock.rotation.x=follow(id,k*(.038+.127*run+.06*walk+.033*bob+.067*breeze)+angle*.13,15-i*3,dt,.22);
    lock.rotation.z=follow(id+'z',flow*(front?.47:1),13-i*3,dt,.15);
    if(!i)lock.rotation.y=-gaze*.68;
   }
  }
  for(let i=0;i<8;i++){
   const b=bones['Pleat'+i],a=i*Math.PI/4;
   const lift=(ride?0:.013+.028*walk+.029*run+.014*breeze*sin(2*clock+a)+.016*bob);
   b.rotation.x=follow('d'+i,(ride?0:.082*run+.029*walk+.028*sway)-Math.cos(a)*lift,11,dt,.17);
   b.rotation.z=follow('e'+i,.052*turn+Math.sin(a)*lift+.013*sway,9,dt,.12);
  }
 }
 function dispose(){dead=true;if(model)release(model);light?.dispose();parent.remove(root);}
 load();return API;
}

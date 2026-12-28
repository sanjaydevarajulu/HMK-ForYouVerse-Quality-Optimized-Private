import {worlds} from './rules.js';
import {landscape} from './sakura-landscape.js';
import {river,bridge,stops,rail,mazeTrail} from './sakura-map.js';
export {stops,walkable,elevation} from './sakura-map.js';
const {sin,cos,hypot,PI}=Math;
export function valley(T,{scene,el,avatar,pet,camera,controls,go,snapshot,resume,capture,qa,sound,storage,trees,terrain}){
 const V=(...p)=>new T.Vector3(...p);
 const {blocks,clock,water,grass,sets,amount,boat,butterflies}=landscape(T,{scene,trees,controls});
 const sparks=new T.BufferGeometry();sparks.setAttribute('position',new T.BufferAttribute(new Float32Array(540),3));
 const festival=new T.Points(sparks,new T.PointsMaterial({color:0xffdb86,size:.14,transparent:true,opacity:.92,depthWrite:false}));
 festival.frustumCulled=false;festival.visible=false;scene.add(festival);
 const ui=document.createElement('div');ui.className='sakura-guide';el.append(ui);
 const panel=el.parentElement;
 let dismissed=-1,index=-1,action=false,age=0,angle=0,phase='',pose='',sensitivity=1,stored,preview=null,context;
 let stream=null,open=false,travel=false,lastProgress=-1,completed=0,bloom=0,pulse=0,secret=0,mode='idle',savedPhase='',wasEnabled;
 const count=worlds[0][2],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finds=new Set(['butterfly','cave'].filter(k=>storage?.getItem('valley-'+k)==='1'));
 const discovered=key=>finds.has(key);
 function discover(key){finds.add(key);try{storage?.setItem('valley-'+key,'1')}catch{/* session-only in restricted storage */}}
 function ambience(id){
  if(!context||!sound()||![0,1,5,7,9].includes(id))return;
  const n=context.sampleRate*2,buf=context.createBuffer(1,n,context.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<n;i++)samples[i]=Math.random()*2-1;
  const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  src.buffer=buf;src.loop=true;filter.type='lowpass';filter.frequency.value=id===5?1700:id===0?880:440;
  gain.gain.value=0;gain.gain.linearRampToValueAtTime(id===5?.049:.026,context.currentTime+.8);
  src.connect(filter).connect(gain).connect(context.destination);src.start();
  stream=()=>{gain.gain.setTargetAtTime(0,context.currentTime,.09);src.stop(context.currentTime+.5);stream=null}
 }
 function chime(n){
  if(!sound()||!window.AudioContext)return;
  try{
   context??=new AudioContext();context.resume();
   for(let i=0;i<4;i++){
    const osc=context.createOscillator(),g=context.createGain(),t=context.currentTime+i*.14;
    osc.frequency.value=(294+n*14)*[1,1.25,1.5,2][i];g.gain.setValueAtTime(.023,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.15);
    osc.connect(g).connect(context.destination);osc.start(t);osc.stop(t+1.2);
   }
  }catch{}
 }
 const xy=()=>stops[index]||[];
 function clear(){ui.replaceChildren();panel.classList.toggle('valley-focus',open||action||travel);ui.classList.toggle('wide',open)}
 function button(label,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;ui.append(b);return b
 }
 function title(text){const s=document.createElement('strong');s.textContent=text;ui.append(s);return s}
 function finish(){
  stream?.();
  if(stored){camera.fov=stored.fov;camera.updateProjectionMatrix();resume(stored);controls.enabled=wasEnabled;stored=null;phase=savedPhase}
  pose='';if(index===7)sets.flies[0].scale.y=1;dismissed=index;index=-1;age=0;action=open=travel=false;mode='idle';clear();
  button('✧  Explore',menu)
 }
 function lights(){
  for(const [i,p] of ['morning','afternoon','evening','night','auto'].entries())button(['Dawn','Day','Sunset','Night','Reset light'][i],()=>phase=p==='auto'?'':p)
 }
 function menu(){
  open=true;clear();title((preview===null?'Sakura Valley':'Growth preview')+'  ·  '+(preview??completed)+' / '+count);
  stops.forEach(([name,x,z],i)=>button(name,()=>{
   if(!go(x,z)){title('Path unavailable. Try from the stage.');return}
   index=i;open=false;travel=true;clear();title('Walking to '+name);button('Cancel',()=>{go(avatar.position.x,avatar.position.z);finish()})
  }));
  button('Princess photo',()=>start('photo'));button('Village tour',()=>start('tour'));lights();
  if(qa)button('11:11 preview',()=>{finish();chime(6);
   const star=document.createElement('div');star.className='shooting-star-overlay '+(phase==='night'?'night':'day');
   star.append(document.createElement('i'));el.append(star);setTimeout(()=>star.remove(),7500)
  });
  if(qa)button('Preview growth',()=>{preview=preview===null?3:preview>=count?null:Math.min(count,preview+3);menu()});
  const gyro=button('Gyro ×'+sensitivity,()=>{sensitivity=sensitivity===1?.5:sensitivity===.5?1.5:1;gyro.textContent='Gyro ×'+sensitivity});
  button('Close',finish)
 }
 function arrive(){
  travel=false;clear();title(xy()[0]);button(xy()[3],()=>start('visit'));button('Back',finish)
 }
 function start(kind){
  mode=kind;action=true;open=false;age=angle=0;stored=snapshot();stored.fov=camera.fov;savedPhase=phase;wasEnabled=controls.enabled;
  controls.enabled=kind==='photo';clear();chime(index+1);
  if(kind==='photo'){
   avatar.rotation.y=Math.atan2(camera.position.x-avatar.position.x,camera.position.z-avatar.position.z);
   const hide=button('Hide HUD',()=>{for(const b of ui.children)b.hidden=b!==hide&&!b.hidden;hide.textContent=hide.textContent==='Hide HUD'?'Show HUD':'Hide HUD'});
   for(const p of ['WISH','CELEBRATE','AUTO'])button(p.toLowerCase(),()=>pose=p);
   button('Turn',()=>avatar.rotation.y+=PI/4);lights()
  }else if(kind==='tour')title('A walk through Sakura Valley');
  else{
   ambience(index);title(xy()[0]);if(index===0)button('Change view',()=>angle=(angle+1)%3);
   if(index===1)phase='night';
   if(index===9)phase='evening';
   if(index===7)phase='night';
   if(index===8)bloom=1;
   if(index===10&&!go(-29,-5.5,mazeTrail)){finish();return}
  }
  button('Save photo',capture);button(kind==='tour'?'Skip':index===0?'Exit ride':'Exit',finish);
 }
 finish();
 const boatAt=x=>{boat.position.set(x,.1+.024*sin(clock.value*2),river(x));boat.rotation.y=Math.atan2(1,.3*cos(.24*x))};
 const eye=V(),aim=V();
 function view(x,y,z,u,v,w,dt){
  const f=1-Math.exp(-dt*(reduced?9:4));
  const fov=stored.fov+(index===2?9:0)+Math.min(28,Math.max(0,(1-camera.aspect)*45));
  if(Math.abs(camera.fov-fov)>.01){camera.fov+=(fov-camera.fov)*f;camera.updateProjectionMatrix()}
  camera.position.lerp(eye.set(x,y,z),f);controls.target.lerp(aim.set(u,v,w),f);camera.lookAt(controls.target)
 }
 function tick(dt,time,light,done,busy,moving,quality){
  if(!sound())stream?.();
  const t=time*.001;clock.value=t;water.uniforms.time.value=t;
  water.uniforms.night.value=+(light==='night');water.uniforms.dusk.value=+(light==='evening');
  grass.color.copy(terrain.color);
  completed=preview??Array.from({length:count},(_,i)=>done?.[i+1]).filter(Boolean).length;
  if(completed!==lastProgress){
   if(lastProgress>=0&&completed===count){pulse=8;chime(12)}
   lastProgress=completed;
   amount('finale',completed===count?1:0);amount('garden',.16+.84*completed/count);amount('jewels',completed>=7?completed/count:.23);
   amount('lotus',completed>=10?1:0);amount('festival',completed>=13?completed/count:0);
   amount('bank',completed>=4?1:.36);
  }
  pulse=Math.max(0,pulse-dt);
  for(const m of sets.lamps)m.material.color.setScalar((light==='night'?1.35:.73)+.13*sin(t*2)+pulse*.07);
  const a=avatar.position;
  festival.visible=!reduced&&completed===count&&(pulse>0||index===2&&action);
  if(festival.visible){
   const vertices=festival.geometry.attributes.position;
   for(let i=0;i<vertices.count;i++){
    const group=i%3,life=(age+t*.16+group*.71)%2,u=i*2.4,r=3.4*(1-Math.exp(-life*3));
    vertices.setXYZ(i,(group-1)*8+r*cos(u),13+group+r*sin(u)-life*life*1.6,-33+sin(i*.12)*r);
   }
   vertices.needsUpdate=true;
  }
  const near=hypot(a.x+20,a.z-19)<3.5;
  bloom=Math.max(0,Math.min(1,bloom+dt*(near?1.45:-.48)));
  amount('bloom',bloom);amount('hidden',discovered('butterfly')?1:secret);
  amount('flies',light==='night'?(quality==='low'?.58:1):0);
  butterflies.forEach((g,i)=>{
   const j=i*.34+t*(.48+i*.012),f=i?0:secret;
   g.position.set(-26+cos(j)*(i?2.9:1)*(1-f)-2.1*f,1.34+sin(j*2)*.44,-9+sin(j)*2*(1-f)-1.8*f);
   if(i>10&&near)g.position.add(V(6,0,28));
   g.children.forEach((w,k)=>w.rotation.z=(k?1:-1)*sin(t*11+i)*.96);
  });
  if(busy){if(index>=0||open||action)finish();ui.hidden=true;return}
  ui.hidden=false;
  if(!action||index!==0)boatAt(-5);
  if(travel&&!moving){
   if(hypot(a.x-xy()[1],a.z-xy()[2])<1.1)arrive();else finish();
  }else if(index>=0&&!action&&!travel&&moving)finish();
  if(!action&&index<0&&!open&&!moving){
   const k=stops.findIndex(([,u,v])=>hypot(a.x-u,a.z-v)<1.05);
   if(k>=0&&k!==dismissed){index=k;arrive()}
   if(k<0)dismissed=-1;
  }
  if(!action)return;
  age+=dt;
  if(mode==='photo')return;
  if(mode==='tour'){
   if(age>=60){finish();return}
   const p=rail(age);
   view(...p,dt);return
  }
  const [,x,z]=xy(),rot=reduced?0:age*.28;
  if(index===0){
   if(age>=26){finish();return}
   const f=Math.min(1,age/1.6,(26-age)/1.6),q=Math.max(0,Math.min(1,(age-1.6)/22.8));
   const u=-5+23*sin(q*2*PI)*sin(q*PI);
   boatAt(u);a.copy(stored.position).lerp(boat.position,f);a.y+=.64*f;avatar.rotation.y=boat.rotation.y;
   pose=f>.5?'SIT':'';pet.position.copy(stored.position);
   // Approach arches at water level along the channel rather than looking through the deck.
   const tunnel=Math.min(1,Math.max(0,(9-bridge(u))/5)),side=[1,-1,1][angle];
   const cx=u+side*(tunnel*4.8+(1-tunnel)*(angle===2?0:4));
   view(cx,3.24-1.73*tunnel,river(cx)+(1-tunnel)*(angle===2?6:3.7),u,1.19,a.z,dt);
  }else if(index===1||index===9){
   pose='SIT';a.set(x,.735,z);avatar.rotation.y=PI;
   view(x+2.25*cos(rot*.4),2.8,z+3.7,x,1.12,z-2.7,dt);
  }else if(index===2){
   view(20*sin(rot*.43-.37),10.4,-29+22*cos(rot*.43-.37),0,6.6,-29,dt)
  }else if(index===3){
   secret=Math.min(1,age/5);a.set(x-1.6*secret,.13,z-1.15*secret);avatar.rotation.y=-2.4;
   if(secret===1&&!discovered('butterfly')){discover('butterfly');title('Golden blossom discovered');chime(9)}
   view(x+3,3,z+4,x-1.1,.98,z-1,dt)
  }else if(index===4){view(37,8.5,1.5,16,1.3,0,dt)}
  else if(index===5){
   a.z=z-3*Math.min(1,age/3);avatar.rotation.y=PI;
   if(age>3&&!discovered('cave')){discover('cave');title('Moonstone discovered');chime(10)}
   view(23.68,1.86,-19.12,22.82,1.12,-23.4,dt)
  }else if(index===10){
   view(-29,14,5,-29,.3,0,dt);if(!moving&&age>.4){
    stored.eye.add(a).sub(stored.position);stored.target.add(a).sub(stored.position);stored.position.copy(a);
    finish()
   }
  }
  else if(index===6){view(10+2*sin(rot),7.6,-19.8,10,8,-46,dt)}
  else{
   if(index===7)sets.flies[0].scale.y=.87+.15*sin(age*2);
   view(x+5*sin(rot),3.6,z+5*cos(rot),x,.91,z,dt);
  }
 }
 return {blocks,tick,chime,get sensitivity(){return sensitivity},get blockStick(){return travel||open||action},get phase(){return phase},get pose(){return action&&index===3&&age<5?'WALK':action&&index===5&&age<3?'WALK':pose},get locked(){return action},get manual(){return action&&mode!=='photo'},cancel:finish,
  dispose(){ui.remove();panel.classList.remove('valley-focus');context?.close()}}
}

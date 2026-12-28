(function(){
 let key;
 async function post(data){
  const res=await fetch('/_rehearse',{method:'POST',body:JSON.stringify(data),cache:'no-store'});
  if(!res.ok)throw Error('Private session unavailable');
  return res.json();
 }
 globalThis.localAtelier={uid:'local-qa-saran-v1',async login(user,password){
  try{key=(await post({user,password})).key;return !!key;}catch{return false;}
 },prompt:(choice,n)=>post({choice,n,key})};
})();

// Present only in tools/local.py, never shipped in public.
localAtelier.attach=(gate,world)=>{
 const panel=document.createElement('details');
 panel.style='position:fixed;top:6px;left:6px;z-index:2147483646;color:#fff3db;background:#281a38eb;border-radius:10px;max-width:min(90vw,350px);max-height:86vh;overflow:auto;padding:7px;font:13px system-ui';
 panel.innerHTML='<summary>Atelier</summary><div></div><pre style="white-space:pre-wrap"></pre>';
 document.body.append(panel);
 const body=panel.querySelector('div'),stats=panel.querySelector('pre');
 const input=(kind,settings,fn)=>{
  const el=document.createElement(kind);Object.assign(el,settings);el.style='font-size:12px;color:#fff5d8;background:#5f3b68;border:none;border-radius:6px;padding:5px;margin:2px';
  el.addEventListener(kind==='button'?'click':'input',()=>fn(el.value));body.append(el);return el;
 };
 function choice(label,options,fn){
  body.append(document.createElement('br'),label);
  const s=input('select',{},fn);for(const item of options)s.add(new Option(item,item));return s;
 }
 const btn=(textContent,fn)=>input('button',{textContent},fn);
 let was,slider,v;
 const apply=()=>world.inspect(v);
 function update(){
  if(!panel.open)return;
  if(was!==gate.active){
   body.replaceChildren();was=gate.active;
   if(was){
    btn('Play / resume',()=>gate.paused=false);btn('Pause',()=>{if(gate.ready)gate.paused=true;});
    btn('Restart',()=>{gate.seek(0);gate.paused=false;});body.append(document.createElement('br'));
    slider=input('input',{type:'range',min:0,max:60,step:.05},value=>gate.seek(+value));slider.style.width='95%';
    for(let n=0;n<=60;n+=5)btn(n+'s',()=>gate.seek(n));
   }else{
    v={height:.92,distance:3.16,light:'afternoon',pose:'AUTO',yaw:0,pitch:.05,wind:.28};
    const angles={'Front':0,'Left':-1.57,'Right':1.57,'Rear':3.14,'Three-quarter':.62};
    for(const [label,yaw] of Object.entries(angles))btn(label,()=>{v.yaw=yaw;v.turn=false;apply();});
    const crops={'Full body':[.92,3.16],'Face':[1.59,.637],'Eyes':[1.6,.302],'Nose':[1.565,.244],'Hair':[1.38,1.26],'Dress':[.688,2.17]};
    for(const [label,[height,distance]] of Object.entries(crops))btn(label,()=>{Object.assign(v,{height,distance});apply();});
    choice('Motion ',['AUTO','IDLE','WALK','RUN','TURN','HAPPY','SURPRISED','SAD','BLINK','WISH','SWING','CELEBRATE'],pose=>{v.pose=pose;apply();});
    choice('Lighting ',['afternoon','morning','evening','night'],light=>{v.light=light;apply();});
    for(const [id,min,max] of [['yaw',-3.142,3.142],['pitch',-.44,.6],['height',0,2],['distance',.23,6],['wind',0,2]]){
     body.append(document.createElement('br'),id+' ');input('input',{type:'range',min,max,step:.005,value:v[id]},s=>{v[id]=+s;apply();});
    }
    body.append(document.createElement('br'));
    btn('Rotate 360°',()=>{v.turn=!v.turn;apply();});btn('Flash light',()=>{v.flash=!v.flash;apply();});
    btn('Back to game',()=>{world.inspect(null);panel.open=false;was=null;});
   }
  }
  const m=gate.telemetry,coords=v=>v?.toArray().map(a=>a.toFixed(2)).join(', ');
  if(gate.active&&slider)slider.value=gate.t;
  stats.textContent=gate.active?[gate.phase+'  '+gate.t.toFixed(2)+'s',m?.active||'Sky / travel', 'Eye '+coords(m?.position),'Look '+coords(m?.target),'Guide '+coords(m?.guide),'FOV '+m?.fov?.toFixed(1)+'  FPS '+m?.fps?.toFixed(1),'FX points '+(m?.count??'–')+'  '+(m?.quality||'')].join('\n'):'Private character preview';
 }
 const id=setInterval(update,150);panel.addEventListener('toggle',update);
 return ()=>{clearInterval(id);panel.remove();};
};

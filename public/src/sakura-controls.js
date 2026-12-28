import {groundStep} from './camera-motion.js';
// Keep the stick's pointer independent of OrbitControls on the sibling canvas.
export function walkingStick(el,controls,nav,avatar,follow){
 const pad=document.createElement('button'),knob=document.createElement('i');
 pad.type='button';pad.className='valley-stick';pad.setAttribute('aria-label','Drag to walk');pad.append(knob);el.append(pad);
 let id=null,right=0,forward=0,dx=0,dz=0;
 function read(e){
  if(e.pointerId!==id)return;
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const factor=Math.max(28,Math.hypot(x,y));
  right=x/factor;forward=-y/factor;knob.style.transform='translate('+right*26+'px,'+(-forward*26)+'px)';
 }
 function reset(){id=null;right=forward=0;knob.style.transform='none'}
 pad.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;pad.setPointerCapture(id);follow();read(e)};
 pad.onpointermove=read;
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===id)reset()};
 window.addEventListener('blur',reset);
 return {step(dt,enabled){
   pad.hidden=!enabled;
   if(!enabled){reset();dx=dz=0;return false}
   const v=groundStep(controls.getAzimuthalAngle(),right,forward,4.6),f=1-Math.exp(-dt*14);
   dx+=(v.x-dx)*f;dz+=(v.z-dz)*f;
   if(Math.hypot(dx,dz)<.12)return false;
   const p=avatar.position;
   for(const [x,z] of [[dx,dz],[dx,0],[0,dz]]){
    if(Math.hypot(x,z)<.1)continue;
    const q={x:p.x+x*dt,z:p.z+z*dt};
    if(!nav.manualStep(p,q))continue;
    p.x=q.x;p.z=q.z;avatar.rotation.y=Math.atan2(x,z);return true;
   }
   return false
  },dispose(){window.removeEventListener('blur',reset);pad.remove()}};
}

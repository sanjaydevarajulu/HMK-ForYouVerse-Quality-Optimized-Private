import {groundStep} from './camera-motion.js'
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])
export function walkingStick(el,controls,nav,avatar,follow){
 const pad=document.createElement('button'),knob=document.createElement('i'),held=new Set()
 pad.hidden=true;pad.type='button';pad.className='valley-stick';pad.setAttribute('aria-label','Drag to walk');pad.append(knob);el.append(pad)
 let id=null,right=0,forward=0,dx=0,dz=0,enabled=false,rect
 function read(e){
  if(e.pointerId!==id)return
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  const length=Math.hypot(x,y),factor=Math.min(1,Math.max(0,(length-3)/25))/Math.max(1,length)
  right=x*factor;forward=-y*factor
  knob.style.transform='translate('+right*26+'px,'+(-forward*26)+'px)'
 }
 function release(){id=null;right=forward=0;knob.style.transform='none'}
 function reset(){release();held.clear();dx=dz=0}
 pad.onpointerdown=e=>{
  if(id!==null||!enabled)return
  e.stopPropagation();id=e.pointerId;rect=pad.getBoundingClientRect();pad.setPointerCapture(id);follow();read(e)
 }
 pad.onpointermove=read
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===id)release()}
 function down(e){
  if(!enabled||!keys.has(e.code)||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]'))return
  e.preventDefault()
  if(!held.size&&!e.repeat)follow()
  if(!e.repeat)held.add(e.code)
 }
 const up=e=>held.delete(e.code)
 const lifecycle=new AbortController()
 for(const [event,listener] of Object.entries({keydown:down,keyup:up,blur:reset,resize:reset}))window.addEventListener(event,listener,{signal:lifecycle.signal})
 const q={x:0,z:0}
 const axis=(a,b)=>Number(held.has(a)||held.has(b))
 return {reset,step(dt,allow){
  if(allow!==enabled){enabled=allow;pad.hidden=!allow;if(!allow)reset()}
  if(!allow)return false
  const x=right+axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')
  const z=forward+axis('KeyW','ArrowUp')-axis('KeyS','ArrowDown')
  const len=Math.hypot(x,z)
  if(!len&&!dx&&!dz)return false
  const v=groundStep(controls.getAzimuthalAngle(),x,z,4.6/Math.max(1,len))
  const p=avatar.position
  let moved=false
  // Short collision steps preserve stopping distance on slow frames.
  for(let remaining=Math.min(.1,dt);remaining>1e-6;){
   const step=Math.min(1/60,remaining),f=-Math.expm1(-step*(len?17:24));remaining-=step
   dx+=(v.x-dx)*f;dz+=(v.z-dz)*f
   if(Math.hypot(dx,dz)<.075){if(!len)dx=dz=0;continue}
   for(let i=0;i<3;i++){
    const a=i===2?0:dx,b=i===1?0:dz
    if(Math.hypot(a,b)<.075)continue
    q.x=p.x+a*step;q.z=p.z+b*step
    if(!nav.manualStep(p,q))continue
    p.x=q.x;p.z=q.z
    const diff=Math.atan2(a,b)-avatar.rotation.y
    avatar.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(-Math.expm1(-step*19))
    avatar.rotation.y=Math.atan2(Math.sin(avatar.rotation.y),Math.cos(avatar.rotation.y))
    moved=true;break
   }
  }
  return moved
 },dispose(){lifecycle.abort();reset();pad.remove()}}
}

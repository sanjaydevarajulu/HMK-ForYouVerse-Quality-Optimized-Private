// Cherry-only celestial framing. Camera orientation changes never affect world lighting.
export const MOON_DEPTH=166;
const candidates=[[.72,.73],[-.72,.73],[.48,.76],[-.48,.76],[0,.76],[.76,.42],[-.76,.42],[.76,-.38],[-.76,-.38]];
// Conservative elliptical island footprint: test the full vertical envelope.
// Ray is parameterized in camera depth, not normalized distance.
export function rayClearsIsland(origin,direction,{rx=27,rz=25,bottom=-5,top=8}={}){
 const a=(direction.x/rx)**2+(direction.z/rz)**2;
 const b=2*(origin.x*direction.x/rx**2+origin.z*direction.z/rz**2);
 const c=(origin.x/rx)**2+(origin.z/rz)**2-1;
 let lo=0,hi=MOON_DEPTH;
 if(a<1e-12){if(c>0)return true;}else{const disc=b*b-4*a*c;if(disc<0)return true;const root=Math.sqrt(disc);lo=Math.max(lo,(-b-root)/(2*a));hi=Math.min(hi,(-b+root)/(2*a));}
 if(Math.abs(direction.y)<1e-12){if(origin.y<bottom||origin.y>top)return true;}else{const p=(bottom-origin.y)/direction.y,q=(top-origin.y)/direction.y;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));}
 return hi<lo;
}
export function moonFrame(origin,ray,aspect,fov){
 const half=Math.tan(fov*Math.PI/360), radiusNdc=.055/half;
 // Avoid clipping on portrait screens. Include halo clearance in the test.
 const marginX=Math.min(.48,radiusNdc/Math.max(.2,aspect)),marginY=radiusNdc;
 for(const [x,y] of candidates){const nx=Math.sign(x)*Math.min(Math.abs(x),1-marginX-.025),ny=Math.min(y,1-marginY-.025);
  if([[0,0],[-marginX,0],[marginX,0],[0,-marginY],[0,marginY]].every(([dx,dy])=>rayClearsIsland(origin,ray(nx+dx,ny+dy))))return {x:nx,y:ny,clear:true};
 }
 // Fully occupied view: preserve real occlusion instead of painting the moon over the village.
 return {x:Math.max(0,1-marginX-.05),y:1-marginY-.05,clear:false};
}
export function updateNightMoon(T,camera,moon){
 camera.updateMatrixWorld();
 const forward=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion),right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
 const half=Math.tan(camera.fov*Math.PI/360),ray=(x,y)=>forward.clone().addScaledVector(right,x*half*camera.aspect).addScaledVector(up,y*half);
 const frame=moonFrame(camera.position,ray,camera.aspect,camera.fov);
 // Keep the original moon's angular diameter (6.1 at distance 80).
 moon.position.copy(camera.position).addScaledVector(ray(frame.x,frame.y),MOON_DEPTH);
 const diameter=6.1*MOON_DEPTH/80;moon.scale.set(diameter,diameter,1);
 // The bounding envelope is deliberately conservative. If no full-clear
 // candidate exists, render the preferred position and let actual scene depth
 // decide visibility; never hide a moon just because the coarse test failed.
 moon.visible=true;
 return frame;
}

// Ground navigation for free exploration. Pure functions, no rendering dependency.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createNavigator({radius,inside,obstacles,spacing=.55}){
 const n=Math.ceil(radius/spacing),w=n*2+1,total=w*w,valid=new Uint8Array(total),points=Array.from({length:total},(_,i)=>({x:(i%w-n)*spacing,z:(Math.floor(i/w)-n)*spacing}));
 const clear=p=>inside(p.x,p.z)&&obstacles.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>=o.r);
 for(let i=0;i<total;i++)valid[i]=clear(points[i]);
 function segment(a,b){const count=Math.max(1,Math.ceil(distance(a,b)/(.24*spacing)));for(let i=0;i<=count;i++){const f=i/count;if(!clear({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}))return false;}return true;}
 function closest(p,allowEscape=false){let best=-1,d=Infinity;for(let i=0;i<total;i++){if(!valid[i])continue;const delta=distance(p,points[i]);if(delta>=d)continue;if(!allowEscape&&!segment(p,points[i]))continue;d=delta;best=i;}return best;}
 function plan(from,to){
  if(!Number.isFinite(from.x+from.z+to.x+to.z))return null;
  if(clear(from)&&clear(to)&&segment(from,to))return [to];
  const start=closest(from,!clear(from)), goal=closest(to,!clear(to));if(start<0||goal<0)return null;
  const scores=new Float64Array(total).fill(Infinity),prev=new Int32Array(total).fill(-1),closed=new Uint8Array(total),open=[start];scores[start]=0;
  const heuristic=i=>distance(points[i],points[goal]);
  while(open.length){let bi=0;for(let j=1;j<open.length;j++)if(scores[open[j]]+heuristic(open[j])<scores[open[bi]]+heuristic(open[bi]))bi=j;const cur=open.splice(bi,1)[0];if(closed[cur])continue;if(cur===goal)break;closed[cur]=1;const x=cur%w,z=Math.floor(cur/w);
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=w||zz>=w)continue;const next=zz*w+xx;if(!valid[next]||closed[next])continue;if(dx&&dz&&(!valid[z*w+xx]||!valid[zz*w+x]))continue;if(!segment(points[cur],points[next]))continue;const g=scores[cur]+Math.hypot(dx,dz)*spacing;if(g>=scores[next])continue;scores[next]=g;prev[next]=cur;open.push(next);}
  }
  if(start!==goal&&prev[goal]<0)return null;
  const path=[];for(let i=goal;i!==-1;i=prev[i]){path.push(points[i]);if(i===start)break;}path.reverse();if(clear(to)&&segment(path.at(-1),to))path.push(to);
  // Remove grid zigzags without cutting through obstacles.
  const simplified=[];let anchor=from,index=0;while(index<path.length){let best=index;for(let j=path.length-1;j>index;j--)if(segment(anchor,path[j])){best=j;break;}simplified.push(path[best]);anchor=path[best];index=best+1;}return simplified;
 }
 // Authored checkpoint offsets can be inside a landmark's conservative footprint.
 // A short manual step may leave an overlap, but never deepen it or enter a new one.
 function manualStep(a,b){
  if(clear(a))return segment(a,b);
  if(distance(a,b)>.47||!inside(b.x,b.z))return false;
  return obstacles.every(o=>{
   const before=distance(a,o);
   return before<o.r ? distance(b,o)>before : distance(b,o)>=o.r;
  });
 }
 return {plan,clear,segment,manualStep};
}
export function moveAlong(position,path,budget){let moved=false;while(path.length&&budget>0){const p=path[0],dx=p.x-position.x,dz=p.z-position.z,d=Math.hypot(dx,dz);if(d<1e-6){path.shift();continue;}const step=Math.min(d,budget);position.x+=dx/d*step;position.z+=dz/d*step;budget-=step;moved=true;if(step>=d-1e-6)path.shift();}return moved;}

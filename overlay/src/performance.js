// Frame budget is sampled only in ordinary gameplay. Use two slow or four fast
// windows and an independent cooldown to avoid oscillation at a tier boundary.
export function frameBudget(){
 let seconds=0,frames=0,slow=0,fast=0,hold=0
 return (tier,dt,blocked=false)=>{
  if(blocked||!Number.isFinite(dt)||dt<=0){seconds=frames=slow=fast=0;return tier}
  hold=Math.max(0,hold-dt);seconds+=Math.min(.5,dt);frames++
  if(seconds<2||frames<5)return tier
  const ms=1000*seconds/frames
  seconds=frames=0
  slow=ms>37?slow+1:0;fast=ms<18?fast+1:0
  if(hold)return tier
  const lowMemory=(navigator.deviceMemory||8)<=4
  const next=slow>=2?(tier==='high'?'medium':'low'):fast>=4&&!lowMemory?(tier==='low'?'medium':'high'):tier
  if(next!==tier){hold=10;slow=fast=0}
  return next
 }
}
export function resolution(tier,w,h,maxTexture){
 const budget={low:1150000,medium:2350000,high:5100000}[tier]
 return Math.min(devicePixelRatio||1,{low:1.2,medium:1.6,high:2}[tier],maxTexture/Math.max(1,w,h),Math.sqrt(budget/Math.max(1,w*h)))
}
// Spatially group only stationary, unparented instance fields. Never rewrite a
// moving object, collision shape, shadow caster, picking ID or animation target.
export function cluster(T,scene,mesh){
 if(mesh.count<64||mesh.castShadow||mesh.parent!==scene)return
 const bins=new Map(),m=new T.Matrix4(),color=new T.Color()
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m)
  const k=Math.floor(m.elements[12]/10)+':'+Math.floor(m.elements[14]/10)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(i)
 }
 if(bins.size<2)return
 scene.remove(mesh)
 for(const ids of bins.values()){
  const group=new T.InstancedMesh(mesh.geometry,mesh.material,ids.length)
  group.receiveShadow=mesh.receiveShadow
  ids.forEach((id,i)=>{
   mesh.getMatrixAt(id,m);group.setMatrixAt(i,m)
   if(mesh.instanceColor){mesh.getColorAt(id,color);group.setColorAt(i,color)}
  })
  group.computeBoundingSphere()
  scene.add(group)
 }
 mesh.dispose()
}
// Collapse repeated opaque static parts inside a decoration, preserving transforms.
export function batchParts(T,parent){
 const buckets=new Map()
 for(const part of parent.children){
  if(!part.isMesh||part.isInstancedMesh||!part.visible||part.children.length||part.material.transparent||part.material.map||part.userData.level)continue
  const key=part.geometry.uuid+':'+part.material.uuid
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(part)
 }
 for(const list of buckets.values()){
  if(list.length<3)continue
  const first=list[0],batch=new T.InstancedMesh(first.geometry,first.material,list.length)
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow
  list.forEach((part,i)=>{part.updateMatrix();batch.setMatrixAt(i,part.matrix);parent.remove(part)})
  parent.add(batch)
 }
}

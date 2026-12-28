// Continuous, frame-rate-independent sparrow flight. No perch or day/night gate.
const TAU=Math.PI*2;
export const BIRD_COUNT=6;
export function birdFlight(seconds,i,obstacles=[]){
 const a=seconds*(.24+i*.014)+i*TAU/BIRD_COUNT, r=7.5+(i%3)*2.1, rz=r*.83;
 const offset=i*2.399963, cx=Math.cos(offset)*3.0, cz=Math.sin(offset)*2.8;
 const x=cx+r*Math.cos(a)+.65*Math.cos(2*a+offset), z=cz+rz*Math.sin(a)+.55*Math.sin(2*a+offset);
 const vx=-r*Math.sin(a)-1.3*Math.sin(2*a+offset), vz=rz*Math.cos(a)+1.1*Math.cos(2*a+offset);
 // Smooth canopy clearance, independent of visibility/camera occlusion.
 let y=3.65+(i%3)*.58+.32*Math.sin(2*a+offset)+.16*Math.sin(3*a);
 for(const o of obstacles){const d=Math.hypot(x-o.x,z-o.z), u=Math.max(0,Math.min(1,1-(d-o.radius)/2.5));const lift=u*u*(3-2*u);y=Math.max(y,y+(Math.max(0,o.top+.55-y))*lift);}
 return {x,y,z,yaw:Math.atan2(vx,vz),bank:.13+.16*Math.sin(a+offset),a};
}
export function birdWingPose(seconds,i){const p=seconds*TAU*(3.4+i*.15)+i*1.71;const f=Math.sin(p);return {root:.12+.73*f,tip:.10+.32*Math.sin(p-.65),bob:.035*Math.sin(2*p),pitch:.055*Math.cos(p)};}

// Each bird is five vertex-coloured meshes (body + two articulated wings).
// Shared geometry/material: no per-frame allocations of GPU resources.
export function makeBirds(T,scene,trees){
 const bodyParts=[],innerParts=[],outerParts=[];
 const sphere=new T.SphereGeometry(1,12,8),small=new T.SphereGeometry(1,8,6),cone=new T.ConeGeometry(1,1,10);
 function part(list,geo,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
   const obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(rx,ry,rz);obj.updateMatrix();
   const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(obj.matrix);
   list.push({g,color:new T.Color(color)});
 }
 const ell=(list,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>part(list,sphere,c,x,y,z,sx,sy,sz,rx,ry,rz);
 ell(bodyParts,0x815744,0,0,0,.122,.137,.229,-.16);
 ell(bodyParts,0xe3c7a5,0,-.047,.075,.111,.108,.167,-.2);
 ell(bodyParts,0x97715d,0,.097,.154,.100,.102,.108);
 ell(bodyParts,0xe9d7ba,0,.070,.192,.089,.080,.077);
 ell(bodyParts,0x805745,0,.153,.139,.094,.047,.098);
 part(bodyParts,cone,0xd6a052,0,.076,.270,.032,.083,.029,Math.PI/2);
 for(const side of [-1,1]){
   ell(bodyParts,0x4b352e,side*.078,.112,.190,.034,.038,.035);
   part(bodyParts,small,0x19171b,side*.103,.114,.195,.018,.021,.019);
   part(bodyParts,small,0xfff3df,side*.115,.121,.204,.005,.006,.006);
   // Splayed tail feathers, tucked feet.
   for(let j=0;j<3;j++)ell(bodyParts,j===1?0x654438:0x49382f,side*(.021+j*.023),-.026,-.254-j*.012,.027,.021,.13,.13,side*(.09+j*.13));
   ell(bodyParts,0xb17e50,side*.043,-.111,-.013,.025,.021,.051);
 }
 // Right wing templates: tapered shoulder coverts and separate rounded primaries.
 ell(innerParts,0x79513e,.113,0,-.025,.145,.033,.113,0,.14);
 ell(innerParts,0xa17c5b,.075,.023,.025,.107,.022,.071,0,-.22);
 for(let j=0;j<4;j++)ell(innerParts,j%2?0x684537:0x79523f,.065+j*.046,-.004,-.069,.068,.018,.102,0,-.30);
 for(let j=0;j<5;j++)ell(outerParts,j%2?0x694638:0x50392f,.075+j*.035,0,-.029-j*.019,.103-j*.008,.018,.043,0,.24+j*.10);
 ell(outerParts,0x976e51,.077,.011,.009,.104,.021,.067,0,.35);
 function combine(parts,mirror=1){const p=[],n=[],c=[];for(const {g,color} of parts){const pos=g.attributes.position.array,normal=g.attributes.normal.array;for(let k=0;k<pos.length;k+=9){const order=mirror===1?[0,3,6]:[0,6,3];for(const j of order){const v=k+j;p.push(pos[v]*mirror,pos[v+1],pos[v+2]);n.push(normal[v]*mirror,normal[v+1],normal[v+2]);c.push(color.r,color.g,color.b);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g;}
 const bodyGeo=combine(bodyParts),inner=[combine(innerParts,-1),combine(innerParts)],outer=[combine(outerParts,-1),combine(outerParts)];
 for(const {g} of [...bodyParts,...innerParts,...outerParts])g.dispose();sphere.dispose();small.dispose();cone.dispose();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,emissive:0xffffff,emissiveIntensity:.035});
 const birds=[],obstacles=trees.map(tree=>{const p=tree.getWorldPosition(new T.Vector3()),d=tree.userData.serialDimensions||{w:3.8,h:4.2,d:3.6};const scale=tree.getWorldScale(new T.Vector3());return {x:p.x,z:p.z,top:p.y+d.h*scale.y,radius:Math.max(d.w*scale.x,d.d*scale.z)*.52};});
 for(let i=0;i<BIRD_COUNT;i++){
   const g=new T.Group();g.name='Continuously flying sparrow '+(i+1);g.rotation.order='YXZ';g.scale.setScalar(1.24+(i%3)*.09);g.add(new T.Mesh(bodyGeo,material));scene.add(g);
   const wings=[-1,1].map((sign,j)=>{const root=new T.Group();root.position.set(sign*.087,.018,.020);root.add(new T.Mesh(inner[j],material));const tip=new T.Group();tip.position.set(sign*.221,0,-.024);tip.add(new T.Mesh(outer[j],material));root.add(tip);g.add(root);return {root,tip,sign};});
   birds.push({g,wings,i});
 }
 function update(t,night){const s=t*.001;material.emissiveIntensity=night?.10:.035;for(const {g,wings,i} of birds){const p=birdFlight(s,i,obstacles),w=birdWingPose(s,i),ahead=birdFlight(s+.04,i,obstacles);g.position.set(p.x,p.y+w.bob,p.z);g.rotation.set(-Math.atan2(ahead.y-p.y,Math.hypot(ahead.x-p.x,ahead.z-p.z))*.55+w.pitch,p.yaw,p.bank);for(const {root,tip,sign} of wings){root.rotation.z=sign*w.root;tip.rotation.z=sign*w.tip;}}}
 update(0,false);return {update};
}

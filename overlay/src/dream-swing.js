// Cherry Blossom's Dream Swing: real 3D geometry, with a single pendulum pivot.
export const SWING_SECONDS=16;
export function swingAngle(elapsed,duration=SWING_SECONDS){
 const t=Math.max(0,Math.min(duration,elapsed));
 const envelope=Math.min(1,t/1.2,(duration-t)/1.4);
 return Math.sin(t*Math.PI*2/3.15)*.34*(envelope*envelope*(3-2*envelope));
}
export function buildDreamSwing(T,g,api){
 const {box,cyl,ball,mesh,mat}=api;
 const gold=0xdcb06c,ivory=0xffeddf,rose=0xe995bd,pink=0xffc5dc;
 const ring=mesh('Torus',[2.46,.045,8,48],gold,0,.15,0,g,.18);ring.rotation.x=Math.PI/2;
 cyl(0,.065,0,2.50,2.50,.13,0xf3d9ca,g,48);
 cyl(0,.14,0,2.32,2.32,.04,0xffeadc,g,48);
 // Curved gold arch, ivory columns, flower canopy and a suspended upholstered bench.
 for(const x of [-1.65,1.65]){
   cyl(x,.23,0,.29,.40,.27,gold,g,16);cyl(x,1.73,0,.105,.14,2.86,ivory,g,16);
   cyl(x,3.13,0,.16,.16,.14,gold,g,16);
   for(const z of [-.43,.43]){let brace=box(x,.35,z,.17,.16,.67,gold,g);brace.rotation.x=z>0?-.36:.36;}
 }
 const archPoints=Array.from({length:25},(_,i)=>{const a=i*Math.PI/24;return new T.Vector3(-1.65*Math.cos(a),3.15+1.04*Math.sin(a),0);});
 const arch=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(archPoints),40,.11,10,false),mat(gold));arch.castShadow=true;arch.receiveShadow=true;g.add(arch);
 box(0,3.18,0,3.42,.12,.16,gold,g);
 const pivot=new T.Group();pivot.name='Dream Swing pendulum';pivot.position.set(0,3.12,0);g.add(pivot);
 for(const x of [-.80,.80]){cyl(x,-1.19,0,.038,.038,2.38,gold,pivot,10);ball(x,-.04,0,.075,gold,pivot,.25);}
 box(0,-2.40,0,1.90,.14,.94,gold,pivot);
 box(0,-2.29,0,1.80,.13,.86,rose,pivot);
 box(0,-1.99,-.40,1.80,.52,.14,pink,pivot);
 for(const x of [-.86,.86]){box(x,-2.08,0,.10,.11,.82,gold,pivot);box(x,-2.19,.34,.09,.22,.09,gold,pivot);}
 const anchor=new T.Object3D();anchor.position.set(0,-2.23,.05);pivot.add(anchor);
 g.userData.rideAnchor=anchor;g.userData.rideScale=1;
 g.userData.setRideProgress=(elapsed,duration)=>{pivot.rotation.x=swingAngle(elapsed,duration);};
 g.userData.resetRide=()=>{pivot.rotation.x=0;};
 // Batched individual blossoms and leaves around arch and planted sides.
 const centers=[];for(let i=0;i<19;i++){const a=i*Math.PI/18;centers.push([-1.65*Math.cos(a),3.15+1.04*Math.sin(a),.10+(i%2)*.08,.13+(i%3)*.025]);}
 for(const s of [-1,1]){for(let i=0;i<10;i++){const a=i*2.399;centers.push([s*(1.64+.18*Math.sin(a)),.55+i*.255,.16+.12*Math.cos(a),.10+(i%3)*.023]);}cyl(s*1.87,.25,.87,.36,.28,.45,ivory,g,16);cyl(s*1.87,.49,.87,.37,.37,.06,gold,g,16);for(let i=0;i<7;i++){const a=i*2.399;centers.push([s*1.87+.24*Math.cos(a),.60+(i%3)*.11,.87+.20*Math.sin(a),.12]);}}
 const geo=new T.SphereGeometry(1,9,6),flowers=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.76}),centers.length*6),dummy=new T.Object3D();
 const colors=[0xf9c4dc,0xf6a2ca,0xffe3ec,0xe982b1];
 centers.forEach(([x,y,z,r],i)=>{for(let j=0;j<6;j++){const a=j*2*Math.PI/5,k=i*6+j,core=j===5;dummy.position.set(x+(core?0:Math.cos(a)*r*.65),y+(core?0:Math.sin(a)*r*.65),z+(core?.04:0));dummy.rotation.set(0,0,a);dummy.scale.set(r*(core?.38:.64),r*(core?.38:.42),r*.30);dummy.updateMatrix();flowers.setMatrixAt(k,dummy.matrix);flowers.setColorAt(k,new T.Color(core?0xffd67f:colors[(i+j)%colors.length]));}});g.add(flowers);flowers.castShadow=false;flowers.receiveShadow=true;
 for(const x of [-1.44,1.44]){const lamp=ball(x,2.82,.23,.115,0xffdf9a,g,.75);lamp.scale.y=1.45;}
 return {pivot,anchor};
}

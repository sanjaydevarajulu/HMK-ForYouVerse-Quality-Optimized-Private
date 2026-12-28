// Replayable, local 3D celebration; no timers or network services required.
export const GAZEBO_ACTIONS=Object.freeze([
 {id:'tea',label:'Tea Time',seconds:5}, {id:'cut',label:'Cut Cake',seconds:5},
 {id:'candles',label:'Blow Candles',seconds:3.5},{id:'party',label:'Celebrate',seconds:8},
 {id:'gift',label:'Open Gift',seconds:6}
]);
export const actionDuration=id=>GAZEBO_ACTIONS.find(a=>a.id===id)?.seconds||0;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export function gazeboFrame(id,t){const d=actionDuration(id);const p=d?clamp(t/d):0;return {p,done:!!d&&t>=d,cut:id==='cut'?ease((p-.45)/.32):0,flame:id!=='candles'||p<.47,lid:id==='gift'?ease((p-.20)/.36):0,burst:id==='cut'?p>.58:id==='candles'?p>.47:id==='gift'?p>.44:id==='party',gesture:id==='tea'?Math.sin(Math.PI*p)**2:id==='cut'?Math.sin(Math.PI*p)**2:id==='candles'?Math.sin(Math.PI*p)**2:id==='party'?.5+.5*Math.sin(p*22):id==='gift'?Math.sin(Math.PI*p):0};}
export function buildRoyalGazebo(T,g,table){
 const pink=0xee90bc,gold=0xe7b568,cream=0xffeedb,rose=0xb94779;
 const mats=new Map();const mat=(c,glow=false)=>{const key=c+':'+glow;if(!mats.has(key))mats.set(key,glow?new T.MeshBasicMaterial({color:c,toneMapped:false}):new T.MeshStandardMaterial({color:c,roughness:.53,metalness:c===gold?.35:0}));return mats.get(key);};
 const add=(p,geo,c,x,y,z,glow=false)=>{const m=new T.Mesh(geo,mat(c,glow));m.position.set(x,y,z);m.castShadow=!glow;m.receiveShadow=!glow;p.add(m);return m;};
 const box=(p,x,y,z,w,h,d,c)=>add(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const cyl=(p,x,y,z,r,h,c,rt=r)=>add(p,new T.CylinderGeometry(rt,r,h,24),c,x,y,z);
 const ball=(p,x,y,z,r,c,glow=false)=>add(p,new T.SphereGeometry(r,12,8),c,x,y,z,glow);
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a;};
 const torus=(p,x,y,z,r,t,c)=>add(p,new T.TorusGeometry(r,t,6,24),c,x,y,z);
 // Replace the existing cup and saucer with a larger decorated table arrangement.
 for(const child of table.children.slice(2))child.visible=false;
 table.position.set(.35,.32,.35);table.children[0].scale.set(1.58,1,1.58);
 cyl(table,0,.61,0,.76,.035,pink);let rim=torus(table,0,.632,0,.75,.025,gold);rim.rotation.x=Math.PI/2;
 const cake=group(table,-.18,.65,-.13);cyl(cake,0,.025,0,.29,.05,gold);
 const halves=[];for(let i=0;i<2;i++){const half=group(cake);for(const [r,h,y,c] of [[.245,.19,.15,pink],[.245,.038,.26,cream],[.16,.13,.34,rose],[.16,.034,.42,cream]])add(half,new T.CylinderGeometry(r,r,h,24,1,false,i*Math.PI,Math.PI),c,0,y,0);for(let j=0;j<6;j++){const a=i*Math.PI+(j+.5)*Math.PI/6;ball(half,Math.sin(a)*.213,.275,Math.cos(a)*.213,.035,cream);}halves.push(half);}
 const flames=[];for(let i=0;i<5;i++){let a=i*2*Math.PI/5;const x=.10*Math.sin(a),z=.10*Math.cos(a);cyl(cake,x,.51,z,.015,.14,gold);let f=ball(cake,x,.602,z,.034,0xffbc50,true);f.scale.y=1.65;flames.push(f);}
 function cupAt(x,z){const cup=group(table,x,.65,z);cyl(cup,0,.013,0,.105,.026,cream);cyl(cup,0,.075,0,.065,.11,cream,.088);cyl(cup,0,.133,0,.077,.007,0x81543a);torus(cup,.09,.08,0,.04,.012,gold);return cup;}
 const cup=cupAt(-.42,.20);cupAt(.42,.23);
 for(let i=0;i<3;i++){let x=-.48+i*.16,z=-.32;cyl(table,x,.69,z,.062,.08,gold,.08);ball(table,x,.75,z,.07,i%2?rose:pink);}
 const vase=group(table,.42,.65,-.38);cyl(vase,0,.09,0,.075,.18,cream,.055);for(let i=0;i<5;i++){let a=i*2.4;let x=Math.sin(a)*.085,z=Math.cos(a)*.085;let stem=cyl(vase,x*.5,.23,z*.5,.008,.25,0x68995f);stem.rotation.z=x*.9;for(let j=0;j<5;j++){let b=j*1.256;ball(vase,x+Math.sin(b)*.035,.35,z+Math.cos(b)*.035,.031,pink);}ball(vase,x,.36,z,.021,gold);}
 const gift=group(g,1.0,.34,-.6);box(gift,0,.18,0,.40,.36,.40,rose);box(gift,0,.18,.205,.075,.36,.012,gold);box(gift,.205,.18,0,.012,.36,.075,gold);const lid=group(gift,0,.37,-.20);box(lid,0,0,.20,.46,.085,.46,pink);box(lid,0,.05,.2,.09,.02,.45,gold);for(const s of [-1,1]){const bow=torus(lid,s*.07,.105,.20,.067,.018,gold);bow.rotation.z=s*.45;}
 const knife=group(table,-.35,.66,.0);box(knife,0,0,0,.045,.035,.16,gold);box(knife,0,0,-.17,.06,.018,.20,0xd8e3f0);
 const balloonGroups=[];for(let i=0;i<8;i++){let a=i*2.399;let b=group(g,Math.sin(a)*2.05,0,Math.cos(a)*2.05);let o=ball(b,0,1.55+(i%3)*.16,0,.24,[pink,gold,cream,rose][i%4]);o.scale.y=1.26;cyl(b,0,.82,0,.008,1.4,gold);balloonGroups.push(b);b.visible=false;}
 // Instanced floral garland around the roof, and a separate night-light string.
 const flowers=new T.InstancedMesh(new T.SphereGeometry(.075,8,6),mat(0xffffff),144),bulbs=new T.InstancedMesh(new T.SphereGeometry(.047,8,6),new T.MeshBasicMaterial({color:0xffd69c,toneMapped:false}),48);const dummy=new T.Object3D();let k=0;for(let i=0;i<48;i++){let a=i*Math.PI*2/48;const y=2.87-.10*Math.sin(a*6)**2;for(let j=0;j<3;j++){dummy.position.set(Math.sin(a)*1.85+Math.cos(a)*(.07*(j-1)),y+.06*(j%2),Math.cos(a)*1.85-Math.sin(a)*(.07*(j-1)));dummy.updateMatrix();flowers.setMatrixAt(k,dummy.matrix);flowers.setColorAt(k++,new T.Color([pink,cream,rose][(i+j)%3]));}dummy.position.set(Math.sin(a)*1.9,y-.17,Math.cos(a)*1.9);dummy.updateMatrix();bulbs.setMatrixAt(i,dummy.matrix);}g.add(flowers,bulbs);bulbs.visible=false;
 const light=new T.PointLight(0xffbd80,0,5,2);light.position.set(0,2.3,0);g.add(light);
 const heartShape=new T.Shape();heartShape.moveTo(0,-.9);heartShape.bezierCurveTo(-1.6,.1,-.8,1,0,.35);heartShape.bezierCurveTo(.8,1,1.6,.1,0,-.9);const hearts=new T.InstancedMesh(new T.ShapeGeometry(heartShape),new T.MeshBasicMaterial({color:0xff86bb,side:T.DoubleSide,toneMapped:false}),20);g.add(hearts);hearts.visible=false;
 const count=180,positions=new Float32Array(count*3),colors=new Float32Array(count*3);const palette=[pink,gold,cream,0xffc7ea,0x98dfff].map(c=>new T.Color(c));for(let i=0;i<count;i++){const c=palette[i%5];colors.set([c.r,c.g,c.b],i*3);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));const particles=new T.Points(geo,new T.PointsMaterial({size:.085,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));particles.frustumCulled=false;g.add(particles);particles.visible=false;
 let id=null,elapsed=0,cakeCut=false,candlesOut=false,giftOpen=false;const cupHome=cup.position.clone(),knifeHome=knife.position.clone();
 function reset(){id=null;elapsed=0;cakeCut=candlesOut=giftOpen=false;update(0,false);}
 function start(action){if(!actionDuration(action))return false;id=action;elapsed=0;if(action==='cut'){cakeCut=false;}if(action==='candles')candlesOut=false;if(action==='gift')giftOpen=false;return true;}
 function update(dt,night,avatar){bulbs.visible=night;light.intensity=night?4:0;elapsed+=id?dt:0;const f=gazeboFrame(id,elapsed);if(id==='cut'&&f.done)cakeCut=true;if(id==='candles'&&!f.flame)candlesOut=true;if(id==='gift'&&f.done)giftOpen=true;
 const spread=id==='cut'?f.cut:cakeCut?1:0;halves.forEach((h,i)=>h.position.x=(i?-1:1)*.095*spread);flames.forEach((o,i)=>{o.visible=!candlesOut;o.scale.y=1.5+.22*Math.sin(elapsed*18+i);});lid.rotation.x=-(id==='gift'?f.lid:giftOpen?1:0)*1.8;
 cup.position.copy(cupHome);cup.rotation.set(0,0,0);knife.position.copy(knifeHome);knife.rotation.set(0,0,0);
 if(avatar&&id==='tea'&&!f.done){const target=avatar.localToWorld(new T.Vector3(.19,1.03,.29));table.worldToLocal(target);cup.position.lerp(target,f.gesture);cup.rotation.x=-.42*f.gesture;}
 if(id==='cut'&&!f.done){const q=ease(f.p/.25),down=ease((f.p-.32)/.20);knife.position.lerp(new T.Vector3(-.18,1.20-.31*down,-.13),q);knife.rotation.x=-.35*down;knife.rotation.y=Math.PI/2*q;}
 const party=id==='party'&&!f.done;balloonGroups.forEach((b,i)=>{b.visible=party;b.position.y=.18+Math.sin(elapsed*1.8+i)*.13+Math.min(1,elapsed*.6);});particles.visible=!!id&&f.burst&&!f.done;hearts.visible=particles.visible&&(id==='gift'||id==='party');
 if(particles.visible){for(let i=0;i<count;i++){let a=i*2.399,life=(elapsed*.8+(i%31)/31)%1,r=.35+life*(id==='party'||id==='cut'?2.5:1.6),h=.72+3.8*life-3.0*life*life;if((id==='party'||id==='cut')&&i<96){const ang=(i%6)*Math.PI/3,life=(elapsed*1.2+(i%16)/16)%1;positions.set([Math.sin(ang)*2.12+Math.cos(a)*life*.40,.18+life*4.6-3.8*life*life,Math.cos(ang)*2.12+Math.sin(a)*life*.40],i*3);}else positions.set([Math.sin(a)*r,h,Math.cos(a)*r],i*3);}geo.attributes.position.needsUpdate=true;}
 if(hearts.visible){for(let i=0;i<20;i++){let p=(elapsed*.45+i/20)%1,a=i*2.399;dummy.position.set(Math.sin(a)*(.5+p),.6+p*2.5,Math.cos(a)*(.5+p));dummy.rotation.set(0,a+elapsed*.5,0);dummy.scale.setScalar(.07+.06*Math.sin(p*Math.PI));dummy.updateMatrix();hearts.setMatrixAt(i,dummy.matrix);}hearts.instanceMatrix.needsUpdate=true;dummy.scale.setScalar(1);}
 return {id,...f,handTarget:avatar&&id==='cut'&&!f.done?knife.getWorldPosition(new T.Vector3()):avatar&&id==='tea'&&!f.done?cup.getWorldPosition(new T.Vector3()):null};}
 reset();return {start,update,reset};
}

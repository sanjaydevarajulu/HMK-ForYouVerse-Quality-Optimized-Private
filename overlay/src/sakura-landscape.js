import {river,bridge,rise,deck,lake,stops} from './sakura-map.js';
const {sin,cos,abs,hypot,PI}=Math,tau=2*PI;
export function landscape(T,{scene,trees,controls}){
 let seed=573,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const root=new T.Group(),V=(...p)=>new T.Vector3(...p),o=new T.Object3D(),blocks=[];
 scene.add(root);
 const shapes={bud:new T.IcosahedronGeometry(1,0),soft:new T.IcosahedronGeometry(1,1),pole:new T.CylinderGeometry(.73,1,1,8),board:new T.BoxGeometry(),gem:new T.OctahedronGeometry(),roof:new T.ConeGeometry(1,1,8)};
 const batches=new Map(),gold=0xf5bd71,wood=0x783d46,cream=0xffedcf,rose=0xe991ab;
 function part(shape,color,x,y,z,a,b,c,ry=0,rz=0,set='plain',rx=0){
  if(set==='plain'&&shape==='soft'&&y===-3&&z<-31&&abs(x-10)<27)return;
  if(set==='plain'&&shape==='bud'&&z<-29&&abs(x-10)<27&&y>5)return;
  if(y===-.6&&abs(x)<10&&z>29)return;
  if(y===.06&&stops.some(([,u,v])=>hypot(x-u,z-v)<2.15))return;
  const key=shape+'-'+set+(['plain','crown','garden'].includes(set)?':'+Math.floor(x/15)+':'+Math.floor(z/15):'');
  if(!batches.has(key))batches.set(key,{shape,set,items:[]});
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(a,b,c);if(set==='crown'){
   const drift=sin(2.1*x+z*.7)
   o.scale.x*=1+.095*drift;o.scale.y*=1-.07*drift
   o.rotation.z+=.09*cos(z+x)
   color=new T.Color(color).lerp(new T.Color(0xffeee6),.08+.08*drift)
  }
  o.updateMatrix();
  batches.get(key).items.push([o.matrix.clone(),color]);
 }
 function limb(a,b,r,color=wood){
  const v=b.clone().sub(a),mid=b.clone().lerp(a,.5);
  o.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());
  const e=new T.Euler().setFromQuaternion(o.quaternion,'YXZ');
  part('pole',color,...mid.toArray(),r,v.length(),r,e.y,e.z,'plain',e.x);
 }
 const grass=new T.MeshStandardMaterial({color:0x80b49a});
 const land=new T.Mesh(new T.CylinderGeometry(39,36,4,128),grass);land.position.y=-2;land.receiveShadow=true;root.add(land);
 scene.fog.near=19;scene.fog.far=82;
 for(let i=0;i<110;i++){
  const a=i*2.4,r=49+rand()*33,x=r*cos(a),z=r*sin(a),h=8+rand()**2*24;
  part('soft',r>60?0x998fb0:0x78929e,x,-3,z,10,h,12,a,.26);
  if(h>20)part('bud',0xebe2ef,x+sin(a)*4,h*.64,z+cos(a)*4,5,h*.21,5,a,.25);
 }
 for(let i=0;i<145;i++){
  const a=i*2.4,x=39*cos(a),z=39*sin(a);
  part('soft',i%3?0x578771:0x749c80,x,-.6,z,2+rand()*4,1+rand()*4,3,a);
 }
 function flower(x,y,z,r,set){
  for(let j=0;j<5;j++){const a=j*tau/5;part('bud',j%2?0xffd7df:0xff88ad,x+r*cos(a),y,z+r*sin(a),r*1.27,r*.49,r*.77,-a,.46,set)}
  part('bud',gold,x,y+r*.53,z,r*.62,r*.6,r*.62,0,0,set);
 }
 function blossom(x,z,s,royal=false,extra=false){
  const bark=0x583341;
  if(!extra){
   blocks.push({x,z,r:.52*s+.3});
   limb(V(x,-.1,z),V(x+s*.18,s*2.5,z),s*.31,bark);
   for(let i=0;i<5;i++)limb(V(x,s*.65,z),V(x+s*cos(i*1.26),.01,z+s*sin(i*1.26)),.15*s,bark);
  }
  const tint=[0xffbbd0,0xfaa4bf,0xffd8de,0xf697b3,0xffe6e8][Math.floor(rand()*5)];
  for(let j=0;j<(royal?22:extra?5:9);j++){
   const a=j*2.4+x,r=(.4+rand()*1.42)*s,dx=cos(a)*r,dz=sin(a)*r,y=(3.9+rand()*.54)*s-r*.63;
   const end=V(x+dx,y,z+dz);
   if(!extra){
    const mid=V(x+dx*.64,y*.68,z+dz*.58);
    limb(V(x+.12*s,1.45*s,z),mid,.14*s,bark);limb(mid,end,.094*s,bark);
   }
   part('soft',tint,end.x,y,end.z,s*.94,s*.58,s*.82,a,.18,'crown');
   for(let k=0;k<(royal?31:extra?5:10);k++){
    const u=k*2.4,b=rand(),l=.28+b*.33;
    part('bud',k%4===0?0xffe7e6:k%3?tint:0xee89ab,end.x+cos(u)*s*.85,y+s*(rand()-.53),end.z+sin(u)*s*.81,l*s,l*s*.72,l*s,a,.21,'crown');
   }
   if(royal||j%4===0){
    const len=s*(.78+rand()*.71);
    part('pole',gold,end.x,y-len*.5,end.z,.014,len,.014);
    part('gem',royal?0xffc877:0xffdaaa,end.x,y-len,end.z,.11*s,.2*s,.11*s,0,0,royal?'jewels':'lamps');
   }
  }
 }
 blossom(0,-29,3.1,true);
 for(let i=0;i<70;i++){
  const a=i*2.4,r=25+rand()*12,x=cos(a)*r,z=sin(a)*r;
  if(z<-26&&x>1&&x<20||abs(x)<7&&z>30||x<-23&&abs(z)<6||abs(z-river(x))<4||lake(x,z)<1.55||abs(z)<3&&x>18||abs(x)<7&&z< -20||hypot(x-23,z+22)<6||stops.some(([,u,v])=>hypot(x-u,z-v)<3.7)||bridge(x)<2&&z>18)continue;
  blossom(x,z,.85+rand()*.87);
 }
 for(const g of trees)blossom(g.position.x,g.position.z,g.scale.x*.97,false,true);
 for(let i=0;i<1750;i++){
  const a=i*2.4,r=22+rand()*16,x=cos(a)*r,z=sin(a)*r;
  if(abs(z-river(x))<2.55||lake(x,z)<1.1||bridge(x)<1.5&&z>19||x>20&&abs(z)<1.6)continue;
  part('bud',i%3?0x599471:0x91bd86,x,.06,z,.39,.28*rand()+.14,.43,a);
  if(i%3===0)part('bud',i%2?cream:rose,x,.3,z,.115,.12,.12,a,.2,'garden');
 }
 // A shared water surface in world coordinates keeps the wave phase continuous.
 const water=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},night:{value:0},dusk:{value:0}},
 vertexShader:'varying vec3 p; uniform float time; void main(){p=(modelMatrix*vec4(position,1.)).xyz;p.y+=.018*sin(4.*p.x+time)*cos(3.*p.z+time);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p; uniform float time,night,dusk;
 void main(){vec2 q=p.xz;float w=sin(14.*q.y+sin(q.x*4.-time)+time*1.6)+sin(4.*q.y+q.x-time);
 vec3 sky=mix(mix(vec3(.38,.79,.82),vec3(.97,.6,.53),dusk),vec3(.21,.31,.62),night);
 float f=pow(1.-abs(normalize(cameraPosition-p).y),2.);
 vec3 col=mix(vec3(.075,.52,.59)*(1.-night*.68),sky,clamp(.38+f+.09*w,0.,1.));
 float moon=length((q-vec2(-28.,9.)+vec2(.18*w,0.))*vec2(1.,.43));
 col+=vec3(1.,.89,.68)*(.21*smoothstep(1.61,2.,w)+night*.74*(1.-smoothstep(.2,1.1,moon)));
 gl_FragColor=vec4(col,1.);}`});
 const pos=[],idx=[];
 for(let i=0;i<=160;i++){
  const x=i*.34-27.2,z=river(x),j=2*i;
  for(const k of [-1,1]){
   pos.push(x,.078,z+2.3*k);
   if(bridge(x)>1.32){
    part('soft',i%3?0x928e93:0xb6aaa6,x,.05,z+2.42*k,.32,.13+rand()*.22,.34,x);
    if(i%5===0)flower(x,.24,z+2.69*k,.113,'bank');
   }
  }
  if(i)idx.push(j-2,j-1,j,j,j-1,j+1);
 }
 const strip=new T.BufferGeometry();strip.setAttribute('position',new T.Float32BufferAttribute(pos,3));strip.setIndex(idx);root.add(new T.Mesh(strip,water));
 const pool=new T.Mesh(new T.CircleGeometry(1,64),water);pool.rotation.x=-PI/2;pool.scale.set(4.7,3.8,1);pool.position.set(-28,.09,9);root.add(pool);
 for(let i=0;i<26;i++){
  const a=i*2.4,x=-28+cos(a)*(3+rand()),z=9+sin(a)*(2+rand());
  part('soft',0x41897c,x,.123,z,.38,.03,.28,a);
  flower(x,.195,z,.124,i%2?'lotus':'plain');
 }
 function lantern(x,y,z,set='lamps'){
  part('pole',wood,x,y+.66,z,.061,1.36,.075);
  part('soft',0xffba64,x,y+1.43,z,.16,.24,.16,0,0,set);
  part('roof',gold,x,y+1.73,z,.26,.19,.26);
 }
 for(const x of [-11,11]){
  for(let j=0;j<=44;j++){
   const z=river(x)+(j-22)*.3,y=rise(x,z);
   part('board',j%2?0xa95942:0xb9674d,x,y+.038,z,2.6,.15,.317,0,0,'plain',Math.atan((rise(x,z-.1)-rise(x,z+.1))*5));
   for(const k of [-1,1]){
    const u=x+1.19*k;
    if(j%4===0)lantern(u,y,z);
    if(j)for(const h of [.38,1])limb(V(u,y+h,z),V(u,rise(x,z-.3)+h,z-.3),.056,h===1?gold:wood);
   }
  }
 }
 for(let i=0;i<=41;i++){
  const x=21+i*.32,y=deck(x);
  part('board',i%2?0xd99c78:0xcf926b,x,y,0,.345,.16,2.76,0,x<31?.38:0);
  for(const k of [-1,1]){
   if(i%4===0){lantern(x,y,k*1.29);part('pole',wood,x,y*.5,k*1.29,.13,y+.16,.13)}
   if(i)limb(V(x,y+1,k*1.29),V(x-.32,deck(x-.32)+1,k*1.29),.067,gold);
  }
 }
 limb(V(34,5,-1.3),V(34,5,1.3),.08,gold);
 for(const [x,z] of [[-28,13.5],[0,33]]){
  part('board',wood,x,.51,z+.37,2.54,.17,.61);
  part('board',0xffc4c8,x,.65,z+.37,2.45,.15,.57);
  for(const k of [-1,1]){part('board',gold,x+k,.26,z+.37,.17,.54,.62);lantern(x+k*1.8,0,z)}
 }
 // Tiered palace roofs, lit windows and ridge finials.
 for(let i=-3;i<=3;i++){
  const x=10+i*4.4,z=-48+abs(i)*2;
  for(let j=0;j<5-abs(i);j++){
   const y=j*3.24,r=2.7-.29*j;
   part('pole',cream,x,y+1.57,z,r,3.28,r);
   for(let k=0;k<12;k++){
    const a=k*PI/6;
    part('board',0xffbd72,x+sin(a)*r*.86,y+1.67,z+cos(a)*r*.86,.46,1.35,.15,a,0,'lamps');
   }
   part('roof',0x6c416e,x,y+3.72,z,r*1.43,2.54,r*1.43);
   part('roof',gold,x,y+2.56,z,r*1.52,.43,r*1.52);
   part('pole',gold,x,y+4.92,z,.1,2,.1);
  }
 }
 for(let i=0;i<58;i++){
  const a=i*2.4,r=2.94+rand(),x=23+r*cos(a),z=-22+r*sin(a);
  if(z>-21&&abs(x-23)<1.62)continue;
  part('soft',i%2?0x6e687e:0x888499,x,rand()*5,z,1.24,2.18,1.17,a);
 }
 part('soft',0x67738b,23,6.55,-22,4.7,1.52,4.7);
 for(let i=0;i<44;i++){
  const a=i*2.4,x=23+cos(a)*2.12,z=-22+sin(a)*2.12;
  if(z<-21)part('gem',i%2?0x96eafa:0xc699ff,x,.56,z,.28,.7+rand(),.28,a,.3,'lamps');
  part('bud',0x9bdbed,21.57+rand()*2.86,rand()*6.65,-18.71,.135,1.53,.14,0,0,'falls');
 }
 for(let i=0;i<44;i++){
  const a=i*2.4;
  flower(-26+3*cos(a),.28,-9+3*sin(a),.17,'hidden');
  flower(-20+2.6*cos(a),.28,19+2*sin(a),.18,'bloom');
  if(i<28)lantern(6*cos(a),0,-29+6*sin(a),'festival');
 }
 for(let i=0;i<96;i++){
  const a=i*2.4;
  part('bud',0xffef83,28+rand()*7-3.5,.65+rand()*2.7,10+rand()*7-3.5,.044,.044,.044,0,0,'flies');
  part('bud',0xffccd2,rand()*46-23,.14,river(0)+2*sin(a),.09,.025,.055,a,0,'drift');
 }

 // Flower hedges form a continuous, walkable serpentine path west of the pond.
 for(let i=0;i<4;i++)for(let j=0;j<=16;j++){
  const x=-29+(i%2?1:-1)+j*.4-3.2,z=3-i*2.1;
  blocks.push({x,z,r:.68});part('soft',0x528260,x,.54,z,.45,.65,.39);
  flower(x,1.12,z,.128,'hedge');
 }
 for(let i=0;i<27;i++)for(const k of [-1,1]){
  const x=-29+4.52*k,z=4.85-i*.36;
  part('soft',0x46765c,x,.56,z,.38,.71,.35);
  blocks.push({x,z,r:.59});
 }
 for(const [x,z] of [[-26,-6],[-29,5],[0,-23],[10,-29],[-20,21]]){
  for(const k of [-1,1]){
   part('pole',wood,x+1.53*k,1.38,z,.114,2.86,.16);
   lantern(x+1.84*k,0,z);
  }
  for(let i=0;i<24;i++){
   const a=i*PI/23,u=x+1.55*cos(a),v=2.76+1.13*sin(a);
   part('soft',i%2?rose:cream,u,v,z,.245,.213,.253,a);
   if(i%3===1)flower(u,v,z+.17,.1,'arches');
  }
 }
 // Pavilion and causeway details, glowing windows, layered roof ribs.
 part('board',0x96758b,10,1.15,-47,34,2.4,7);
 for(let i=-3;i<=3;i++){
  const x=10+i*4.4,z=-48+abs(i)*2;
  for(let j=0;j<5-abs(i);j++){
   const y=j*3.24,r=2.7-.29*j;
   for(let k=0;k<8;k++){
    const a=k*PI/4,u=cos(a),v=sin(a);
    limb(V(x+u*r*.96,y,z+v*r*.96),V(x+u*r*.78,y+2.64,z+v*r*.78),.13,wood);
    limb(V(x,y+5,z),V(x+u*r*1.5,y+2.68,z+v*r*1.5),.058,gold);
   }
  }
 }
 for(let i=0;i<300;i++){
  const a=i*tau/300,x=26*cos(a),z=23*sin(a);
  if(abs(z-river(x))<2.66||lake(x,z)<1||x>20&&abs(z)<1.5||bridge(x)<1.3&&z>18)continue;
  part('board',i%2?0xe0c9aa:0xd8bea5,x,.025,z,1.86,.033,.51,-a);
 }
 for(let i=0;i<68;i++){
  const a=i*2.4;
  part('bud',i%2?0xffe2cf:0xff9ba8,6*cos(a),.12,-29+6*sin(a),.31,.15,.29,a,.3,'finale');
 }
 const sets={},clock={value:0};
 for(const {shape,set,items} of batches.values()){
  const lit=['lamps','jewels','flies','festival'].includes(set);
  const m=lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial();
  if(set==='falls'){m.transparent=true;m.opacity=.51;m.depthWrite=false}
  const motion={crown:'vec3 line=focus-cameraPosition;float u=clamp(dot(p-cameraPosition,line)/max(dot(line,line),.01),0.,.86);if(length(p-cameraPosition-u*line)<2.7){transformed=vec3(0.);}else transformed.x+=.078*sin(t*1.35+p.z+p.x*.4);',flies:'transformed.y+=.42*sin(t+p.z);transformed.x+=.46*cos(t*.85+p.x);',falls:'transformed.y-=mod(t*3.+p.y,1.);',drift:'transformed.x+=1.2*sin(t*.38+p.z);transformed.y+=.018*cos(t+p.x);'}[set];
  if(motion){
   m.customProgramCacheKey=()=>set;
   m.onBeforeCompile=s=>{s.uniforms.t=clock;s.uniforms.focus={value:controls.target};s.vertexShader='uniform vec3 focus; uniform float t;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n').replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 p=instanceMatrix[3].xyz; '+motion)}
  }
  const mesh=new T.InstancedMesh(shapes[shape],m,items.length);
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))});
  mesh.receiveShadow=!lit;mesh.userData.total=items.length;
  (sets[set]??=[]).push(mesh);root.add(mesh);
 }
 batches.clear();
 function amount(set,f){for(const m of sets[set]||[]){m.visible=f>0;m.count=Math.round(m.userData.total*Math.min(1,f))}}
 const boat=new T.Group();root.add(boat);
 function piece(g,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}));m.position.set(x,y,z);g.add(m);return m
 }
 const hull=piece(boat,new T.LatheGeometry([[0,0],[.53,.02],[.86,.24],[1,.51],[.89,.5],[.64,.19],[0,.19]].map(a=>new T.Vector2(...a)),32),wood,0,0,0);
 hull.scale.set(.77,1,1.83);
 piece(boat,new T.BoxGeometry(1.27,.2,.59),rose,0,.54,0);
 for(let i=0;i<32;i++){
  const a=i*PI/16;
  piece(boat,shapes.soft,i%3?rose:cream,.7*cos(a),.51,1.69*sin(a)).scale.set(.12,.093,.14);
 }
 piece(boat,shapes.pole,gold,-.51,.62,.98).scale.set(.044,1.1,.044);
 piece(boat,shapes.soft,0xffb55f,-.51,1.12,.98).scale.set(.16,.22,.16);
 const butterflies=Array.from({length:16},(_,i)=>{
  const g=new T.Group();root.add(g);
  for(const k of [-1,1]){
   const wing=piece(g,shapes.soft,i?[rose,0xb4a6ff,cream][i%3]:gold,k*.125,0,0);
   wing.scale.set(.152,.026,.108);
  }
  if(!i)g.scale.setScalar(1.7);return g
 });
 return {blocks,clock,water,grass,sets,amount,boat,butterflies};
}

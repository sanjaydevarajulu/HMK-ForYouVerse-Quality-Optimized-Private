import {cluster} from './performance.js';
// Original procedural materials and geometry, no external assets.
export function dressPrincess(T,avatar){
 const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const skin=mat(0xffd4b9),hair=mat(0x302131,.05,.48),silk=mat(0xc65b91,.08,.38),pink=mat(0xf7a9c9,.1,.35),gold=mat(0xffd17a,.65,.32),white=mat(0xfff5ee),dark=mat(0x392438);
 const add=(geo,m,x,y,z,sx=1,sy=1,sz=1,p=avatar)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
 const sphere=new T.SphereGeometry(1,24,16);const ell=(m,x,y,z,a,b,c,p)=>add(sphere,m,x,y,z,a,b,c,p);
 // Fluted dress with a fitted waist and embroidered hem.
 const profile=[[.44,.06],[.43,.15],[.35,.37],[.24,.66],[.16,.91],[.14,1.02]];const verts=[],idx=[],n=64;
 for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){let a=i/n*Math.PI*2,[r,y]=profile[j];r*=1+.045*Math.cos(a*12)*(1-j/6);verts.push(Math.sin(a)*r,y,Math.cos(a)*r);if(j&&i){let k=j*(n+1)+i;idx.push(k,k-1,k-n-2,k,k-n-2,k-n-1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();silk.side=T.DoubleSide;add(g,silk,0,0,0);
 for(let i=0;i<12;i++){let a=i*Math.PI/6;const pts=profile.map(([r,y],j)=>new T.Vector3(Math.sin(a)*r*1.045,y,Math.cos(a)*r*1.045));add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.009,6,false),gold,0,0,0);}
 const hem=add(new T.TorusGeometry(.43,.017,8,64),gold,0,.095,0);hem.rotation.x=Math.PI/2;
 ell(pink,0,1.02,0,.20,.25,.13);ell(skin,0,1.23,0,.075,.11,.07);ell(skin,0,1.49,.02,.25,.30,.23);
 ell(hair,0,1.56,-.09,.273,.33,.24);ell(hair,0,1.21,-.17,.26,.45,.16);ell(skin,0,1.46,.12,.212,.258,.15);
 for(const s of [-1,1]){ell(hair,s*.20,1.46,.07,.075,.26,.085);ell(white,s*.092,1.49,.25,.049,.032,.018);ell(dark,s*.09,1.49,.265,.026,.029,.014);ell(white,s*.084,1.503,.278,.009,.009,.006);ell(pink,s*.145,1.412,.23,.04,.016,.012);ell(gold,s*.245,1.39,.02,.025,.043,.025);ell(pink,s*.24,1.09,0,.098,.12,.105);}
 ell(skin,0,1.435,.274,.032,.042,.027);ell(mat(0xb75e73),0,1.355,.245,.052,.013,.018);ell(gold,0,1.10,.132,.055,.05,.025);
 const arms=[];for(const s of [-1,1]){const pivot=new T.Group();pivot.position.set(s*.225,1.08,0);avatar.add(pivot);pivot.rotation.z=s*.22;ell(skin,s*.065,-.14,.025,.055,.18,.06,pivot);ell(skin,s*.09,-.29,.035,.061,.075,.055,pivot);arms.push(pivot);}
 const crown=add(new T.CylinderGeometry(.17,.15,.08,32),gold,0,1.78,0);for(let i=0;i<5;i++){let a=(i-2)*.42;add(new T.ConeGeometry(.04,.14,12),gold,Math.sin(a)*.16,1.87,Math.cos(a)*.16);ell(pink,Math.sin(a)*.16,1.83,Math.cos(a)*.18,.026,.035,.022);}
 const base=avatar.children.map(o=>({o,y:o.position.y,sy:o.scale.y,sz:o.scale.z}));
 return (t,moving,pose)=>{const seated=!!pose,gesture=pose&&!pose.done?pose.gesture:0;for(const {o,y,sy,sz} of base){o.position.y=seated?(y<1?y*.70:y-.30):y;o.scale.y=seated&&y<.1?sy*.70:sy;o.scale.z=seated&&y<.1?sz*1.12:sz;}arms.forEach((a,i)=>{const active=seated&&gesture>0; a.rotation.z=(i?1:-1)*.22+(active&&pose.id==='party'?(i?1:-1)*gesture*.50:0);a.rotation.x=active?(pose.id==='party'?-1.35*gesture:i===1?-1.6*gesture:-.5*gesture):moving?Math.sin(t*.009+i*Math.PI)*.48:Math.sin(t*.002+i)*.035;});};
}
// A seamless, deterministic grass tile; neutral tones are tinted by the daytime material.
// No frame-loop work, remote textures, or additional geometry/draw calls.
// Only three immutable 512-square sources. Textures remain renderer-owned.
const gardenTiles = new Map()
function paintGrass(){
 const canvas=document.createElement('canvas'),n=512;canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(n,n),d=image.data;
 let seed=17091;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=x/n*Math.PI*2,b=y/n*Math.PI*2;
  const patch=8*Math.sin(a*2+b)*Math.cos(b*3-a)+5*Math.sin(a*5-b*4)+3*Math.cos(a*9+b*7);
  const v=Math.round(Math.max(166,Math.min(248,222+patch+(rand()-.5)*22)));
  const i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
 }
 ctx.putImageData(image,0,0);
 // Short scattered grass strokes, wrapped on both edges so tiling has no seams.
 ctx.lineCap='round';
 for(let i=0;i<22000;i++){
  const x=rand()*n,y=rand()*n,ang=rand()*Math.PI*2,len=1.5+rand()*5;
  const dx=Math.cos(ang)*len,dy=Math.sin(ang)*len;
  ctx.strokeStyle=i%3===0?'rgba(255,255,255,.28)':i%3===1?'rgba(55,55,55,.20)':'rgba(110,110,110,.15)';
  ctx.lineWidth=.45+rand()*.65;
  for(const ox of (x+dx<0?[0,n]:x+dx>n?[0,-n]:[0]))for(const oy of (y+dy<0?[0,n]:y+dy>n?[0,-n]:[0])){
   ctx.beginPath();ctx.moveTo(x+ox,y+oy);ctx.quadraticCurveTo(x+dx*.45-dy*.12+ox,y+dy*.45+dx*.12+oy,x+dx+ox,y+dy+oy);ctx.stroke();
  }
 }
 return canvas
}
export function createDayGrassTexture(T){
 if(!gardenTiles.has('day'))gardenTiles.set('day',paintGrass())
 const texture=new T.CanvasTexture(gardenTiles.get('day'));texture.colorSpace=T.SRGBColorSpace;
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(10,10);texture.anisotropy=4;return texture;
}
export function gardenDetail(T,scene,land,curve,allowed,love=false){
 const tile=love?'rose':'pearl'
 if(!gardenTiles.has(tile)){
   const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');let seed=824;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);ctx.fillStyle=love?'#d6e4c2':'#f0eee6';ctx.fillRect(0,0,512,512);for(let i=0;i<32000;i++){const x=rand()*512,y=rand()*512;ctx.fillStyle=(love?['#9db98555','#6d986744','#fff4c444','#e7eed044']:['#c7c8b51b','#b6b4a922','#fffaf320','#e6d4de17'])[i%4];ctx.fillRect(x,y,1+rand()*3,1+rand()*4);}
  gardenTiles.set(tile,{c,seed})
 }
 // Preserve the exact RNG state for downstream flower and blade placement.
 let {c,seed}=gardenTiles.get(tile)
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(8,8);tex.anisotropy=4;
 const p=land.geometry.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)/50+.5,p.getZ(i)/50+.5);land.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));land.material=land.material.clone();land.material.map=tex;land.material.color.set(love?0x9fbe89:0xb7d9a0);land.material.roughness=.95;land.material.bumpMap=tex;land.material.bumpScale=love?.045:.012;
 const spots=[];for(let i=0;i<2200;i++){let x=(rand()-.5)*48,z=(rand()-.5)*44;if(allowed(x,z))spots.push([x,z,rand()]);}const bladeGeo=new T.BufferGeometry();bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.025,0,0,.025,0,0,.016,.11,.015,-.025,0,0,.016,.11,.015,-.018,.11,.015,-.018,.11,.015,.016,.11,.015,.035,.22,.045,0,0,-.025,0,0,.025,.015,.11,.016,0,0,-.025,.015,.11,.016,.015,.11,-.018,.015,.11,-.018,.015,.11,.016,.045,.22,.035],3));bladeGeo.computeVertexNormals();const blades=new T.InstancedMesh(bladeGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide}),spots.length);const dummy=new T.Object3D();spots.forEach(([x,z,r],i)=>{dummy.position.set(x,.12,z);dummy.rotation.set(.12,r*6.28,.12);dummy.scale.set(.75+r*.35,.6+r*.35,.75+r*.35);dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix);blades.setColorAt(i,new T.Color(love?(r>.5?0x8cae69:0xb2c88d):(r>.5?0xe1e3d4:0xf4efe6)));});scene.add(blades);blades.receiveShadow=true;
 // Stone paving seams and small inset ornaments, remain flush with the walking surface.
 const pavers=new T.InstancedMesh(new T.BoxGeometry(.46,.018,.50),new T.MeshStandardMaterial({color:0xffffff,roughness:.80}),180*5);const shades=love?[0xeac0b9,0xf8e1d3,0xf4d4d4,0xe6b6b0,0xffe9da]:[0xe8d8b7,0xf0e2c6,0xf7e9d2,0xe5d1aa,0xf2dfbe];for(let i=0;i<180;i++){const f=(i+.5)/180,q=curve.getPointAt(f),v=curve.getTangentAt(f);for(let j=0;j<5;j++){const k=i*5+j,side=(j-2)*.48;dummy.position.set(q.x-v.z*side,.119,q.z+v.x*side);dummy.rotation.set(0,Math.atan2(v.x,v.z),0);dummy.scale.set(1,1,Math.max(.85,curve.getLength()/180/.50*.94));dummy.updateMatrix();pavers.setMatrixAt(k,dummy.matrix);pavers.setColorAt(k,new T.Color(shades[(i*3+j*2)%5]));}}scene.add(pavers);pavers.receiveShadow=true;cluster(T,scene,pavers);
 let dayTexture=null,dayActive=false;
 function setDayGrass(enabled){
  if(love||dayActive===enabled)return;
  if(enabled&&!dayTexture)dayTexture=createDayGrassTexture(T);
  dayActive=enabled;land.material.map=enabled?dayTexture:tex;land.material.bumpMap=enabled?dayTexture:tex;
  land.material.bumpScale=enabled?.018:.012;
 }
 function disposeDayGrass(){if(dayTexture){(dayActive?tex:dayTexture).dispose();dayTexture=null;}}
 return {blades,setDayGrass,disposeDayGrass};
}

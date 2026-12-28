import * as T from 'three';
import {workshop,tau,ease,V} from './royal-atelier.js';
import {sky,sparks} from './royal-sky.js';
import {invitation,buildPortal} from './royal-portals.js';

import {travel,registry,enchant,track} from './expedition.js';
// The original invitation and portal workshop use a normalized animation curve.
const ceremonyTime=track([[0,0],[1,.77],[2,1.03],[3,2],[4,2.86],[5,3],[8,3.9],[10,4.72],[12,5.38],[15,5.85],[18,7],[20,7.9],[30,8.55],[49,9.63],[51,10.16],[55,11],[57,11.57],[60,12]]);
export function mountFlight({g,scene,renderer,camera,controls,avatar,stage,petal,parkGroups,foregroundTrees,centerCamera,low}){
  const a=workshop(),{group,mesh,ellipse,bead,halo,thread,ivory,gold,rose}=a;
  const overlay=new T.Scene(),root=group(overlay),display=group(root),world=group(scene);
  const clouds=sky(a,low),dust=sparks(a,root,low),letter=invitation(a,display);
  const portals=[true,false].map(love=>buildPortal(a,display,love)),crown=a.crown(display);
  const guide=a.butterfly(root),guideWorld=a.butterfly(world),streak=halo(display,0xffd670,0,2,.2,3,3);
  const gateway=group(display),ring=ellipse(gateway,gold,0,0,0,1,1,.043);
  ellipse(gateway,ivory,0,0,.055,1.08,1.08,.011);
  const wash=halo(gateway,0xffcb78,0,0,.12,3.3);
  const beam=group(display);
  for(let j=0;j<3;j++){
    const m=new T.MeshBasicMaterial({transparent:true,opacity:[.39,.12,.046][j],color:0xffde9a,depthWrite:false,blending:T.AdditiveBlending});
    mesh(beam,new T.CylinderGeometry(.11+j*.26,.055+j*.14,5,16,1,true),m,0,2.5,0);
    thread(beam,j===1?ivory:j===0?gold:a.basic(0xff8fbb),Array.from({length:55},(_,i)=>[Math.sin(i*.24+j*2.094)*.47,i*.086,Math.cos(i*.24+j*2.094)*.47]),.017);
  }
  const gemLight=halo(display,0xffda84,0,0,.92,.72);
  const pool=ellipse(display,ivory,0,-1.82,.35,1,1,.019),surge=ellipse(display,gold,0,-1.83,0,1,1,.03);
  const petals=[],petalGeo=new T.SphereGeometry(.06,7,5);
  for(let i=0;i<(low?16:39);i++){
    const petal=mesh(root,petalGeo,i%3?rose:gold);petal.scale.set(.7,1.61,.18);petals.push(petal);
  }
  const aura=group(world),mark=group(world);
  const foot=avatar.position.clone();aura.position.copy(foot);aura.position.y+=.047;
  mark.position.copy(stage.position);mark.position.y=.605;
  for(const p of [aura,mark]){
    for(const r of [.76,.94]){
      const line=ellipse(p,r<.8?ivory:gold,0,0,0,r,r,.024);line.rotation.x=-Math.PI/2;
    }
    for(let j=0;j<12;j++)bead(p,ivory,.86*Math.cos(j*tau/12),.01,.86*Math.sin(j*tau/12),.03);
    a.bake(p);
  }
  const light=halo(aura,0xffc454,0,1,0,2.8,3.2,.4),trace=halo(world,0xffb849,0,0,0,.76);
  const bits=Array.from({length:34},(_,i)=>bead(mark,i%3?gold:ivory,0,0,0,.03));
  const home=camera.position.clone(),look=controls.target.clone(),originalFov=camera.fov;
  const fog=[scene.fog.near,scene.fog.far];
  let pressure=0,scaled=false,restoreRatio=renderer.getPixelRatio();
  // If even the light sky misses the frame budget, leave dense clouds in front until reveal.
  // Reduce only the temporary framebuffer. The original park and quality settings survive.
  function adapt(dt,quality){
    pressure=Math.max(0,Math.min(5,pressure+(dt>.09?2:dt>.045?1:-.5)));
    if(quality==='low'&&pressure>=3&&renderer.getPixelRatio()>.68){
      restoreRatio=renderer.getPixelRatio();scaled=true;renderer.setPixelRatio(.68);
    }
  }
  let aspect=0,path,veil=1,split=0,disposed=false,glimpse=false;
  const map=registry(parkGroups),effects=enchant(a,world,map,low),scratch=[];
  const circles=[1,2,3].map(i=>ellipse(display,i===2?ivory:gold,0,-2.16,.43,1,1,.024));
  const seed=bead(display,a.ruby,0,0,0,.18);
  const view=Object.create(g);

  const anchors=[{},{}];
  controls.enabled=false;
  function frame(dt,ready,quality){
    g.tick(dt,ready);
    adapt(dt,quality);
    glimpse=ready&&g.clock>.35&&!scaled&&pressure<1.8;
    const sec=g.t,t=view.t=sec<0?-1:ceremonyTime(sec,scratch)[0],asp=camera.aspect,small=low||quality==='low',c=a.time.value=g.reduced?0:g.clock;
    const show=sec>=0&&!g.short;
    circles.forEach((o,i)=>{
      const b=ease((sec-.79-i*.19)/.79)*(1-ease((sec-3.61)/1.16)),s=(1.63+i*.48)*Math.min(1,asp);
      o.visible=show&&b>.01;o.scale.set(s*b,s*b,s*b);o.rotation.x=Math.PI*.443;
    });
    seed.visible=show&&sec>9.76&&sec<12.42;
    seed.position.set(0,2.13-2.13*ease((sec-9.75)/1.67),.95);seed.rotation.y=sec*3;
    seed.scale.setScalar(.249*ease((sec-9.76)/.45)*(1-ease(sec-11.36)));
    if(aspect!==asp){
      aspect=asp;camera.fov=originalFov;centerCamera();home.copy(camera.position);look.copy(controls.target);
      if(map.size===8)path=travel(avatar,home,look,asp,map,foregroundTrees);
    }
    const u=g.opening,short=g.short&&!!g.profile,showWorld=short?ease((g.fade-.28)/.69):ease((sec-16.56)/2.42);
    split=short?showWorld:ease((sec-15.94)/3.24);veil=1-showWorld;
    if(short||!path){camera.position.copy(home);camera.fov=originalFov;camera.lookAt(look);camera.updateProjectionMatrix();}
    else path.update(camera,sec);
    if(!short&&sec>=0&&sec<59){
      const caption=document.querySelector('.expedition-verse');
      if(caption)caption.style.opacity=String(Math.min(1,...[6.5,10.8,15.85,21.2,35.9,55.95,60].filter(end=>end>=sec).map(end=>(end-sec)*3.85)));
    }
    const mist=short?0:ease((sec-15)/2.6)*(1-ease((sec-20)/4));
    scene.fog.near=fog[0]+(20-fog[0])*mist;scene.fog.far=fog[1]+(92-fog[1])*mist;
    camera.updateMatrixWorld();
    clouds.update(camera,g,split,veil,ease(t)*(1-ease(t-5)),glimpse);
    overlay.position.copy(camera.position);overlay.quaternion.copy(camera.quaternion);
    const distance=5/Math.tan(camera.fov*Math.PI/360);
    root.position.z=-distance;
    display.visible=!short&&sec<14.99;
    letter.animate(g.reduced?Math.floor(u+.99):u,asp);
    const love=g.choice==='A',pick=g.index===5?ease(g.age/.2):g.choice?1:0,central=ease(t);
    const fitting=Math.min(1,asp*1.07),offset=Math.min(asp*2.43,3.78);
    const ceremony=Math.min(1,asp*1.7),phase=ease((u-2.55)/.45);
    portals.forEach(({root:o,animate},i)=>{
      const selected=!!g.choice&&love===(i===0),other=g.choice&&!selected;
      const dissolve=selected?ease((t-3.68)/.82):central;
      const begin=selected?central:0;
      const x=(i?1:-1)*offset*(1-central)+Math.sin(c*.66+i)*.036;
      const y=.84+Math.sin(c*.91+i*2)*.06-1.45*begin;
      const s=Math.max(.0001,phase*(fitting*(1+(selected?.064:other?-.095:0)*pick)*(1-begin)+ceremony*begin*(1.1-.28*ease(t-1.52)))*(1-dissolve));
      Object.assign(anchors[i],{x,y,s});
      o.visible=s>.005;o.position.set(x,y,other?-1.86*pick:begin*.25);o.scale.setScalar(s);
      o.rotation.y=.05*Math.sin(c*.46+i*2);
      animate(c+i,selected?pick+begin:0,g.index===5&&selected?(g.age-.2)/.3:-1,other?pick:0);
    });
    const asc=ease((t-.97)/.74)*(1-ease((t-2.48)/.73));
    beam.children[1].material=g.choice==='B'?a.basic(0xb8a2e8):a.basic(0xff8fbb);
    beam.visible=asc>.005;beam.position.set(0,-1.42,.4);beam.scale.set(ceremony,asc,ceremony);beam.rotation.y=c*3;
    const growth=ease((t-1.97)/.71),jewels=ease((t-2.58)/.37);
    const fade=ease((sec-10.08)/1.77);
    crown.root.visible=growth>.001;crown.root.position.set(0,1.76+.055*Math.sin(3*c),.5);
    crown.root.scale.setScalar(ceremony*(1.09+.32*ease(t-3))*(1-fade));
    crown.frame.scale.y=growth;crown.stones.scale.setScalar(Math.max(.0001,jewels));
    crown.root.rotation.y=.36*Math.sin(c*1.77);streak.material.opacity=growth*(.55+.19*Math.sin(c*3))*(1-fade);
    gemLight.visible=t>2.58&&t<3.51;
    gemLight.position.set(Math.sin((t-3)*4),2.18,.93);
    gemLight.material.opacity=.82*Math.sin(ease((t-2.58)/.93)*Math.PI);
    const grow=ease((t-3.58)/.72);gateway.visible=grow>.001;
    gateway.scale.setScalar(grow*ceremony*(2.94+6*fade));gateway.position.z=fade*4;gateway.position.y=.56;
    wash.material.opacity=.12*(1-fade);
    for(const [i,o] of [pool,surge].entries()){
      const s=ceremony*(i?1.53:1+central*1.84)*(1-ease(t-(i?3.61:.51)));
      o.visible=t>=0&&s>.001;o.scale.set(s,.16*s,s);
    }
    const guideFlight=sec>=11&&sec<18.66;
    guide.root.visible=!short&&((u>=1&&u<3)||guideFlight);
    const hello=ease((sec-12)/1.45),cross=ease((sec-17.15)/1.5);
    guide.root.position.set(guideFlight?hello*Math.sin(sec*2.17)*Math.min(asp,1):Math.sin(c*3.34)*Math.min(asp*3.5,2.65),
      guideFlight?hello*(.51*Math.cos(sec*3)+.18):1.16+.91*Math.cos(c*2.7),.84);
    guide.root.scale.setScalar(guideFlight?(1.36-.84*ease((sec-13.45)/2.25))*ease((sec-11)/1.12)*(1-cross)*Math.min(1,asp*1.5):.28);
    guide.root.rotation.z=Math.sin(c*3)*.29*hello;guide.flap(c);
    avatar.visible=!show||sec>=49.42;
    world.visible=show&&sec>=16.4&&sec<60;
    guideWorld.root.visible=world.visible;
    if(world.visible&&path){
      const o=guideWorld.root;
      o.position.copy(path.flight);g.guide=o.position;
      const distance=camera.position.distanceTo(o.position),away=ease((sec-57.38)/1.39);
      o.scale.setScalar(Math.min(.56,.074*distance)*cross*(1-away));
      o.quaternion.copy(camera.quaternion);o.rotateZ(.26*Math.sin(sec*3.36));o.rotateY(.54*Math.sin(sec*2.19));guideWorld.flap(c);
      const info=effects.render(sec,o.position,renderer.domElement.height,small);
      if(g.qa)g.telemetry={...info,quality,position:camera.position,target:path.target,guide:o.position,fov:camera.fov,fps:1/dt};
    }else if(g.qa)g.telemetry={quality,position:camera.position,target:path?.target,guide:guide.root.position,fov:camera.fov,fps:1/dt};
    const enter=ease((t-9.77)/.48)*(1-ease((t-11.04)/.85));
    aura.scale.setScalar(enter);aura.rotation.y=c*.75;light.material.opacity=.41*enter;
    const bless=ease((t-11)/.42),burst=ease((t-11.3)/.7);
    trace.position.copy(aura.position).lerp(mark.position,bless);trace.position.y+=.28;
    trace.visible=t>11&&t<11.67;mark.scale.setScalar(bless*(1-ease((t-11.77)/.23)));
    bits.forEach((o,i)=>{o.position.set(Math.cos(i*2.4)*burst,Math.sin(burst*Math.PI)*(1+i%5*.17),Math.sin(i*2.4)*burst);});
    petals.forEach((p,i)=>{
      const flower=t>8?ease((t-8)/.55)*(1-ease((t-10.8)/1.2)):u>2&&u<3?Math.sin((u-2)*Math.PI):0;
      p.visible=!short&&flower>.01;if(!p.visible)return;
      p.position.set(((i*.382)%1-.5)*9*asp*flower,(((i*.67-c*.21)%1+1)%1-.5)*7,1+Math.sin(c+i));
      p.rotation.set(c*1.51+i,c*.54+i,i+c);p.scale.y=flower*1.55;
    });
    dust.update(view,asp,renderer.domElement.height,anchors,guide.root,small);
  }
  function render(renderWorld){
    if(veil<.999||(glimpse&&!g.short&&g.opening<2))renderWorld();
    else renderer.clear();
    const auto=renderer.autoClear;renderer.autoClear=false;
    try{
      renderer.clearDepth();
      if(veil>.001)renderer.render(clouds.backdrop,camera);
      if(split<1)renderer.render(clouds.banks,camera);
      renderer.clearDepth();renderer.render(overlay,camera);
    }finally{renderer.autoClear=auto;}
  }
  function dispose(){
    if(disposed)return;disposed=true;
    avatar.visible=true;effects.clear();g.guide=null;g.telemetry=null;
    scene.remove(world);a.dispose();controls.enabled=true;
    if(scaled&&renderer.getPixelRatio()===.68)renderer.setPixelRatio(restoreRatio);
    camera.fov=originalFov;camera.updateProjectionMatrix();camera.position.copy(home);controls.target.copy(look);controls.update();
    [scene.fog.near,scene.fog.far]=fog;
  }
  return {frame,render,dispose};
}

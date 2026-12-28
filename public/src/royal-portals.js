import * as T from 'three';
import {tau,ease,clamp} from './royal-atelier.js';

export function buildPortal(a,parent,love){
  const {group,mesh,bead,thread,ellipse,relief,symbol,rosette,bake,halo,gold,rose,pearl,ruby,blue,ivory}=a;
  const root=group(parent),frame=group(root),jewel=love?ruby:blue,pink=love?0xff7590:0x9488ff;
  const arch=r=>[[-r,-1.77,0],[-r,-.55,0],...Array.from({length:19},(_,i)=>[-r*Math.cos(i*Math.PI/18),.38+r*Math.sin(i*Math.PI/18),0]),[r,-.55,0],[r,-1.77,0]];
  const portal=new T.Shape(arch(1.36).map(([x,y])=>new T.Vector2(x,y)));
  const energy=new T.ShaderMaterial({uniforms:{clock:a.time,power:{value:0},tint:{value:love?new T.Vector3(.86,.18,.41):new T.Vector3(.19,.34,.78)}},
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 p;uniform float clock,power;uniform vec3 tint;
      void main(){
        float r=length(p),a=atan(p.y,p.x)+clock*.37;
        float stream=.5+.5*sin(14.*r-4.*a+2.*sin(4.*a+r*3.)+clock);
        float corona=pow(stream,4.)*.25+pow(.5+.5*sin(a*13.+r*2.),5.)*.19;
        vec3 col=mix(vec3(.13,.065,.28),tint,.42+corona+.27*cos(r*3.7));
        col+=vec3(.88,.57,.53)*(.36+.55*power)*exp(-r*r*1.28);
        col+=vec3(.43,.29,.27)*pow(abs(p.x)*.76,5.);
        col+=vec3(.46,.38,.47)*smoothstep(1.,1.95,-p.y);
        gl_FragColor=vec4(col,1.);
      }`});
  mesh(root,new T.ShapeGeometry(portal),energy,0,0,-.12);
  for(const [r,m,d] of [[1.49,rose,.113],[1.55,gold,.056],[1.355,gold,.083],[1.28,ivory,.018],[1.73,gold,.022]])thread(frame,m,arch(r),d);
  for(let i=-16;i<=16;i++){
    const b=i*Math.PI/32,r=1.46;
    bead(frame,i%4===0?jewel:pearl,r*Math.sin(b),.38+r*Math.cos(b),.105,i%4===0?.068:.031);
    if(i%4===0&&i)rosette(frame,1.66*Math.sin(b),.38+1.66*Math.cos(b),.12,.115);
  }
  for(const k of [-1,1]){
    const x=k*1.45;
    for(const [r,y,h,m] of [[.143,-.7,2.12,pearl],[.208,-1.71,.28,rose],[.25,-1.87,.12,gold],[.209,.23,.15,gold],[.178,-1.53,.08,gold],[.19,.09,.067,rose]]){
      mesh(frame,new T.CylinderGeometry(r,r*1.09,h,16),m,x,y,0);
    }
    for(let j=0;j<3;j++){
      const y=-1.45+j*.6;
      thread(frame,gold,[[x-.13,y,.12],[x+.12,y+.27,.17],[x-.13,y+.59,.12]],.021);
      rosette(frame,x+k*.13,y+.23,.2,.13,j%2?jewel:pearl);
    }
    // Hanging chains, tassels and lotus tendrils.
    thread(frame,gold,[[x,1.08,0],[1.77*k,1.21,0],[1.87*k,.91,0],[1.68*k,.86,0],[1.7*k,1,0]],.032);
    for(let j=0;j<2;j++){
      const xx=k*(1.68+j*.15),end=.14-j*.34;
      thread(frame,gold,[[xx,.86,0],[xx,end,0]],.011);
      bead(frame,gold,xx,end,0,.077);bead(frame,jewel,xx,end-.16,0,.062,.12);
    }
    for(let j=0;j<5;j++){
      const xx=k*(1.48-j*.139),y=-1.76+.17*Math.sin(j*.8);
      bead(frame,j%2?gold:rose,xx,y,.21,.095,.26,.076).rotation.z=k*(.62-j*.21);
    }
    for(let j=0;j<5;j++){
      let b=.25+j*.24;
      thread(frame,gold,[[k*1.31*Math.sin(b),.38+1.31*Math.cos(b),.02],[k*1.10*Math.sin(b+.12),.38+1.10*Math.cos(b+.12),.02],[k*1.31*Math.sin(b+.24),.38+1.31*Math.cos(b+.24),.02]],.016);
    }
  }
  for(const [r,y,h,m] of [[1.54,-1.84,.14,gold],[1.67,-1.96,.13,rose],[1.77,-2.06,.07,gold]]){
    const o=mesh(frame,new T.CylinderGeometry(r,r+.06,h,52),m,0,y,0);o.scale.z=.59;
  }
  const coronet=a.crown(root,jewel);coronet.root.scale.setScalar(.54);coronet.root.position.set(0,1.85,.18);
  bake(frame);
  const dial=group(root,0,0,.035);
  for(const radius of [.96,1.05])ellipse(dial,gold,0,0,0,radius,radius,.012);
  for(let j=0;j<36;j++){
    const b=j/36*tau;
    bead(dial,j%3?gold:ivory,Math.cos(b),Math.sin(b),0,.018,j%3?.018:.067,.015).rotation.z=b-Math.PI/2;
  }
  bake(dial);
  const heart=group(root,0,.04,.15);
  relief(heart,gold,symbol(love,.65),.095,.052);
  relief(heart,jewel,symbol(love,.536),.13,.038,0,0,.08);
  thread(heart,ivory,symbol(love,.48).map(([x,y])=>[x,y,.25]),.012,true);
  for(let i=0;i<5;i++)bead(heart,pearl,(-.31+i*.035),.22+i*.025,.275,.022);
  bake(heart);
  const wave=ellipse(root,ivory,0,0,.25,1,1,.016);
  const glow=halo(root,pink,0,.2,-.64,6,7,.72),hot=halo(root,0xffce91,0,0,.64,2.5);
  const pool=halo(root,0xffdc9e,0,-2.11,.27,5.4,.53);
  const glint=halo(root,0xffedb2,0,0,.37,.64);
  const ribbons=[];
  for(let j=0;j<2;j++){
    const ribbon=thread(root,j?gold:a.basic(love?0xffafcb:0xcab9ff),Array.from({length:42},(_,i)=>{
      const b=i/41*tau*1.21;return [1.8*Math.cos(b),-1.86+b*.37,1.01*Math.sin(b)];}),.014);
    ribbons.push(ribbon);
  }
  const charms=[];
  for(let i=0;i<12;i++){
    let o=relief(root,i%2?gold:jewel,symbol(love,.06),.012,.006);charms.push(o);
  }
  const fairy=a.butterfly(root);fairy.root.scale.setScalar(.16);
  return {root,animate(t,level,pulse,dim=0){
    dial.rotation.z=t*.17;heart.rotation.y=.35*Math.sin(t*1.7);heart.position.y=.065*Math.sin(t*2);
    energy.uniforms.power.value=level-dim*.48;hot.material.opacity=.08+.25*level;glow.material.opacity=.55+level*.44;
    pool.material.opacity=.77+.16*Math.sin(t);glint.position.set(1.44*Math.sin(t),.38+1.44*Math.abs(Math.cos(t)),.38);
    wave.visible=pulse>0&&pulse<1;wave.scale.setScalar(.69+1.45*pulse);
    ribbons.forEach((o,j)=>o.rotation.y=t*.64+j*Math.PI);
    charms.forEach((o,i)=>{const b=t*.45+i*2.4;o.position.set(Math.cos(b)*1.94,(i*.89+t*.45)%4.1-2,Math.sin(b)*.84);o.rotation.y=b;});
    fairy.root.position.set(1.59*Math.sin(t*.93),.51+Math.cos(t*.7),.72);fairy.flap(t);
  }};
}

export function invitation(a,parent){
  const {group,mesh,thread,bead,ellipse,relief,rosette,bake,gold,rose,pearl,ruby,halo}=a;
  const root=group(parent),letter=group(root),base=group(letter),lid=group(letter,0,1.04,.13);
  const rect=[[-1.78,1.02],[1.78,1.02],[1.78,-1.02],[-1.78,-1.02]];
  relief(base,rose,rect,.06,.06);relief(base,pearl,rect,.07,.012,0,0,.08);
  for(let k of [-1,1]){
    relief(base,pearl,[[1.75*k,.98],[1.75*k,-1],[-.23*k,-.08]],.02,.02,0,0,.15);
    thread(base,gold,[[1.75*k,-.98],[.35*k,-.08]],.022).position.z=.23;
    for(let j=0;j<2;j++){
      let y=-.95+j*.07;thread(base,gold,[[k*1.7,.88,.23],[k*1.7,y,.23]],.02);
      thread(base,gold,[[0,y,.23],[k*1.7,y,.23]],.018);
    }
    for(let j=0;j<3;j++){
      const x=k*(1.3-j*.24),y=-.58-j*.073;
      thread(base,gold,[[x+k*.25,-.84,.24],[x,y,.24],[x-.13*k,y-.12,.24],[x,y-.16,.24]],.013);
    }
    rosette(base,k*1.48,-.72,.26,.17);
  }
  const flap=[[-1.77,0],[1.77,0],[0,-1.36]];
  relief(lid,gold,flap,.046,.036,0,0,.13);relief(lid,pearl,flap.map(([x,y])=>[x*.95,y*.94]),.05,.01,0,-.017,.18);
  for(let k of [-1,1]){
    thread(lid,rose,[[0,-1.19,.251],[k*1.54,-.06,.251]],.015);
    for(let j=0;j<9;j++)bead(lid,gold,k*(.04+.176*j),-1.1+j*.132,.26,.026);
    rosette(lid,k*1.19,-.22,.285,.12);
  }
  bake(base);bake(lid);
  const seal=group(letter,0,-.18,.45);
  bead(seal,ruby,0,0,0,.395,.38,.088);ellipse(seal,gold,0,0,.09,.31,.31,.042);
  const c=a.crown(seal);c.root.scale.setScalar(.196);c.root.position.set(0,-.095,.1);
  const flash=halo(seal,0xffd073,0,0,.28,1.8),shine=halo(seal,0xffea99,0,0,.32,.16,1);
  const card=group(root);
  relief(card,gold,rect,.04,.02);relief(card,pearl,rect.map(([x,y])=>[x*.97,y*.95]),.05,.01,0,0,.06);
  const emblem=a.crown(card);emblem.root.position.set(0,-.12,.17);emblem.root.scale.setScalar(.55);
  const glow=halo(letter,0xffca65,0,.55,.61,5,3);
  const strands=[-1,1].map(k=>thread(root,gold,[[0,.3,.37],[k*.8,.65,.55],[k*1.42,-.34,.73],[k*2,-.47,.37]],.044));
  return {root,animate(t,aspect){
    const f=ease((t-1)/.84),u=t-2,b=ease((u-.46)/.54);
    root.visible=t>1&&t<3;
    root.scale.setScalar(Math.max(.001,Math.min(1.36,aspect*2.06)*f));
    root.rotation.y=(1-f)*-.85+.05*Math.sin(t*2);
    root.position.y=.5+.08*Math.sin(t*3);
    lid.rotation.x=-2.87*ease((u-.12)/.44);seal.scale.setScalar(Math.max(.001,1-ease((u-.11)/.2)));
    flash.material.opacity=.05+.62*ease(u*5);shine.material.opacity=u>0?.64:0;shine.position.x=-.5+clamp(u*4);
    glow.material.opacity=.24*ease((u-.13)*3);card.position.set(0,.14+1.06*ease((u-.32)/.46),.25);
    card.scale.setScalar(Math.max(.001,.76*ease((u-.27)/.31)*(1-b)));
    letter.scale.setScalar(1-.999*b);
    strands.forEach(o=>{o.visible=u>.48;o.scale.set(Math.max(.001,b*aspect*1.66),1-b,.9);});
  }};
}

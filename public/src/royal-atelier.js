import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const tau=2*Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),V=(...p)=>new T.Vector3(...p);
export function workshop(){
  const resources=new Set(),cache=new Map();
  function keep(x){resources.add(x);return x;}
  function reusable(id,fn){if(!cache.has(id))cache.set(id,keep(fn()));return cache.get(id);}
  function add(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o;}
  const group=(p,...xyz)=>add(p,new T.Group(),...xyz);
  const mesh=(p,geo,mat,...xyz)=>add(p,new T.Mesh(keep(geo),keep(mat)),...xyz);
  function basic(c){return reusable('m'+c,()=>new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide}));}
  // A soft studio reflection with alternating warm and cool bands on the chased metal.
  function enamel(light,dark,glint){
    return reusable('e'+light,()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
      hi:{value:new T.Color(light)},lo:{value:new T.Color(dark)},spark:{value:new T.Color(glint)},time
    },vertexShader:`
      varying vec3 vN,vP;
      void main(){vN=normalMatrix*normal;vP=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(vP,1.);}`,
    fragmentShader:`
      varying vec3 vN,vP;uniform vec3 hi,lo,spark;uniform float time;
      void main(){
        vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.),v=normalize(-vP),r=reflect(-v,n);
        float edge=pow(1.-abs(dot(n,v)),2.);
        float s=.5+.5*sin(9.*r.y+3.*r.x+1.4*sin(time*.85+vP.x));
        float key=pow(max(0.,dot(r,normalize(vec3(-.48,.68,.7)))),8.);
        vec3 c=mix(lo,hi,.12+.48*s+.24*n.y+.16*edge);
        c+=spark*(key*.59+pow(s,14.)*.32+edge*.28);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));
  }
  const time={value:0};
  const gold=enamel(0xffd789,0x833e20,0xfff8d8),rose=enamel(0xec9785,0x65182f,0xffefc9),
    pearl=enamel(0xfffaed,0xe9a89b,0xfff6df),ruby=enamel(0xff457c,0x680929,0xff9996),
    blue=enamel(0x809aff,0x301d78,0xafdfff),ivory=basic(0xffefbd);
  const beadGeo=reusable('bead',()=>new T.SphereGeometry(1,10,7));
  function bead(p,m,x,y,z,r,w=r,d=r){const o=mesh(p,beadGeo,m,x,y,z);o.scale.set(r,w,d);return o;}
  function thread(p,m,coords,r=.018,closed=false){
    const path=new T.CatmullRomCurve3(coords.map(q=>V(...q)),closed);
    return mesh(p,new T.TubeGeometry(path,Math.max(10,coords.length*3),r,6,closed),m);
  }
  function ellipse(p,m,x,y,z,w,h,r=.014){
    const o=mesh(p,reusable('ring'+r,()=>new T.TorusGeometry(1,r,6,64)),m,x,y,z);o.scale.set(w,h,w);return o;
  }
  function relief(p,m,points,d=.045,b=.018,...pos){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    return mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:2}),m,...pos);
  }
  const symbol=(a,s=1)=>Array.from({length:a?56:10},(_,i)=>{
    const t=i*tau/(a?56:10),r=(i%2?.49:1)*s;
    return a?[s*Math.sin(t)**3,s*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16]:[r*Math.sin(t),r*Math.cos(t)];
  });
  function rosette(p,x,y,z,r,m=pearl){
    for(let i=0;i<5;i++){let a=i*tau/5;bead(p,m,x-r*.58*Math.sin(a),y+r*.58*Math.cos(a),z,r*.36,r*.6,r*.22).rotation.z=a;}
    bead(p,gold,x,y,z+r*.19,r*.32);
  }
  // Bake static decorative assemblies by material. Articulated groups remain independent.
  function bake(p){
    const batches=new Map();
    for(const child of [...p.children]){
      if(!child.isMesh)continue;
      const m=child.material;
      if(!batches.has(m))batches.set(m,[]);
      child.updateMatrix();
      const geo=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
      batches.get(m).push(geo.applyMatrix4(child.matrix));p.remove(child);
    }
    for(const [m,geos] of batches){
      const geo=mergeGeometries(geos,false);mesh(p,geo,m);
      geos.forEach(x=>x.dispose());
    }
    return p;
  }
  function texture(id,w,h,draw){
    return reusable('canvas'+id,()=>{
      const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
      const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
    });
  }
  const light=texture('light',128,128,c=>{
    const gr=c.createRadialGradient(64,64,0,64,64,64);
    for(const [k,v] of [[0,1],[.14,.74],[.38,.31],[.72,.08],[1,0]])gr.addColorStop(k,'rgba(255,255,255,'+v+')');
    c.fillStyle=gr;c.fillRect(0,0,128,128);
  });
  function halo(p,c,x,y,z,w,h=w,opacity=.6){
    const o=add(p,new T.Sprite(keep(new T.SpriteMaterial({map:light,depthWrite:false,opacity,color:c,blending:T.AdditiveBlending,toneMapped:false}))),x,y,z);
    o.scale.set(w,h,1);return o;
  }
  function crown(p,stone=ruby){
    const root=group(p),frame=group(root),stones=group(root);
    for(let j=0;j<3;j++){
      const y=j*.084;
      thread(frame,j===1?rose:gold,[[-1,y,0],[-.6,y-.105,.17],[0,y-.135,.23],[.6,y-.105,.17],[1,y,0]],.055);
    }
    for(let i=-2;i<=2;i++){
      const x=i*.44,y=1.05-Math.abs(i)*.17,z=.23-x*x*.26;
      const coords=[[x-.22,.14,z],[x-.115,y*.53,z+.03],[x*1.19,y,z],[x+.115,y*.53,z+.03],[x+.22,.14,z]];
      thread(frame,gold,coords,.044);
      thread(frame,rose,[[x-.16,.16,z],[x,y*.68,z+.035],[x+.16,.16,z]],.023);
      bead(stones,i%2?pearl:stone,x*1.19,y+.035,z,.073);
      bead(stones,i%2?pearl:stone,x,y*.4,z+.055,.069,.13,.065);
    }
    for(let j=-6;j<=6;j++)bead(stones,pearl,j*.15,-.05+.11*(j/6)**2,.28-.21*(j/6)**2,.032);
    relief(stones,gold,symbol(true,.27),.05,.023,0,.48,.28);
    relief(stones,stone,symbol(true,.21),.07,.015,0,.48,.35);
    bake(frame);bake(stones);return {root,frame,stones};
  }
  function butterfly(p){
    const root=group(p),wings=[];
    for(const k of [-1,1]){
      const w=group(root);wings.push(w);
      for(const lower of [false,true]){
        const pts=lower?[[0,0],[.3,.11],[.68,-.09],[.62,-.4],[.29,-.51],[.1,-.29]]:[[0,.01],[.16,.43],[.91,.78],[.82,.25],[.57,.02]];
        const outline=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x*k,y,0)),true).getPoints(24).slice(0,-1).map(p=>p.toArray());
        const mat=reusable('wing',()=>new T.MeshBasicMaterial({color:0xffcb53,transparent:true,opacity:.67,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
        relief(w,mat,outline,.003,.004);
        thread(w,ivory,outline,.026,true);
        for(let i=1;i<7;i++)thread(w,gold,[[0,0,.02],[outline[i*3][0]*.54,outline[i*3][1]*.74,.025],outline[i*3]],.013);
      }
      for(let j=0;j<4;j++)bead(w,ivory,k*(.59+.06*j),.23+j*.12,.035,.027);
      for(let j=0;j<6;j++)bead(w,j%2?gold:ivory,k*(.15+.079*j),-.255-.083*Math.sin(j*.74),.032,.022,.046,.01);
      thread(w,gold,[[0,.17,.03],[.12*k,.41,.04],[.21*k,.45,.04]],.01);
      bake(w);
    }
    bead(root,gold,0,0,0,.067,.36,.06);halo(root,0xffc453,0,0,-.09,2.35);
    return {root,flap(t){wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*(.5+.65*Math.sin(t*23+Math.sin(t*4)*1.67+i*.087)));}};
  }
  return {keep,add,group,mesh,basic,gold,rose,pearl,ruby,blue,ivory,bead,thread,ellipse,relief,symbol,rosette,bake,texture,halo,crown,butterfly,time,
    dispose(){resources.forEach(x=>x.dispose());resources.clear();cache.clear();}};
}

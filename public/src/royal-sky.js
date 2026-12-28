import * as T from 'three';
import {tau,clamp,ease} from './royal-atelier.js';
const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.545;return x-Math.floor(x);};

export function sky(a,low){
  const backdrop=new T.Scene(),banks=new T.Scene(),clouds=[];
  const uniforms={clock:a.time,veil:{value:1},sun:{value:0},aspect:{value:1},gap:{value:0}};
  const quad=a.mesh(backdrop,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,uniforms,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`
      varying vec2 v;uniform float clock,veil,sun,aspect,gap;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
      void main(){
        vec2 p=(v-.5)*vec2(aspect,1.);
        vec2 s=p-vec2(aspect*.37,.61);float r=length(s);
        float a=atan(s.x,-s.y)+.018*sin(clock*.5);
        float ray=pow(max(0.,.55+.24*sin(18.*a)+.21*cos(34.*a)+.1*cos(57.*a)),4.);
        vec3 c=mix(vec3(.99,.78,.77),vec3(.38,.32,.67),smoothstep(.22,1.1,v.y));
        c+=vec3(.09,.085,.16)*exp(-5.*abs(p.x+.48));
        c+=vec3(.58,.43,.19)*exp(-3.3*r)+ray*vec3(.182,.165,.095)*max(0.,1.05-r);
        c+=vec3(.17,.14,.065)*exp(-2.*length(p))*(.6+.6*sun);
        c=mix(c,vec3(1.,.936,.87),(1.-smoothstep(.02,.27,v.y))*.89);
        vec2 star=p*60.;float h=hash(floor(star));
        if(h>.8)c+=vec3(.75,.66,.45)*max(0.,1.-length(fract(star)-.5)*14.)*(.68+.28*sin(clock*2.+h*168.));
        c+=vec3(hash(gl_FragCoord.xy)-.5)/255.;
        c=mix(c,c*vec3(.41,.29,.56),sun*.93);
        float mist=mix(1.,smoothstep(.14,.53,length(p)),gap);
        gl_FragColor=vec4(c,veil*mist);
      }`
  }));
  quad.frustumCulled=false;
  // A few reusable translucent cumulus volumes baked from hundreds of lit radial lobes.
  function billows(id){
    return a.texture('mist'+id,768,384,(c,w,h)=>{
      for(let i=0;i<225;i++){
        const u=rand(i+id*400),v=rand(i*4+id),m=Math.sin(u*Math.PI);
        const x=.11*w+u*.78*w,y=h*(.77-.39*m*v+.042*Math.sin(u*17+id));
        const r=(.061+.143*rand(i*3.5+id))*(.56+m*.69)*h;
        const gr=c.createRadialGradient(x,y-r*.32,r*.12,x,y,r);
        const lower=y>h*.6;
        gr.addColorStop(0,lower?'rgba(249,225,245,.78)':'rgba(255,251,235,.96)');
        gr.addColorStop(.6,lower?'rgba(220,197,233,.42)':'rgba(255,228,225,.66)');
        gr.addColorStop(.86,'rgba(232,206,232,.25)');gr.addColorStop(1,'rgba(190,165,225,0)');
        c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);
      }
      c.globalCompositeOperation='destination-in';
      const fade=c.createLinearGradient(0,0,0,h);
      fade.addColorStop(0,'transparent');fade.addColorStop(.17,'white');fade.addColorStop(.78,'white');fade.addColorStop(1,'transparent');
      c.fillStyle=fade;c.fillRect(0,0,w,h);
      // Warp the density with four octaves of coherent turbulence for soft, irregular cloud edges.
      const src=c.getImageData(0,0,w,h).data,dst=c.createImageData(w,h);
      const grid=new Float32Array(65536);
      for(let i=0;i<grid.length;i++)grid[i]=rand(i+id)-.5;
      function noise(x,y){
        const i=Math.floor(x),j=Math.floor(y),s=ease(x-i),t=ease(y-j),l=(j*256+i)&65535;
        return (grid[l]*(1-s)+grid[(l+1)&65535]*s)*(1-t)+(grid[(l+256)&65535]*(1-s)+grid[(l+257)&65535]*s)*t;
      }
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const k=4*(x+y*w),u=x/44,v=y/44;
        const d=noise(u,v)*28+noise(u*2,v*2)*15+noise(u*4,v*4)*7+noise(u*9,v*9)*4;
        const l=4*(Math.min(w-1,Math.max(0,Math.round(x+noise(u*2+9,v)*12)))+w*Math.min(h-1,Math.max(0,Math.round(y+d))));
        for(let ch=0;ch<3;ch++)dst.data[k+ch]=src[l+ch]+d*.43;
        dst.data[k+3]=src[l+3];
      }
      c.putImageData(dst,0,0);
    });
  }
  for(let j=0;j<(low?4:6);j++)for(const k of [-1,1]){
    const o=a.add(banks,new T.Sprite(a.keep(new T.SpriteMaterial({map:billows((j+(k+1))%3),transparent:true,depthWrite:false,toneMapped:false}))));
    clouds.push({o,k,j});
  }
  function update(camera,g,split,veil,sun,glimpse){
    const asp=camera.aspect,c=g.reduced?0:a.time.value;
    uniforms.veil.value=veil;uniforms.sun.value=sun;uniforms.aspect.value=asp;
    uniforms.gap.value=g.short?0:(glimpse?.23*(1-ease(g.opening-1)):0)+.67*split;
    banks.position.copy(camera.position);banks.quaternion.copy(camera.quaternion);
    for(const {o,k,j} of clouds){
      const depth=12+j*4,view=2*depth*Math.tan(camera.fov*Math.PI/360);
      const x=[.39,.48,.27,.26,.55,.36][j],y=[-.29,.02,-.45,-.085,.22,-.22][j];
      const size=[.89,.58,.89,.72,.62,.6][j]*Math.max(.85,asp);
      const w=size*view*(1+split*.31+.022*Math.sin(c*.21+j));
      o.position.set(view*(k*(x*asp+split*(.46+j*.038)*Math.max(asp,1))+.034*Math.sin(c*.105+j*2)),
        view*(y+.027*Math.sin(c*.18+j+k)-.036*split),-depth);
      o.scale.set(w,w*.49,1);
      o.material.opacity=(j===1||j>=4?.44:.89)*(1-ease((split-.81)/.19));
      o.material.color.setRGB(1-sun*.77,.99-sun*.84,1-sun*.62);
      o.visible=o.material.opacity>.005;
    }
  }
  return {backdrop,banks,update};
}

// Reuse a fixed vertex buffer. No per-spark Object3D allocation, even for fireworks.
export function sparks(a,parent,low){
  const capacity=low?2600:7600,position=new Float32Array(capacity*3),colour=new Float32Array(capacity*4),size=new Float32Array(capacity);
  const geo=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',position,3],['tint',colour,4],['radius',size,1]])
    geo.setAttribute(key,new T.BufferAttribute(arr,n).setUsage(T.DynamicDrawUsage));
  const mat=a.keep(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{unit:{value:1}},
    vertexShader:`
      attribute vec4 tint;attribute float radius;varying vec4 c;uniform float unit;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);c=tint;gl_Position=projectionMatrix*p;gl_PointSize=max(1.,unit*radius*12./max(.1,-p.z));}`,
    fragmentShader:`varying vec4 c;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float l=length(p);
      float star=max(0.,1.-l)*(max(0.,1.-p.x*9.)+max(0.,1.-p.y*9.));
      gl_FragColor=vec4(c.rgb,c.a*(star*.71+pow(max(0.,1.-l),3.)));}`}));
  const points=a.add(parent,new T.Points(a.keep(geo),mat));points.frustumCulled=false;points.renderOrder=6;
  const palette=[[1,.72,.3],[1,.32,.54],[.9,.86,.99],[.71,.46,1],[.3,.64,1]];
  let count=0;
  function dot(x,y,z,r,alpha,i=0){
    if(count>=capacity||alpha<.01)return;
    const c=palette[i],j=count*3,k=count*4;
    position[j]=x;position[j+1]=y;position[j+2]=z;
    colour[k]=c[0];colour[k+1]=c[1];colour[k+2]=c[2];colour[k+3]=alpha;
    size[count++]=r;
  }
  const seeds=Array.from({length:capacity},(_,i)=>[rand(i),rand(i+.23),rand(i+.477)]);
  const heart=a.symbol(true),star=a.symbol(false);
  function fire(t,love,asp,small){
    const bursts=small?14:25,bits=small?60:94;
    for(let i=0;i<bursts;i++){
      const age=t-3-(i<6?i*.132:.14+rand(i)*1.28);
      if(age<0||age>1.7)continue;
      const arc=i*2.39996,side=i%2?-1:1;
      const x=i<6?side*asp*(i<2?3.34:2.63):Math.sin(arc)*14;
      const z=i<6?-(i%3)*1.5:11-17*Math.cos(arc);
      const y=i<6?[1.8,.58,-.52,2.72,2.86,-1.2][i]:.4+rand(i+50)*3.4;
      const kind=i===2||i===3?1:i===4?2:i%3===1?3:0;
      for(let j=0;j<bits;j++){
        const u=j/bits,b=u*tau,[q,v]=seeds[i*bits+j];
        let dx=Math.cos(b),dy=Math.sin(b),dz=0;
        if(kind===1){
          const line=love?heart:star,idx=u*line.length,l=Math.floor(idx),f=idx-l;
          dx=line[l][0]*(1-f)+line[(l+1)%line.length][0]*f;
          dy=line[l][1]*(1-f)+line[(l+1)%line.length][1]*f;
        }else if(kind===2){dx=2*u-1;dy=.8*Math.abs(Math.sin(u*Math.PI*5))-.35;}
        else{dz=q*2-1;dx*=Math.sqrt(1-dz*dz);dy*=Math.sqrt(1-dz*dz);}
        for(let k=0;k<(small?3:5);k++){
          const d=age-.05*k;if(d<0)break;
          const reach=(1-Math.exp(-d*3.1))*(kind===1||kind===2?1.38:1+v*1.22)*Math.min(1,.41+asp*.5);
          dot(x+reach*dx,y+reach*dy-(kind===3?1.7:.47)*d*d,z+reach*dz,k?.128:.183,(1-ease((age-.42)/1.24))/(1+k*.58),kind===3?0:(i+j%2)%5);
        }
      }
    }
  }
  function update(g,asp,h,anchor,guide,small){
    const t=g.t,c=a.time.value,open=g.opening,show=g.short?1-g.fade:1-ease((t-7)/4.6);
    count=0;mat.uniforms.unit.value=h*.1;
    for(let i=0;i<(small?164:382);i++){
      const [x,y,z]=seeds[i];
      dot((x-.5)*12*asp+.14*Math.sin(c*.42+i),((y*12+c*.16)%12)-6-3*ease((t-5)/2),z*5-3,.041+.125*z,show*(.64+.32*Math.sin(c*2+i)),i%3?0:2);
    }
    if(!g.short&&open>.61&&open<3){
      const gather=1-ease((open-.62)/1.01),release=ease((open-2.13)/.87);
      for(let i=0;i<(small?270:720);i++){
        const [x,y,z]=seeds[i],b=x*tau,r=gather*6*y+release*(1+4*y)+.28;
        dot(r*Math.cos(b),r*Math.sin(b)+.4,z,.14,.92*(1-release),i%4?0:1);
      }
    }
    if(!g.short&&g.index>=4&&t<2){
      for(const [j,pos] of anchor.entries()){
        const picked=g.choice===['A','B'][j],f=ease(t);
        for(let i=0;i<(picked?178:73);i++){
          const [x,y,z]=seeds[i],b=tau*x+c*.44;
          // Disperse the unchosen outline, then draw its motes across the gap.
          if(!picked&&t>=0&&t<1){
            const draw=ease((t-.22*y)/.78);
            dot((1-draw)*pos.x+Math.cos(b)*(1.65+y)*Math.sin(t*Math.PI),
                pos.y+(z-.5)*4*(1-draw)+Math.sin(draw*Math.PI)*Math.cos(b),1+y,.16,1-draw*.71,i%3?0:j?4:1);
          }
          dot(pos.x+(1.66+y*.36)*Math.cos(b)*pos.s*(picked?1:1-f),pos.y+((z*4.6+c*.37)%4.6-2.3)*pos.s+.25*Math.sin(b),.54+y,.127,1-ease(t-1),i%3?0:j?4:1);
        }
      }
    }
    if(!g.short&&t>.9&&t<3.4){
      const end=ease((t-2.7)/.7);
      for(let i=0;i<(small?850:2180);i++){
        const [x,y,z]=seeds[i],b=x*tau+c*(y+.36),rise=ease((t-1-y*.45)/.62),gather=ease((t-1.91-z*.35)/.56);
        const r=(.42+z*.77)*(1-gather),u=x*2-1;
        dot(Math.cos(b)*r+u*gather,(-1.4+4.5*rise*y)*(1-gather)+(1.89+.89*y*Math.abs(Math.cos(u*Math.PI*2.5)))*gather,.48+Math.sin(b)*r,.063+y*.067,(1-end)*rise,i%4?0:g.choice==='A'?1:4);
      }
    }
    if(!g.short&&t>=3&&t<4.83){
      const b=(t-3)*2.73;
      fire(3+b%2.52,g.choice==='A',asp,small);
    }
    if(guide.visible)for(let i=0;i<58;i++){
      const u=i/58;dot(guide.position.x+.86*u*Math.cos(3*c-2*u),guide.position.y+u*(.39+.29*Math.sin(c*4-i*.06)),guide.position.z,.1,(1-u)*.8);
    }
    geo.setDrawRange(0,count);Object.values(geo.attributes).forEach(x=>x.needsUpdate=true);
  }
  return {update};
}

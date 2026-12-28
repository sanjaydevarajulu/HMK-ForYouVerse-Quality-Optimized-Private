// Original Web Audio score. No media downloads, global timers or autoplay override.
export function royalScore(context,enabled,music) {
  let bus,wind,bed,sample,next=0,beat=0,stopped=false;
  const api={enabled,unlock,cue,step,stop,toggle(){
    api.enabled=!api.enabled;
    if(api.enabled)unlock();
    if(bus)bus.gain.setTargetAtTime(api.enabled?.32:0,context.current.currentTime,.04);
  }};
  function unlock(){
    if(!api.enabled||stopped)return;
    try{
      const A=window.AudioContext||window.webkitAudioContext;
      const c=context.current??=new A();
      if(c.state==='suspended')c.resume().catch(()=>{});
      if(bus)return;
      bus=c.createGain();bus.gain.value=.32;bus.connect(c.destination);
      sample=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
      const data=sample.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      wind=noise(500,.11,0);bed=c.createGain();bed.gain.value=0;bed.connect(bus);
    }catch{/* silent browsers continue visually */}
  }
  function noise(hz,vol,duration,pan=0){
    const c=context.current,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();
    s.buffer=sample;s.loop=!duration;f.frequency.value=hz;p.pan.value=pan;g.gain.value=vol;
    s.connect(f).connect(g).connect(p).connect(bus);s.start();
    if(duration){g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);s.stop(c.currentTime+duration);}
    return s;
  }
  function tone(hz,delay,length,volume,dest=bus,type='sine',attack=.018){
    const c=context.current,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;
    o.frequency.value=hz;o.type=type;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(g).connect(dest);o.start(t);o.stop(t+length+.05);
  }
  function cue(event){
    if(!api.enabled||stopped)return;
    if(event==='SKY_REVEAL')unlock();
    if(!bus||context.current.state!=='running')return;
    const notes={SKY_REVEAL:[523,784],ROYAL_INVITATION:[784,988,1568],INVITATION_OPENING:[1318,1568],
      JOURNEY_CONFIRMATION:[880,1318],PORTAL_AWAKENING:[98,196,392,784],ROYAL_CROWN_FORMATION:[659,988,1318,1976],
      KINGDOM_REVEAL:[196,392,523,784],FOREST_EXPEDITION:[880,1175,1047],FOUNTAIN_SHOWCASE:[523,659,784,988,1318],
      WISH_TREE_SHOWCASE:[392,587,784],wish:[1047,1568],DREAM_SWING_SHOWCASE:[440,554,659,880],
      PETAL_GATE_SHOWCASE:[523,880,1047],petals:[1175,1318,1568],ARCHITECTURE_SHOWCASE:[330,494,659],
      KINGDOM_PANORAMA:[196,392,659,988],PRINCESS_REVEAL:[392,494,587,784],greeting:[659,784,988],
      title:[262,392,523,659,784],BUTTERFLY_FORMATION:[1568,2093],STAGE_ONE_AWAKENING:[659,784,1047]};
    notes[event]?.forEach((n,i)=>tone(n,i*.105,1.65,n<250?.22:.07));
    if(event==='ROYAL_CELEBRATION'||event==='burst'){noise(1150,.29,.74,event==='burst'?.65:-.65);tone(68,0,.72,.24);}
    if(event==='FOUNTAIN_SHOWCASE')noise(2400,.17,4.6);
    if(event==='FOREST_EXPEDITION')noise(680,.14,3.8);
    if(event==='CLOUD_SEPARATION')noise(930,.27,2.9);
  }
  function step(g){
    if(!bus||stopped||!api.enabled||context.current.state!=='running')return;
    const c=context.current,t=c.currentTime;
    if(music&&t>=next){
      const chord=[[196,293.66,392,493.88],[164.81,246.94,329.63,392],[130.81,196,329.63,440],[146.83,220,293.66,369.99]][beat++%4];
      chord.forEach((hz,i)=>{tone(hz,0,4.6,.054,bed,'triangle',.86);tone(hz*1.003,.02,4.3,.04,bed,'sine',.79);});
      next=t+2.1;
    }
    bed.gain.setTargetAtTime(g.t>0&&g.t<10?1:g.t>47?.85:.45,t,.45);

    if(g.t>59.1||g.fade>.74)bus.gain.setTargetAtTime(.001,t,.32);
  }
  function stop(){
    if(stopped)return;stopped=true;
    wind?.stop();bus?.disconnect();bed?.disconnect();wind=bus=bed=sample=null;
  }
  return api;
}

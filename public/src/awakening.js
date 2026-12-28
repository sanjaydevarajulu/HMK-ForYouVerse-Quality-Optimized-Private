// Sole clock is mountWorld's animation frame. Async operations have no animation callbacks.
export const phases = ('AUTHENTICATED SKY_REVEAL ROYAL_INVITATION INVITATION_OPENING JOURNEY_SELECTION JOURNEY_CONFIRMATION JOURNEY_SAVING CINEMATIC_PRELOAD PORTAL_AWAKENING ROYAL_CELEBRATION BUTTERFLY_FORMATION CLOUD_SEPARATION KINGDOM_REVEAL FOREST_EXPEDITION FOUNTAIN_SHOWCASE WISH_TREE_SHOWCASE DREAM_SWING_SHOWCASE PETAL_GATE_SHOWCASE ARCHITECTURE_SHOWCASE KINGDOM_PANORAMA PRINCESS_REVEAL STAGE_ONE_AWAKENING GAMEPLAY_HANDOFF GAMEPLAY_ACTIVE').split(' ');
export const beats=[0,5,10,15,18,20,25,30,35,40,43,47,50,55,59];
const cues=[[3,'ROYAL_CROWN_FORMATION'],[6.2,'burst'],[7.7,'burst'],[8,'title'],[28,'burst'],[34,'wish'],[41,'petals'],[53,'greeting'],[58,'title']];
const captions=[4,6.5,8,9,10.8,14,15.85,19,21.2,34,35.9,54,55.95,58,59,60];
export function awakening({connect,notify,restore,complete,audio,reduced=false}) {
  let generation=0, ticked=false;
  const g={
    index:0,clock:0,age:0,t:-1,opening:0,choice:null,profile:null,error:'',returning:false,
    reduced,audio,ready:false,skip:false,active:true,busy:false,asking:false,missing:false,finished:false,
    get phase(){return phases[this.index];},
    get short(){return this.returning || this.reduced || this.skip;},
    async load(){
      if(g.busy||!g.active||g.profile)return;
      const epoch=generation;
      g.busy=true;g.error='';go(1);
      try{
        const db=await connect(),p=await db.lookup();
        if(generation!==epoch)return;
        g.store=db;
        if(p)admit(p,false);
        else g.missing=true;
      }catch(e){g.error=e?.code==='permission-denied'?'Your royal invitation needs access. Check that this account is invited by the owner.':'We couldn’t reach the royal archive. Check your connection and retry.';}
      finally{if(generation===epoch){g.busy=false;notify();}}
    },
    select(choice){
      if(g.index!==4||!['A','B'].includes(choice)||!g.missing)return;
      g.choice=choice;audio.unlock();go(5);
    },
    cancel(){if(g.index===5&&!g.asking){g.choice=null;go(4);}},
    async confirm(){
      if(g.busy||!g.choice||g.profile||!(g.index===5 && g.asking || g.index===6 && g.error))return;
      const epoch=generation;
      g.busy=true;g.error='';go(6);
      try{
        const {p,created}=await g.store.lock(g.choice);
        if(generation!==epoch)return;
        admit(p,created);
      }catch{g.error='Your choice is still here. We couldn’t verify the seal. Reconnect and retry.';}
      finally{if(generation===epoch){g.busy=false;notify();}}
    },
    chooseAgain(){if(g.index===5){g.asking=false;g.cancel();}},
    replay(score){
      if(!g.profile||g.active)return;
      audio=g.audio=score;audio.unlock();
      Object.assign(g,{active:true,playingAgain:true,finished:false,skip:false,paused:false,returning:false,t:0,clock:0,fade:0,ready:false});
      ticked=false;go(7);
    },
    seek(t){
      if(!g.active||!g.qa||!g.ready||g.short||!Number.isFinite(t))return;
      g.t=Math.min(60,Math.max(0,t));g.paused=true;g.finished=false;g.clock=g.t;
      g.index=8+beats.findLastIndex(b=>g.t>=b);g.age=g.t-beats[g.index-8];notify();
    },
    skipFlight(){if(g.profile&&g.active){g.skip=true;g.paused=false;g.fade=0;notify();}},
    tick(delta,worldReady){
      if(!g.active||g.paused||g.finished)return;
      // Pause on hidden tabs and large GPU stalls, without tying any phase to a frame count.
      let dt=Math.min(.48,Math.max(0,delta));
      if(!ticked){dt=0;ticked=true;}
      g.clock+=dt;g.age+=dt;
      if(g.index===1&&g.missing&&g.age>=1){const extra=g.age-1;go(2);g.age=extra<dt?extra:0;}
      else if(g.index===2&&g.age>=1){const extra=g.age-1;go(3);g.age=extra;}
      else if(g.index===3&&g.age>=1){const extra=g.age-1;go(4);g.age=extra;}
      else if(g.index===5&&!g.asking&&g.age>=.5){g.asking=true;notify();}
      else if(g.profile){
        if(g.short){
          const length=g.skip?.7:2.4;
          g.fade=Math.min(worldReady?1:.32,g.fade+dt/length);
          if(g.fade>=1)g.finished=true;
        }else{
          if(worldReady){
            if(!g.ready){g.ready=true;go(8);dt=0;}
            const before=g.t;
            g.t=Math.min(60,g.t+dt);
            for(let k=1;k<beats.length;k++)if(before<beats[k]&&g.t>=beats[k])go(8+k);
            for(const [at,id] of cues)if(before<at&&g.t>=at)audio.cue(id);
            if(captions.some(b=>before<b&&g.t>=b))notify();
            if(g.t>=60)g.finished=true;
          }
        }
      }
      g.opening=g.index===1?Math.min(1,g.age):g.index===2?1+g.age:g.index===3?2+g.age:3;
      audio.step(g);
    },
    presented(){
      if(!g.finished||!g.profile||!g.active)return;
      g.active=false;go(phases.length-1);audio.stop();complete(g);
    },
    dispose(){generation++;g.active=false;audio.stop();}
  };
  function go(i){g.index=i;g.age=0;audio.cue(phases[i]);notify();}
  function admit(p,created){
    if(!p?.locked||!['A','B'].includes(p.journey))throw Error('Invalid profile');
    g.profile=p;g.choice=p.journey;g.missing=false;g.returning=!created;g.t=0;g.fade=0;
    restore(p,created);go(7);
  }
  return g;
}

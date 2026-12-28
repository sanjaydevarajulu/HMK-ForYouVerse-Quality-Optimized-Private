import {LoginGate} from './login.js';
import {PetalHouse} from './petal-house-ui.js';
import {finish as finish2048} from './royal-2048.js';
import {Royal2048} from './royal-2048-ui.js';
import {RoyalPanel} from './royal-panels.js';
import {gifts,claim,kingdomDone} from './royal-rewards.js';
import {exportBackup,restoreBackup} from './royal-backup.js';
import {GAZEBO_ACTIONS} from './royal-gazebo.js';
import {EFFECTS,DEFAULT_EFFECTS,INTENSITIES,PRESETS,normalizeEffects} from './effect-settings.js';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { environment, weatherFor } from './environment.js';
import {mergeProgress} from './journey-store.js';
import {awakening} from './awakening.js';
import {royalScore} from './royal-score.js';
import {JourneyGate,PersonalQuestion} from './journey-ui.js';
import { KeyCollection, KeyArt } from './mini-ui.js';
import { ExpertGame } from './expert-ui.js';
import { miniConfig } from './minigames.js';
import { levelInfo } from './advanced-config.js';
import {
  worlds,
  initial,
  dayIndex,
  status,
  dateLabel,
  finale,
  keyCount, openKeyTreasure,
} from './rules.js';
import {yieldForPaint} from './assets.js';
import {designFor} from './world-design.js';
import {startWorldMusic} from './world-music.js';
import {activitiesFor,getActivity,stampActivity,collectActivityToken,tokenCount} from './activities.js';

const h = React.createElement;
// Dedicated local QA build; never enable this in the final release.

const STORAGE_KEY = 'hmk-qa-expert-all85-v1';
const OLD_STORAGE_KEY = 'hmk-qa-expert-level1-v1';
const btn = (text, fn, disabled = false, cls = '') =>
  h('button', { onClick: fn, disabled, className: cls }, text);
const IST_TIME_ZONE='Asia/Kolkata';
function istParts(ms){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:IST_TIME_ZONE,hour:'2-digit',minute:'2-digit',year:'numeric',month:'2-digit',day:'2-digit',hour12:false}).formatToParts(new Date(ms));
  const pick=t=>parts.find(p=>p.type===t)?.value||'00';
  return {hour:+pick('hour'),minute:+pick('minute'),year:pick('year'),month:pick('month'),day:pick('day')};
}

function App({store,storage,account,onLogout,onAccount,qa,canImport,authError,authBusy}) {
  const TEST_ALL_LEVELS=false;
  const [state, setState] = useState(() => {
    try {
      const saved=storage.getItem(STORAGE_KEY);if(saved)return {...initial(),...JSON.parse(saved)};
      // Migrate approved Level 1 only; old easy-level rewards cannot bypass the new three-trial gate.
      const old=JSON.parse(storage.getItem(OLD_STORAGE_KEY)||'{}'),base=initial(),done=old.done?.[1]?{1:old.done[1]}:{},miniDone=old.miniDone?.[1]?{1:true}:{},stars=done[1]||0;
      for(const k of ['locale','weather','timeMode','weatherMode','graphics','miniSound'])if(old[k]!==undefined)base[k]=old[k];
      return {...base,done,miniDone,attempts:old.attempts?.[1]?{1:old.attempts[1]}:{},stars,lifetime:stars};
    } catch {
      return initial();
    }
  });
  const [effectsOpen,setEffectsOpen]=useState(false);
  const selectedEffects=normalizeEffects(state.magicEffects);
  const setEffects=v=>setState(old=>({...old,magicEffects:v}));
  const effectsPanel=()=>h('section',{className:'magic-panel','aria-label':'Magic Effect Studio'},
    h('div',{className:'magic-heading'},h('h3',null,'Magic Effect Studio'),btn('Close',()=>setEffectsOpen(false))),
    h('p',null,'Combine live 3D effects · '+selectedEffects.length+'/13 active'),
    h('label',null,'Intensity ',h('select',{value:state.magicIntensity||'Ultra',onChange:e=>setState(o=>({...o,magicIntensity:e.target.value}))},...INTENSITIES.map(v=>h('option',{key:v},v)))),
    h('div',{className:'magic-grid'},...EFFECTS.map(v=>h('label',{key:v},h('input',{type:'checkbox',checked:selectedEffects.includes(v),onChange:e=>setEffects(e.target.checked?[...selectedEffects,v]:selectedEffects.filter(x=>x!==v))}),v))),
    h('div',{className:'magic-buttons'},btn('Select all',()=>setEffects([...EFFECTS])),btn('Clear all',()=>setEffects([])),btn('Reset',()=>setState(o=>({...o,magicEffects:[...DEFAULT_EFFECTS],magicIntensity:'Ultra'})))),
    h('div',{className:'magic-buttons'},...Object.entries(PRESETS).map(([k,v])=>btn(k,()=>setEffects(v)))),
    h('div',{className:'magic-buttons'},btn('Save my preset',()=>setState(o=>({...o,magicPreset:{effects:selectedEffects,intensity:o.magicIntensity||'Ultra'}}))),btn('Load my preset',()=>setState(o=>({...o,magicEffects:o.magicPreset.effects,magicIntensity:o.magicPreset.intensity})),!state.magicPreset)),
    h('small',null,'Ultra is the default; particle density adapts to graphics quality. Fireworks are off by default.'));

  const [world, setWorld] = useState(0);
  const [level, setLevel] = useState(1);
  const [tab, setTab] = useState('Map');
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(Date.now());
  const day=store.day;
  useEffect(()=>{if(state.royal2048&&!state.royal2048.finished&&now>=state.royal2048.end)setState(s=>finish2048(s,now));},[now,state.royal2048]);
  const [mountKey,retryMount]=useState(0)
  const [preparing,stageLoading]=useState('Preparing your kingdom')
  const [sceneError, setSceneError] = useState('');
  const [princessStatus,setPrincessStatus]=useState('loading');
  const [followCamera,setFollowCamera]=useState(true);
  const [gyroStatus,setGyroStatus]=useState('off');
  const [worldOnly,setWorldOnly]=useState(true);
  const [celebration,setCelebration]=useState(null);
  const [miniLevel,setMiniLevel]=useState(null);
  const [landmark,setLandmark]=useState(null);
  const [wishToast,setWishToast]=useState(null);
  const [royalNotice,setRoyalNotice]=useState('');
  const notified=useRef(new Set());
  const [parkOpen,setParkOpen]=useState(false),[parkPick,setParkPick]=useState(null),[parkRun,setParkRun]=useState(null),[wish,setWish]=useState('');
  const wishRef=useRef('');const wishStartMoment=useRef(false);
  const [gazeboAction,setGazeboAction]=useState('');
  const [gazeboMessage,setGazeboMessage]=useState('');
  const [experienceView,setExperienceView]=useState('cinema');
  const experienceActive=parkRun?.status==='active'&&parkRun.tokenIndex==null;
  const experienceTravel=parkRun?.status==='travelling'&&parkRun.tokenIndex==null;
  const experienceMode=experienceActive||experienceTravel;
  const gazeboMode=world===0&&parkRun?.id==='tea'&&experienceActive;
  const gazeboReady=gazeboMode&&parkRun.gazeboReady;
  useEffect(()=>{if(!gazeboMode){setGazeboAction('');setGazeboMessage('');}},[gazeboMode]);
  const priorWorldOnly=useRef(null);
  const worldOnlyRef=useRef(worldOnly);worldOnlyRef.current=worldOnly;
  function exitExperience(){worldRef.current?.stopActivity();setParkRun(null);if(priorWorldOnly.current!==null){setWorldOnly(priorWorldOnly.current);priorWorldOnly.current=null;}}
  function chooseExperienceView(mode){worldRef.current?.setExperienceView(mode);setExperienceView(mode);}
  const [controlsHidden,setControlsHidden]=useState(false);
  const hideTimer=useRef(null);
  function revealControls(){setControlsHidden(false);clearTimeout(hideTimer.current);if(worldOnly&&!parkOpen&&!effectsOpen&&!experienceMode)hideTimer.current=setTimeout(()=>setControlsHidden(true),3000);}
  useEffect(()=>{revealControls();return()=>clearTimeout(hideTimer.current);},[worldOnly,world,tab,parkOpen,effectsOpen,experienceMode]);
  const parkList=activitiesFor(world);
  useEffect(()=>{setParkOpen(false);setParkPick(null);setParkRun(null);setWish('');wishRef.current='';},[world,tab]);
  function pickActivity(id){worldRef.current?.stopActivity();setParkPick(id);setParkRun(null);setParkOpen(true);}
  function startActivity(id,tokenIndex=null){const a=getActivity(world,id);if(!a)return;if(a.kind==='wish'){if(!wish.trim())return;wishRef.current=wish.trim().slice(0,180);const p=istParts(Date.now());wishStartMoment.current=p.minute===11&&(p.hour===11||p.hour===23);}if(worldRef.current?.beginActivity(id,tokenIndex)){setFollowCamera(true);setParkPick(id);setParkOpen(false);}}
  function parkEvent(event,w){
   if(event.status==='travelling'&&event.tokenIndex==null)store.start(w,event.id)
   if(event.status==='cancelled')store.cancel(w,event.id)
   if(event.status==='complete'&&event.tokenIndex==null)store.finish(w,event.id).then(r=>{if(r)applyProfile(r.p)}).catch(()=>syncMessage('Visit pending verification.'))
   setParkRun(event);if(event.status==='travelling'&&event.tokenIndex==null){priorWorldOnly.current??=worldOnlyRef.current;setWorldOnly(true);setExperienceView('cinema');}if(['complete','cancelled'].includes(event.status)&&priorWorldOnly.current!==null){setWorldOnly(priorWorldOnly.current);priorWorldOnly.current=null;}if(event.status==='complete'){setState(prev=>{let next=event.tokenIndex!=null?collectActivityToken(prev,w,event.tokenIndex):stampActivity(prev,w,event.id);if(event.id==='wish'){const p=istParts(Date.now());next={...next,parkWish:wishRef.current,royalWishMoment:next.royalWishMoment||wishStartMoment.current||(p.minute===11&&(p.hour===11||p.hour===23))};}if(event.id==='love-letter')next={...next,loveLetter:wishRef.current};return next;});}}
  function playGazebo(id){if(!worldRef.current?.gazeboAction(id))return;setGazeboAction(id);setGazeboMessage(id==='gift'?'A little surprise, just for you…':'');if(id==='party'&&state.miniSound!==false){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;musicContext.current??=new A();const ctx=musicContext.current;ctx.resume().then(()=>{if(ctx.state!=='running')return;[72,76,79,84,79,76,72,84].forEach((n,i)=>{const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.28;o.type='sine';o.frequency.value=440*2**((n-69)/12);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.055,t+.04);v.gain.exponentialRampToValueAtTime(.0001,t+.27);o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+.28);});}).catch(()=>{});}catch{}}}
  function takeParkPhoto(){try{const data=worldRef.current?.capturePhoto();if(!data)return;const a=document.createElement('a');a.href=data;a.download=`magical-kingdom-world-${world+1}.png`;a.click();}catch{setMessage('Photo unavailable on this browser.');}}
  function backToCheckpoint(){worldRef.current?.returnToCheckpoint();setParkRun(null);setParkOpen(false);setParkPick(null);}

  const [worldMusic,setWorldMusic]=useState(false);
  const [worldMusicError,setWorldMusicError]=useState('');
  const musicContext=useRef(null);
  const [,refresh]=useState(0);
  const [spawn,setSpawn]=useState(1);
  const [syncError,syncMessage]=useState('');
  const [syncing,syncBusy]=useState(false);
  const [gate]=useState(()=>{
    const g=awakening({
      reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
      connect:async()=>store,
      audio:royalScore(musicContext,state.miniSound!==false,state.royalMusic!==false),
      notify:()=>refresh(x=>x+1),
      restore(p,fresh){
        const d=store.day,n=fresh?1:(!qa&&d>0&&d<=85&&p.currentStage<d&&p.completedStages.includes(p.currentStage)&&!p.completedStages.includes(d)?d:p.currentStage);
        setSpawn(n);setLevel(n);setWorld(worlds.findIndex(w=>n<=w[2]));
        setState(s=>mergeProgress({...s,...store.checkpoint?.settings},p));
      },
      complete(g){
        if(g.playingAgain){g.playingAgain=false;refresh(x=>x+1);return;}
        revealControls();
        const saved=store.checkpoint
        if(g.returning&&saved?.pose&&saved.stage===g.profile.currentStage)worldRef.current?.restorePose(saved.pose);
        if(!g.profile.introSeen)g.store.seen().catch(()=>syncMessage('Entrance status pending. Retry when online.'));
        if(state.royalMusic!==false&&g.audio.enabled&&musicContext.current?.state==='running')setWorldMusic(true);
      }
    });
    g.drafts=new Map();g.qa=qa;return g;
  });
  const entering=gate.active;
  // The restored stage determines which world owns the first GLB requests.
  const awaitingProfile=entering&&!gate.missing&&!gate.profile;
  useEffect(()=>{store.track(level,world,worldRef,state,!entering&&!parkRun)},[level,world,state,entering,parkRun])
  const purchase=async(path,item)=>{
    try{applyProfile(await store.purchase(path,item));return true}
    catch{syncMessage('Reward unavailable. Reconnect or check eligibility.');return false}
  }
  gate.tamil=state.locale==='ta';
  const checkpoint=useRef(null), replaying=!!gate.playingAgain;
  function replay(){
    if(gate.active||!gate.profile||parkRun)return;
    const score=royalScore(musicContext,state.miniSound!==false,state.royalMusic!==false);
    gate.replay(score);setTab('Map');
  }
  const eligibleDay=qa||gate.profile?.completedStages.length===85?day:Math.min(day,84);
  useEffect(()=>{gate.load();return()=>{store.flush();gate.dispose();gate.drafts.clear();};},[gate]);
  useEffect(()=>{
    if(entering||(!qa&&level>store.day))return;
    if(level!==gate.profile.currentStage)gate.store.visit(level).then(p=>{gate.profile.currentStage=p.currentStage;}).catch(()=>syncMessage('Checkpoint sync pending. Retry when online.'));
  },[level,entering]);
  function applyProfile(p){
    gate.profile=p;setState(s=>mergeProgress(s,p));syncMessage('');refresh(x=>x+1);
  }
  async function sync(action){
    if(gate.writing)return;
    gate.writing=true;syncBusy(true);syncMessage('');
    try{applyProfile(await action());}
    catch{syncMessage('Check your connection and today’s unlock, then try again.');}
    finally{gate.writing=false;syncBusy(false);}
  }
  // Keep v121 completion records separate from cloud submissions. Never trust imported keys.
  const schedule={...state,done:Object.fromEntries((gate.profile?.completedStages||[]).map(n=>[n,3])),
    recovered:Object.fromEntries((gate.profile?.recoveries||[]).map(n=>[n,true])),attempts:{}};
  const design=designFor(world);

  async function toggleWorldMusic(){if(worldMusic){setWorldMusic(false);setState(s=>({...s,royalMusic:false}));return;}try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');if(!musicContext.current)musicContext.current=new Audio();await musicContext.current.resume();setWorldMusicError('');setWorldMusic(true);setState(s=>({...s,royalMusic:true}));}catch{setWorldMusicError('Audio unavailable');}}
  useEffect(()=>{if(entering||!worldMusic||tab!=='Map'||miniLevel||celebration||!musicContext.current)return;return startWorldMusic(musicContext.current,design,world);},[entering,worldMusic,world,tab,miniLevel,celebration]);
  useEffect(()=>()=>{musicContext.current?.close();},[]);
  useEffect(()=>{setLandmark(null);},[world,tab]);
  useEffect(()=>{if(!landmark)return;const id=setTimeout(()=>setLandmark(null),2300);return()=>clearTimeout(id);},[landmark]);
  useEffect(()=>{if(!wishToast)return;const id=setTimeout(()=>setWishToast(null),9000);return()=>clearTimeout(id);},[wishToast]);
  const istNow=istParts(now);
  const wishMomentActive=istNow.minute===11&&(istNow.hour===11||istNow.hour===23);
  const wishMomentNight=istNow.hour===23;
  const wishMomentLabel=wishMomentNight?'11:11 PM':'11:11 AM';
  const wishMomentKey=`${istNow.year}-${istNow.month}-${istNow.day}-${istNow.hour}-${istNow.minute}`;
  const lastWishMoment=useRef('');
  useEffect(()=>{
    if(!wishMomentActive)return;
    if(lastWishMoment.current===wishMomentKey)return;
    lastWishMoment.current=wishMomentKey;
    const title='11:11 Wish Time ✨';
    const body='Shooting star visible now — go to the Wishing Tree and make a wish.';
    if(state.notifyWish===false)return;
    if(state.miniSound!==false)worldRef.current?.wishChime?.();
    setWishToast({title,body,label:wishMomentLabel});
    try{
      if('Notification' in window){
        if(Notification.permission==='granted')new Notification(title,{body:'A moment awaits in the kingdom.',tag:'wish-'+(wishMomentNight?'pm':'am')+'-'+Math.floor(now/60000)*60000});

      }
    }catch{}
  },[wishMomentActive,wishMomentKey,wishMomentLabel,state.notifyWish]);

  const challengeRef=useRef(null);

  useEffect(()=>{
    if(!worldOnly||tab!=='Map')return;
    const prev=document.body.style.overflow;document.body.style.overflow='hidden';
    const escape=e=>{if(e.key==='Escape'&&!gate.active){if(experienceMode)exitExperience();else setWorldOnly(false);}};window.addEventListener('keydown',escape);
    return()=>{document.body.style.overflow=prev;window.removeEventListener('keydown',escape);};
  },[worldOnly,tab,experienceMode]);
  const sceneRef = useRef(null);
  const worldRef = useRef(null);

  const isTamil = state.locale === 'ta';
  const tr = (en, ta) => (isTamil ? ta : en);
  const completedCount = Object.keys(state.done).length;
  const currentStatus = day>85&&!schedule.done[level]?'locked':status(schedule, level, day, now, TEST_ALL_LEVELS);
  const gated = !gate.profile?.keys.includes(level);
  async function openTrials(n){
    try{await store.begin(n);setMiniLevel(n)}catch{syncMessage('Could not load this stage. Check today’s unlock and reconnect.')}
  }
  const openChallenge=()=>{backToCheckpoint();setWorldOnly(false);if(currentStatus==='available'&&gated)openTrials(level);else requestAnimationFrame(()=>challengeRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));};
  const closeMini=()=>{store.flush();setMiniLevel(null);setWorldOnly(false);requestAnimationFrame(()=>challengeRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));};

  useEffect(() => {
    if(entering)return;
    try{storage.setItem(STORAGE_KEY, JSON.stringify(state));}catch{syncMessage('Device storage full. Cloud answers remain saved.');}
  }, [state,entering]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!celebration) return;
    const id = setTimeout(() => setCelebration(null), 9000);
    return () => clearTimeout(id);
  }, [celebration]);

  useEffect(() => {
    if(awaitingProfile||!sceneRef.current)return
    let expired=false,cleanup
    const loading=new AbortController()
    async function prepare(){
     stageLoading('Preparing your kingdom')
     await yieldForPaint()
     if(expired)return

    try {
      setSceneError('');
      setGyroStatus('off');
      setPrincessStatus('loading')
      const [{mountWorld},{preloadPrincess}]=await Promise.all([import('./world.js'),import('./living-princess.js')])
      if(expired)return
      // Finish critical I/O before procedural construction and optional scenery.
      stageLoading('Preparing your princess')
      for(let attempt=0;attempt<2;attempt++){
        try{await preloadPrincess(state.graphics,loading.signal);break}
        catch{
          if(expired)return
          if(attempt===0&&navigator.onLine){await new Promise(resolve=>setTimeout(resolve,350));if(expired)return;continue}
          stageLoading('')
          setSceneError('The princess model could not load. Check your connection and retry.')
          return
        }
      }
      if(expired)return
      stageLoading('Awakening the magical gardens')
      await yieldForPaint()
      if(expired)return
      const mounted = mountWorld(
        sceneRef.current,
        (picked) => {
          setLevel(picked);
          setMessage('');
        },
        replaying?0:world,
        state.done,
        replaying?1:level,
        {
          entrance:entering?gate:null,local:storage,practice:qa,onPhoto:takeParkPhoto,
          timeMode: state.timeMode,chimes:state.miniSound!==false,
          weatherMode: state.weatherMode,
          weather: state.weather,
          magicEffects:state.magicEffects,magicIntensity:state.magicIntensity,
          graphics: state.graphics,
          followCamera,
          onGyroStatus:setGyroStatus,onPrincessStatus:s=>{if(!expired){setPrincessStatus(s);stageLoading(s==='loading'?'Preparing your princess':s==='retry'?'':'Opening the gates')}},
          onLoaded:()=>{if(!expired)stageLoading('')},
          onContext:ok=>{if(!expired)setSceneError(ok?'':'Graphics interrupted. Reconnecting…')},
          onLandmark:name=>setLandmark({name}),
          parkTokens:state.parkTokens,royalEquipped:state.royalEquipped,royalForm:state.royalForm,
          onFollowChange:setFollowCamera,
          onActivityPick:(id,direct=false)=>{const a=getActivity(world,id);if(direct&&a&&a.kind!=='wish'&&a.kind!=='collect')startActivity(id);else pickActivity(id);},
          onParkToken:(id,i)=>{setParkPick(id);setParkOpen(false);if(worldRef.current?.beginActivity(id,i))setFollowCamera(true);},
          onActivity:event=>parkEvent(event,world),
          onGazeboComplete:id=>{setGazeboAction('');setGazeboMessage(({tea:'A royal tea moment.',cut:'Let the celebration begin!',candles:'Make a little wish.',party:'A magical celebration!',gift:'You are my favourite part of every day.'})[id]||'');setState(prev=>stampActivity(prev,0,'tea'));},
          onExperienceView:setExperienceView,
        },
      );
      worldRef.current = mounted;
      mounted.suspend(latest.current.sleep)
      mounted.blockInput(latest.current.block)
      if(!replaying&&latest.current.settings)mounted.update(latest.current.settings)
      const disconnect=null;
      if(!entering&&state.royalCamera){const mode=state.royalCamera;setFollowCamera(mode==='follow');if(mode==='follow')mounted.centerCamera();else if(mode==='explore')mounted.exploreCamera();else mounted.overviewCamera();}
      if(!entering){mounted.resume(checkpoint.current);checkpoint.current=null;}
      return () => {
        if(!replaying&&!gate.active)checkpoint.current=mounted.snapshot();
        if(disconnect)disconnect();
        mounted.dispose();
        worldRef.current = null;
      };
    } catch (err) {
      if(expired)return;stageLoading('');console.error(err);
      setSceneError('3D rendering unavailable on this device.');
    }
    }
    prepare().then(fn=>{if(expired)fn?.();else cleanup=fn})
    return ()=>{expired=true;loading.abort();cleanup?.()}
  }, [world,spawn,replaying,mountKey,awaitingProfile]);
  const latest=useRef({})
  const sleep=tab!=='Map'||miniLevel!==null
  const block=!!(parkOpen||effectsOpen||sleep||celebration||parkRun?.roomReady)
  latest.current.sleep=sleep;latest.current.block=block
  useEffect(()=>{worldRef.current?.suspend(sleep)},[sleep])
  useEffect(()=>{worldRef.current?.blockInput(block)},[block])

  useEffect(() => {
    if(replaying)return;
    latest.current.settings={
      done: state.done,
      selected: level,
      timeMode: state.timeMode,chimes:state.miniSound!==false,
      weatherMode: state.weatherMode,
      weather: state.weather,
          magicEffects:state.magicEffects,magicIntensity:state.magicIntensity,
      graphics: state.graphics,
      followCamera,
      parkTokens:state.parkTokens,royalEquipped:state.royalEquipped,royalForm:state.royalForm,
    };worldRef.current?.update(latest.current.settings);
  }, [tab, world, state.done, state.miniSound, state.timeMode, state.weatherMode, state.weather, state.graphics, level, followCamera,state.parkTokens,state.magicEffects,state.magicIntensity,state.royalEquipped,state.royalForm]);

  useEffect(()=>{const d=store.day;const notify=(id,msg)=>{if(notified.current.has(id))return;notified.current.add(id);setRoyalNotice(msg);try{if('Notification' in window&&Notification.permission==='granted')new Notification('Her Magical Kingdom',{body:'A moment awaits in the kingdom.',tag:id});}catch{}};if(state.notifyDaily&&d>=1&&d<=85&&!state.done?.[d])notify('day'+d,'Your daily royal adventure is ready.');if(state.notifyGifts)for(const [id,name,ready] of gifts(state,eligibleDay))if(ready&&!state.royalClaims?.[id])notify('gift'+id,name+' is ready to open.');},[now,state]);
  useEffect(()=>{if(!royalNotice)return;const id=setTimeout(()=>setRoyalNotice(''),8000);return()=>clearTimeout(id);},[royalNotice]);
  const phase = environment(state.timeMode, now);
  const weather = weatherFor(world, state.weatherMode, state.weather !== false);
  const phaseName = {
    morning: tr('Morning', 'காலை'),
    afternoon: tr('Afternoon', 'மதியம்'),
    evening: tr('Evening', 'மாலை'),
    night: tr('Night', 'இரவு'),
  }[phase];
  const weatherName = {
    clear: tr('Clear', 'தெளிவு'),
    petals: tr('Falling petals', 'விழும் இதழ்கள்'),
    rain: tr('Magical rain', 'மாய மழை'),
    snow: tr('Snow', 'பனி'),
    sparkles: tr('Fairy sparkles', 'மாய ஒளி'),
  }[weather];

  const start = [1, 16, 32, 46, 60, 75][world];
  const end = worlds[world][2];
  const field = (label, key, values) =>
    h(
      'label',
      { className: 'setting-field' },
      label,
      h(
        'select',
        {
          value: state[key] || 'auto',
          onChange: (e) => setState((prev) => ({ ...prev, [key]: e.target.value })),
        },
        ...values.map(([value, name]) => h('option', { key: value, value }, name)),
      ),
    );

  const levels = Array.from({ length: end - start + 1 }, (_, i) => start + i);


  return h(React.Fragment,null,
    sceneError&&h('div',{className:'kingdom-loading',role:'alert'},sceneError,btn('Retry loading',()=>retryMount(n=>n+1)),btn('Sign out',onLogout)),
    preparing&&!gate.error&&!sceneError&&!sleep&&(!entering||preparing!=='Opening the gates'&&gate.index<2)&&h('div',{className:'kingdom-loading',role:'status'},
       h('img',{src:'./icon.svg',alt:'',width:66}),h('strong',null,preparing),h('progress',{'aria-label':preparing})),
    princessStatus==='retry'&&h('div',{className:'retry-gown',role:'alert'},'The princess model could not be read. ',btn('Retry',()=>worldRef.current?.retry()),btn('Sign out',onLogout)),
    entering&&h(JourneyGate,{g:gate,qa,account,logout:onLogout,sceneError,onAccount,canImport}),
    h('main',{ 'data-phase':phase,'data-map':'3d',inert:entering,className:entering?'entering':'' },
    h(
      'header',
      null,
      h(
        'div',
        null,
        h('small', null, 'HER MAGICAL KINGDOM · ROYAL AWAKENING v1.2.2'),
        h('h1', null, tr('Her Magical Kingdom', 'அவளின் மாய ராஜ்ஜியம்')),
        h(
          'p',
          null,
          tr(
            'Detailed procedural 3D scene · no static map',
            'மேம்பட்ட 3D உலக மாதிரி · நிலையான பட வரைபடம் இல்லை',
          ),
        ),
      ),
      h('div',{className:'hmk-account-actions'},h('span',{className:'hmk-account-name',title:account.email||''},account.displayName||account.email||'Google account'),btn(isTamil ? 'English' : 'தமிழ்', () => setState((prev) => ({ ...prev, locale: isTamil ? 'en' : 'ta' }))),!qa&&btn('Account',onAccount),btn(tr('Sign out','வெளியேறு'),onLogout,authBusy),authError&&h('small',{role:'alert'},authError)),
    ),
    h(
      'section',
      { className: 'stats' },
      ...[
        ['★', state.stars, tr('Stars', 'நட்சத்திரங்கள்')],
        ['◆', state.gems, tr('Diamonds', 'வைரங்கள்')],
        ['♥', state.lives, tr('Lifelines', 'உயிர்க்கோடுகள்')],
        ['🗝', `${keyCount(state)}/85`, tr('Keys','சாவிகள்')],
        ['✦', `${completedCount}/85`, tr('Completed', 'முடிந்தவை')],
      ].map(([icon, value, label]) =>
        h('article', { key: label }, h('span', null, icon), h('strong', null, value), h('small', null, label)),
      ),
    ),
    h(
      'nav',
      null,
      ...['Map', 'Shop', 'Avatar', 'Diary', 'Gifts', 'Keys', 'Settings'].map((name, i) =>
        h(
          'button',
          {
            key: name,
            className: tab === name ? 'active' : '',
            onClick: () => setTab(name),
          },
          isTamil ? ['வரைபடம்', 'கடை', 'அவதாரம்', 'நாட்குறிப்பு', 'பரிசுகள்', 'சாவிகள்', 'அமைப்புகள்'][i] : name,
        ),
      ),
    ),
    h(
          'div',
          { className: 'layout',style:tab==='Map'?undefined:{display:'none'} },
          h(
            'section',
            { className: 'panel' },
            h(
              'div',
              { className: 'bar' },
              h('div', null, h('small', null, `WORLD ${world + 1} / 6`), h('h2', null, worlds[world][isTamil ? 1 : 0])),
              h(
                'select',
                {
                  value: world,
                  onChange: (e) => {
                    const nextWorld = +e.target.value;
                    store.flush();setWorld(nextWorld);
                    setLevel([1, 16, 32, 46, 60, 75][nextWorld]);
                    setMessage('');
                  },
                },
                ...worlds.map((w, i) => h('option', { key: i, value: i,disabled:i>0&&day<=worlds[i-1][2] }, w[isTamil ? 1 : 0])),
              ),
            ),
            h('div',{className:'world-theme-strip',style:{'--world-accent':'#'+design.marker.toString(16)}},h('span',null,isTamil?design.moodTa:design.mood),btn(worldMusic?tr('Music: ON','இசை: ஆம்'):state.royalMusic?tr('Resume music','இசையைத் தொடங்கு'):tr('Music: OFF','இசை: இல்லை'),toggleWorldMusic),worldMusicError&&h('small',null,worldMusicError)),
            h(
              'div',
              { className: 'scene-wrap'+(worldOnly||entering?' world-only':'')+(experienceMode?' experience-mode':'')+(worldOnly&&controlsHidden?' controls-hidden':''),onPointerDownCapture:revealControls,onPointerMoveCapture:e=>{if(e.buttons)revealControls();},onPointerUpCapture:revealControls,onFocusCapture:revealControls },
              h('div', { className: 'scene', ref: sceneRef }, sceneError && h('p', null, sceneError)),
              worldOnly&&controlsHidden&&h('button',{type:'button',className:'reveal-controls',onClick:revealControls,'aria-label':'Show controls'},'☰ Menu'),
              h('div',{key:world,className:'world-arrival','aria-hidden':true},h('small',null,'WORLD '+(world+1)+' / 6'),h('strong',null,isTamil?design.ta:design.name)),
              landmark&&h('div',{className:'landmark-toast',role:'status'},'✦ '+landmark.name),
              wishMomentActive&&h('div',{className:'shooting-star-overlay '+(wishMomentNight?'night':'day'),'aria-hidden':true},h('i',null),h('i',{className:'delay'})),
              wishToast&&h('div',{className:'wish-toast',role:'status','aria-live':'polite'},h('strong',null,wishToast.title),h('small',null,wishToast.label+' · '+wishToast.body)),
              h(
                'div',
                { className: 'scene-hud' },
                h('span', null, (phase === 'night' ? '☾ ' : '☀ ') + phaseName),
                h('span', null, weatherName),
                (world===0||world===2)&&h('span',null,'Princess: '+princessStatus),
                h(
                  'span',
                  null,
                  tr('Local time: ', 'இந்திய நேரம்: ') +
                    new Date(now).toLocaleTimeString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                ),
              ),
              h('div',{className:'world-top-actions'},
                btn('Effects',()=>setEffectsOpen(v=>!v)),
                h('button',{type:'button',onClick:()=>setWorldOnly(v=>!v)},worldOnly?tr('Exit world','வெளியேறு'):tr('World only ⛶','உலகம் மட்டும்')),
                worldOnly&&h('select',{'aria-label':'Select world',value:world,onChange:e=>{const w=+e.target.value;store.flush();setWorld(w);setLevel([1,16,32,46,60,75][w]);setMessage('');}},...worlds.map((w,i)=>h('option',{key:i,value:i,disabled:i>0&&day<=worlds[i-1][2]},w[isTamil?1:0])))
              ),
              parkList.length>0&&h('div',{className:'park-toolbar'+(worldOnly?' full':'')},h('button',{type:'button',onClick:()=>{setParkOpen(v=>!v);setParkPick(null);}},(world===0?tr('Cherry Park · Play attractions','செர்ரி பூங்கா · விளையாட்டு'):tr(world===2?'Love Park · Play attractions':'Attractions','விளையாட்டு இடங்கள்'))+' · '+parkList.filter(a=>state.activityStamps?.[`${world}:${a.id}`]).length+'/'+parkList.length)),
              parkOpen&&parkList.length>0&&h('section',{className:'park-panel', 'aria-label':'Park attractions'},
                h('div',{className:'park-heading'},h('div',null,h('small',null,'MAGICAL PARK PASS'),h('h3',null,design.name)),h('button',{type:'button',onClick:()=>setParkOpen(false),'aria-label':'Close attractions'},'×')),
                h('p',null,world===0?'NEW: Try Dream Swing, Blossom Carousel and Grand Fountain. Tap a 3D sign or select an attraction here. Activity stamps are separate from daily puzzles.':'Explore freely. Activity stamps are separate from your daily puzzles.'),
                ...parkList.map(a=>h('div',{key:a.id,className:'park-item'+(parkPick===a.id?' chosen':'')},h('button',{type:'button',className:'park-choice',onClick:()=>setParkPick(a.id)},h('span',null,a.title),h('small',null,state.activityStamps?.[`${world}:${a.id}`]?'STAMPED':a.kind==='ride'?'RIDE':a.kind==='collect'?'HUNT':'EXPERIENCE')),
                  parkPick===a.id&&h('div',{className:'park-detail'},h('p',null,a.description),a.kind==='wish'&&h('textarea',{value:wish,onChange:e=>setWish(e.target.value),maxLength:180,placeholder:world===2?'Write your love letter…':'Write your wish…',rows:2}),a.kind==='wish'&&(world===2?state.loveLetter:state.parkWish)&&h('small',null,(world===2?'Saved letter: ':'Saved wish: ')+(world===2?state.loveLetter:state.parkWish)),
                  a.kind==='collect'?h(React.Fragment,null,h('p',null,`${tokenCount(state,world)}/3 tokens collected · tap glowing tokens in the world or visit them here.`),h('div',{className:'park-token-list'},...[0,1,2].map(i=>h('button',{key:i,type:'button',disabled:!!state.parkTokens?.[`${world}:${i}`],onClick:()=>startActivity(a.id,i)},state.parkTokens?.[`${world}:${i}`]?`Token ${i+1} ✓`:`Find token ${i+1}`)))):h('button',{type:'button',className:'park-start',disabled:a.kind==='wish'&&!wish.trim(),onClick:()=>startActivity(a.id)},a.action+' →')))),
                h('div',{className:'park-panel-actions'},h('button',{type:'button',onClick:takeParkPhoto},'Take 3D photo'),h('button',{type:'button',onClick:backToCheckpoint},'Return to daily checkpoint'))),
              effectsOpen&&effectsPanel(),
              experienceMode&&h('section',{className:'experience-hud','aria-label':'Live attraction experience'},
                h('div',{className:'experience-title'},h('small',null,experienceTravel?'NOW BOARDING':'LIVE 3D EXPERIENCE'),h('h2',null,getActivity(world,parkRun.id)?.title),h('p',null,experienceTravel?'Princess is on her way…':world===0?'Attraction + princess · drag for 360°':'Princess focus · drag to orbit her')),
                h('div',{className:'experience-bottom'},gazeboMode&&h('section',{className:'gazebo-actions','aria-label':'Choose celebration experience'},h('p',{role:'status'},gazeboMessage||(gazeboReady?'Choose a magical experience':'Princess is taking her place…')),h('div',null,...GAZEBO_ACTIONS.map(a=>h('button',{key:a.id,type:'button',disabled:!gazeboReady,className:gazeboAction===a.id?'selected':'',onClick:()=>playGazebo(a.id)},a.label)),h('button',{type:'button',onClick:takeParkPhoto},'Take Photo'))),h('div',{className:'experience-actions'},experienceActive&&h(React.Fragment,null,...[['cinema',world===0?'Attraction view':'Princess cinematic'],['free','Princess 360°'],...((getActivity(world,parkRun.id)?.kind==='ride'||gazeboMode)?[['seat','Princess close-up']]:[])].map(([id,label])=>h('button',{key:id,type:'button',className:experienceView===id?'selected':'',onClick:()=>chooseExperienceView(id)},label)),h('button',{type:'button',onClick:()=>{chooseExperienceView('free');worldRef.current?.zoomCamera(.82);}},'+'),h('button',{type:'button',onClick:()=>{chooseExperienceView('free');worldRef.current?.zoomCamera(1.22);}},'−'),h('button',{type:'button',onClick:takeParkPhoto},'Photo')),btn('Effects',()=>setEffectsOpen(v=>!v)),h('button',{type:'button',onClick:exitExperience},'Exit experience')))),
              !experienceMode&&parkRun&&!parkOpen&&h('div',{className:'park-run',role:'status'},h('div',null,h('strong',null,getActivity(world,parkRun.id)?.title||'Attraction'),h('small',null,parkRun.status==='travelling'?'Princess is travelling…':parkRun.status==='active'?'Enjoy the experience!':parkRun.status==='complete'?(parkRun.tokenIndex!=null?'Token collected!':'Experience complete · stamp earned!'):'Activity stopped')),h('button',{type:'button',onClick:()=>{if(parkRun.status==='active'||parkRun.status==='travelling')worldRef.current?.stopActivity();else setParkRun(null);}},parkRun.status==='active'||parkRun.status==='travelling'?'Stop':'Close'),h('button',{type:'button',onClick:backToCheckpoint},'Checkpoint')),
              worldOnly&&h('div',{className:'world-overlay'},
                world===0&&h('small',{className:'explore-tip'},tr('Tap ground to walk · Drag to rotate · Pinch to zoom','நடக்க தரையைத் தொடவும் · சுழற்ற இழுக்கவும்')),
                h('div',{className:'world-view-buttons'},
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera(true);}},tr('Best view / Reset','சிறந்த காட்சி')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera(true,true);}},tr('Top view','மேல் காட்சி')),
                  h('button',{type:'button',className:followCamera?'camera-selected':'',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera();}},tr('Follow','பின்தொடர்')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera(true);}},tr('Princess 360°','இளவரசி 360°')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.exploreCamera();}},tr('Explore','சுற்றிப் பார்'))
                ),
                h('div',{className:'world-movement'},
                  h('div',{className:'world-dpad','aria-label':'Move camera'},...[[0,1,'↑','Move forward'],[-1,0,'←','Move left'],[0,-1,'↓','Move backward'],[1,0,'→','Move right']].map(([x,z,label,title])=>h('button',{type:'button',key:label,'aria-label':title,onClick:()=>{setFollowCamera(false);worldRef.current?.moveCamera(x,z);}},label))),
                  (world===0||world===2)&&h('div',{className:'trail-walk'},h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.walkTrail(-1);}},'← Walk back'),h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.walkTrail(1);}},'Walk ahead →')),
                  h('div',{className:'world-zoom'},h('button',{type:'button','aria-label':'Zoom in',onClick:()=>worldRef.current?.zoomCamera(.78)},'+'),h('button',{type:'button','aria-label':'Zoom out',onClick:()=>worldRef.current?.zoomCamera(1.28)},'−'))
                ),
                h('div',{className:'world-bottom-actions'},
                  h('button',{type:'button',onClick:toggleWorldMusic},worldMusic?'Music ON':'Music OFF'),
                  h('button',{type:'button',onClick:()=>{if(['active','waiting'].includes(gyroStatus))worldRef.current?.disableGyro();else worldRef.current?.enableGyro();}},gyroStatus==='active'?'Gyro ON':gyroStatus==='waiting'?'Gyro…':'Gyro OFF'),
                  gyroStatus==='active'&&h('button',{type:'button',onClick:()=>worldRef.current?.calibrateGyro()},'Calibrate'),
                  h('button',{type:'button',onClick:openChallenge},tr('Level ','நிலை ')+level+' · '+tr('Challenge','சவால்'))
                ),
                ['denied','https','unavailable'].includes(gyroStatus)&&h('small',{className:'world-sensor-note'},'Gyro unavailable · use touch controls')
              ),
            ),
            h(
              'div',
              { className: 'scene-controls' },
              field(tr('Lighting', 'ஒளி'), 'timeMode', [
                ['auto', tr('Auto (IST)', 'தானியங்கி (IST)')],
                ['morning', tr('Morning', 'காலை')],
                ['afternoon', tr('Afternoon', 'மதியம்')],
                ['evening', tr('Evening', 'மாலை')],
                ['night', tr('Night', 'இரவு')],
              ]),
              field(tr('Weather', 'வானிலை'), 'weatherMode', [
                ['auto', tr('World default', 'இயல்பானது')],
                ['clear', tr('Clear', 'தெளிவு')],
                ['petals', tr('Petals', 'இதழ்கள்')],
                ['rain', tr('Rain', 'மழை')],
                ['snow', tr('Snow', 'பனி')],
                ['sparkles', tr('Sparkles', 'மாய ஒளி')],
              ]),
              field(tr('Graphics quality', 'காட்சி தரம்'), 'graphics', [
                ['auto', tr('Adaptive', 'தானியங்கி')],
                ['low', tr('Low', 'குறைவு')],
                ['medium', tr('Medium', 'நடுத்தரம்')],
                ['high', tr('High', 'உயர்')],
              ]),
            ),
            h('div',{className:'camera-tools'},
              h('button',{type:'button','aria-pressed':followCamera,className:followCamera?'camera-selected':'',onClick:()=>setFollowCamera(v=>!v)},followCamera?tr('Follow: ON','பின்தொடர்: ஆம்'):tr('Follow: OFF','பின்தொடர்: இல்லை')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera();}},tr('Follow','இளவரசியை மையப்படுத்து')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera(true);}},tr('Best view / Reset','சிறந்த காட்சி')),
                  h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.overviewCamera(true,true);}},tr('Top view','மேல் காட்சி')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(true);worldRef.current?.centerCamera(true);}},tr('Princess 360°','இளவரசி 360°')),
              h('button',{type:'button',onClick:()=>{setFollowCamera(false);worldRef.current?.exploreCamera();}},tr('Explore','சுற்றிப் பார்')),
              h('button',{type:'button',onClick:()=>setWorldOnly(true)},tr('World only ⛶','உலகம் மட்டும்')),
              h('button',{type:'button','aria-pressed':gyroStatus==='active',className:gyroStatus==='active'?'camera-selected':'',onClick:()=>{if(['active','waiting'].includes(gyroStatus))worldRef.current?.disableGyro();else worldRef.current?.enableGyro();}},gyroStatus==='active'?tr('Gyro: ON','கைரோ: ஆம்'):gyroStatus==='waiting'?tr('Gyro: cancel','கைரோ: ரத்து'):tr('Enable gyro','கைரோ இயக்கு')),
              gyroStatus==='active'&&h('button',{type:'button',onClick:()=>worldRef.current?.calibrateGyro()},tr('Calibrate gyro','கைரோ சீரமை'))
            ),
            h('small',{className:'camera-note',role:'status'},({off:followCamera?tr('Camera follows the princess. Turn follow off for full-map exploration.','கேமரா இளவரசியைப் பின்தொடரும். முழு வரைபடத்திற்கு பின்தொடர்வை நிறுத்தவும்.'):tr('Free kingdom exploration. Two fingers to pan and pinch; drag for 360° rotation.','சுதந்திரமாக சுற்றிப் பார்க்கலாம். இளவரசியைப் பின்தொடர இயக்கவும்.'),waiting:tr('Hold your phone comfortably; waiting for motion sensor…','கைபேசியை வசதியாகப் பிடிக்கவும்; சென்சார் காத்திருக்கிறது…'),active:tr('Tilt your phone to look around. Drag and pinch still work.','சுற்றிப் பார்க்க கைபேசியை சாய்க்கவும்.'),denied:tr('Motion permission denied. Touch controls still work.','சென்சார் அனுமதி மறுக்கப்பட்டது.'),https:tr('Gyro requires an HTTPS website. Touch controls still work.','கைரோவுக்கு HTTPS தேவை.'),unavailable:tr('Motion sensor unavailable or blocked in this browser.','சென்சார் கிடைக்கவில்லை.')})[gyroStatus]),
            h('small', null, world===0?tr('Tap ground to walk · Drag to orbit · Two fingers to pan/pinch · Double tap to focus','நடக்க தரையைத் தொடவும் · சுழற்ற இழுக்கவும் · இரு விரல்களால் நகர்த்தவும்'):tr('Drag to orbit 360° · Two fingers to pan/zoom · Tap a checkpoint', 'சுழற்ற இழுக்கவும் · பெரிதாக்கவும் · நிலையைத் தொடவும்')),
            h(
              'div',
              { className: 'levels' },
              ...levels.map((n) =>
                h(
                  'button',
                  {
                    key: n,
                    className: `${status(schedule, n, day, now, TEST_ALL_LEVELS)}${n === level ? ' selected' : ''}`,
                    onClick: () => {
                      setLevel(n);
                      setMessage('');
                    },
                  },
                  n,
                ),
              ),
            ),
          ),
          h(
            'aside',
            { className: 'panel', ref:challengeRef },
            h('small', null, `${dateLabel(level)} • LEVEL ${level}`),
            h('h2', null, tr('Daily adventure', 'தினசரி சவால்')),
            h('p', { className: 'pill' }, currentStatus),
            currentStatus === 'available' && gated
              ? h('div',{className:'mini-gate',style:{'--gate-color':miniConfig(level).theme.color}},
                  h(KeyArt,{world:miniConfig(level).world,size:90}),
                  h('small',null,tr('STAGE 1 OF 2','படி 1 / 2')),
                  h('h3',null,`${levelInfo(level).title} · ${levelInfo(level).difficulty}`),
                  h('p',null,tr('Complete all three engineering trials to collect your magical key.','இந்த உலகத்தின் மாய விளையாட்டை முடித்து சாவியைப் பெறு.')),
                  btn(tr('Start 3 trials →','விளையாடு →'),()=>{backToCheckpoint();openTrials(level);},false,'mg-primary'),
                  h('p',{className:'mini-locked'},tr('🔒 Stage 2 · Secret question locked','🔒 படி 2 · ரகசிய கேள்வி பூட்டப்பட்டுள்ளது')))
              : currentStatus === 'available'
              ? h(
                  React.Fragment,
                  null,
                  h('p',{className:'question-unlocked'},tr('🗝 Stage 2 of 2 · Secret question unlocked','🗝 படி 2 / 2 · ரகசிய கேள்வி திறந்தது')),
                  !entering&&h(PersonalQuestion,{key:level,g:gate,n:level,onSaved:({p,conflict})=>{
                    applyProfile(p);
                    if(conflict){setMessage('This memory was already saved on another device. The original is unchanged.');return;}
                    worldRef.current?.celebrate();setMessage('Memory saved');setWorldOnly(true);setFollowCamera(false);
                    setCelebration({level,stars:state.done[level]||3,worldName:worlds[world][isTamil?1:0]});
                    worldRef.current?.overviewCamera();
                  }}))
              : currentStatus === 'missed'
                ? btn(
                    tr('Recover with one lifeline', 'ஒரு உயிர்க்கோட்டில் மீட்கவும்'),
                    ()=>sync(()=>gate.store.recover(level)),
                    syncing||!state.lives||!!state.recoveryDays[day],
                  )
                  : h('p', null, currentStatus === 'completed' ? `★ ${state.done[level]} earned` : 'This checkpoint is not yet available.'),
            h('p', { role: 'status' }, message),
            syncing&&h('p',{role:'status'},'Checking your magical key…'),
            syncError&&h('p',{role:'alert'},syncError,btn('Retry sync',()=>sync(async()=>{await gate.store.seen();return level<=day||qa?gate.store.visit(level):gate.store.lookup();}))),
            h('hr'),
            h('h3', null, tr('Fairy guide', 'தேவதை வழிகாட்டி')),
            h('p', null, tr('This prototype focuses on one premium 3D world standard for the rest of the kingdom.', 'இந்த மாதிரி எதிர்கால உலகங்களுக்கான உயர்தர 3D தரத்தை காட்டுகிறது.')),
            h('p', null, `Birthday vault: ${finale(TEST_ALL_LEVELS?state:schedule, TEST_ALL_LEVELS ? 85 : day) ? 'Eligible' : 'Locked'}`),
            h(Royal2048,{state,setState,now}),
          ),
        )
      ,tab!=='Map'&&h(
          'section',
          { className: 'panel' },
          h('h2', null, tab),
          tab==='Settings'&&h('section',{className:'panel'},
            btn('Replay Royal Awakening',replay,!!parkRun),
            btn('Private answer export',()=>store.exportMemories().catch(()=>setRoyalNotice('Sign in again to export private answers.'))),
            btn('Background reminders',()=>store.push(true).then(setRoyalNotice).catch(()=>setRoyalNotice('Background reminders require owner setup and browser permission.'))),
            btn('Stop background reminders',()=>store.push(false).then(setRoyalNotice).catch(()=>setRoyalNotice('Check device permission and reconnect.')))),

          tab==='Keys'?h(React.Fragment,null,h(KeyCollection,{state,ta:isTamil,onTreasure:()=>setState(openKeyTreasure)}),h('h3',null,'Kingdom key chests'),...worlds.map((w,i)=>h('div',{className:'royal-reward-row',key:i},h('span',null,w[0]),btn(state.royalClaims?.['keys'+i]?'Collected':'Open chest · 2 ★',()=>purchase('gifts','keys'+i),!kingdomDone(state,i,true)||!!state.royalClaims?.['keys'+i])))):
          h(RoyalPanel,{purchase,key:tab,tab,state,setState,day:eligibleDay,level,music:worldMusic,onMusic:toggleWorldMusic,
            onCamera:()=>{setTab('Map');},onNotify:()=>{if('Notification' in window)Notification.requestPermission().then(p=>setRoyalNotice('Notification permission: '+p)).catch(()=>setRoyalNotice('Notifications unavailable'));else setRoyalNotice('Notifications unavailable');},
            backup:()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(exportBackup(state,storage))],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='her-magical-kingdom-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);},
            restore:async f=>{try{if(f.size>10000000)throw Error('Backup too large');const b=JSON.parse(await f.text());if(!confirm('Replace local progress with this backup?'))return 'Restore cancelled';setState(mergeProgress(restoreBackup(b,storage),gate.profile));return 'Backup restored.';}catch(e){return e.message||'Restore failed';}}})
        ),
    world===0&&tab==='Map'&&parkRun?.id==='petal-house'&&parkRun.roomReady&&h(PetalHouse,{state,setState,now,onExit:exitExperience}),
    royalNotice&&h('div',{className:'royal-global-notice',role:'status'},royalNotice),
    miniLevel!==null && h(ExpertGame,{store,storage,key:miniLevel,level:miniLevel,ta:isTamil,sound:state.miniSound!==false,onSound:()=>setState(prev=>({...prev,miniSound:prev.miniSound===false})),onBack:closeMini,onWin:trial=>sync(()=>gate.store.unlock(miniLevel,trial))}),
    celebration && h(
      'div',
      { className: 'victory-overlay', role: 'dialog', 'aria-live': 'assertive' },
      h('div', { className: 'victory-flash' }),
      h('div', { className: 'victory-petals' }, ...Array.from({ length: 18 }, (_, i) => h('i', { key: 'p'+i, style: { '--x': `${5 + i * 5}%`, '--delay': `${(i%6)*0.22}s`, '--duration': `${4.5 + (i%5)*0.55}s` } }))),
      h('div', { className: 'victory-fireworks' }, ...Array.from({ length: 14 }, (_, i) => h('i', { key: 'f'+i, style: { '--x': `${10 + (i*6)%80}%`, '--y': `${10 + (i%4)*15}%`, '--delay': `${(i%7)*0.35}s` } }))),
      h('div', { className: 'victory-card' },
        h('small', null, tr('ROYAL VICTORY CELEBRATION', 'அரசி வெற்றி கொண்டாட்டம்')),
        h('h2', null, tr('Memory saved', 'நினைவு சேமிக்கப்பட்டது')),
        h('p', { className: 'victory-level' }, `${tr('Level', 'நிலை')} ${celebration.level} ${tr('completed', 'முடிந்தது')}`),
        h('div', { className: 'victory-stars' }, ...Array.from({ length: celebration.stars }, (_, i) => h('span', { key: i }, '★'))),
        h('p', { className: 'victory-copy' }, tr('A little more magic has returned to your kingdom.', 'உன் ராஜ்ஜியத்துக்கு இன்னும் கொஞ்சம் மாயம் திரும்பிவிட்டது.')),
        h('p', { className: 'victory-copy sub' }, tr('Your magical key and earned stars are saved.', 'உன் மாய சாவியும் நட்சத்திரங்களும் சேமிக்கப்பட்டன.')),
        h('div', { className: 'victory-actions' },
          h('button', { type: 'button', className: 'primary', onClick: () => setCelebration(null) }, tr('Continue to kingdom', 'ராஜ்ஜியத்துக்குத் திரும்பு')),
          h('button', { type: 'button', onClick: () => setCelebration(null) }, tr('Skip', 'தவிர்'))
        )
      )
    ),
    h('footer', null, 'Phase 3A–3F + Phase 4B • Six-world procedural 3D preview • Google sign-in • Progress saved on this device • No purchases'),
  ));
}

createRoot(document.getElementById('root')).render(h(LoginGate,{Game:App}));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

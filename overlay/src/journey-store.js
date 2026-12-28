export function mergeProgress(state,p) {
  if(!p)return state;
  // Keep earned stars, purchases, old rewards and device-only collectibles. Never synthesize an answer.
  const s={...state,done:{...state.done},miniDone:{...state.miniDone},completionDates:{...state.completionDates},
    attempts:{...state.attempts},recovered:{...state.recovered},recoveryDays:{...state.recoveryDays}};
  p.keys.forEach(n=>s.miniDone[n]=true);
  p.completedStages.forEach((n,i)=>{
    if(s.done[n])return;
    s.done[n]=3;s.stars+=3;s.lifetime+=3;
    if(Object.keys(s.done).length%7===0)s.gems++;
    s.attempts[n]={total:1,session:1,until:0};
    s.completionDates[n]=new Date(Date.UTC(2027,0,p.completedDays[i])).toISOString().slice(0,10);
  });
  p.recoveries.forEach((n,i)=>{s.recovered[n]=true;s.recoveryDays[p.recoveryDays[i]]=true;});
  s.lives=Math.max(0,Math.min(s.lives,5-Object.keys(s.recovered).length));
  return {...s,...p.wallet,lifetime:p.wallet.lifetimeStars,activityStamps:p.stamps,
    done:Object.fromEntries(p.completedStages.map(n=>[n,3])),miniDone:Object.fromEntries(p.keys.map(n=>[n,true])),
    lives:5-p.recoveries.length,recovered:Object.fromEntries(p.recoveries.map(n=>[n,true])),
    recoveryDays:Object.fromEntries(p.recoveryDays.map(n=>[n,true]))};
}


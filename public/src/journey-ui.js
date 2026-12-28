import React,{useState,useEffect,useRef} from 'react';
const h=React.createElement;
const paths=[
 ['A','Eternal Love','Love • Romance • Wedding • Forever','85 days of love and a lifetime of togetherness.'],
 ['B','Beautiful Memories','Friendship • Happiness • Adventure','85 days of laughter, memories and happiness.']
];
const btn=(label,onClick,props={})=>h('button',{type:'button',onClick,...props},label);

export function JourneyGate({g,account,qa,logout,sceneError,onAccount,canImport}){
  const [,redraw]=useState(0),modal=useRef(),choice=paths[g.choice==='B'?1:0][1];
  const ask=g.index===5&&g.asking, saving=g.index===6;
  const issue=sceneError||g.error;
  useEffect(()=>{if(modal.current)modal.current.focus();},[ask,issue]);
  const opening=g.index===2||g.index===3;
  const card=[[4,6.5,'The Kingdom Has Chosen Its Princess','ராஜ்ஜியம் தன் இளவரசியைத் தேர்ந்தெடுத்தது'],
   [8,10.8,choice.toUpperCase(),choice.toUpperCase()],[14,15.85,'Follow the Magic','மாயத்தைப் பின்தொடருங்கள்'],
   [19,21.2,'A World Created Just for You','உனக்காக உருவான உலகம்'],[34,35.9,'Every Dream Begins With a Wish','ஒவ்வொரு கனவும் ஓர் ஆசையில் தொடங்கும்'],
   [54,55.95,'Welcome, My Princess','வருக, என் இளவரசியே'],[58,60,'HER MAGICAL KINGDOM','HER MAGICAL KINGDOM']].find(([a,b])=>g.t>=a&&g.t<b);
  return h('div',{className:'awakening','data-state':g.phase,'aria-label':'The Royal Awakening',onKeyDown:e=>{if(e.key==='Escape'&&ask)g.chooseAgain();}},
    h('div',{className:'royal-dissolve','aria-hidden':true}),
    !issue&&opening&&h('div',{className:'invitation-ink'},h('h1',null,'A Royal Invitation'),h('p',null,'Your magical kingdom awaits.'),
       account.displayName&&h('small',null,'For '+account.displayName)),
    !issue&&g.index===4&&h(React.Fragment,null,
      h('div',{className:'choose-heading'},h('small',null,'HER MAGICAL KINGDOM'),h('h1',null,'Choose your journey')),
      ...paths.map(([id,name,theme,line])=>btn(h('span',{className:'path-caption'},
        h('small',null,'JOURNEY '+id),h('strong',null,name),h('span',null,theme),h('em',null,line)),
        ()=>g.select(id),{key:id,className:'path-hit path-'+id,'aria-label':'Journey '+id+' · '+name}))),
    !issue&&!g.short&&card&&h('div',{className:'expedition-verse',key:card[0]},h('strong',null,card[g.tamil?3:2]),
      card[0]===8&&g.t>=9&&h('small',null,g.tamil?'உன் மந்திரப் பயணம் தொடங்குகிறது':'Your Magical Journey Begins'),
      card[0]===58&&g.t>=59&&h('small',null,g.tamil?'உன் கதை இங்கே தொடங்குகிறது':'Your Story Begins Here')),
    !issue&&g.index===7&&!g.short&&h('p',{className:'royal-subtitle'},'Gathering the kingdom’s light…'),
    !issue&&g.returning&&h('p',{className:'royal-subtitle welcome'},'Welcome back'+(account.displayName?', '+account.displayName:'')),
    (ask||saving||issue)&&h('div',{className:'seal-shade'},h('section',{ref:modal,tabIndex:-1,role:'dialog','aria-modal':true,'aria-label':'Royal seal'},
      h('small',null,issue?'ROYAL ARCHIVE':choice),
      issue?h(React.Fragment,null,h('p',{role:'alert'},issue),!qa&&!saving&&btn('Account',onAccount),
        !sceneError&&btn('Retry',saving?g.confirm:g.load),btn('Sign out',logout,{className:'quiet'})):
      saving?h('p',{role:'status'},'Sealing your invitation…'):
      h(React.Fragment,null,h('h2',null,'Are you ready to begin this journey?'),
        h('p',null,'Your choice will remain with you throughout all 85 days. Once confirmed, this journey cannot be changed.'),
        btn('Begin My Journey',g.confirm),btn('Choose Again',g.chooseAgain,{className:'quiet'})))),
    !issue&&!ask&&!saving&&h('div',{className:'royal-controls'},
      g.index===4&&canImport&&btn('Import progress',onAccount),
      btn(g.audio.enabled?'Mute':'Sound on',()=>{g.audio.toggle();redraw(x=>x+1);},{'aria-pressed':g.audio.enabled}),
      g.profile&&!g.short&&btn('Skip Intro',g.skipFlight)),
    qa&&h('span',{className:'rehearsal'},'Local rehearsal'));
}

export function PersonalQuestion({g,n,onSaved}){
  const [q,Q]=useState(null),[text,write]=useState(g.drafts.get(n)||''),[review,R]=useState(false);
  const [error,E]=useState(''),[busy,B]=useState(false),pending=useRef(false);
  useEffect(()=>{let active=true;
    function load(){g.store.question(g.choice,n).then(v=>{if(active)Q(v);}).catch(()=>{if(active)E('We couldn’t open today’s question. Check your connection and the daily unlock.');});}
    load();return()=>{active=false;};
  },[g,n]);
  async function save(){
    if(!review||pending.current||!text.trim())return;
    pending.current=true;B(true);E('');
    try{
      const result=await g.store.answer(n,text);
      g.drafts.delete(n);onSaved(result);
    }catch{E('Your draft is still here. Reconnect and retry to confirm your save.');}
    finally{pending.current=false;B(false);}
  }
  return h('section',{className:'royal-question'},
    !q&&!error&&h('p',{role:'status'},'Opening your letter…'),
    error&&h('p',{role:'alert'},error),
    !q&&error&&btn('Retry',()=>{E('');g.store.question(g.choice,n).then(Q).catch(()=>E(error));}),
    q&&h(React.Fragment,null,
      q.title&&h('h3',null,q.title),h('label',{htmlFor:'private-letter'},q.question),
      h('p',null,g.qa?'Practice only. Text is discarded when you submit.':'Saved privately under your account. You and authorised database administrators can read it.'),
      h('p',null,'Share only what feels comfortable. “Prefer not to answer” is welcome. Your draft stays in this session.'),
      review?h('div',{className:'letter-review'},text):h('textarea',{id:'private-letter',rows:7,dir:'auto',value:text,maxLength:12000,
        onChange:e=>{write(e.target.value);g.drafts.set(n,e.target.value);}}),
      !review&&h('small',null,text.length+' / 12,000'),
      review?h(React.Fragment,null,h('p',null,'Save this response permanently?'),btn(busy?'Saving…':'Confirm & save',save,{disabled:busy}),btn('Edit',()=>{E('');R(false);},{disabled:busy})):
        btn('Review my response',()=>R(true),{disabled:!text.trim()})));
}

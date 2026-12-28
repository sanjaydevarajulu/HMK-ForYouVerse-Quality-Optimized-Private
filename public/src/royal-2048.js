export const duration=300000;
export const tiers=[[0,0],[128,1],[512,2],[1024,3],[2048,4]];
export const dayKey=t=>new Date(t+19800000).toISOString().slice(0,10);
export function reward(score){return tiers.reduce((n,[s,r])=>score>=s?r:n,0);}
export function spawn(board,random=Math.random){const b=[...board],empty=b.map((v,i)=>v? -1:i).filter(i=>i>=0);if(empty.length)b[empty[Math.floor(random()*empty.length)]]=random()<.9?2:4;return b;}
export function start(t,random=Math.random){return {board:spawn(spawn(Array(16).fill(0),random),random),score:0,start:t,end:t+duration,day:dayKey(t)};}
export function move(board,dir){const b=[...board];let score=0;for(let i=0;i<4;i++){let idx=Array.from({length:4},(_,j)=>dir==='left'?i*4+j:dir==='right'?i*4+3-j:dir==='up'?j*4+i:(3-j)*4+i);let a=idx.map(j=>board[j]).filter(Boolean),out=[];for(let j=0;j<a.length;j++){if(a[j]===a[j+1]){out.push(a[j]*2);score+=a[j]*2;j++;}else out.push(a[j]);}idx.forEach((k,j)=>b[k]=out[j]||0);}return {board:b,score,changed:b.some((v,i)=>v!==board[i])};}
export const stuck=b=>['left','right','up','down'].every(d=>!move(b,d).changed);
export function play(s,dir,t,random=Math.random){if(!s||t>=s.end||!['left','right','up','down'].includes(dir))return s;const m=move(s.board,dir);return m.changed?{...s,board:spawn(m.board,random),score:s.score+m.score}:s;}
export function finish(state,t){const s=state.royal2048;if(!s||t<s.end||s.finished)return state;const n=reward(s.score),id='2048-'+s.day;return {...state,royal2048:{...s,finished:true},royal2048Gifts:{...state.royal2048Gifts,[id]:state.royal2048Gifts?.[id]??n}};}

import {LEVELS,DEEP_START} from './levels.js';
import {initial,apply,solve,echoAt,otherLag} from './engine.js';
const $=id=>document.getElementById(id);
// Controls can use native Space/Enter while focused; after activation resume board input.
const modalOpen=()=>$('result').open||$('reset').open;
const focusBoard=()=>{if(!modalOpen())$('board').focus({preventScroll:true});};
const STORAGE='aftershift.saves.v1';
const gateBits={G:1,H:2,J:4};
const glyph={S:'·',p:'○',q:'●',G:'▥',u:'≋',v:'≈',J:'▥',a:'◇',b:'◆',H:'▥',o:'◉','~':'≋',X:'⬡'};
const labels={S:'start',p:'circle echo pad',q:'circle pilot pad',G:'circle gate',u:'hollow wave pad (5 turns)',v:'solid wave pad (5 turns)',J:'wave gate',a:'diamond echo pad',b:'diamond pilot pad',H:'diamond gate',o:'gold bridge plate','~':'bridge',X:'exit','#':'wall','.':'floor'};
const getSave=()=>{try{return JSON.parse(localStorage.getItem(STORAGE))||{}}catch{return {}}};
const saved=getSave();
const best=Object.fromEntries(Object.entries(saved.best??{}).filter(([k,v])=>Number.isInteger(+k)&&+k>=0&&+k<LEVELS.length&&Number.isInteger(v)&&v>0));
let sound=saved.sound===true;
let idx=0;
const unlocked=i=>i===0||i===DEEP_START||Boolean(best[i-1]);
if(Number.isInteger(saved.idx)&&saved.idx>=0&&saved.idx<LEVELS.length&&unlocked(saved.idx))idx=saved.idx;
let level=LEVELS[idx],state=initial(level),history=[],audio;
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify({idx,best,sound}));}catch{/* playable without storage */}}
function chirp(freq=470,end=freq*1.25,seconds=.10){
 if(!sound)return;
 try{
  audio ||= new (window.AudioContext||window.webkitAudioContext)();
  const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
  if(audio.state==='suspended')void audio.resume().catch(()=>{});
  osc.type='sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
  gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.013);gain.gain.exponentialRampToValueAtTime(.001,t+seconds);
  osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+seconds+.015);
 }catch{/* sound is optional */}
}
function where(n){return `row ${Math.floor(n/level.w)+1}, column ${n%level.w+1}`;}
function renderTimeline(){
 const active=level.tunable;
 for(const id of ['timeline-panel','tune','tune-key'])$(id).hidden=!active;
 if(!active)return;
 $('delay').textContent=`ECHO DELAY / ${state.lag} TURNS`;
 $('tune').textContent=`Tune to ${otherLag(state.lag)} (T)`;
 $('tune').disabled=state.won;
 $('forecast').textContent=`Next echo: ${where(echoAt(state,state.lag,1))}. If you tune: ${where(echoAt(state,otherLag(state.lag),1))}. Tuning spends one turn without moving you.`;
 const trace=[...state.trail,state.pos];
 $('timeline').replaceChildren(...trace.map((pos,i)=>{
  const n=document.createElement('li'),age=trace.length-1-i;
  if(age===state.lag)n.className='trace-echo';
  if(age===state.lag-1)n.className='trace-next';
  if(age===otherLag(state.lag)-1)n.className='trace-tune';
  if(!age)n.className='trace-now';
  const tile=level.tiles[pos];
  const position=where(pos), marker=age===state.lag?'Echo':!age?'You':age===state.lag-1?'Next':age===otherLag(state.lag)-1?'Tune':'';
  n.title=`${position}${marker?', '+marker:''}`;
  n.setAttribute('aria-label',`${age?age+' turns ago':'Now'}, ${position}${marker?', '+marker:''}`);
  const label=document.createElement('span'), symbol=document.createElement('strong'),tag=document.createElement('small');
  label.textContent=age?`−${age}`:'Now';symbol.textContent=glyph[tile]??'·';tag.textContent=marker;
  n.append(label,symbol,tag);
  return n;
 }));
}
function render(note=''){
 $('sector').textContent=`RELAY ${String(idx+1).padStart(2,'0')} / ${String(LEVELS.length).padStart(2,'0')}`;
 $('level-title').textContent=level.name;$('brief').textContent=level.hint;
 $('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));
 $('prev').disabled=idx===0||idx===DEEP_START;$('next').disabled=idx>=LEVELS.length-1||!unlocked(idx+1);
 $('undo').disabled=!history.length;$('hint').disabled=state.won;
 for(const b of $('pad').querySelectorAll('button'))b.disabled=state.won;
 $('turns').textContent=String(state.turn).padStart(2,'0');$('par').textContent=String(level.target).padStart(2,'0');$('best').textContent=best[idx]??'—';
 $('board-status').textContent=state.won?'SIGNAL RECEIVED':state.mask===level.required?'EXIT ONLINE':`ECHO // TURN ${String(Math.max(0,state.turn-state.lag)).padStart(2,'0')}`;
 const board=$('board');board.style.setProperty('--cols',level.w);board.replaceChildren();
 renderTimeline();
 const echo=echoAt(state), imminent=echoAt(state,state.lag,1);
 const alternate=level.tunable?echoAt(state,otherLag(state.lag),1):-1;
 const openTile=t=>gateBits[t]?state.mask&gateBits[t]:t==='X'?state.mask===level.required:t==='~'?level.tiles[imminent]==='o':false;
 const features=[];
 level.tiles.forEach((t,i)=>{
  const c=document.createElement('div');c.className='cell';
  if(t==='#')c.classList.add('wall');else if(t!=='S'&&t!=='.')c.classList.add(t==='~'?'bridge':`tile-${t}`);
  if(i===echo)c.classList.add('echo');if(i===imminent&&i!==echo)c.classList.add('after');if(i===state.pos)c.classList.add('pilot');
  if(i===alternate)c.classList.add('alternate');
  if(openTile(t))c.classList.add('open');
  c.textContent=openTile(t)&&gateBits[t]?'·':(glyph[t]??'');c.title=labels[t];c.setAttribute('aria-hidden','true');board.append(c);
  if(!'#.S'.includes(t))features.push(`${labels[t]} at ${where(i)}${openTile(t)?' (open)':''}`);
 });
 board.setAttribute('aria-label',`${level.name}, ${level.w} columns, ${level.h} rows. Pilot ${where(state.pos)}. Echo ${where(echo)}. Next echo: ${where(imminent)}. ${level.tunable?'After tuning: '+where(alternate)+'. ':''}${features.join('. ')}.`);
 const deep=idx>=DEEP_START, first=deep?DEEP_START:0, last=deep?LEVELS.length:DEEP_START;
 document.body.classList.toggle('deep',deep);
 $('chapter-original').setAttribute('aria-pressed',String(!deep));
 $('chapter-deep').setAttribute('aria-pressed',String(deep));
 const progress=$('progress');
 if(progress.dataset.first!==String(first)){
  progress.dataset.first=String(first);
  progress.replaceChildren(...LEVELS.slice(first,last).map((l,j)=>{
   const n=document.createElement('button'),i=first+j;
   n.textContent=String(i+1).padStart(2,'0');n.title=l.name;
   n.addEventListener('click',()=>load(i));return n;
  }));
 }
 [...progress.children].forEach((n,j)=>{
  const i=first+j;
  n.disabled=!unlocked(i);n.classList.toggle('current',i===idx);n.classList.toggle('cleared',!!best[i]);
  n.setAttribute('aria-label',`Relay ${i+1}: ${LEVELS[i].name}${best[i]?', cleared':''}`);
  if(i===idx)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');
 });
 $('status').textContent=note||(!state.turn?(level.tunable?'Blue marks the next echo. Violet marks where it will go if you tune.':'Hollow pad for the echo. Solid pad for you.'):'');
}
function load(i){
 if(!LEVELS[i]||!unlocked(i))return;
 if($('result').open)$('result').close();
 idx=i;level=LEVELS[i];state=initial(level);history=[];persist();render();focusBoard();
}
function move(dir){
 if(state.won||modalOpen())return;
 const n=apply(level,state,dir);
 if(n===state){
  const moves={left:-1,right:1,up:-level.w,down:level.w};
  const tile=level.tiles[state.pos+(moves[dir]??0)];
  render(tile==='~'?'Bridge asleep. Time your step so the echo reaches the gold plate.':tile==='X'||gateBits[tile]?'That route is locked. Match both pads in a circuit first.':'Blocked. No turn spent.');chirp(110,80,.09);return;
 }
 const changed=n.mask!==state.mask;history.push(state);state=n;
 if(n.won){
  const record= !best[idx] || n.turn<best[idx];
  if(record)best[idx]=n.turn;
  persist();render('Relay restored.');chirp(420,1000,.26);
  const deepDone=idx>=DEEP_START&&LEVELS.slice(DEEP_START).every((_,j)=>best[DEEP_START+j]);
  const originalDone=idx===DEEP_START-1;
  $('result-label').textContent=deepDone?'DEEP SIGNAL / RECEIVED':originalDone?'OBSERVATORY / ONLINE':'TRANSMISSION / COMPLETE';
  $('result-title').textContent=deepDone?'You found the far signal.':originalDone?'You brought back the light.':'Relay restored.';
  $('result-copy').textContent=`Cleared in ${n.turn} turns. ${n.turn<=level.target?'Target met.':`Target: ${level.target} turns.`}${record?' New personal best.':''}`;
  $('continue').textContent=originalDone?'Enter Deep Signal →':idx+1<LEVELS.length?'Next relay →':'Replay Deep Signal';
  $('result').showModal();return;
 }
 chirp(changed?380:175,changed?810:230,changed?.20:.06);
 const echoTile=level.tiles[echoAt(n)];
 const wrongDelay=level.tunable&&((echoTile==='u'&&n.lag!==5&&!(n.mask&4))||(echoTile==='p'&&n.lag!==3&&!(n.mask&1)));
 const missed=(echoTile==='p'&&!(n.mask&1))||(echoTile==='a'&&!(n.mask&2))||(echoTile==='u'&&!(n.mask&4));
 render(changed?'Circuit synced. The gate stays open.':dir==='tune'?`Tuned to ${n.lag} turns. Echo at ${where(echoAt(n))}.`:wrongDelay?`The ${echoTile==='u'?'wave pad needs 5':'circle pad needs 3'} turns of delay.`:missed?'Echo on its pad, but you missed yours. Undo and try waiting on the solid pad.':`Turn ${n.turn}. Pilot at ${where(n.pos)}. Echo at ${where(echoAt(n))}.`);
}
function undo(){if(history.length){state=history.pop();render('Last turn undone.');}}
$('undo').onclick=()=>{undo();focusBoard();};$('restart').onclick=()=>{load(idx);render('Relay restarted.');};
$('restart-all').onclick=()=>$('reset').showModal();
$('reset-cancel').onclick=()=>$('reset').close();
$('reset-confirm').onclick=()=>{
 for(const key of Object.keys(best))delete best[key];
 $('reset').close();
 load(0);
 render('Progress reset. Start again at Relay 01.');
};
$('chapter-original').onclick=()=>selectChapter(0,DEEP_START);
$('chapter-deep').onclick=()=>selectChapter(DEEP_START,LEVELS.length);
function selectChapter(first,last){
 if(idx>=first&&idx<last){focusBoard();return;}
 for(let i=first;i<last;i++)if(!best[i]&&unlocked(i)){load(i);return;}
 load(first);
}
$('tune').onclick=()=>{move('tune');focusBoard();};
$('prev').onclick=()=>load(idx-1);$('next').onclick=()=>load(idx+1);
$('hint').onclick=()=>{const plan=solve(level,state);render(plan?.length?`Try: ${plan[0]==='wait'?'wait one turn':plan[0]==='tune'?`tune to ${otherLag(state.lag)}`:`move ${plan[0]}`}.`:'No path from here. Try Undo or Restart.');focusBoard();};
$('sound').onclick=()=>{sound=!sound;persist();render($('status').textContent);focusBoard();chirp();};
$('continue').onclick=()=>load(idx+1<LEVELS.length?idx+1:DEEP_START);
$('dismiss').onclick=()=>$('result').close();
$('result').addEventListener('close',focusBoard);
$('pad').addEventListener('click',e=>{const b=e.target.closest('[data-move]');if(b){move(b.dataset.move);focusBoard();}});
const keys={ArrowUp:'up',w:'up',ArrowLeft:'left',a:'left',ArrowDown:'down',s:'down',ArrowRight:'right',d:'right',' ':'wait','.' :'wait'};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||modalOpen()||e.repeat)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k===' '&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 if(Object.hasOwn(keys,k)){e.preventDefault();move(keys[k]);}
 if(k==='z'){e.preventDefault();undo();}
 if(k==='t'&&level.tunable){e.preventDefault();$('tune').click();}
 if(k==='r'){e.preventDefault();$('restart').click();}
});
render();

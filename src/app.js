import {LEVELS} from './levels.js';
import {initial,apply,solve} from './engine.js';
const $=id=>document.getElementById(id);
// Controls can use native Space/Enter while focused; after activation resume board input.
const modalOpen=()=>$('result').open||$('reset').open;
const focusBoard=()=>{if(!modalOpen())$('board').focus({preventScroll:true});};
const TARGETS=[7,9,10,11,18,16,16,18];
const STORAGE='aftershift.saves.v1';
const glyph={S:'·',p:'○',q:'●',G:'▥',a:'◇',b:'◆',H:'▥',o:'◉','~':'≋',X:'⬡'};
const labels={S:'start',p:'circle echo pad',q:'circle pilot pad',G:'circle gate',a:'diamond echo pad',b:'diamond pilot pad',H:'diamond gate',o:'gold bridge plate','~':'bridge',X:'exit','#':'wall','.':'floor'};
const getSave=()=>{try{return JSON.parse(localStorage.getItem(STORAGE))||{}}catch{return {}}};
const saved=getSave();
const best=Object.fromEntries(Object.entries(saved.best??{}).filter(([k,v])=>Number.isInteger(+k)&&+k>=0&&+k<LEVELS.length&&Number.isInteger(v)&&v>0));
let sound=saved.sound===true;
let idx=0;
const unlocked=i=>i===0||Boolean(best[i-1]);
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
function render(note=''){
 $('sector').textContent=`RELAY ${String(idx+1).padStart(2,'0')} / ${String(LEVELS.length).padStart(2,'0')}`;
 $('level-title').textContent=level.name;$('brief').textContent=level.hint;
 $('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));
 $('prev').disabled=idx===0;$('next').disabled=idx>=LEVELS.length-1||!unlocked(idx+1);
 $('undo').disabled=!history.length;$('hint').disabled=state.won;
 for(const b of $('pad').querySelectorAll('button'))b.disabled=state.won;
 $('turns').textContent=String(state.turn).padStart(2,'0');$('par').textContent=String(TARGETS[idx]).padStart(2,'0');$('best').textContent=best[idx]??'—';
 $('board-status').textContent=state.won?'SIGNAL RECEIVED':state.mask===level.required?'EXIT ONLINE':`ECHO // TURN ${String(Math.max(0,state.turn-3)).padStart(2,'0')}`;
 const board=$('board');board.style.setProperty('--cols',level.w);board.replaceChildren();
 const echo=state.trail[0], imminent=state.trail[1];
 const openTile=t=>t==='G'?state.mask&1:t==='H'?state.mask&2:t==='X'?state.mask===level.required:t==='~'?level.tiles[imminent]==='o':false;
 const features=[];
 level.tiles.forEach((t,i)=>{
  const c=document.createElement('div');c.className='cell';
  if(t==='#')c.classList.add('wall');else if(t!=='S'&&t!=='.')c.classList.add(t==='~'?'bridge':`tile-${t}`);
  if(i===echo)c.classList.add('echo');if(i===imminent&&i!==echo)c.classList.add('after');if(i===state.pos)c.classList.add('pilot');
  if(openTile(t))c.classList.add('open');
  c.textContent=openTile(t)&&'GH'.includes(t)?'·':(glyph[t]??'');c.title=labels[t];c.setAttribute('aria-hidden','true');board.append(c);
  if(!'#.S'.includes(t))features.push(`${labels[t]} at ${where(i)}${openTile(t)?' (open)':''}`);
 });
 board.setAttribute('aria-label',`${level.name}, ${level.w} columns, ${level.h} rows. Pilot ${where(state.pos)}. Echo ${where(echo)}. Next echo: ${where(imminent)}. ${features.join('. ')}.`);
 const progress=$('progress');
 if(!progress.children.length)LEVELS.forEach((l,i)=>{const n=document.createElement('button');n.textContent=String(i+1).padStart(2,'0');n.title=l.name;n.addEventListener('click',()=>load(i));progress.append(n);});
 [...progress.children].forEach((n,i)=>{n.disabled=!unlocked(i);n.classList.toggle('current',i===idx);n.classList.toggle('cleared',!!best[i]);n.setAttribute('aria-label',`Relay ${i+1}: ${LEVELS[i].name}${best[i]?', cleared':''}`);if(i===idx)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');});
 $('status').textContent=note||(!state.turn ? 'Hollow pad for the echo. Solid pad for you.' : '');
}
function load(i){
 if(!LEVELS[i]||!unlocked(i))return;
 if($('result').open)$('result').close();
 idx=i;level=LEVELS[i];state=initial(level);history=[];persist();render();focusBoard();
}
function move(dir){
 if(state.won||$('result').open)return;
 const n=apply(level,state,dir);
 if(n===state){
  const moves={left:-1,right:1,up:-level.w,down:level.w};
  const tile=level.tiles[state.pos+(moves[dir]??0)];
  render(tile==='~'?'Bridge asleep. Time your step so the echo reaches the gold plate.':tile==='X'||tile==='G'||tile==='H'?'That route is locked. Match both pads in a circuit first.':'Blocked. No turn spent.');chirp(110,80,.09);return;
 }
 const changed=n.mask!==state.mask;history.push(state);state=n;
 if(n.won){
  const record= !best[idx] || n.turn<best[idx];
  if(record)best[idx]=n.turn;
  persist();render('Relay restored.');chirp(420,1000,.26);
  const all=LEVELS.every((_,i)=>best[i]);
  $('result-label').textContent=all?'OBSERVATORY / ONLINE':'TRANSMISSION / COMPLETE';
  $('result-title').textContent=all?'You brought back the light.':'Relay restored.';
  $('result-copy').textContent=`Cleared in ${n.turn} turns. ${n.turn<=TARGETS[idx]?'Target met.':`Target: ${TARGETS[idx]} turns.`}${record?' New personal best.':''}`;
  $('continue').textContent=idx+1<LEVELS.length?'Next relay →':'Replay first relay';
  $('result').showModal();return;
 }
 chirp(changed?380:175,changed?810:230,changed?.20:.06);
 const echoTile=level.tiles[n.trail[0]];
 const missed=(echoTile==='p'&&!(n.mask&1))||(echoTile==='a'&&!(n.mask&2));
 render(changed?'Circuit synced. The gate stays open.':missed?'Echo on its pad, but you missed yours. Undo and try waiting on the solid pad.':`Turn ${n.turn}. Pilot at ${where(n.pos)}. Echo at ${where(n.trail[0])}.`);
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
$('prev').onclick=()=>load(idx-1);$('next').onclick=()=>load(idx+1);
$('hint').onclick=()=>{const plan=solve(level,state);render(plan?.length?`Try: ${plan[0]==='wait'?'wait one turn':`move ${plan[0]}`}.`:'No path from here. Try Undo or Restart.');focusBoard();};
$('sound').onclick=()=>{sound=!sound;persist();render($('status').textContent);focusBoard();chirp();};
$('continue').onclick=()=>load(idx+1<LEVELS.length?idx+1:0);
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
 if(k==='r'){e.preventDefault();$('restart').click();}
});
render();

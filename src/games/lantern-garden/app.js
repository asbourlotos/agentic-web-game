import {LEVELS,DEEP_START} from './levels.js';
import {initial,apply,solve,echoAt,otherLag} from './engine.js';
import {STORAGE,GRID_STORAGE,readProgress,isUnlocked,packProgress} from './progress.js';
const $=id=>document.getElementById(id);
// Controls can use native Space/Enter while focused; after activation resume board input.
const modalOpen=()=>$('result').open||$('reset').open;
const focusBoard=()=>{if(!modalOpen())$('board').focus({preventScroll:true});};
const gateBits={G:1,H:2,J:4};
const glyph={p:"○",q:"●",a:"◇",b:"◆",u:"☾",v:"☽",o:"☀","~":"≋",X:"→"};
const plates={p:['circle',false],q:['circle',true],a:['diamond',false],b:['diamond',true],u:['moon',false],v:['moon',true]};
const doorShapes={G:'circle',H:'diamond',J:'moon'};
const labels={S:'start',p:'hollow circle plate',q:'filled circle plate',G:'circle door',u:'hollow moon plate (five turns)',v:'filled moon plate (five turns)',J:'moon door',a:'hollow diamond plate',b:'filled diamond plate',H:'diamond door',o:'sun tile','~':'bridge',X:'exit','#':'hedge','.':'path'};
const symbols={o:'sun','~':'bridge',X:'exit'};
const svgNS='http://www.w3.org/2000/svg';
function icon(id,className){
 const el=document.createElementNS(svgNS,'svg'),use=document.createElementNS(svgNS,'use');
 el.setAttribute('class',className);el.setAttribute('aria-hidden','true');use.setAttribute('href','#i-'+id);el.append(use);return el;
}
const getSave=key=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
const saved=readProgress(getSave(STORAGE),getSave(GRID_STORAGE));
const {best,legacyMoonlit}=saved;
let {sound,idx}=saved;
const unlocked=i=>isUnlocked(i,best,legacyMoonlit);
let level=LEVELS[idx],state=initial(level),history=[],audio;
function persist(){
 const {previous,grid}=packProgress({idx,best,legacyMoonlit,sound});
 try{
  localStorage.setItem(STORAGE,JSON.stringify(previous));
  localStorage.setItem(GRID_STORAGE,JSON.stringify(grid));
 }catch{/* playable without storage */}
}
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
 for(const id of ['timeline-panel','tune','tune-key','moon-note'])$(id).hidden=!active;
 if(!active)return;
 $('tune').textContent=`Switch to ${otherLag(state.lag)} turns`;
 $('tune').disabled=state.won;
 $('forecast').textContent=`Blue footsteps: your echo’s next square. Purple footsteps: where it goes if you switch to ${otherLag(state.lag)} turns.`;
 const trace=[...state.trail,state.pos];
 $('timeline').replaceChildren(...trace.map((pos,i)=>{
  const n=document.createElement('li'),age=trace.length-1-i;
  if(age===state.lag)n.className='trace-echo';
  if(age===state.lag-1)n.className='trace-next';
  if(age===otherLag(state.lag)-1)n.className='trace-tune';
  if(!age)n.className='trace-now';
  const tile=level.tiles[pos];
  const position=where(pos), marker=age===state.lag?'Echo':!age?'You':age===state.lag-1?'Next':age===otherLag(state.lag)-1?'Switch':'';
  n.title=`${position}${marker?', '+marker:''}`;
  n.setAttribute('aria-label',`${age?age+' turns ago':'Now'}, ${position}${marker?', '+marker:''}`);
  const label=document.createElement('span'), symbol=document.createElement('strong'),tag=document.createElement('small');
  label.textContent=age?`−${age}`:'Now';symbol.textContent=glyph[tile]??'·';tag.textContent=marker;
  n.append(label,symbol,tag);
  return n;
 }));
}
function render(note=''){
 $('sector').textContent=`Puzzle ${idx+1} of ${LEVELS.length}`;
 $('level-title').textContent=level.name;$('brief').textContent=level.hint;
 $('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));
 $('prev').disabled=idx===0||idx===DEEP_START;$('next').disabled=idx>=LEVELS.length-1||!unlocked(idx+1);
 $('undo').disabled=!history.length;$('hint').disabled=state.won;
 for(const b of $('pad').querySelectorAll('button'))b.disabled=state.won;
 $('turns').textContent=String(state.turn);$('par').textContent=String(level.target);$('best').textContent=best[idx]??'—';
 $('board-status').textContent=state.won?'Puzzle solved':`Echo: ${state.lag} turns behind`;
 const board=$('board');board.style.setProperty('--cols',level.w);board.replaceChildren();
 renderTimeline();
 const echo=echoAt(state), imminent=echoAt(state,state.lag,1);
 const alternate=level.tunable?echoAt(state,otherLag(state.lag),1):-1;
 const openTile=t=>gateBits[t]?state.mask&gateBits[t]:t==='X'?state.mask===level.required:t==='~'?level.tiles[imminent]==='o':false;
 const features=[];
 const showTrail=state.turn>0&&(level.tunable||level.tiles.includes('~'));
 const platePairs={p:1,q:1,a:2,b:2,u:4,v:4};
 level.tiles.forEach((t,i)=>{
  const c=document.createElement('div');c.className='cell';
  if(t==='#')c.classList.add('wall');else if(t!=='S'&&t!=='.')c.classList.add(t==='~'?'bridge':`tile-${t}`);
  if(i===echo)c.classList.add('echo');if(i===imminent)c.classList.add('after');if(i===state.pos)c.classList.add('pilot');
  if(i===alternate)c.classList.add('alternate');
  if(openTile(t))c.classList.add('open');
  const plate=plates[t],gate=doorShapes[t];
  if(plate){
   c.append(icon(plate[0],`tile-icon plate${plate[1]?' filled':''}`));
   if(state.mask&platePairs[t])c.classList.add('plate-lit');
  }
  else if(gate){
   c.append(icon(openTile(t)?'open':'door','tile-icon'));
   if(!openTile(t))c.append(icon(gate,'door-badge plate filled'));
  }else if(symbols[t])c.append(icon(symbols[t],'tile-icon'));
  if(showTrail&&i===imminent)c.append(icon('foot','trail-marker'));
  if(showTrail&&i===alternate)c.append(icon('foot','trail-marker tuned'));
  if(i===state.pos)c.append(icon('lantern','token player-piece'));
  if(i===echo)c.append(icon('lantern','token echo-piece'));
  c.setAttribute('aria-hidden','true');board.append(c);
  if(!'#.S'.includes(t))features.push(`${labels[t]} at ${where(i)}${openTile(t)?' (open)':''}`);
 });
 board.setAttribute('aria-label',`${level.name}, ${level.w} columns, ${level.h} rows. You: ${where(state.pos)}. Echo ${where(echo)}. Next echo: ${where(imminent)}. ${level.tunable?'If you change pace: '+where(alternate)+'. ':''}${features.join('. ')}.`);
 const deep=idx>=DEEP_START, first=deep?DEEP_START:0, last=deep?LEVELS.length:DEEP_START;
 document.body.classList.toggle('deep',deep);
 $('chapter-original').setAttribute('aria-pressed',String(!deep));
 $('chapter-deep').setAttribute('aria-pressed',String(deep));
 const progress=$('progress');
 if(progress.dataset.first!==String(first)){
  progress.dataset.first=String(first);
  progress.replaceChildren(...LEVELS.slice(first,last).map((l,j)=>{
   const n=document.createElement('button'),i=first+j;
   n.textContent=String(i+1);n.title=l.name;
   n.addEventListener('click',()=>load(i));return n;
  }));
 }
 [...progress.children].forEach((n,j)=>{
  const i=first+j;
  n.disabled=!unlocked(i);n.classList.toggle('current',i===idx);n.classList.toggle('cleared',!!best[i]);
  n.setAttribute('aria-label',`Puzzle ${i+1}: ${LEVELS[i].name}${best[i]?', cleared':''}`);
  if(i===idx)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');
 });
 $('status').textContent=note||(!state.turn?(level.tunable?'After your first move, blue footsteps show where your echo goes next. Purple shows where it goes if you switch.':idx===0?'Try the right arrow to take your first step.':'Find the matching plates, then head for the exit.'):'');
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
  render(tile==='~'?'Wait to cross until the blue footsteps are on the sun tile.':tile==='X'?'Open the remaining doors before heading out.':gateBits[tile]?`Stand on the filled ${doorShapes[tile]} while your echo stands on the hollow one.`:'You can’t go that way. No turn used.');chirp(110,80,.09);return;
 }
 const changed=n.mask!==state.mask;history.push(state);state=n;
 if(n.won){
  const record= !best[idx] || n.turn<best[idx];
  if(record)best[idx]=n.turn;
  persist();render('You found the exit.');chirp(420,1000,.26);
  const deepDone=idx>=DEEP_START&&LEVELS.slice(DEEP_START).every((_,j)=>best[DEEP_START+j]);
  const originalDone=idx===DEEP_START-1;
  $('result-label').textContent=deepDone?'Moonlit Garden':originalDone?'Garden Trail':'Well done!';
  $('result-title').textContent=deepDone?'The whole garden is glowing.':originalDone?'You lit the Garden Trail.':'You found the exit!';
  $('result-copy').textContent=`You made it in ${n.turn} turns. ${n.turn<=level.target?'You met the turn goal.':`Try for ${level.target} turns next time.`}${record?' New personal best.':''}`;
  $('continue').textContent=originalDone?'Visit Moonlit Garden →':idx+1<LEVELS.length?'Next puzzle →':'Replay Moonlit Garden';
  $('result').showModal();return;
 }
 chirp(changed?380:175,changed?810:230,changed?.20:.06);
 const echoTile=level.tiles[echoAt(n)],tile=level.tiles[n.pos];
 const wrongDelay=level.tunable&&((echoTile==='u'&&n.lag!==5&&!(n.mask&4))||(echoTile==='p'&&n.lag!==3&&!(n.mask&1)));
 const missed=(echoTile==='p'&&!(n.mask&1))||(echoTile==='a'&&!(n.mask&2))||(echoTile==='u'&&!(n.mask&4));
 const waiting=(tile==='q'&&!(n.mask&1))||(tile==='b'&&!(n.mask&2))||(tile==='v'&&!(n.mask&4));
 render(changed?'That did it! The door stays open.'
  :wrongDelay?`Switch to ${echoTile==='u'?5:3} turns to use this pair of plates.`
  :missed?'Your echo reached its plate. Next time, be on the matching filled plate when it arrives.'
  :waiting?'You’re on your plate. You can wait here for your echo.'
  :dir==='tune'?`Your echo is now ${n.lag} turns behind. You stayed put.`
  :idx===0&&n.turn===1?'You left a step on the hollow circle. Now head to the filled circle.'
  :'');

}
function undo(){if(history.length){state=history.pop();render('Last turn undone.');}}
$('undo').onclick=()=>{undo();focusBoard();};$('restart').onclick=()=>{load(idx);render('Back at the start of this puzzle.');};
$('restart-all').onclick=()=>$('reset').showModal();
$('reset-cancel').onclick=()=>$('reset').close();
$('reset-confirm').onclick=()=>{
 for(const records of [best,legacyMoonlit])for(const key of Object.keys(records))delete records[key];
 $('reset').close();
 load(0);
 render('Both gardens reset. You’re back at puzzle 1.');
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
$('hint').onclick=()=>{const plan=solve(level,state);render(plan?.length?`Try: ${plan[0]==='wait'?'wait one turn':plan[0]==='tune'?`switch the echo to ${otherLag(state.lag)} turns`:`move ${plan[0]}`}.`:'Try undoing a turn or restarting this puzzle.');focusBoard();};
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

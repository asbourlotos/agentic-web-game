import {newDrive,tick,scoreOf,rankOf,GATES,FINISH} from './drive.js';
import {makeView} from './render.js';
import {makeSound} from './audio.js';
const el=id=>document.getElementById(id),stage=el('stage');
const STORAGE_KEY='vanta-mile.local.v1';
const loadRecord=()=>{try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{};}catch{return {};}};
let record=loadRecord(),running=newDrive(),phase='intro',view=null,flashUntil=0,last=0;
let muted=record.muted===true;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let quality=record.quality??(reduced.matches||window.matchMedia('(pointer: coarse)').matches?'lite':'film');
const synth=makeSound();synth.mute(muted);
const pressed=new Set(),held=new Map();
const mobile=Array.from(document.querySelectorAll('[data-drive]'));
const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowDown:'brake',s:'brake',' ':'boost',Shift:'boost'};
const fmt=n=>n.toLocaleString('en-US');
const districts=['Neon Ward','Glass Harbor','Last Exit'];
function setRecord(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(record));}catch{/* no save in blocked contexts */}}
function soundLabel(){el('sound').textContent=muted?'Sound off':'Sound on';el('sound').setAttribute('aria-pressed',String(!muted));}
function recordLabel(){el('record').textContent=record.score?`HIGH SCORE   ${fmt(record.score)}`:'Set your first high score.';}
function qualityLabel(){
 el('quality').textContent=quality==='lite'?'FX Lite':'FX High';
 el('quality').setAttribute('aria-pressed',String(quality==='film'));
}
soundLabel();recordLabel();qualityLabel();
function clearInput(){pressed.clear();held.clear();mobile.forEach(b=>b.classList.remove('held'));}
function active(action){return [...pressed].some(key=>map[key]===action)||[...held.values()].includes(action);}
function setPhase(next){
 phase=next;stage.dataset.phase=next;
 for(const [id,show] of [['splash',next==='intro'],['hud',next!=='intro'],['paused',next==='paused'],['result',next==='result']])el(id).hidden=!show;
 el('pause').disabled=next!=='running'&&next!=='paused';
 el('pause').textContent=next==='paused'?'Resume':'Pause';
 mobile.forEach(b=>b.disabled=next!=='running');
 if(next!=='running')clearInput();
}
function start(){
 if(!view)return;
 running=newDrive();flashUntil=0;clearInput();last=0;el('callout').hidden=true;
 setPhase('running');synth.start(true);stage.focus({preventScroll:true});paintHud();
}
function pause(){
 if(phase==='running'){setPhase('paused');synth.stop();el('resume').focus({preventScroll:true});}
 else if(phase==='paused'){last=0;setPhase('running');synth.start();stage.focus({preventScroll:true});}
}
function paintHud(){
 const s=running,unit=el('clock');
 unit.textContent=s.time.toFixed(1);unit.parentElement.classList.toggle('danger',s.time<=6);
 el('speed').textContent=String(Math.round(s.speed*3.3));
 el('score').textContent=fmt(scoreOf(s));el('chain').textContent=s.chain>1?`×${s.chain} CHAIN`:'';
 el('district').textContent=districts[Math.min(s.gate,districts.length-1)];
 el('distance').textContent=s.gate<GATES.length?`${Math.max(0,Math.ceil(GATES[s.gate]-s.z))} m to gate`:'Finish';
 const gates=el('gates');gates.setAttribute('aria-label',`${s.gate} of ${GATES.length} checkpoints`);
 [...gates.children].forEach((e,i)=>{e.classList.toggle('done',i<s.gate);e.classList.toggle('current',i===s.gate);});
 el('turbo').value=s.turbo;
 stage.classList.toggle('boosting',s.usingTurbo);
}
function banner(top,sub,stamp,hit=false){
 const b=el('callout');b.hidden=false;b.classList.toggle('hit',hit);b.children[0].textContent=top;b.children[1].textContent=sub;
 flashUntil=stamp+1200;el('announcement').textContent=top+'. '+sub;
}
function end(){
 const s=running,score=scoreOf(s),won=s.status==='won',newHigh=score>(record.score||0);
 if(newHigh){record.score=score;setRecord();recordLabel();}
 setPhase('result');synth.stop();el('callout').hidden=true;
 el('result-kicker').textContent=newHigh?'NEW HIGH SCORE':won?'SUNSET RUN COMPLETE':'OUT OF TIME';
 el('result-title').textContent=won?'City cleared.':'Clock zero.';
 el('result-text').textContent=won?`You caught the last exit with ${s.time.toFixed(1)} seconds to spare.`:`You reached ${Math.floor(s.z)} of ${FINISH} m. Pass closer to traffic to buy the next few seconds.`;
 el('result-score').textContent=fmt(score);el('result-near').textContent=String(s.near);el('result-rank').textContent=rankOf(s);
 el('retry').focus({preventScroll:true});
}
function frame(stamp){
 const dt=last?Math.min((stamp-last)/1000,.15):0;last=stamp;
 if(phase==='running'){
  const input={steer:Number(active('right'))-Number(active('left')),brake:active('brake'),boost:active('boost')};
  const steps=Math.max(1,Math.ceil(dt/.036)), events=[];
  for(let i=0;i<steps&&running.status==='running';i++){
   tick(running,input,dt/steps);events.push(...running.events);
  }
  for(const e of events){
   synth.fx(e.type);
   if(e.type==='near')banner(e.chain>1?`NEAR MISS ×${e.chain}`:'NEAR MISS',`+${e.bonus.toFixed(1)} SEC  /  TURBO CHARGED`,stamp);
   if(e.type==='hit')banner('CONTACT','−2.2 SEC  /  BACK OFF',stamp,true);
   if(e.type==='gate')banner(`GATE 0${e.index} CLEARED`,`+${e.bonus.toFixed(1)} SEC`,stamp);
  }
  if(stamp>flashUntil)el('callout').hidden=true;
  paintHud();synth.intensity(running.usingTurbo);
  if(running.status!=='running')end();
 }
 if(view)view.draw(running,stamp/1000,reduced.matches,quality);
 requestAnimationFrame(frame);
}
el('sound').onclick=()=>{muted=!muted;record.muted=muted;synth.mute(muted);soundLabel();setRecord();if(phase==='running')stage.focus({preventScroll:true});};
el('quality').onclick=()=>{
 quality=quality==='film'?'lite':'film';record.quality=quality;setRecord();qualityLabel();
 if(phase==='running')stage.focus({preventScroll:true});
};
for(const id of ['start','retry','pause-retry'])el(id).onclick=start;
for(const id of ['pause','resume'])el(id).onclick=pause;
el('menu').onclick=()=>{running=newDrive();setPhase('intro');el('start').focus({preventScroll:true});};
function key(e){
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if((k==='p'||k==='Escape')&&!e.repeat&&(phase==='running'||phase==='paused')){e.preventDefault();pause();return;}
 if(k==='r'&&!e.repeat&&phase==='result'){e.preventDefault();start();return;}
 if(!Object.hasOwn(map,k)||phase!=='running')return;
 if(k===' '&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 e.preventDefault();pressed.add(k);
}
window.addEventListener('keydown',key);
window.addEventListener('keyup',e=>pressed.delete(e.key.length===1?e.key.toLowerCase():e.key));
function interrupt(){if(phase==='running')pause();else clearInput();}
window.addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
for(const b of mobile){
 b.addEventListener('pointerdown',e=>{
  if(phase!=='running')return;
  e.preventDefault();held.set(e.pointerId,b.dataset.drive);b.setPointerCapture(e.pointerId);b.classList.add('held');
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{held.delete(e.pointerId);if(![...held.values()].includes(b.dataset.drive))b.classList.remove('held');});
 b.addEventListener('contextmenu',e=>e.preventDefault());
}
function fallback(){view=null;el('unsupported').hidden=false;el('start').disabled=true;if(phase==='running')pause();el('resume').disabled=true;el('pause-retry').disabled=true;}
try{view=makeView(el('view'));}catch(e){console.error(e);fallback();}
el('view').addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
el('view').addEventListener('webglcontextrestored',()=>{
 try{view=makeView(el('view'));el('unsupported').hidden=true;el('start').disabled=false;el('resume').disabled=false;el('pause-retry').disabled=false;}catch{fallback();}
});
setPhase('intro');
requestAnimationFrame(frame);

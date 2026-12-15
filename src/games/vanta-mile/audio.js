const beat=.435; // an original 138 BPM pulse, no samples
const bass=[0,0,12,0,0,7,0,10,0,0,12,0,3,0,7,0];
const upper=[12,19,22,19,15,22,24,22,12,19,27,24,10,17,22,17];
const roots=[34,34,30,32,34,37,30,32];
const hz=n=>440*Math.pow(2,(n-69)/12);
export function makeSound(){
 let ctx,master,low,step=0,next=0,job,noise,muted=false,active=false,audioEnding=0;
 function init(){
  if(ctx)return;
  const Factory=window.AudioContext||window.webkitAudioContext;if(!Factory)return;
  ctx=new Factory();
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;limiter.connect(master);
  low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=1170;low.Q.value=.55;low.connect(limiter);
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.22),ctx.sampleRate);
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 function tone(h,t,d,g,type='sine',end=h,route=low){
  const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d*.8);
  a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(a).connect(route);o.start(t);o.stop(t+d+.008);
 }
 function hat(t,d,g,h){
  const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),a=ctx.createGain();o.buffer=noise;f.type='highpass';f.frequency.value=h;
  a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(f).connect(a).connect(master);o.start(t);o.stop(t+d+.001);
 }
 function schedule(){
  if(!active||!ctx)return;
  if(next<ctx.currentTime)next=ctx.currentTime+.025;
  while(next<ctx.currentTime+.115){
   const st=step%16, bar=Math.floor(step/16)%8, root=roots[bar];
   if(st%4===0)tone(115,next,.20,.60,'sine',43);
   if(st%8===4){hat(next,.12,.10,850);tone(179,next,.095,.075,'triangle',108);}
   if(st%2===0||st%4===3)hat(next,st%4===2?.092:.041,st%4===2?.045:.027,5700);
   tone(hz(root+bass[st]),next,.105,st%4===0?.082:.109,'sawtooth');
   tone(hz(root+bass[st]-12),next,.13,.084,'triangle');
   if(step>=12&&(st%2===0||bar>=4))tone(hz(root+24+upper[st]),next,.16,.023,'triangle');
   if(step>=12&&st===0)for(const j of [12,19,22])tone(hz(root+j),next,1.61,.015,'sawtooth');
   next+=beat/4;step++;
  }
 }
 function gain(){
  if(ctx)master.gain.setTargetAtTime(!muted&&(active||ctx.currentTime<audioEnding)?.43:0,ctx.currentTime,.038);
 }
 function start(fresh=false){
  try{init();if(!ctx)return;void ctx.resume().catch(()=>{});active=true;
   if(fresh){step=0;next=ctx.currentTime+.044;}
   if(!job)job=setInterval(schedule,25);
   gain();
  }catch{/* game remains playable */}
 }
 return {
  start,
  stop(){active=false;if(job)clearInterval(job);job=undefined;gain();},
  mute(v){muted=v;gain();},
  intensity(turbo){if(!ctx)return;low.frequency.setTargetAtTime(turbo?2520:1280,ctx.currentTime,.085);},
  fx(kind){
   if(!ctx||muted)return;const t=ctx.currentTime+.01;
   if(kind==='near'){tone(416,t,.12,.14,'square',684);tone(663,t+.07,.15,.13,'triangle',923);}
   if(kind==='hit'){hat(t,.16,.17,400);tone(119,t,.21,.16,'sawtooth',41);}
   if(kind==='gate'||kind==='finish'){
    audioEnding=ctx.currentTime+(kind==='finish'?.72:.4);gain();
    [330,494,659,988].forEach((f,i)=>tone(f,t+i*.07,kind==='finish'?.33:.18,.125,'triangle'));
    if(kind==='finish')setTimeout(gain,760);
   }
  }
 };
}

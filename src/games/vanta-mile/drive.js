export const GATES=[990,2080,3260];
export const ROAD_HALF=9;
export const FINISH=GATES[GATES.length-1];
export const START_CLOCK=22;
export const LANES=[-6,0,6];
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const roadX=z=>13*Math.sin(z/126)+10*Math.sin(z/69)+24*Math.sin(z/318);
export const roadY=z=>1.8*Math.sin(z/90)+1.2*Math.sin(z/49);
export const roadYaw=z=>Math.atan2(roadX(z+1)-roadX(z-1),2);
export function hash(n){const f=Math.sin(n*127.1+19.7)*43758.5453;return f-Math.floor(f);}
export function makeTraffic(seed=11){
 const cars=[{id:0,start:128,x:-2.48,speed:26,paint:1},{id:1,start:230,x:0,speed:28,paint:2}];
 for(let j=2,z=285;z<FINISH;j++){
  const n=j+seed*37, gap=hash(n+2);
  const lane=Math.floor(hash(n+1)*3);
  if(GATES.every(g=>Math.abs(g-z)>30)){
   cars.push({id:j,start:z,x:LANES[lane],speed:21+hash(n+7)*17,paint:Math.floor(hash(n+9)*4)});
   if(j>9&&j%7===0)cars.push({id:j+1000,start:z+13,x:LANES[(lane+1)%3],speed:24+hash(n+15)*10,paint:j%4});
  }
  z+=66+gap*39;
 }
 return cars.map(c=>({...c,z:c.start,fixedX:c.x,passed:false,hit:false,
  drift:c.id>4&&c.id%5===2?(c.x===6?-1:c.x===-6?1:hash(c.id)>.5?1:-1):0
 }));
}
export function newDrive(seed=11){
 return {seed,z:0,x:0,vx:0,speed:44,t:0,time:START_CLOCK,turbo:.46,usingTurbo:false,gate:0,chain:0,chainTTL:0,near:0,bumps:0,score:0,hitFlash:0,hitLock:0,status:'running',cooldown:0,cars:makeTraffic(seed),events:[]};
}
export function tick(s,input,delta){
 if(s.status!=='running')return;
 const dt=clamp(delta,0,.05),prev=s.z,prevX=s.x;
 s.events.length=0;
 s.t+=dt;s.time-=dt;s.hitLock=Math.max(0,s.hitLock-dt);s.hitFlash=Math.max(0,s.hitFlash-dt*2.6);
 s.cooldown=Math.max(0,s.cooldown-dt);
 s.chainTTL-=dt;if(s.chainTTL<=0)s.chain=0;
 s.usingTurbo=!!input.boost&&s.turbo>.002&&!input.brake&&s.hitLock===0;
 if(s.usingTurbo)s.turbo=Math.max(0,s.turbo-dt*.22);
 const axis=clamp(input.steer||0,-1,1);
 const onShoulder=Math.abs(s.x)>8.2;
 const target=input.brake?31:s.hitLock>0?37:onShoulder?44:s.usingTurbo?105:72;
 s.speed+=(target-s.speed)*Math.min(1,dt*(input.brake?3.5:s.usingTurbo?2.65:1.6));
 s.vx+=(axis*(input.brake?10.5:12.2)-s.vx)*Math.min(1,dt*10);
 s.x=clamp(s.x+s.vx*dt,-10,10);
 s.z+=s.speed*dt;
 for(const c of s.cars){
  const before=c.z-prev, priorX=c.x;
  c.z=c.start+c.speed*s.t;
  if(c.drift){
   // Slow, readable drift in later traffic; no instantaneous lane changes.
   const approach=clamp((100-before)/85,0,1);
   const destination=c.fixedX+c.drift*1.38*approach;
   c.x+=(destination-c.x)*Math.min(1,dt*2);
  }
  const after=c.z-s.z;
  if(c.passed||c.hit)continue;
  const side=Math.abs(c.x-s.x);
  if(Math.abs(after)<=3.15&&side<1.66){
   c.hit=true;c.passed=true;s.chain=0;s.hitFlash=1;s.hitLock=.77;
   s.speed=Math.max(27,s.speed*.67);
   if(s.cooldown===0){s.bumps++;s.time-=2.2;s.turbo=Math.max(0,s.turbo-.14);s.events.push({type:'hit',loss:2.2});s.cooldown=.42;}
   continue;
  }
  if(before>0&&after<=0){
   c.passed=true;
   const f=before/(before-after), dx=Math.abs(priorX+(c.x-priorX)*f-(prevX+(s.x-prevX)*f));
   if(dx>=1.66&&dx<=3.12&&!onShoulder){
    s.chain=Math.min(8,s.chain+1);s.chainTTL=5.5;s.near++;
    const bonus=Math.min(32-s.time,2.35+.15*(s.chain-1));
    s.time+=bonus;s.turbo=Math.min(1,s.turbo+.32);
    s.score+=350*s.chain;s.events.push({type:'near',chain:s.chain,bonus});
   }
  }
 }
 if(s.z>=GATES[s.gate]){
  if(s.gate===GATES.length-1){s.gate++;s.status='won';s.z=FINISH;s.score+=Math.max(0,Math.floor(s.time*70));s.events.push({type:'finish'});}
  else {const bonus=Math.min(32-s.time,11);s.gate++;s.time+=bonus;s.score+=500;s.events.push({type:'gate',bonus,index:s.gate});}
 }
 if(s.time<=0&&s.status==='running'){s.time=0;s.status='lost';s.events.push({type:'timeout'});}
}
export function scoreOf(s){return Math.floor(s.z*1.9)+s.score;}
export function rankOf(s){if(s.status!=='won')return '—';return s.near>=7&&s.bumps===0?'S':s.near>=4?'A':s.near>=2?'B':'C';}

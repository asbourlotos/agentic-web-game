import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newDrive,tick,makeTraffic,START_CLOCK,FINISH,GATES,rankOf,scoreOf} from '../src/games/vanta-mile/drive.js';

const neutral={steer:0,brake:false,boost:false};
const run=(state,duration,input=neutral)=>{
 const events=[];
 for(let i=0;i<Math.round(duration*120)&&state.status==='running';i++){
  const current=typeof input==='function'?input(state):input;
  tick(state,current,1/120);events.push(...state.events);
 }
 return events;
};
test('opening traffic teaches the near-miss bonus before the direct collision',()=>{
 const s=newDrive();const events=run(s,6);
 assert.deepEqual(events.slice(0,2).map(e=>e.type),['near','hit']);
 assert.equal(s.near,1);assert.equal(s.bumps,1);
 assert.ok(events[0].bonus>2);
 assert.ok(scoreOf(s)>Math.floor(s.z*1.9));
});
test('braking, steering and boost have physically different outcomes',()=>{
 const cruise=newDrive(), brake=newDrive(), boost=newDrive();
 cruise.cars=[];brake.cars=[];boost.cars=[];
 run(cruise,.65);run(brake,.65,{...neutral,brake:true,steer:1,boost:true});run(boost,.65,{...neutral,boost:true});
 assert.ok(brake.z<cruise.z&&cruise.z<boost.z);
 assert.ok(brake.x>0);
 assert.equal(brake.turbo,.46);assert.ok(boost.turbo<.46);
 assert.equal(brake.usingTurbo,false);assert.equal(boost.usingTurbo,true);
});
test('checkpoints add time once and reaching the finish locks the score',()=>{
 const s=newDrive();s.cars=[];s.z=GATES[0]-.2;s.speed=70;
 let events=run(s,.25);assert.equal(events.filter(e=>e.type==='gate').length,1);
 assert.equal(s.gate,1);assert.ok(s.time>31.7&&s.time<=32);
 assert.ok(events[0].bonus>10&&events[0].bonus<11);
 s.gate=2;s.z=FINISH-.2;
 events=run(s,.25);assert.equal(events[0].type,'finish');assert.equal(s.status,'won');assert.equal(s.gate,3);
 const record=scoreOf(s);run(s,4);assert.equal(scoreOf(s),record);
});
test('timeout is terminal and restart returns to fresh traffic and meters',()=>{
 const s=newDrive();s.time=.025;
 assert.equal(run(s,.4).at(-1).type,'timeout');assert.equal(s.status,'lost');assert.equal(s.time,0);
 assert.equal(rankOf(s),'—');assert.deepEqual(newDrive().cars,makeTraffic());
 const restarted=newDrive();assert.equal(restarted.time,START_CLOCK);assert.equal(restarted.z,0);assert.equal(restarted.near,0);
});
test('the full route is winnable using normal steering and turbo inputs',()=>{
 const s=newDrive();let target=0;
 const events=run(s,65,state=>{
  const next=state.cars.filter(c=>!c.passed&&!c.hit&&c.z>=state.z-3&&c.z-state.z<65).sort((a,b)=>a.z-b.z)[0];
  if(next){target=next.x>2.8?next.x-2.37:next.x+2.37;if(Math.abs(target)>8)target=next.x-2.37;}
  return {steer:Math.max(-1,Math.min(1,(target-state.x)*1.35)),boost:state.turbo>.55,brake:false};
 });
 assert.equal(s.status,'won');assert.equal(s.z,FINISH);assert.equal(rankOf(s),'S');
 assert.equal(events.filter(e=>e.type==='gate').length,2);
 assert.ok(s.near>=7);
});

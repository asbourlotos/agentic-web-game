import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,DEEP_START} from '../src/games/lantern-garden/levels.js';
import {initial,apply,solve,parse,echoAt,otherLag} from '../src/games/lantern-garden/engine.js';
test('invalid actions and walls do not spend a turn',()=>{
 const l=LEVELS[0], s=initial(l);
 assert.equal(apply(l,s,'up'),s);
 assert.equal(apply(l,s,'constructor'),s);
});
test('echo replays occupancy three turns later, including a wait',()=>{
 const l=LEVELS[0],a=initial(l),b=['right','right','right'].reduce((s,m)=>apply(l,s,m),a);
 assert.equal(l.tiles[b.trail[0]],'S');
 assert.equal(b.mask,0);
 const c=apply(l,b,'wait');
 assert.equal(l.tiles[c.trail[0]],'p');
 assert.equal(c.mask,1);
});
test('a locked exit cannot be entered, including when adjacent',()=>{
 const l=parse(['########','#SXpqG.#','########']);
 const s=initial(l);
 assert.equal(apply(l,s,'right'),s);
});
test('the bridge checks the echo where it will arrive, not where it was',()=>{
 const l=LEVELS[3];
 let s=['right','right','right','down'].reduce((s,m)=>apply(l,s,m),initial(l));
 assert.equal(s.turn,3); // wall denies the premature drop
 s=apply(l,s,'right');
 s=apply(l,s,'down');
 assert.equal(l.tiles[s.pos],'~');
 assert.equal(l.tiles[s.trail[0]],'o');
});
for(const l of LEVELS)test(`${l.name}: completes in target turns using legal actions`,()=>{
 const plan=solve(l);
 assert.ok(plan);
 let s=initial(l);
 for(const move of plan){const next=apply(l,s,move);assert.notEqual(next,s);s=next;}
 assert.equal(s.won,true);
 assert.equal(s.mask,l.required);
 assert.equal(s.turn,l.target);
 assert.equal(apply(l,s,'wait'),s);
});

test('tune is one stationary turn, switches to the marked forecast, and is unavailable in original relays',()=>{
 const old=LEVELS[0], start=initial(old);
 assert.equal(apply(old,start,'tune'),start);
 const level=LEVELS[DEEP_START];
 const state=['right','right','right','down','down'].reduce((s,action)=>apply(level,s,action),initial(level));
 const tuned=apply(level,state,'tune');
 assert.equal(tuned.lag,5);
 assert.equal(tuned.turn,state.turn+1);
 assert.equal(tuned.pos,state.pos);
 assert.equal(echoAt(tuned),echoAt(state,otherLag(state.lag),1));
 assert.notEqual(echoAt(tuned),echoAt(state,state.lag,1));
 assert.equal(apply(level,tuned,'tune').lag,3);
});
test('only the correct delay powers the moon and circle plates in Moonlit Garden',()=>{
 const level=LEVELS[DEEP_START+2];
 const atPads=(echo,pilot,lag)=>{
  const trail=Array(5).fill(level.start);trail[6-lag]=level.tiles.indexOf(echo);
  return apply(level,{...initial(level),lag,trail,pos:level.tiles.indexOf(pilot)},'wait').mask;
 };
 assert.equal(atPads('u','v',3),0);
 assert.equal(atPads('u','v',5),4);
 assert.equal(atPads('p','q',5),0);
 assert.equal(atPads('p','q',3),1);
});
test('Moonrise requires tuning and Moon and Circle forces a return to three turns',()=>{
 const a=solve(LEVELS[DEEP_START]),b=solve(LEVELS[DEEP_START+2]);
 assert.equal(a.filter(m=>m==='tune').length,1);
 assert.equal(b.filter(m=>m==='tune').length,2);
});

test('all six Moonlit rooms stay within the broad nine-column playfield',()=>{
 const rooms=LEVELS.slice(DEEP_START);
 assert.equal(rooms.length,6);
 for(const room of rooms){
  assert.equal(room.w,9,room.name);
  assert.ok(room.h>=7&&room.h<=9,room.name);
  const rows=Array.from({length:room.h},(_,y)=>room.tiles.slice(y*room.w,(y+1)*room.w));
  assert.ok(rows.filter(row=>row.filter(t=>t!=='#').length>=3).length>=3,room.name);
 }
});

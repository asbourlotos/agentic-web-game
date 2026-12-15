import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.js';
import {initial,apply,solve,parse} from '../src/engine.js';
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
for(const [i,l] of LEVELS.entries())test(`${l.name}: completes in target turns using legal actions`,()=>{
 const plan=solve(l);
 assert.ok(plan);
 let s=initial(l);
 for(const move of plan){const next=apply(l,s,move);assert.notEqual(next,s);s=next;}
 assert.equal(s.won,true);
 assert.equal(s.mask,l.required);
 assert.equal(s.turn,[7,9,10,11,18,16,16,18][i]);
 assert.equal(apply(l,s,'wait'),s);
});

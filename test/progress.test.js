import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readProgress,packProgress,isUnlocked} from '../src/games/lantern-garden/progress.js';

test('legacy Moonlit unlocks carry over without passing old scores off as new records',()=>{
 const progress=readProgress({idx:10,sound:true,best:{0:7,8:10,9:9}});
 assert.deepEqual(progress,{idx:10,sound:true,best:{0:7},legacyMoonlit:{8:10,9:9}});
 assert.equal(isUnlocked(10,progress.best,progress.legacyMoonlit),true);
 assert.equal(isUnlocked(11,progress.best,progress.legacyMoonlit),false);
 progress.best[10]=19;
 const {previous,grid}=packProgress(progress);
 assert.deepEqual(previous.best,{0:7,8:10,9:9});
 assert.deepEqual(grid.best,{10:19});
 assert.deepEqual(readProgress(previous,grid),progress);
});
test('new Moonlit unlocks and selected room survive reload without legacy records',()=>{
 const progress=readProgress({idx:8}, {idx:9,best:{8:11}});
 assert.equal(progress.idx,9);
 assert.equal(isUnlocked(9,progress.best,progress.legacyMoonlit),true);
 assert.equal(isUnlocked(10,progress.best,progress.legacyMoonlit),false);
});
test('a full reset can clear records of both layouts and keep sound',()=>{
 const {previous,grid}=packProgress({idx:0,best:{},legacyMoonlit:{},sound:true});
 assert.deepEqual(readProgress(previous,grid),{idx:0,best:{},legacyMoonlit:{},sound:true});
});

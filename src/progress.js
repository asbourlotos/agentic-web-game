import {LEVELS,DEEP_START} from './levels.js';

export const STORAGE='aftershift.saves.v1';
export const GRID_STORAGE='aftershift.moonlit.grid.v1';

function records(raw,first,last){
 return Object.fromEntries(Object.entries(raw??{}).filter(([k,v])=>{
  const i=Number(k);
  return String(i)===k&&Number.isInteger(i)&&i>=first&&i<last&&Number.isInteger(v)&&v>0;
 }));
}
export function readProgress(previous={},grid={}){
 const original=records(previous.best,0,DEEP_START);
 const legacyMoonlit=records(previous.best,DEEP_START,LEVELS.length);
 const best={...original,...records(grid.best,DEEP_START,LEVELS.length)};
 const selection=grid.idx??previous.idx;
 const idx=isUnlocked(selection,best,legacyMoonlit)?selection:0;
 return {idx,best,legacyMoonlit,sound:previous.sound===true};
}
export function isUnlocked(i,best,legacyMoonlit){
 return Number.isInteger(i)&&i>=0&&i<LEVELS.length&&
  (i===0||i===DEEP_START||Boolean(best[i-1]||(i>DEEP_START&&legacyMoonlit[i-1])));
}
export function packProgress({idx,best,legacyMoonlit,sound}){
 // Preserve legacy records for the earlier layouts, but don't compare them against these rooms.
 const original=records(best,0,DEEP_START);
 const grid=records(best,DEEP_START,LEVELS.length);
 return {
  previous:{idx:isUnlocked(idx,original,legacyMoonlit)?idx:DEEP_START,best:{...original,...legacyMoonlit},sound},
  grid:{idx,best:grid}
 };
}

export const LAG = 3;
export const DEEP_LAG = 5;
export const MOVES = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0], wait:[0,0] };
const PAIRS = [['p','q','G',1],['a','b','H',2],['u','v','J',4]];
export function parse(rows, tunable=false) {
  const w=rows[0].length, h=rows.length, tiles=rows.join('').split('');
  if(rows.some(r=>r.length!==w)||tiles.filter(t=>t==='S').length!==1||tiles.filter(t=>t==='X').length!==1||tiles.some(t=>!'#.SXpqGHabo~uvJ'.includes(t))) throw Error('Invalid map');
  for(const [a,b,g] of PAIRS) if(new Set([tiles.includes(a),tiles.includes(b),tiles.includes(g)]).size!==1) throw Error('Incomplete circuit');
  if(tiles.includes('u')&&!tunable)throw Error('Deep circuit requires tuning');
  return {w,h,tiles,tunable,start:tiles.indexOf('S'),exit:tiles.indexOf('X'),required:PAIRS.reduce((m,[a,,,bit])=>m|(tiles.includes(a)?bit:0),0)};
}
export function initial(level) {
  return {pos:level.start,trail:Array(level.tunable?DEEP_LAG:LAG).fill(level.start),lag:LAG,mask:0,turn:0,won:false};
}
// History omits the current square. On the next turn it gains that square.
export const otherLag=lag=>lag===LAG?DEEP_LAG:LAG;
export const echoAt=(s,lag=s.lag,ahead=0)=>s.trail.at(-lag+ahead);
export function apply(level,s,dir) {
  const tune=dir==='tune';
  if(s.won||(tune?!level.tunable:!Object.hasOwn(MOVES,dir)))return s;
  const lag=tune?otherLag(s.lag):s.lag;
  const [dx,dy]=tune?MOVES.wait:MOVES[dir],x=s.pos%level.w+dx,y=Math.floor(s.pos/level.w)+dy;
  if(x<0||x>=level.w||y<0||y>=level.h)return s;
  const pos=y*level.w+x,tile=level.tiles[pos],trail=[...s.trail.slice(1),s.pos],echoTile=level.tiles[echoAt({trail,lag})];
  if(tile==='#'||(tile==='~'&&pos!==s.pos&&echoTile!=='o')||(tile==='X'&&s.mask!==level.required))return s;
  let mask=s.mask;
  for(const [echo,pilot,g,bit] of PAIRS) {
    if(tile===g&&!(mask&bit))return s;
    const rightLag=echo==='u'?lag===DEEP_LAG:echo==='p'&&level.tunable?lag===LAG:true;
    if(tile===pilot&&echoTile===echo&&rightLag)mask|=bit;
  }
  return {pos,trail,lag,mask,turn:s.turn+1,won:pos===level.exit};
}
export function solve(level,start=initial(level)) {
  const key=s=>[s.pos,s.mask,s.lag,...s.trail].join(',');
  const actions=level.tunable?[...Object.keys(MOVES),'tune']:Object.keys(MOVES);
  const q=[{s:start,parent:-1}], seen=new Set([key(start)]);
  for(let i=0;i<q.length;i++){
    const {s}=q[i];
    if(s.won){const moves=[];for(let n=i;q[n].parent>=0;n=q[n].parent)moves.push(q[n].dir);return moves.reverse();}
    for(const dir of actions){
      const next=apply(level,s,dir),k=key(next);
      if(next!==s&&!seen.has(k)){seen.add(k);q.push({s:next,parent:i,dir});}
    }
  }
  return null;
}

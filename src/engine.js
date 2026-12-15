export const LAG = 3;
export const MOVES = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0], wait:[0,0] };
const PAIRS = [['p','q','G',1],['a','b','H',2]];
export function parse(rows) {
  const w=rows[0].length, h=rows.length, tiles=rows.join('').split('');
  if(rows.some(r=>r.length!==w)||tiles.filter(t=>t==='S').length!==1||tiles.filter(t=>t==='X').length!==1||tiles.some(t=>!'#.SXpqGHabo~'.includes(t))) throw Error('Invalid map');
  for(const [a,b,g] of PAIRS) if(new Set([tiles.includes(a),tiles.includes(b),tiles.includes(g)]).size!==1) throw Error('Incomplete circuit');
  return {w,h,tiles,start:tiles.indexOf('S'),exit:tiles.indexOf('X'),required:PAIRS.reduce((m,[a,,,bit])=>m|(tiles.includes(a)?bit:0),0)};
}
export function initial(level) {return {pos:level.start,trail:Array(LAG).fill(level.start),mask:0,turn:0,won:false};}
export function apply(level,s,dir) {
  if(!Object.hasOwn(MOVES,dir)||s.won)return s;
  const [dx,dy]=MOVES[dir],x=s.pos%level.w+dx,y=Math.floor(s.pos/level.w)+dy;
  if(x<0||x>=level.w||y<0||y>=level.h)return s;
  const pos=y*level.w+x,tile=level.tiles[pos],trail=[...s.trail.slice(1),s.pos],echoTile=level.tiles[trail[0]];
  if(tile==='#'||(tile==='~'&&pos!==s.pos&&echoTile!=='o')||(tile==='X'&&s.mask!==level.required))return s;
  let mask=s.mask;
  for(const [echo,pilot,g,bit] of PAIRS) {
    if(tile===g&&!(mask&bit))return s;
    if(tile===pilot&&echoTile===echo)mask|=bit;
  }
  return {pos,trail,mask,turn:s.turn+1,won:pos===level.exit};
}
export function solve(level,start=initial(level)) {
  const key=s=>[s.pos,s.mask,...s.trail].join(',');
  const q=[{s:start,parent:-1}], seen=new Set([key(start)]);
  for(let i=0;i<q.length;i++){
    const {s}=q[i];
    if(s.won){const moves=[];for(let n=i;q[n].parent>=0;n=q[n].parent)moves.push(q[n].dir);return moves.reverse();}
    for(const dir of Object.keys(MOVES)){
      const next=apply(level,s,dir),k=key(next);
      if(next!==s&&!seen.has(k)){seen.add(k);q.push({s:next,parent:i,dir});}
    }
  }
  return null;
}

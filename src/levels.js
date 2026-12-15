import {parse} from './engine.js';
const maps=[
 ['First Return','Step onto the hollow pad first. The echo will be there three turns later.',[
 '#########',
 '#Sp.q.GX#',
 '#########']],
 ['Side Pocket','The echo retraces even your detours. Tap Wait to hold your own position.',[
 '#########',
 '#S....GX#',
 '##p.q####',
 '#########']],
 ['Close Quarters','A well-timed loop can put the two of you where you need to be.',[
 '#########',
 '#S..#..X#',
 '#.#.##.G#',
 '#.p..q..#',
 '#..###..#',
 '#.......#',
 '#########']],
 ['Borrowed Bridge','A striped bridge only lets you enter on a turn when your echo reaches the gold plate.',[
 '#########',
 '#S.o....#',
 '#####~###',
 '#....p..#',
 '#####qG##',
 '######X##',
 '#########']],
 ['Two Frequencies','Hollow and solid pads are paired by their symbol. Each circuit stays open once synced.',[
 '#########',
 '#S.p.qG.#',
 '#.###.#a#',
 '#.....#.#',
 '#####.Hb#',
 '#X......#',
 '#########']],
 ['Long Shadow','The bridge needs power each time you enter it. Plan your route before you step.',[
 '#########',
 '#S..o...#',
 '#####.###',
 '#....~..#',
 '#######p#',
 '#XG..q..#',
 '#########']],
 ['Switchyard','Find an order that gets both circuits online without unnecessary detours.',[
 '#########',
 '#S..p...#',
 '#.##..a.#',
 '#...Gq..#',
 '#.###.#b#',
 '#..XH...#',
 '#########']],
 ['Last Light','One final relay. The old observatory is waiting for your signal.',[
 '#########',
 '#S.o....#',
 '#####~###',
 '#....p..#',
 '#.###qG.#',
 '#.#XH.ba#',
 '#.......#',
 '#########']]
];
export const DEEP_START=maps.length;
const deep=[
 ['Long Baseline','The wave circuit only syncs at 5 turns. Walk over the hollow wave pad, then tune on the way to the solid one.',[
 '############',
 '#Su....v.JX#',
 '############']],
 ['Slipstream','The bridge uses the echo’s current delay. Can you cross from this gold plate without taking a detour?',[
 '###########',
 '#So....~.X#',
 '###########']],
 ['Crossfade','Wave pads sync at 5 turns. Circle pads sync at 3. Tune again on the far side of the wave gate.',[
 '#################',
 '#Su....vJp..q.GX#',
 '#################']],
 ['Dead Air','A bridge can be entered from either side, but only when the echo arrives on gold. The wave pads are beyond it.',[
 '##########',
 '#S.o.....#',
 '######~###',
 '###u...###',
 '###.######',
 '##...v.JX#',
 '##########']],
 ['Switchback','Both circuits are reachable from the center. Their gates open different routes through the lower deck.',[
 '###########',
 '#S.u.#....#',
 '#.##.q.#..#',
 '#..p...#G##',
 '###.#v##..#',
 '#...#J...X#',
 '###########']],
 ['The Far Signal','Bring both circuits online and cross the bridge to the last transmitter. Use the timeline to plan your next echo.',[
 '###########',
 '#S...u....#',
 '#####.###.#',
 '#..o..#...#',
 '#.#v###p###',
 '#.#J.q....#',
 '#.#G#######',
 '#...~...X.#',
 '###########']]
];
const targets=[7,9,10,11,18,16,16,18,10,9,16,19,21,34];
export const LEVELS=[...maps,...deep].map(([name,hint,rows],i)=>({name,hint,target:targets[i],...parse(rows,i>=DEEP_START)}));

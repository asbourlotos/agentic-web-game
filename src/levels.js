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
export const LEVELS=maps.map(([name,hint,rows])=>({name,hint,...parse(rows)}));

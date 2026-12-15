import {parse} from './engine.js';
const maps=[
 ['First Footsteps','Step onto the hollow circle, then walk to the filled circle and wait there for your echo.',[
 '#########',
 '#Sp.q.GX#',
 '#########']],
 ['The Little Detour','Leave a footprint on the hollow circle in the side path. Then meet your echo from the filled circle.',[
 '#########',
 '#S....GX#',
 '##p.q####',
 '#########']],
 ['Around the Hedge','Find a route from the hollow circle to the filled one before your echo catches up.',[
 '#########',
 '#S..#..X#',
 '#.#.##.G#',
 '#.p..q..#',
 '#..###..#',
 '#.......#',
 '#########']],
 ['The Sun Bridge','First walk over the sun tile. Step onto the bridge exactly when your echo reaches that sun.',[
 '#########',
 '#S.o....#',
 '#####~###',
 '#....p..#',
 '#####qG##',
 '######X##',
 '#########']],
 ['A Pair of Doors','Match circles with circles and diamonds with diamonds. Once a door opens, it stays open.',[
 '#########',
 '#S.p.qG.#',
 '#.###.#a#',
 '#.....#.#',
 '#####.Hb#',
 '#X......#',
 '#########']],
 ['Across the Brook','Look for where you can reach the bridge just as your echo reaches the sun tile.',[
 '#########',
 '#S..o...#',
 '#####.###',
 '#....~..#',
 '#######p#',
 '#XG..q..#',
 '#########']],
 ['The Crossroads','Try opening one door at a time. Pick a pair of plates to start with.',[
 '#########',
 '#S..p...#',
 '#.##..a.#',
 '#...Gq..#',
 '#.###.#b#',
 '#..XH...#',
 '#########']],
 ['The Last Lantern','Cross the bridge, then match both pairs of plates to light the garden exit.',[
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
 ['Moonrise','Take either path around the hedge. At five turns, meet your echo on the matching moon plates.',[
 '#########',
 '#Su.....#',
 '#.##....#',
 '#....v..#',
 '#.###.#J#',
 '#.....#X#',
 '#########']],
 ['A Longer Bridge','The sun and the bridge are across the garden from each other. Give your echo five turns to catch up, then choose a path around the hedge.',[
 '#########',
 '#S.o....#',
 '#..##...#',
 '######~##',
 '#...#...#',
 '#X......#',
 '#########']],
 ['Moon and Circle','Use five turns for the moons in the first room. Beyond their door, switch back to three for the circles.',[
 '#########',
 '#Su.....#',
 '#.#..v..#',
 '####J####',
 '#.p..q..#',
 '#.....#G#',
 '#######X#',
 '#########']],
 ['The Quiet Bend','Cross the bridge first. On the far side, look for a way around the hedge to the filled moon.',[
 '#########',
 '#So.....#',
 '#.###...#',
 '#####~###',
 '#..u....#',
 '#.#.##..#',
 '#....v#J#',
 '#######X#',
 '#########']],
 ['The Winding Path','The circle and moon plates share one garden. You can open their doors in either order; the hedge changes how long each route takes.',[
 '#########',
 '#S.u....#',
 '#..#.#..#',
 '#..p.qv.#',
 '###.#####',
 '#....GJX#',
 '#########']],
 ['Home by Moonlight','Open both doors before heading for the bridge. Before crossing, make sure your echo is about to step on the sun.',[
 '#########',
 '#S.u..v.#',
 '#.##....#',
 '#..p.q..#',
 '####GJ###',
 '#.o.....#',
 '######~##',
 '#X......#',
 '#########']]
];
const targets=[7,9,10,11,18,16,16,18,11,15,19,26,22,32];
export const LEVELS=[...maps,...deep].map(([name,hint,rows],i)=>({name,hint,target:targets[i],...parse(rows,i>=DEEP_START)}));

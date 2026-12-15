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
 ['Moonrise','Walk onto the hollow moon first. Switch to 5 turns, then walk to the filled moon to meet your echo.',[
 '############',
 '#Su....v.JX#',
 '############']],
 ['A Longer Bridge','This bridge is farther from its sun tile. Try giving your echo more time to catch up.',[
 '###########',
 '#So....~.X#',
 '###########']],
 ['Moon and Circle','Use 5 turns for the moon plates. Switch back to 3 for the circles beyond the door.',[
 '#################',
 '#Su....vJp..q.GX#',
 '#################']],
 ['The Quiet Bend','Get over the bridge before looking for the two moon plates.',[
 '##########',
 '#S.o.....#',
 '######~###',
 '###u...###',
 '###.######',
 '##...v.JX#',
 '##########']],
 ['The Winding Path','Use 3 turns for the circle and 5 for the moon. Which pair can you get to first?',[
 '###########',
 '#S.u.#....#',
 '#.##.q.#..#',
 '#..p...#G##',
 '###.#v##..#',
 '#...#J...X#',
 '###########']],
 ['Home by Moonlight','Open both doors and cross the bridge. The blue and purple footsteps can help you decide when to switch.',[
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

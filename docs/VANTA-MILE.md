# Vanta Mile

A one-route 3D time attack. A low chase camera follows a wedge coupe across Neon Ward, Glass Harbor, and Last Exit. Passing close without contact trades risk for time, turbo, and a score chain. The setting sun rotates the atmosphere from dusty orange to violet; checkpoint colors mark which stretch you’ve reached.

## References and what changed

- [HAMMER95 / Epopeia, MULLET MADJACK](https://store.steampowered.com/app/2111190/MULLET_MADJACK/): the official description frames time as health and rewards committing to an encounter rather than hesitating. Vanta Mile translates that principle into near misses, not combat.
- [Carpenter Brut and Seth Ickerman, Turbo Killer](https://www.youtube.com/watch?v=er416Ad3R1g): the visual reference is the contrast between deep shadow, hot highlights, and an urgent pulse. The in-game 138 BPM pattern, synth parts, and sounds are original Web Audio synthesis. No recording, melody, footage, graphics, or characters from either named reference ship with this game.
- [SEGA AGES Out Run](https://segaages.sega.com/project/out-run/index.htm): a readable highway and a low third-person point of view put the road ahead at the center of the screen. Vanta Mile has no route split or licensed car models.
- [Funselektor, art of rally](https://www.funselektor.com/): stylized environments help keep driving readable without realistic textures. Used a small color palette and shaded geometry instead of add-on assets. The camera and handling here are different.

I checked the official public material for reference, not full playthroughs of those games. The original Game Shelf research notes remain in [RESEARCH.md](RESEARCH.md).

## Implementation

- A WebGL mesh renderer with an actual perspective projection, depth-tested 3D buildings and cars, and a curved, gently hilly road. The sky and sun are drawn with shaders. There is no framework, CDNs, or asset download at play time.
- Auto-accelerate; steer with ←/→ or A/D; brake with ↓ or S; turbo with Space or Shift; pause with P or Escape. On-screen steering, brake, and turbo use independent pointer-hold controls.
- 3.26 km. Near misses add time and turbo, contacts take time away, and the first two checkpoint gates extend the clock. Scores and sound preference save locally if browser storage is available.
- Running `npm run build:offline`) produces `dist/VantaMile.html`, and the same game is reachable from `dist/portable/index.html` or the local dev server’s Game Shelf.

## Visual Mix 02

The same route, traffic, timing, and score model, with wet-asphalt shading, cooler windowed towers, neon signs, elevated transit spans, and a more detailed coupe. The asphalt shader simulates pools of reflected street light and a streak behind the player’s taillights. These are stylized approximations, not screen-space or ray-traced reflections.

**FX High** renders to a scene texture, then uses a quarter-resolution separable blur to bloom the bright parts. The composite pass also smooths bright edges. **FX Lite** skips those full-screen passes and caps drawing-buffer pixel density at 1×. The road and scenery meshes are buffered across multiple frames instead of rebuilt on every frame. Reduced Motion still suppresses turbo streaks and impact shake.

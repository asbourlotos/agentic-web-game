# Game Shelf

A small collection of original browser games. The homepage at `/` links to each playable game.

## Aftershift 2.3: Lantern Garden

Guide a lit lantern through the garden. The matching unlit lantern is your echo, retracing where you stood a few turns ago. Meet on matching pressure plates to open doors, then head through the exit.

- **Garden Trail (01–08):** Your echo follows three turns behind. Put it on a hollow pad while you stand on the matching solid pad. Later, sun tiles power timed bridges.
- **Moonlit Garden (09–14):** Find your way through six compact, nine-column rooms and tune between a three- and five-turn delay. Tuning uses one turn without moving the pilot. Moon pairs need five; circle pairs need three. The timeline and board show where the echo will go on your next move and where it would go if you tuned instead. Start either chapter from the top of the page.

All 14 relays are handcrafted. Undo freely, get a one-action hint, or aim for the listed turn target. Cleared levels, personal records, last selected relay, and sound save locally. An unfinished attempt restarts on reload. Garden Trail scores and earned access carry over, but the redesigned Moonlit rooms have separate turn records. To carry over saves, use the same browser and origin or replace the standalone file in place where file storage is supported.

**Restart puzzle** resets the current attempt. **Restart all** asks for confirmation, clears records across both gardens, and returns to puzzle 1. It keeps the sound setting.

### Run locally

Requires Node.js 20 or later. No install, keys, accounts, or external assets.

```sh
npm test
npm run build
npm run dev
```

Open http://localhost:4173 for the shelf, then choose a game. Each game’s **All games** link returns to the shelf.

For an offline copy, run `npm run build:offline`. Open `dist/portable/index.html` to use the shelf with no local server, or `dist/Aftershift.html` / `dist/VantaMile.html` for a standalone game. Keep the same local game path if you rely on file-based browser storage (where supported).

- Arrow keys or WASD: move. Space or period: wait. On-screen arrows and the center dot also work.
- Z or Undo: revert one valid turn. R or Restart puzzle: reset this puzzle.
- T or Switch: change how far back the echo follows without moving. Available only in Moonlit Garden.
- Hint: reveal one productive next move, or suggest undoing.
- Sound defaults off. Original tones are synthesized in-browser; artwork is CSS and typography. No external assets.

### Add a game

Place each new game in `src/games/<game-slug>/` with its own `index.html`. Add a card to `src/index.html`, artwork to `src/art/` if needed, and the new game and asset routes to `scripts/serve.js`. Use a distinct local storage key per game. If it should ship in the portable edition, add its bundled build to `scripts/offline.js`.

### Lantern Garden source

Under `src/games/lantern-garden/`, `engine.js` holds pure deterministic rules and a breadth-first solver. `levels.js` holds maps. `app.js` renders the game and manages input and local records. `test/engine.test.js` verifies the shortest path for every stage and covers rules that are easy to misunderstand. [Research & direction](docs/RESEARCH.md) · [Playtest notes](docs/PLAYTEST.md)

## Vanta Mile

A 3D sunset time attack. Race through three districts with a chase camera and original synth music. Pass close to traffic to gain time and turbo, reach every checkpoint, and set a local high score. Arrow keys or A/D steer, ↓ or S brakes, Space or Shift uses turbo, and P or Escape pauses. WebGL is required. [Design, influences, and technical notes](docs/VANTA-MILE.md)

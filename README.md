# agentic-web-game

## AFTERSHIFT: Echo Relay

Wake a silent observatory. Your echo occupies the square you were on three turns ago. Get the echo onto the hollow pad while you stand on its matching solid pad. The gate stays open once the pair syncs. Later, gold plates briefly power striped bridges and a second circuit changes the order of operations.

Eight handcrafted levels. Undo freely, use a hint if needed, or try for the shortest possible run. Cleared levels and personal records save locally. An unfinished attempt restarts on reload.

**Restart relay** resets the current attempt. **Restart all** below the relay selector asks for confirmation, then clears all progress and personal records and returns to Relay 01. It keeps the sound setting.

### Run locally

Requires Node.js 20 or later. No install, keys, accounts, or external assets.

```sh
npm test
npm run build
npm run dev
```

Open http://localhost:4173. To create the stand-alone file, run `npm run build:offline` and open `dist/Aftershift.html` in a browser. Keep it on the same local path if you rely on file-based browser storage (where supported).

- Arrow keys or WASD: move. Space or period: wait. On-screen arrows and the center dot also work.
- Z or Undo: revert one valid turn. R or Restart: reset this relay.
- Hint: reveal one productive next move, or suggest undoing.
- Sound defaults off. Original tones are synthesized in-browser; artwork is CSS and typography. No external assets.

### Source

`src/engine.js` holds pure deterministic rules and a breadth-first solver. `src/levels.js` holds maps. `src/app.js` renders the game and manages input and local records. `test/engine.test.js` verifies the shortest path for every stage and covers rules that are easy to misunderstand. [Research & direction](docs/RESEARCH.md) · [Playtest notes](docs/PLAYTEST.md)

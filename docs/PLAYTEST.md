# Playtest and verification

Chrome, through the managed preview: completed all eight relays using visible controls and saw the final observatory screen. Verified arrow movement, a blocked wall and locked gate, Undo, Wait, Restart, unlocking the next relay, and persistence of a cleared score and selected relay across reload. Tested the single-file build through its own preview route and finished the opening relay with it. The turn solver independently finds a shortest solution for all eight maps; 12 engine tests pass.

An early run exposed that it was easy to walk one cell past the pilot pad on the exact turn the echo reached its pad, then hit a locked gate. The release makes that near-miss explicit and keeps each level's instructions next to the board instead of below the controls. Retested both in Chrome.

No physical phone, Safari, Firefox, file-origin storage, or audible speaker output was tested. The single-file build has no external scripts, fonts, or images. Some browsers handle storage differently when an HTML file is opened directly rather than served.

## 1.0.1: Space after Hint

A keyboard-focused Hint button could keep focus after being activated, so the next Space triggered the button again instead of advancing the echo. Game controls now return focus to the board after activation. Verified the rebuilt standalone edition in Chrome (served preview): click Hint, then Space advances one turn; activate Hint with Enter, then Space advances one turn; restart, move to the solid pad, click Hint, then Space syncs the circuit. Native keyboard activation of a focused button remains available.

## 1.0.2: Restart all

In the standalone bundle served in Chrome, opened a save with all eight relays cleared. On Relay 08, made a move and checked that cancelling Restart all preserved the attempt. Restart relay reset its turns without clearing any records. Confirming Restart all went to Relay 01 with zero turns, no records, and relays 02–08 locked. Reload preserved the reset and the sound preference. Clicking Hint and pressing Space still spent one wait turn.

## 2.0: Deep Signal

The six new relays form a second chapter, available immediately. The first version of the tuner only showed the current delay; predicting a switch from the board alone was difficult, so the controls now show both destinations and a six-slot history. Wave circuits require five turns, circles in the new chapter require three, and bridges use the active delay. The last two layouts were revised after solver runs found unreachable pad combinations.

Played all six new relays and the original opener through the packaged single HTML file in desktop Chrome (served over the preview origin). Verified tuning via button and keyboard, hint, undo, the chapter selector, next-relay unlock, finale, one mid-chapter reload with a record, and both restart options. The earlier browser's sound preference carried over; moving a standalone HTML file between paths/browsers was not tested. No physical phone or alternate browser was used. Twenty-one automated checks include shortest legal completions for every relay.

## 2.1: Lantern Garden

Reframed the same puzzles as a lantern keeper and its echo opening matching doors. Illustrated lantern and ghost pieces, distinct open/closed doors, filled and hollow plates, and a marked exit replace the console symbols. Board coaching explains the next thing to try, while optional symbol and footprint guides stay out of the way.

Inspected the redesigned desktop Chrome view and finished the first puzzle via on-screen arrows and Wait. Checked the door opening and result, direct access to the second garden, the new switch hint and forecast, undo, Space after Hint, restart, Moonrise completion, saved progress after reload, and cancelling Restart all. The underlying engine, maps, save IDs and turn targets are unchanged; all 21 tests still pass. Mobile layout uses responsive CSS but was not tested on a physical phone.

## 2.2: A softer garden

Redrew the illustration, lantern, echo, doors, bridge, footprints, and wall tiles with a softer sage and slate palette. Kept darker puzzle symbols against lighter path tiles. Matching plates now highlight when their door opens; the footprint previews stay off the simplest puzzles. Compared the redesigned board visually in desktop Chrome, completed the first puzzle, and checked both footprint previews and the five-turn switch in Moonlit Garden. All 21 tests passed. No changes to the levels, movement rules, or save format.

## 2.2.1: Matching blocks

The player and echo now use one cube silhouette, with a solid jade player and pale outlined echo. Both are visible when they share a square. Updated the board key, banner, and opening explanation to use that same visual vocabulary. Checked the two pieces on one square and on separate squares in desktop Chrome, then completed the first puzzle. All 21 tests passed; no puzzle or save changes.

## 2.2.2: One lantern, two states

The player is the lit lantern; the echo is the same lantern with cool glass and no flame. The board key and opening copy distinguish them without relying on hue alone. Checked both states sharing a tile and separating in Chrome, then opened the first door and finished the puzzle. All 21 tests passed.

## 2.3: Compact Moonlit Garden

Replaced the six Moonlit layouts with nine-column rooms (7–9 rows). The first room offers two routes around a hedge; later rooms vary the order of doors and timing of crossings. Played all six to completion in Chrome, confirmed the existing 7-turn Garden Trail score and earlier Moonlit unlock carried over, and reloaded to verify the new finale score. Tested the bundled file at an effective 375 CSS-pixel viewport: the first room's tiles were about 33px across, there was no horizontal scroll, and the on-screen move and switch buttons worked. This used a narrow browser frame, not a physical phone. All 25 automated tests passed.

## Game Shelf

Checked the homepage cover and navigated into Lantern Garden and back through All games in desktop Chrome. Made a turn from the new game location. Repeated navigation on the portable build served locally and verified that the bundled game loaded and linked back to its own shelf. The game rules and 25 tests are unchanged.

## Vanta Mile

Tested by launching from Game Shelf in desktop Chrome, checking the live WebGL scene, taking the first near-miss bonus, holding turbo, and confirming that pausing stops the timer. Finished the full course using normal keyboard controls (S rank, 16 near misses in that run), then checked instant retry and the saved score after reload. The tested version gained a final display fix so time bonuses report the actual seconds awarded under the clock cap. At 390 CSS pixels in Chrome, the packaged game fit without horizontal scrolling, started, showed the enabled steering/turbo buttons, and paused from its on-screen button. Sound controls and preference persistence were checked, but the mix was not auditioned on physical speakers. A physical phone and alternate browsers were not tested. All 30 automated tests pass.

## Vanta Mile Visual Mix 02

Compared High and Lite in desktop Chrome and checked that the graphics preference survives reload and can be toggled during a run. Finished the course in the upgraded renderer and verified that the previous high score was still displayed on launch. The road shader, quarter-size bloom, sign geometry, and transit bridges were visually inspected in motion. No gameplay rules or save keys changed. All 30 automated tests passed; no frame-rate claims for the user’s particular hardware.

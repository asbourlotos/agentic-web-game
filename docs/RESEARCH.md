# Replay research and design decision

I sampled public developer/publisher material and public player discussions across puzzle games, turn-based tactics, roguelikes and score/management games. This is a design comparison, not a popularity ranking, a representative sentiment survey, or a claim to have completed the source games. I read these materials; I did not play the reference games. The shipped game's verification is documented separately.

| Game | Public source | What I took from it |
| --- | --- | --- |
| Baba Is You (2019) | [Creator page](https://hempuli.itch.io/baba), [creator design interview](https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system) | Let the first tiny puzzle teach the unusual rule by letting the player use it. |
| Patrick’s Parabox (2022) | [Developer](https://www.patricksparabox.com/), [player reactions](https://www.reddit.com/r/puzzlevideogames/comments/1ve0u4r/patricks_parabox_is_my_first_1010_puzzle_game/) | A sparse board can be memorable if each room reveals a different consequence of one rule. |
| Stephen’s Sausage Roll (2016) | [Developer’s store listing](https://store.steampowered.com/app/353540/) | Commit to one interaction and make positioning meaningful before adding more verbs. |
| Braid (2008; Anniversary 2024) | [Developer](https://braid-game.com/), [publisher details](https://www.nintendo.com/us/store/products/braid-anniversary-edition-switch-2-edition-nintendo-switch-2/) | Make time reversible so experiments don't punish curiosity. |
| The Last Clockwinder (2022) | [Developer’s store listing](https://store.steampowered.com/app/1755100/The_Last_Clockwinder/) | A previously taken action can become a collaborator. Use an automatic short lag instead of recorded VR loops. |
| Into the Breach (2018) | [Subset Games](https://www.subsetgames.com/itb.html), [developer interview](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-), [onboarding discussion](https://www.reddit.com/r/IntoTheBreach/comments/1v0hibz/how_well_does_this_game_teach_you_its_mechanics/) | Show what happens next so the player can plan. Teach one complication at a time. |
| Tactical Breach Wizards (2024) | [Developer’s store listing](https://store.steampowered.com/app/1043810/Tactical_Breach_Wizards/) | A reversible move makes a hard board more approachable. Let players undo the full logical state. |
| Slay the Spire (2019) | [Developer’s store listing](https://store.steampowered.com/app/646570/) | Interesting decisions come from interactions between a few known constraints. Don't copy its deck or reward system. |
| Balatro (2024) | [Developer’s store listing](https://store.steampowered.com/app/2379780/Balatro/), [replay discussion](https://www.reddit.com/r/balatro/comments/1kkzak9/) | The goal should be visible before a turn. Add a target to chase after the first clear, not a blocker before it. |
| Hades (2020 full release) | [Developer’s store listing](https://store.steampowered.com/app/1145360/Hades/) | Preserve something between attempts. Here that means unlocked relays and records, not combat or grind. |
| Vampire Survivors (2022 full release) | [Developer’s store listing](https://store.steampowered.com/app/1794680/Vampire_Survivors/) | One obvious thing to do immediately is stronger than a required menu or loadout design. |
| Tetris (1980s onward) | [Official browser games](https://play.tetris.com/games/) | Input should be immediate and the score legible enough to motivate a voluntary retry. |
| Mini Metro (2015) | [Dinosaur Polo Club](https://dinopoloclub.com/press/mini-metro/), [player discussion](https://www.reddit.com/r/MiniMetro/comments/1vbaedn/is_there_any_way_to_manually_end_the_game/) | Clear graphic language can carry the design. Give the campaign a definite ending and don't confuse endless play with replay value. |
| Ballionaire (2024) | [Developer’s store listing](https://store.steampowered.com/app/2667120/Ballionaire/) | A short turn can have a satisfying visible payoff. Mark the circuit lock-in immediately. |

## Choosing the game

- **Orbital pinball:** a tactile kinetic toy, but polish would depend on bounce physics and reliable touch aiming.
- **Pocket rail dispatch:** a promising routing game, but complex signals and scheduling would compete with first-run learnability.
- **An echo three turns behind:** one immediately understandable action, a visible future position, and puzzles that ask you to time where both copies stand rather than race a clock. This shipped as **AFTERSHIFT: Echo Relay**.

The authored maps, identity, graphics, and sounds are new to this project. The game doesn't reproduce the source titles' maps, characters, assets or campaign structures. The repeatable loop is to move, plan around the echo, sync a circuit, reach the exit, then return for a more efficient route. The personal record is optional; undo and hints are available to everyone.

# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/donatfarm01/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/donatfarm01/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run: Escape the Table — a turkey escape game built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

Thanksgiving is coming, and so is the farmer. Run 2400 metres from the
farmyard, through the barn, out of the kitchen and into the woods before
dinner is served. Jump fences and crates, slide under pots, dash past the
swinging carving knife, leap the roaring oven, hide in a haybale when the
farmer closes in, and grab corn and golden feathers on the way.

## How to play

Serve the game folder with any static server and open game/index.html in
desktop Chrome. No network is needed: every script, sound and pixel is
drawn or synthesized from the files in this repository.

- SPACE or W: jump (twice in the air)
- S or Down: slide under low hazards
- SHIFT or X: gobble dash (a burst of speed with a short cooldown)
- H: hide in a nearby haybale while the farmer searches
- P: pause, M: mute, R: run again

The HUD shows score, distance, the current stage, three lives, and the
dash meter. The farmer chases, searches and corners: if he catches the
turkey, or the turkey hits a hazard, a life is lost. Lose all three and
dinner is served. Reach 2400 metres and the turkey escapes.

## Layout

- game/index.html — the page, canvas only, no network requests
- game/src/config.js — tuning and the three stages
- game/src/random.js — seeded random source for the run generator
- game/src/audio.js — every sound synthesized with the Web Audio API
- game/src/input.js — keyboard and mouse input with edge detection
- game/src/turkey.js — the turkey: run, jump, slide, dash, hide
- game/src/farmer.js — the farmer: chase, search, corner
- game/src/world.js — obstacle and pickup spawning by distance
- game/src/render.js — all art, HUD, title and end screens
- game/src/main.js — state machine, loop, collisions, scoring
- main.ts — the entrypoint: copies game/ and screenshots/ to the
  output directory and writes dossier.json
- screenshots/ — four renders of the game itself (title, farmyard run,
  kitchen run, escaped end screen)
- vendor/makefun-game.ts — the kit's dossier library, unchanged

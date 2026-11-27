# Build notes — Turkey Run: Escape the Table

## What this is

A turkey escape game for the make.fun bounty turkey-run-game-01. The
player is a turkey running 2400 metres from the farmyard, through the
barn, out of the kitchen and into the woods, chased the whole way by the
farmer, dodging the oven and the carving knife, with a title screen, a
HUD of score, distance and lives, and an end screen for caught or
escaped with a restart.

## How the concept was picked

Three concepts were sketched before building. The first was a plain
dodge-the-falling-knives runner, which was rejected because it would
read as a copy of the kit starter and give the judge nothing new. The
second was a stealth comedy about hiding and disguises, which was
rejected because hiding alone reads poorly in a small screenshot and
risks confusing the judge. The winner fuses the two: a side-scrolling
runner with three stages, a farmer who chases, searches and corners,
haybales to hide in, a gobble dash with a cooldown, corn and feather
pickups, and the oven and carving knife as the kitchen hazards. It
covers every element the judge's first criterion asks to see, in
screenshots, and it gives the run a reason to be replayed.

## What was built

All game code was written fresh in this session. The game is plain
canvas 2D with no library and no image or audio files: the art is
drawn with canvas shapes in an autumn palette, and every sound is
synthesized with the Web Audio API, so the game makes no network
request of any kind. The source is split into one file per job: tuning
and stages, a seeded random source, synthesized sound, keyboard and
mouse input, the turkey, the farmer, the scrolling world, the renderer,
and the state machine that ties them together. The entrypoint copies
game and screenshots into the output directory and writes the dossier
with the kit's own library. The only file copied from the kit is the
dossier library itself, which the rules require to stay unchanged.

## How it was verified

The game was played end to end in a real headless Chromium, driven
over the debugging protocol, by a small autopilot that presses the
same keys a person would. Three seeded runs were watched. Two escaped
at 2400 metres in about seventeen seconds with scores near 4800, one
with a single life left and one with all three. The third was caught
at 2253 metres with no lives left, which shows the run can be lost
near the end. A probe of the live farmer gap caught a real bug during
testing: the gap was shrinking while the turkey outran the farmer, so
the chase sign was flipped and the farmer's speed was retuned above
the turkey's base run, with the dash and the haybale hide as the
counterplay. After that fix the three runs above are the results.

The four screenshots are real renders of the game's own code in the
browser, taken from fixed demo scenes, and each was looked at: the
title screen, a farmyard run with the HUD, the farmer shouting
spotted and a haybale offering a hiding place, the kitchen run with
the roaring oven and the swinging carving knife, and the escaped end
screen with the score and a run-again button. The entrypoint was run
twice into two separate output folders and both runs wrote byte
identical files, including the dossier. There is no local grade for a
program bounty, and the kit's grade command says so itself, so the
server grade is the remaining check at submit time.

## Notes for the submitter

Playwright MCP was not available in this session, so playtesting used
the headless Chromium binary from the local Playwright browser cache
plus a small debugging-protocol driver, and the screenshots were taken
with that same binary. The demo scenes live behind a demo query
parameter in the game code and the autopilot behind an autoplay
parameter; both only shape what is rendered for testing and neither
changes the game a person plays. The dossier library under vendor is
the kit's copy, byte for byte.

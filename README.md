# THE THIRD BELL

[![make.fun best stealth game](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![make.fun rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb5-r3-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![make.fun reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-fb5-r3-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

A top-down theatre stealth game backstage at the Grand Orpheum. You are a mouse actor in a velvet cloak. The prop crown sits under the worklight, four stagehands patrol the wings, and the only safe place on the floor is the moving curtain shadow. Read the spotlight forecast, wait for the shadow band to slide your way, dart to the crown, and reach the EXIT before the next sweep catches you.

Original code, art, names, and layout. No libraries, no build step, no network requests: plain static files under `game/` loaded by `game/index.html`.

## Play

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html` in desktop Chrome.

### Controls

| Input | Action | Price |
| --- | --- | --- |
| WASD / arrows, or click a cell | Move one cell (hold to keep moving) | free |
| E or click STEAL on the crown cell | Take the crown, then carry it to EXIT | free |
| Space | WAIT: fast-forward 1.2 s of world time at 4x | $5 |
| Shift | DASH: burst 0.18 s across a lit cell | $15 |
| Q | LURE: throw a penny to pull a guard's cone for 1.6 s | $20 |
| F | CART: shove a rolling prop cart to block a cone | $35 |
| B | CURTAIN: drop a curtain for 2 s of cover | $45 |
| P / Esc | Pause | free |
| Enter / H / A | Title / How to play / Almanac from menus | free |

Tricks and waits are deducted from the crown's payout. The footer always shows the arithmetic: `CROWN - TRICKS - WAITS = PAYOUT`.

## What is in the box

- **384 levels**: 48 plays x 8 acts, each a hand-tuned grid built from 8 templates with a fixed seed. Every level has a title, par time, crown value, and four named stagehands.
- **1,152 medals**: 3 per level — Ghost (never seen, peak 0%), Swift (finish at or under par), Profit (spend at most 30% of the crown value).
- **20 cover kinds**: velvet drape, costume rail, prop trunk, sandbag stack, wardrobe, rope coil, and 14 more, each with its own art and sight-blocking footprint.
- **Moving curtain shadow and spotlight forecast**: the safe band slides on a clock; the HUD forecasts the next band, the spotlight sweep, and when each stagehand cools or wakes.
- **Recovery, not instant death**: a guard who spots you raises awareness; at 55% you trigger a NEAR MISS (+16 wary), at 100% you are caught. Break line of sight and awareness decays; wary decays when no guard is above 25%.
- **Priced NEXT MOVE rail**: WAIT, DASH, and STEAL are always visible with their prices; the WATCH panel lists all four stagehands with state, timer, and percent; the WARY meter shows the recovery rate.
- **Local save**: progress, medals, best times, and payouts persist in `localStorage` under `thirdBell.save.v1`. A separate Almanac screen lists all 48 plays and their acts, with level select for unlocked acts.
- **Sound cues**: Web Audio beeps for footsteps, near misses, steals, and the bell; no audio files.

## Bot proof

`tools/verify.mjs` solves every level with a time-expanded breadth-first search over the real simulation rules (0.1 s ticks: wait, or move at 150 px/s), then replays each winning route through the real 60 Hz `updateRun` loop to measure the peak seen percentage.

```
$ node tools/verify.mjs
OK  levels: 384 levels (need >= 384)
OK  medals: 1152 medals = 384 levels x 3 (need >= 1152)
OK  cover kinds: 20 kinds (need >= 20)
OK  bot solved: 384 / 384 solved
OK  bot unseen: worst peak seen 0.000% at level 338
OK  bot medals: 1152 / 1152 medals earned by bot routes
OK  worst replay won: status won, time 10.23s, par 13s
OK  worst peak reproduced: reported 0.000% / replayed 0.000% (level 338)
```

The script writes `game/src/data/botProof.js`, which the title screen and Almanac sidebar read: `BOT PROOF - 384/384 UNSEEN - PEAK 0.0%`.

## Screenshots

`screenshots/` holds four real 1024x640 captures of the game's own canvas, taken in headless Chrome from the staged `?shot=` views:

1. `1-cover.jpg` — cover: Play 2, The Gilded Fly, Act IV "Spotlight Sweep" (level 12 of 384). Four named stagehands with pills and cones, the current safe band and the dashed next-band ghost, the glowing crown with its $1,140 tag, the EXIT, the forecast, WATCH panel, WARY meter, and the payout arithmetic.
2. `2-recovery.jpg` — Act V "Quick Change" (level 13), mid-recovery after a near miss: wary draining, awareness cooling, one lure spent, crown in hand.
3. `3-almanac.jpg` — the Almanac / level-select screen with play tabs, act records, medals, and the bot proof line.
4. `4-grade.jpg` — the grade ledger after a clean S-grade run on level 12.

`shots.json` records the query string for each screenshot.

## Layout

```
game/
  index.html                 canvas shell, loads ./src/main.js
  src/
    config.js                grid, layout, prices, palette, save key
    random.js                seeded PRNG
    main.js                  boot, input, loop, save recording, ?shot= staging
    actors/                  guard.js, player.js
    bot/botSolver.js         time-expanded BFS solver and replay
    data/botProof.js         generated proof ledger (tools/verify.mjs)
    levels/                  levelCatalog.js, levelTemplates.js, levelGenerator.js, coverKinds.js
    render/                  renderer.js, theme.js, drawWorld.js, drawHud.js, drawScreens.js
    shots/stageShots.js      deterministic staged views for the four screenshots
    sim/simulation.js        run state, movement, band clock, tricks, events
    systems/                 detection.js, noise.js, tricks.js, scoring.js, save.js, input.js, sound.js
    ui/hitRegions.js         clickable hit boxes
    world/                   grid.js, curtainClock.js, patrols.js, visionCones.js
tools/
  verify.mjs                 full season verification + bot proof generator
  probe.mjs                  quick bot probe
  pack_shots.py              converts shots/raw PNGs to screenshots/ JPEGs
main.ts                      copies game/ and screenshots/ to the output dir and writes dossier.json
serve.ts                     tiny static server for local play
vendor/makefun-game.ts       kit's dossier builder, unchanged
```

## License

MIT. See `LICENSE`.

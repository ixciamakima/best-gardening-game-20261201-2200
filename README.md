# Sunpatch Gardens

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ixciamakima/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ixciamakima/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game for the make.fun **best-gardening-game** bounty.
It plays offline in a desktop browser from its own static files — no build
step, no network requests.

## The game

You run a 6×4 bed garden through a four-season year. The screenshots show
the whole loop at a glance: beds holding crops at **seed, sprout, young and
mature** stages side by side, the gardener with the **watering can in hand**
mid-pour, a **seed inventory** and a **harvest basket**, and the **season
calendar** always on screen.

- **Plant** — 6 crops on different schedules: Carrot (2 days, cheap),
  Tomato (3d), Sunflower (3d), Pumpkin (4d, pays big), Grapes (4d),
  Snow Pea (3d, loves Winter).
- **Water** — dry soil is pale, wet soil is dark chocolate. Watered crops
  grow overnight; in-season crops grow a second step and sell for double.
- **Harvest & sell** — mature crops glow gold with a READY tag. Sell the
  basket at the stall, buy more seeds, chase the daily quest.
- **Live with the farm** — daily stamina, morning weather (rain waters
  every bed free), weeds and aphids to hoe, and coin upgrades: the Big
  Watering Can, the Golden Hoe and Swift Boots.

Controls: mouse clicks do everything; arrow keys move the bed cursor,
Space smart-acts, Q/W/E/R switch tools, 1–6 pick a seed, B buys seeds,
S sells the basket, N sleeps to the next day.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page; `game/src/` holds one file per job:
  `config.js` (crops, seasons, balance), `state.js` (garden state),
  `garden.js` (the farming loop), `render.js` (canvas drawing),
  `input.js` (mouse & keyboard), `audio.js` (synthesised chimes),
  `shots.js` (deterministic screenshot scenes), `main.js` (boot & loop).
- `screenshots/` — four real renders of the game taken in headless Chrome.
- License: MIT (see `LICENSE`).

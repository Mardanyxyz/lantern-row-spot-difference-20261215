# 🏮 Lantern Row — a spot-the-difference game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mardanyxyz/lantern-row-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mardanyxyz/lantern-row-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun bounty](https://img.shields.io/badge/make.fun-spot--the--difference-ff8fab)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)
[![License: MIT](https://img.shields.io/badge/license-MIT-4ecdc4)](LICENSE)
[![No build step](https://img.shields.io/badge/build-none-ffd166)](#play-it)
[![Offline](https://img.shields.io/badge/network-none-7bf1a8)](#how-it-works)

Four twin pictures, eight sneaky differences in each. Stroll the **Lantern
Night Market**, catch the last train at **Night Owl Station**, dive into the
**Coral Aquarium**, and finish among the kites of the **Rooftop Garden**.
Click a difference on either picture — found spots ring green on both twins,
wrong clicks cost five seconds, and quick finds build a combo multiplier.

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400).

## Play it

No build step, no dependencies, no network. Serve the `game/` folder with any
static server and open it in a desktop browser:

```sh
node serve.ts            # http://localhost:8080
# or: python3 -m http.server -d game 8080
```

**Controls:** mouse/touch to mark a difference · `H` hint · `R` restart level
· `1`–`4` jump to a picture · `Space` continue · `M` mute. Two difficulties:
🌙 Stroll (4:00 a level, 3 hints) and 🔥 Dash (2:00, 2 hints). Best score is
kept in `localStorage`.

## How it works

Every scene is painted procedurally on one 1280×480 canvas — no image, font
or audio files at all:

- `game/src/props.js` — ~30 hand-drawn prop painters (lanterns, stalls,
  trains, turtles, kites…) with gradients, glow and detail.
- `game/src/scenes.js` — four dense scene builders plus the difference
  registry: the twin panel is the same prop list with eight registered
  changes (removed, recoloured, moved, flipped, resized, renamed…).
- `game/src/render.js` — twin panels, HUD (found counter, pips, timer,
  score, combo, hint button, progress bar), found rings, wrong-click
  crosses, hint pulses, menu / level-complete / trophy overlays.
- `game/src/main.js` — game state, input, combo scoring, timer, and
  deterministic `?shot=` tableaux used for the entry screenshots.
- `game/src/audio.js` — WebAudio chimes synthesized live; nothing to load.

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` via the vendored `vendor/makefun-game.ts`.

## Screenshots

Real browser renders of the game itself (`?shot=cover|station|aquarium|win`),
1280×480, in `screenshots/`.

## License

MIT — see [LICENSE](LICENSE).

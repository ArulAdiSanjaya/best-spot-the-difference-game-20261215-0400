[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ArulAdiSanjaya/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ArulAdiSanjaya/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twinlight — a spot-the-difference hunt in five pictures

An original spot-the-difference game for the [make.fun best spot the
difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
($100, top 50 share).

Two near-identical pictures sit side by side. Somewhere in the twin, small
lies are hiding: a colour swapped, a cat gone missing, a clock telling the
wrong time, awning stripes quietly recounting themselves. Click either
picture on a difference and both copies get ringed in green, while the
counter at the top keeps honest track of how many still hide. Five
hand-drawn scenes — Harbor Dawn, Market Noon, Garden Dusk, Observatory
Night and the Winter Fair — hide 6, 8, 9, 11 and 13 differences against
the clock. Streaks pay more, misclicks cost points and seconds, and when
your eyes give up the lantern hint will glow around one difference for 50
points. Hold SHIFT and a brass loupe magnifies whatever your mouse is
hovering over.

Both pictures are painted by the same code from the same object list; the
right-hand twin simply receives a mutated copy. Nothing is a pasted
image, so every difference is a real, clickable lie.

## How to play

Serve `game/` with any static server (or `node serve.ts`) and open
`game/index.html` in desktop Chrome. No network requests, no libraries,
no build step — just files. WebAudio synth sounds only. Add `?seed=word`
for a repeatable hunt: same seed, same jitter, same chosen differences.

| Key / mouse | Action |
| --- | --- |
| Click either picture | Mark a difference (green ring on both pictures) |
| Hold SHIFT | Brass loupe magnifier follows the mouse |
| H | Lantern hint (−50 points, 10s recharge, limited per picture) |
| Arrows / WASD | Move the brass keyboard cursor |
| TAB | Swap the keyboard cursor between pictures |
| SPACE / ENTER | Mark at the keyboard cursor; confirm on menus |
| P / ESC | Pause |
| M | Mute |
| R | Restart the run |
| ? | Help |

Scoring: 100 points per difference plus 25 per streak step, 10 points per
second left when a picture is solved, −25 and −3 seconds per misclick,
−50 per hint. Solve all five pictures for a final grade from S to D.

## Layout

- `game/index.html` + `game/src/` — the playable game (ES modules split by
  job: `scenes.js` the five picture pairs, `state.js` rules and mutation,
  `render.js` all painting, `audio.js` synth sounds, `shots.js` staged
  screenshot presets, `rng.js` seeded random, `main.js` input and loop)
- `main.ts` — hand-in program; copies `game/` + `screenshots/` to the
  output folder and writes the dossier
- `serve.ts` — tiny local static server for `game/`
- `vendor/makefun-game.ts` — kit file, copied unchanged
- `screenshots/` — four real renders via `?shot=` presets (see `shots.json`)

MIT licensed; see `LICENSE`.

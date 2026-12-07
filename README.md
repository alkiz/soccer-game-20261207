# Lapangan Senja — Street Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/alkiz/soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/alkiz/soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Lapangan Senja** is a complete, original 4v4 street-soccer game that plays
offline in a desktop browser from static files — no network requests, keyboard
and mouse alike.

As dusk falls over a kampung field, Senja FC (red) takes on Pantai FC (blue)
for two minutes: the most goals win. You control the Senja outfielder nearest
the ball — the one with the yellow ring — while your teammates hold their
shape, the keeper guards the line, and the blue side presses, dribbles and
shoots back. Score, hear the whistle, and if the clock runs out, the full-time
screen tells you who takes the evening.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). **WASD / arrow keys** move, **Space** shoots at the far goal,
**X** or a **mouse click** passes toward a teammate or the clicked spot,
**Enter** starts, **R** plays again after full time.

## Layout

- `game/` — the playable game: `index.html` plus one clear job per file under
  `js/` (`config.js`, `input.js`, `world.js`, `render.js`, `sound.js`,
  `shots.js`, `main.js`). All art is painted in code; all sounds are
  synthesised live with WebAudio. Nothing is loaded over the network.
- `screenshots/` — four real renders of the game's own code, staged with
  `?shot=intro|play|goal|end`.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with `buildDossier`.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

## License

MIT — see `LICENSE`.

# Momentum FC — Tiki-Taka Trail Soccer

[![Competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/candaraz/momentum-soccer-01/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/candaraz/momentum-soccer-01/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

A complete 5v5 arcade soccer game that plays offline in a desktop browser from
static files — no network requests, no build step. Open `game/index.html` and play.

## The twist: the Tiki-Taka Trail

Every pass leaves a glowing gold trail on the pitch, and the receiver wears a
pulsing gold ring. Chain completed passes to build **Momentum** (up to ×5):
Momentum powers up your shots, so the game rewards shaping a move — passing
into space, beating the press — instead of chasing the ball.

## How it plays

- **Move** with WASD or the arrow keys. The gold-ringed player is yours; control
  switches to the team-mate nearest the ball.
- **Pass** with SPACE (or click a team-mate). The pass picks the best receiver
  by forward progress and openness, and travels along a visible trail.
- **Sprint** with SHIFT — it drains stamina, and a tired player runs slower, so
  sprinting is a choice. The stamina bar sits under your player.
- **Shoot** with X. The shot rises off the grass, the keeper dives, and the
  crowd jumps when the ball crosses the line.
- **Pressing**: the two nearest defenders close down the ball carrier — a red
  PRESS tag marks them — and a sustained press wins the ball back. Blue does
  the same to you.
- A match lasts 2 real minutes, played as 90 match minutes. Goals join the
  event ticker under the pitch; full time shows the final score; press R to
  play again.

The scoreboard shows both teams, the score and the match clock; the tactics
strip under the pitch shows live passing, pressing, shooting and stamina numbers.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only).
- `game/index.html` — the page; `game/js/` is split into single-job modules
  named for what they do: `pitch`, `players`, `ball`, `passing`, `pressing`,
  `shooting`, `stamina`, `crowd`, `scoreboard`, `match`, `main`.
- `screenshots/` — four real renders: kick-off, build-up pass, shot on goal,
  goal celebration.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Play it

```sh
cd game && python3 -m http.server 8123
# open http://127.0.0.1:8123/index.html
```

Screenshot scenes (deterministic single frames of the real game):

```sh
http://127.0.0.1:8123/index.html?scene=kickoff
http://127.0.0.1:8123/index.html?scene=buildup
http://127.0.0.1:8123/index.html?scene=shot
http://127.0.0.1:8123/index.html?scene=goal
```

## License

MIT — see `LICENSE`.

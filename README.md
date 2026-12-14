# Petalguard

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/junod1908/petalguard-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/junod1908/petalguard-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A bright, turn-based garden tactics campaign. Four named garden knights defend three maps from beetle invaders, wasps, slugs, and their queen. Each map ends when every invader is defeated; losing all four knights ends the run.

## How to play

1. Select a knight by clicking its roster card or unit; each knight may move once and use one attack or ability per player turn, in any order.
2. Move onto blue tiles, then click an enemy to attack; hover enemies to inspect hit chance, damage, counter, and positioning modifiers.
3. Use an ability, claim sun tiles, exploit terrain, then press **End Turn** or **Space**. Clear each map and choose one upgrade between battles.

## Systems

- **Bram, Bulwark:** protects adjacent allies, then Shield Slam pushes a nearby foe.
- **Wren, Archer:** long-range shots, a close-range dead zone, and a piercing line volley.
- **Poppy, Gardener:** grows hedges to create cover and block sight; any knight can heal on sun tiles.
- **Dew, Sprinkler:** Rainburst splashes a 3×3 area and pushes grouped threats.
- **Terrain:** hedges grant cover and block sight; flowerbeds add range and accuracy; ponds stop ground units; thorns hurt on entry; sun tiles heal and refresh abilities.
- **Enemies:** beetles protect their front, wasps sting from range, slugs leave hazards, and the queen telegraphs charges.
- **Banner morale:** flanks and knockouts fill the meter. Banner Surge grants extra movement and refreshes abilities.
- **Campaign upgrades:** choose Petal Armor, Quickstep, or Bright Steel after each cleared map.

## Controls

- Mouse: select, move, attack, and inspect previews.
- WASD / arrows: move the cursor; Enter: confirm; Tab: cycle knights; Esc: cancel ability mode.
- 1–3: activate the selected knight’s ability; Space: end turn; M: mute; R: restart.

## Run

Open `game/index.html` directly, or run `node serve.ts` and visit `http://localhost:8080`. Add `?seed=7` for repeatable combat. Screenshot stages: `?shot=cover|volley|boss|victory&seed=7`.

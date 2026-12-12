# emberfall-reliquary

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Geekyeth/emberfall-reliquary/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Geekyeth/emberfall-reliquary/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberfall Reliquary** — a roguelike deckbuilder about a lantern-keeper descending a flooded reliquary. Combat is on screen the moment the page loads: a hand of cards, an energy orb, enemies telegraphing their intents. Win fights to draft 1 of 3 cards from a 28-card pool, follow a branching map of battles, elites, rests, shops and strange rooms across eight depths, collect relics, and face the Keeper of the Deep. Burn and Soak status effects, Block, Weak, Vulnerable, Strength, card upgrades and removal, seeded runs (`?seed=`), keyboard play (1–9, E, M, D, H), tooltips, and synthesised WebAudio sound — no build step, no network, no libraries.

## Run it

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
# or open game/index.html through any static file server
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=5vr9rtyg&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>

# Elite AI 41 — distinct attacks for the Challenge 40 creatures (draft preview)

Base: ChatGPT #40 `08996f6` (`challenge-v40.html`, unchanged). New page: `elite-ai-v41.html` = v40 + 4 one-line hooks.
Mechanics live in `elite-ai-v1.js`. Hero movement, hero attacks, `hurt()`, controls, spawn tables, base enemy kinds and all art are untouched.

| Creature | Base kind | New attack | Tell | Counter | Punish window |
|---|---|---|---|---|---|
| Stone Titan | bat | Ground slam, r=165, 13 dmg (guard 4) | .62 s, SHOCK floor marker | Jump or roll. Ducking no longer works (it does vs the bat). | .70 s |
| Iron Scorpion | runner | Tail lunge from 120–260 px, 560 px/s dash through the hero, 11 dmg once | .42 s, CHARGE path marker | Roll, jump or guard | .75 s |
| Void Watcher | gun | Arc lob every ~4.2 s instead of one straight spit. 2.6 s acid puddle, 5 dmg / .5 s | .70 s, ACID landing marker at hero | Step out of the zone | — |

Rules: interrupting a stun or knockdown cancels the attack and its marker. Elites still respect the 2-melee-windup cap, there are at most 2 lob puddles, and puddles clear on a new wave or a restart.
Close range falls back to the base kind's attacks (bat swing / runner scratch / pistol-whip).

Render contract (for ChatGPT): `e.eAtk` is `'slam'|'lunge'|'lob'|'rec'|''`, `e.eT` is the time left in the phase, and `e.eA` is the lunge dash time left.
`e.wind` mirrors the tell so the existing windup poses play. `SF_ELITE_AI.items()` uses the boss `hazards[]` shape and is drawn with the existing `SF_MONSTER_POWER_FX.hazards`.

Tests: `node tests/elite-ai-test.cjs elite-ai-v41.html` (simulation only — no device or visual approval).

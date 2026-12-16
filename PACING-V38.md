# Pacing 38 — novice melee telegraph (Claude, mechanics lane)

Base: ChatGPT PR #37 `6a0f795` (`arcade-v37.html`). New file: `pacing-review-v38.html`. `arcade-v37.html` is unchanged.

## The problem
On wave 1 and wave 2, fist and runner monsters wind up for **0.17 s** before they hit. Typical human visual reaction is about 0.25 s, before touch latency. A new player can't guard these hits by reacting to them. They can only guard by guessing early.

We tested this with a headless sim (`tests/novice-pacing-test.cjs`). A guard-only bot raises block 0.25 s after it sees a windup start. We ran 5 seeds for 30 s each.

| Build | Wave 1 | Wave 2 |
|---|---|---|
| `arcade-v37.html` (0.17 s tell) | dies 5/5 | dies 5/5 |
| `pacing-review-v38.html` | survives 5/5 (HP 48–64) | survives 5/5 (HP 48–68) |

The same bot at a 0.10–0.15 s reaction survives on v37. That shows the tell length is the cause.

## The change
There are 2 replacements and 1 helper, in the melee AI only:
- **Fist and runner windup:** 0.32 s on wave 1 and 0.28 s on wave 2. Waves 3 and later stay at 0.17 s.
- **Unchanged:** bat (0.33 s), bosses, spitters, damage, reach, cooldowns, spawn counts, the windup cap and movement.
- **Visuals:** the monster visuals already normalize by the windup length (`last.span`). The longer tell renders as a slower windup, with no art change.

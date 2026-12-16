# Power-ups v1 (V3.1 review) — Claude mechanics draft, not production
Base: ChatGPT PR #30 `combat-flow-v30.html` @ 1a3c5d4. New file `power-review-v31.html` = v30 + 9 hook points; rules in `powerups-v1.js`.
- SHIELD pickup: 8 s, absorbs up to 45 damage after Fury reduction; breaks early when depleted. Guard/roll/duck unchanged.
- RAPID STRIKES pickup: 7 s, melee recovery x0.72 (Fury+Rapid floor x0.55). Damage, range, force, guns unchanged.
- Combo reward: reaching a 10-hit chain grants 4 s of Rapid Strikes (once per chain).
- Drops: every 7th kill alternates shield/rapid, only when no existing drop (gun/bat/5th kill) applies.
- Placeholder pickup diamond and shield ring in `powerups-v1.js` (drawPickup/drawShield/collected) — ChatGPT may replace visuals freely.
Tests: `node tests/powerups-test.cjs power-review-v31.html` (14/14) plus pass-through 6, combat-flow 6, impact 34, controls 14, species 39. Chromium smoke: pickups collected, no page errors. Not tested on iPhone.

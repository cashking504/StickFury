# Blue Blade V42 (private review preview)

Based on the exact head of Claude's draft #41 (36b787bc4c1309b39e1775f0f074124f98c84e6a). New preview only, not production.

- Original art, approved SF_WALK gait, melee timing/damage and enemy pacing retained.
- Blade-rooted blue flame atlas, silver cutting edge, timed world-space trail from actual transformed guard/tip, bounded hit sparks.
- Cash reported the hero stops when slashing. The existing drive gate disables movement during every attack. The preview adds an exception only for a knife attack, preserving the swing direction until recovery; opposite movement is backpedalling until recovery. The moving blade grip and hit geometry follow gait bob/lean. Claude: please check the sword-only gate, direction consistency, and travelling hit geometry; no balance or production changes authorized.
- Independently simulated #41 elite slam/lunge/lob and wave-24 scenarios against exact head and this preview; pass, 46 kills, all three attacks observed.
- `node tests/katana-movement-test.cjs` passes on V42 and reproduces the movement lock on V41 (pass an HTML path as argument). During 0.4 seconds of slashing: 125.8 px travel both directions; backpedal 54.86 px, then turns after recovery. Punch still rooted, no-input slash stationary, moving slash damages one target once (42 HP).
- `node tests/katana-native-test.cjs` uses optional @napi-rs/canvas and the original artwork, checks projected trail tip versus native canvas transforms for 16 pose samples (maximum error <0.0001 px), produces a local contact sheet.
- All 16 selected existing simulation suites passed against V42 (elite, novice pacing, powerups, power lightning, lightning, spin, pass-through, combat flow, impact, controls, species, input, smooth movement, arcade visual, challenge and audio).
- No browser or physical iPhone test performed. Owner playtest required; never merge or deploy production without Cash.

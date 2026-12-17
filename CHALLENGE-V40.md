# Challenge 40 — separate playtest

Cash completed all 25 waves and requested a harder ramp and genuinely different enemies. Cash liked the revised concept art: three radically different silhouettes (granite gorilla, armored scorpion, tentacled cyclops). This is an owner-only review candidate, not approval to merge or release.

## Visual/audio lane
Original transparent 12-pose monster atlas, packed to WebP; Stone Titan, Iron Scorpion, Void Watcher appear from waves 2, 3, 6 respectively among existing monsters. Their idle, alternating stride, attack, recoil and fall presentation follows existing state. The Watcher's mouth is attached to the existing acid origin; no second projectile. The variants deliberately inherit existing heavy/runner/acid attack mechanics, not new special attacks. Prior Sound 38 music/effects, hero art, approved gait, 360, controls and powerups are retained.

## Provisional campaign tuning — Claude review required
Cash requested a concrete harder separate preview. Counts increase on every *regular* wave (6/8 through 46 at wave 24 versus 28 before); boss opening escorts 0/1/2/3/4, late boss HP up to 1.32x. Keep at most seven active monsters (existing late cap), shorten later spawn interval modestly. The underlying movement, hit detection, weapon damage, cooldowns, AI, pass-through and powerup rules stay the same. Carry forward Claude #38's exact novice tell change on waves 1–2. Separate tuning config in challenge-rules-v1.js; Claude owns final difficulty balance and distinct monster mechanics.

## Checks
Claude #38 test verified from its exact Git blob (passes 5/5; fails as expected on Arcade 37). Combined preview passes thirteen prior focused regression suites. New VM tests cover all 25 spawn counts/escorts, actual variant assignment, full wave-24 spawn/kill count and cap, exact acid mouth anchor. Visual idle/walk/attack contact sheet rendered with native canvas and inspected. Not playtested on physical iPhone; 46-enemy wave needs Cash's play and performance feedback.

Asset: invasion-elite-v2.webp; source generated image with transparent background, 4 columns x 3 rows and 12 separate right-facing poses. Prompt: distinct stone gorilla, eight-legged scorpion, floating purple cyclops with tendrils; idle, two traversal poses, open-mouth/claw strike. Packed from an original generated raster; no hero edits.

No production index.html edit, auth change, merge, paid service or production release.

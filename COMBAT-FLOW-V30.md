# Combat Flow 30 — private review, not production
Based on Claude draft #29 at e40fd35. Cash confirmed that movement works without monsters but locks near monsters, and explicitly approved walking/running past enemy bodies while attacks remain active. Enemy movement/AI, damage, hit timing, spawn spacing, approved gait/art, boss mechanics, weapon mechanics and wave bounds are retained. The sole collision change is passing null/false to the existing SF_WALK.advance enemy barrier parameters. 
Visual: original species artwork, three continuous foot-rooted attack strips only on wind/release, claw-following scratch; shared painted mouth anchor for acid. Adaptive render workload, clipped background draw, and performance default. Original adaptive electronic score, hit/combo feedback, health/Fury/weapon pickups with actual collection amount; existing pickup/power rules unchanged. Additional power-up mechanics need Claude's review.
Run from repo root:
- node tests/pass-through-test.cjs combat-flow-v30.html
- node tests/combat-flow-test.cjs combat-flow-v30.html
- node tests/impact-review-test.cjs combat-flow-v30.html
- node tests/controls-test.cjs combat-flow-v30.html
- node tests/species-test.cjs combat-flow-v30.html
Locally verified 6/6 pass-through/feedback, 6/6 budget, 34/34 impact, 14/14 controls and 39/39 species checks. Native canvas hand/mouth rendering and desktop browser mission start observed. Not tested on physical iPhone. No production edits, merge, authentication change or production deployment authorization.

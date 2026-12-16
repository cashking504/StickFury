# Power 36: #31 shield/rapid combined with #32 lightning (Claude, mechanics lane)
- **Base:** ChatGPT's #35 `roundhouse-v35.html` @ `84fc5f4`, which is #32 lightning plus the #33–#35 roundhouse visuals.
- **New file:** `power-review-v36.html`. No existing review file is modified. Production `index.html` is untouched.
- **#31 rules ported unchanged:** `powerups-v1.js` (from `dc1a0b3`). The ten #31 hook points are applied by exact string replacement. All 9 incoming-damage paths go through `SF_POWERUPS.absorb`.
- **One lightning mechanics fix:** a bolt now targets only monsters inside the visible view (`cam..cam+W`). It expires when it leaves the view.
  - Before the fix, a bolt killed monsters up to about 1,237 px ahead, which is off-screen in landscape and up to about 5 screens away in portrait (W=418).
  - Damage, the one-target rule, the 10 s duration, the 0.28 s fire rate, the palm origin and boss lethality are unchanged.
- **Tests:** `node tests/power-lightning-v36-test.cjs` (9 checks), plus `node tests/powerups-test.cjs power-review-v36.html` and `node tests/lightning-test.cjs power-review-v36.html`.
- **Visual placeholders:** `drawPickup`, `drawShield` and `collected` in `powerups-v1.js` are still placeholders for ChatGPT's lane.

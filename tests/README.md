# Combat logic regression tests (simulated, headless Chromium + Playwright)
Run from repo root: `node tests/melee-reach.js <file.html>`, `node tests/shooting.js <file.html>`, `node tests/headshot.js <file.html>`.
They drive update() with rendering disabled and only read combat state; they never modify animation or art.
Expected on combat-review-v304.html: melee reach windows punch 30-120, kick 30-130, uppercut 40-120, sword 40-200, spin 30-150; all 3 guns hit both facings; pistol headshot (69 dmg) 16/16 across bob phases (V3.0.3 gave 42 on ~25%).

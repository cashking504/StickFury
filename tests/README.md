# Combat logic regression tests (simulated, headless Chromium + Playwright)
Run from repo root: `node tests/melee-reach.js <file.html>`, `node tests/shooting.js <file.html>`, `node tests/headshot.js <file.html>`.
They drive update() with rendering disabled and only read combat state; they never modify animation or art.
Expected on combat-review-v304.html: melee reach windows punch 30-120, kick 30-130, uppercut 40-120, sword 40-200, spin 30-150; all 3 guns hit both facings; pistol headshot (69 dmg) 16/16 across bob phases (V3.0.3 gave 42 on ~25%).
Crouch: `node tests/crouch.js <file.html>` → standing vs crouched HP after gun/bat/fist; expected gun 84→100, bat 86→100, fist 91→91 (fists still hit low).
Crouch render (V3.0.6+): `node tests/crouch-render.js <file.html> [screenshot dir]` → crouch depth 0.5/1 draws via SF_CROUCH (`heroCrouchRenderer==='sf-crouch'`), depth 0 uses the normal sprite, and attacks keep their own pose. Simulated only; not a phone/visual approval.

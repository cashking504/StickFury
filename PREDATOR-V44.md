# Predator V44 — owner playtest only
Stacked onto Apocalypse V43. Do not merge or deploy to production without Cash's explicit approval. No changes to index.html, hero art, approved hero gait, authentication, wave count, boss health, or paid services.

- 16 independently deformed, grounded original-art walking frames for seven creature families. Each gait uses a single atlas draw; loads on demand. Seven WebP atlases (~2.7 MB in total). Original pose/render fallback remains available.
- Lethal launcher hits shatter captured original creature pixels into burning chunks with gravity, bounce, settling and fade. Nonlethal rocket knockdown and original damage/ammo preserved. Lightning remains lethal.
- Normal gorilla: knuckle sweep; claw: slash; armored: horn bash; runner: close slash, plus telegraphed short rush at range beginning wave 3; wing: acid and bite. Existing elite Titan slam, scorpion pounce and watcher projectile preserved, with improved attack rendering.
- Provisional runner rush: 0.40s tell, 0.24s duration, 435px/s, 11 damage max once, defendable, recovery/cooldown. Armor horn bash: 12 damage. Claude to review mechanical balance; no production approval.

Tests: real game VM input/collisions and bounded particle effects; native Canvas atlas decoding/16 distinct poses/ground contact and captured rocket pixel debris. No browser or iPhone test performed.
Run from repo root: node tests/predator-test.cjs; with @napi-rs/canvas installed, node tests/predator-native-test.cjs.

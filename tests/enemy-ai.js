// Enemy AI v1 regression: `node tests/enemy-ai.js [file.html]`
// Headless Chromium, logic driven through update(1/60). This is a simulation, not a device test.
// Covers: cornered spitter at both sector edges (fires from range, pistol-whips up close),
// open-field spitter still kites, all six enemy kinds still land attacks, windup cap on swarms,
// interrupted boss slam reset, guard / roll against the new whip, and unchanged hero/combat code.
const { chromium } = require('playwright'); const path = require('path'); const crypto = require('crypto');
const file = process.argv[2] || 'invasion-cover-review.html';
// SHA-256 of hero and combat function sources in the PR #16 base (f8aa4bf). They must not change.
const HERO_FNS = ['hurt', 'guardImpact', 'heroDucking', 'spinDamage', 'powerUp', 'enemyMotion', 'enemyStep', 'enemyBlocked', 'reset', 'next', 'spawnEnemy'];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 480 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { let x = 7; Math.random = () => ((x = (x * 9301 + 49297) % 233280) / 233280) });
  await pg.goto('file://' + path.resolve(__dirname, '..', file)); await pg.waitForTimeout(1200);
  await pg.click('#start').catch(() => pg.keyboard.press('Enter')); await pg.waitForTimeout(300);
  await pg.evaluate(() => { window.requestAnimationFrame = () => 0 }); await pg.waitForTimeout(100);
  const srcs = await pg.evaluate(n => n.map(k => [k, String(window[k] || eval(k))]), HERO_FNS);
  const r = await pg.evaluate(() => {
    const out = {}, fail = []; const ok = (c, m) => { if (!c) fail.push(m) };
    const mk = (kind, x, o = {}) => Object.assign({ x, y: F, hp: kind === 'boss' ? 480 : 100, max: kind === 'boss' ? 480 : 100, boss: kind === 'boss', kind, face: Math.sign(p.x - x) || 1, cd: .05, flash: 0, vx: 0, vy: 0, stun: 0, angle: 0, wind: 0, special: 0, walk: 0 }, o);
    const fresh = () => { reset(); muted = true; spawnLeft = 0; spawnT = 999; pickups = []; aiSerial = 0; p.y = F; p.hp = 100 };
    const run = (sec, f) => { for (let i = 0; i < sec * 60 && state === 'play'; i++) { update(1 / 60); f && f(i) } };
    // 1. Cornered spitter, both edges, both ranges.
    for (const [side, gap] of [['left', 130], ['left', 55], ['right', 130]]) { // hero is clamped well inside the right wall, so no point-blank case there
      fresh(); const s = side === 'left' ? 1 : -1, wall = side === 'left' ? sectorStart + 12 : sectorEnd + 120;
      p.x = wall + s * gap; const e = mk('gun', wall); enemies = [e]; let shots = 0, whips = 0, minX = 1e9, maxX = -1e9;
      run(5, () => { if (bullets.length > shots) shots = bullets.length; if (e.close) whips = Math.max(whips, 1); minX = Math.min(minX, e.x); maxX = Math.max(maxX, e.x); p.x = wall + s * gap; p.y = F });
      const k = side + '@' + gap; out[k] = { hp: +p.hp.toFixed(1), shots, whips, x: [minX, maxX].map(v => +v.toFixed(1)) };
      ok(p.hp < 100, k + ': cornered spitter must land something');
      if (gap > 80) ok(shots > 0, k + ': cornered spitter should fire from range'); else ok(whips > 0 && shots === 0, k + ': point-blank should pistol-whip, not shoot');
      ok(gap > 80 ? shots <= 3 : p.hp >= 100 - 4 * 9, k + ': no spam (normal 2.1 s fire cadence / 1.5 s whip cadence)');
    }
    // 2. Open-field spitter still retreats to range (behaviour unchanged when not cornered).
    fresh(); p.x = sectorStart + 600; { const e = mk('gun', p.x + 120); enemies = [e]; run(1.2, () => { p.x = sectorStart + 600 }); out.openField = { dx: +(e.x - p.x).toFixed(1), close: e.close || 0 }; ok(e.x - p.x > 150 && !e.close, 'open-field spitter should keep kiting'); }
    // 2b. Kiting stall: spitter pinned by the hero following it, never reaches the wall.
    // Count releases from the windup itself: since combat-flow-v30 the acid leaves the mouth ~88 px ahead and can hit the
    // hero in its spawn frame, so bullets.length after update() reads 0 even though the shot landed (HP 100 -> 84).
    fresh(); p.x = sectorStart + 500; { const e = mk('gun', p.x + 110); enemies = [e]; let shots = 0, wasWind = 0; run(5, () => { if (wasWind > 0 && e.wind <= 0) shots++; wasWind = e.close ? 0 : e.wind; p.x = e.x - 110 }); out.chased = { shots, hp: p.hp }; ok(shots > 0 && p.hp < 100, 'chased spitter should turn and fire after the stall timer'); }
    // 3. Every kind still lands attacks on an idle hero (same harness as tests/monster-retaliation.test.cjs).
    out.kinds = {};
    for (const kind of ['fist', 'bat', 'runner', 'shield', 'gun', 'boss']) { fresh(); p.x = 440; const e = mk(kind, p.x + (kind === 'gun' ? 230 : kind === 'boss' ? 95 : 65), { face: -1, cd: .08 }); enemies = [e]; let first = null; run(4, i => { if (first === null && p.hp < 100) first = (i + 1) / 60 }); out.kinds[kind] = { hp: +p.hp.toFixed(1), first }; ok(p.hp < 100, kind + ' never landed'); }
    // 4. Swarm: at most two melee windups at once, and the hero is not hit every frame.
    fresh(); p.x = 500; enemies = [mk('fist', 440), mk('fist', 560), mk('bat', 445), mk('runner', 555), mk('shield', 450)]; { let maxW = 0, hits = 0, last = 100; run(6, () => { p.hp = Math.max(p.hp, 50); const w = enemies.filter(o => o.wind > 0 && o.kind !== 'gun').length; maxW = Math.max(maxW, w); if (p.hp < last) hits++; last = p.hp; p.hp = 100; last = 100 }); out.swarm = { maxWindups: maxW, hitsIn6s: hits, aggr: enemies.map(o => o.aggr) }; ok(maxW <= 2, 'windup cap'); ok(hits >= 4, 'swarm should still pressure the hero'); ok(new Set(enemies.map(o => o.aggr)).size > 1, 'aggression should vary'); }
    // 5. Boss slam interrupted mid-windup resets special and reach.
    fresh(); p.x = 500; { const e = mk('boss', 650, { hp: 200, cd: 0 }); enemies = [e]; run(.1); const started = e.special > 0 && e.wind > 0; hurt(e, 1, 10, 1, 'punch'); e.stun = Math.max(e.stun, .3); run(1 / 60); const cleared = e.special === 0 && e.wind === 0; e.stun = 0; e.cd = 5; p.x = e.x - 160; let lateRing = 0; const r0 = rings.length; run(1.2, () => { p.x = e.x - 160 }); lateRing = rings.length - r0; out.bossInterrupt = { started, cleared, ringsAfter: lateRing, hp: p.hp }; ok(started, 'boss should start a slam'); ok(cleared, 'interrupt should clear special'); ok(p.hp === 100 && lateRing <= 0 && e.special === 0, 'no ghost slam after interrupt'); }
    // 6. Guard and roll against the pistol-whip.
    fresh(); p.x = sectorStart + 12 + 55; { const e = mk('gun', sectorStart + 12); enemies = [e]; keys.add('block'); run(3, () => { p.x = sectorStart + 67 }); keys.delete('block'); out.guardWhip = { hp: p.hp }; ok(p.hp === 100, 'guard should stop the whip'); }
    fresh(); p.x = sectorStart + 67; { const e = mk('gun', sectorStart + 12); enemies = [e]; run(3, () => { p.x = sectorStart + 67; if (e.wind > 0 && e.wind < .1) dodgeT = .2 }); out.rollWhip = { hp: p.hp }; ok(p.hp === 100, 'roll should avoid the whip'); }
    // 7. Full waves still clear (smoke).
    fresh(); wave = 0; next(); { let g = 0; while ((enemies.length || spawnLeft > 0) && g++ < 6000) { for (const o of enemies) if (o.hp > 0 && Math.random() < .02) hurt(o, 60, 200, 1, 'punch'); p.hp = 100; update(1 / 60) } out.waveClear = { left: enemies.length + spawnLeft }; ok(out.waveClear.left === 0, 'wave 1 should clear'); }
    return { out, fail };
  });
  // BASE_FILE=<PR #16 base html> also compares hero/combat function sources byte-for-byte.
  const hashes = Object.fromEntries(srcs.map(([k, s]) => [k, crypto.createHash('sha256').update(s).digest('hex').slice(0, 12)]));
  console.log(JSON.stringify({ ...r.out, heroFnHashes: hashes }, null, 1));
  if (process.env.BASE_FILE) {
    const pg2 = await b.newPage(); await pg2.goto('file://' + path.resolve(process.env.BASE_FILE)); await pg2.waitForTimeout(800);
    const s2 = await pg2.evaluate(n => n.map(k => [k, String(window[k] || eval(k))]), HERO_FNS);
    for (const [k, s] of s2) if (crypto.createHash('sha256').update(s).digest('hex').slice(0, 12) !== hashes[k]) r.fail.push('hero/combat function changed: ' + k);
  }
  await b.close();
  if (errs.length) r.fail.push('page errors: ' + errs.join(' | '));
  if (r.fail.length) { console.error('FAIL\n- ' + r.fail.join('\n- ')); process.exit(1) }
  console.log('PASS enemy-ai (' + file + ')');
})();

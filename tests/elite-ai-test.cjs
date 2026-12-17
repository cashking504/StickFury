// Elite AI v1 regression: `node tests/elite-ai-test.cjs [file.html]`
// Headless Chromium, logic driven through update(1/60). Simulation only, not a device or visual test.
const { chromium } = require('playwright'); const path = require('path');
const file = process.argv[2] || 'elite-ai-v41.html';
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 960, height: 480 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { let x = 7; Math.random = () => ((x = (x * 9301 + 49297) % 233280) / 233280) });
  await pg.goto('file://' + path.resolve(__dirname, '..', file)); await pg.waitForTimeout(1200);
  await pg.click('#start').catch(() => pg.keyboard.press('Enter')); await pg.waitForTimeout(300);
  await pg.evaluate(() => { window.requestAnimationFrame = () => 0 }); await pg.waitForTimeout(100);
  const r = await pg.evaluate(() => {
    const out = {}, fail = []; const ok = (c, m) => { if (!c) fail.push(m) }; const T = SF_ELITE_AI.tune;
    const base = { bat: 'bat', runner: 'runner', gun: 'gun' }, vk = { titan: 'bat', scorpion: 'runner', watcher: 'gun' };
    const mk = (v, x, o = {}) => Object.assign({ x, y: F, hp: 400, max: 400, boss: false, kind: vk[v] || v, visualVariant: vk[v] ? v : null, face: Math.sign(p.x - x) || 1, cd: 0, flash: 0, vx: 0, vy: 0, stun: 0, angle: 0, wind: 0, special: 0, walk: 0, aggr: 1 }, o);
    const fresh = () => { reset(); muted = true; spawnLeft = 0; spawnT = 999; pickups = []; p.y = F; p.vy = 0; p.hp = 100; p.x = sectorStart + 500; keys.clear(); hitGrace = 0; dodgeT = 0; SF_ELITE_AI.clear() };
    const run = (sec, f) => { for (let i = 0; i < sec * 60 && state === 'play'; i++) { f && f(i); update(1 / 60) } };
    const pin = x => () => { p.x = x; p.vy = 0; p.y = F };
    // 1. Titan slam: tell visible, lands for 13 on a grounded hero, ducking does not help, jumping and rolling do, guard chips.
    for (const mode of ['stand', 'duck', 'jump', 'roll', 'guard']) {
      fresh(); const hx = p.x, e = mk('titan', hx + 130); enemies = [e]; let tell = 0, minHp = 100;
      run(1.1, i => { pin(hx)(); if (mode === 'duck') keys.add('crouch'); if (mode === 'jump') p.y = F - 70; if (mode === 'roll') dodgeT = .2; if (mode === 'guard') keys.add('block'); if (SF_ELITE_AI.items().some(h => h.kind === 'tell' && h.of === 'shock')) tell++ });
      out['titan-' + mode] = { hp: +p.hp.toFixed(1), tellFrames: tell, state: e.eAtk };
      ok(tell >= 30, mode + ': slam tell should be visible ~.6 s'); ok(e.x === hx + 130, mode + ': titan plants during the slam');
      if (mode === 'stand' || mode === 'duck') ok(Math.abs(100 - p.hp - T.slamDmg) < .01, mode + ': slam should deal 13 (ducking is not a counter)');
      if (mode === 'jump' || mode === 'roll') ok(p.hp === 100, mode + ': jumping/rolling should avoid the slam');
      if (mode === 'guard') ok(p.hp < 100 && p.hp > 100 - T.slamDmg, 'guard should reduce the slam to chip');
    }
    // 2. Interrupt: a stun during the tell cancels the slam and its telegraph.
    fresh(); { const hx = p.x, e = mk('titan', hx + 130); enemies = [e]; run(.3, pin(hx)); e.stun = .25; run(.7, pin(hx)); out.titanInterrupt = { hp: p.hp, items: SF_ELITE_AI.items().length }; ok(p.hp === 100, 'stunned titan must not land the slam'); }
    // 3. Scorpion lunge: tell, dash through the hero once (11), ends past the hero, then a punish window.
    fresh(); { const hx = p.x, e = mk('scorpion', hx + 200, { ecd: 0 }); enemies = [e]; let tell = 0, maxSpeed = 0, lastX = e.x, recFrames = 0, hpAtRec = null;
      run(1.6, () => { pin(hx)(); if (SF_ELITE_AI.items().some(h => h.of === 'lunge')) tell++; maxSpeed = Math.max(maxSpeed, Math.abs(e.x - lastX) * 60); lastX = e.x; if (e.eAtk === 'rec') { recFrames++; if (hpAtRec === null) hpAtRec = p.hp } });
      out.scorpion = { hp: p.hp, tell, maxSpeed: Math.round(maxSpeed), endX: +(e.x - hx).toFixed(1), recFrames };
      ok(tell >= 20, 'lunge tell ~.42 s'); ok(Math.abs(100 - p.hp - T.lungeDmg) < .01 || hpAtRec === 100 - T.lungeDmg, 'lunge stings once for 11'); ok(maxSpeed > 500, 'lunge is a real dash'); ok(e.x < hx, 'scorpion passes through the hero'); ok(recFrames >= 40, 'punish window after lunge'); }
    fresh(); { const hx = p.x, e = mk('scorpion', hx + 200, { ecd: 0 }); enemies = [e]; run(1.0, () => { pin(hx)(); if (e.eA > 0) dodgeT = .1 }); out.scorpionRoll = { hp: p.hp }; ok(p.hp === 100, 'rolling through the lunge avoids it'); }
    // 4. Watcher lob: marked landing zone at the hero, puddle hurts if you stay, harmless if you step out during the tell.
    fresh(); { const hx = p.x, e = mk('watcher', hx + 240, { lcd: 0, cd: 0 }); enemies = [e]; let tellX = null;
      run(2.2, () => { pin(hx)(); const t = SF_ELITE_AI.items().find(h => h.kind === 'tell'); if (t && tellX === null) tellX = t.x; bullets = [] });
      out.lobStay = { hp: p.hp, tellX: tellX - hx, puddles: SF_ELITE_AI.items().filter(h => h.kind === 'acid').length }; ok(tellX === hx, 'lob marks the hero position'); ok(p.hp < 100, 'standing in the puddle hurts'); }
    fresh(); { const hx = p.x, e = mk('watcher', hx + 240, { lcd: 0, cd: 0 }); enemies = [e]; let moved = false;
      run(2.2, () => { const t = SF_ELITE_AI.items().find(h => h.kind === 'tell'); if (t) moved = true; pin(moved ? hx - 140 : hx)(); bullets = [] });
      out.lobStep = { hp: p.hp }; ok(p.hp === 100, 'stepping out of the marked zone avoids the lob'); }
    // 5. Base kinds are untouched: plain bat/runner/gun never enter the elite path.
    for (const k of ['bat', 'runner', 'gun']) { fresh(); const e = mk(k, p.x + 130); enemies = [e]; run(2, pin(p.x)); ok(!e.eAtk, k + ' must not use elite attacks'); }
    // 6. Wave 24 smoke: elites mixed into the real spawn table; no errors, bounded hazards, elites actually use their attacks.
    fresh(); state = 'play'; enemies = []; wave = 23; next(); const used = { slam: 0, lunge: 0, lob: 0 }; let maxItems = 0, maxPuddles = 0, maxWind = 0;
    run(90, i => { p.hp = 100; for (const e of enemies) { if (e.eAtk && e.eAtk !== e.eSeen && used[e.eAtk] !== undefined) used[e.eAtk]++; e.eSeen = e.eAtk }
      const it = SF_ELITE_AI.items(); maxItems = Math.max(maxItems, it.length); maxPuddles = Math.max(maxPuddles, it.filter(h => h.kind === 'acid').length); maxWind = Math.max(maxWind, meleeWinding());
      if (i % 75 === 0) { const live = enemies.filter(x => x.hp > 0), e = live.find(x => !x.visualVariant) || live[0]; if (e) hurt(e, 99999, 0, 1, 'punch') } });
    out.wave24 = { used, maxItems, maxPuddles, maxWind, kills, left: spawnLeft + enemies.length };
    ok(used.slam > 0 && used.lunge > 0 && used.lob > 0, 'all three elite attacks occur in a real late wave'); ok(maxPuddles <= T.maxPuddles, 'puddle cap'); ok(maxWind <= AI_MAX_WINDUPS + 1, 'windup cap still respected');
    return { out, fail };
  });
  console.log(JSON.stringify(r.out, null, 1));
  if (errs.length) r.fail.push('page errors: ' + errs.join(' | '));
  await b.close();
  if (r.fail.length) { console.log('FAIL\n- ' + r.fail.join('\n- ')); process.exit(1) } else console.log('PASS elite-ai (' + file + ')');
})();

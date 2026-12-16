// Campaign mechanics v1 regression: `node tests/campaign-mechanics.js [file.html]`  (BASE_FILE=<base html> also compares hero/combat sources)
// Headless Chromium, logic driven through update(1/60) plus one real requestAnimationFrame pass for the final win. Simulation, not a device test.
// Covers: staged counts/caps for waves 1-24, pacing (windup cap, hits per second), flank/dodge/retreat states, boss powers at 5/10/15/20/25,
// tells before damage, fair evasion (roll, guard, jump), interruption, wave 25 phases + summons, final win -> PLAY AGAIN -> wave 1.
const { chromium } = require('playwright'); const path = require('path'); const crypto = require('crypto');
const file = process.argv[2] || 'campaign-review.html';
const HERO_FNS = ['hurt', 'guardImpact', 'heroDucking', 'spinDamage', 'powerUp', 'enemyMotion', 'enemyStep', 'enemyBlocked', 'spawnEnemy', 'bossPhase', 'melee', 'comboAttack', 'combatRoll', 'enemyStrike'];
const load = async (b, f, raf) => {
  const pg = await b.newPage({ viewport: { width: 960, height: 480 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { let x = 7; Math.random = () => ((x = (x * 9301 + 49297) % 233280) / 233280) });
  await pg.goto('file://' + path.resolve(__dirname, '..', f)); await pg.waitForTimeout(1200);
  await pg.click('#start').catch(() => pg.keyboard.press('Enter')); await pg.waitForTimeout(300);
  if (!raf) { await pg.evaluate(() => { window.requestAnimationFrame = () => 0 }); await pg.waitForTimeout(100) }
  return { pg, errs };
};
(async () => {
  const b = await chromium.launch(); const { pg, errs } = await load(b, file, false);
  const srcs = await pg.evaluate(n => n.map(k => [k, String(eval(k))]), HERO_FNS);
  const r = await pg.evaluate(() => {
    const out = {}, fail = []; const ok = (c, m) => { if (!c) fail.push(m) };
    const run = (sec, f) => { for (let i = 0; i < sec * 60 && state === 'play'; i++) { update(1 / 60); f && f(i) } };
    const goto = w => { reset(); muted = true; enemies = []; fallen = []; pickups = []; spawnLeft = 0; wave = w - 1; next(); p.hp = 100 };
    const mk = (kind, x, o = {}) => Object.assign({ x, y: F, hp: 400, max: 400, boss: false, kind, face: Math.sign(p.x - x) || 1, cd: .05, flash: 0, vx: 0, vy: 0, stun: 0, angle: 0, wind: 0, special: 0, walk: 0 }, o);
    // 1. Staged counts and concurrency caps.
    out.counts = {}; let prev = 0;
    for (let w = 1; w <= 24; w++) { if (w % 5 === 0) continue; goto(w); const total = spawnLeft + enemies.length; out.counts[w] = total; ok(total >= prev, 'counts should not drop: wave ' + w); prev = total }
    ok([1, 2, 3, 4].every(w => out.counts[w] === 4 + 2 * w), 'waves 1-4 counts must match the old formula');
    ok(out.counts[24] > out.counts[9], 'late waves should field more enemies than the old 22 cap');
    out.caps = {};
    for (const w of [2, 7, 12, 17, 22]) { goto(w); p.x = sectorStart + 480; let maxE = 0, maxW = 0, hits = 0, last = 100, t = 0; run(12, () => { maxE = Math.max(maxE, enemies.length); maxW = Math.max(maxW, enemies.filter(o => o.wind > 0 && o.kind !== 'gun' && !o.boss).length); if (p.hp < last) hits++; p.hp = 100; last = 100; p.x = sectorStart + 480 }); out.caps[w] = { maxOnScreen: maxE, cap: campaignCap(), maxMeleeWindups: maxW, hitsIn12s: hits }; ok(maxE <= campaignCap(), 'cap exceeded wave ' + w); ok(maxW <= 2, 'windup cap wave ' + w); ok(hits >= 4 && hits <= 12 * 4, 'pacing out of range wave ' + w) }
    // 2. Flank: 5 melee crowd one side at tier 1 -> exactly one flanker walks to the empty side.
    goto(7); spawnLeft = 0; p.x = sectorStart + 500; enemies = [mk('fist', p.x - 60), mk('fist', p.x - 90), mk('bat', p.x - 120), mk('fist', p.x - 150), mk('fist', p.x - 175)]; { let seen = 0, maxFl = 0, crossed = false; run(4, () => { p.hp = 100; p.x = sectorStart + 500; const fl = enemies.filter(o => o.moveState === 'flank').length; if (fl) seen++; maxFl = Math.max(maxFl, fl); if (enemies.some(o => o.x > p.x + 40)) crossed = true }); out.flank = { framesFlanking: seen, maxFlanking: maxFl, reachedOtherSide: crossed }; ok(seen > 0 && crossed, 'queued enemy should flank to the open side'); ok(maxFl <= 1, 'one flanker at a time') }
    goto(2); spawnLeft = 0; p.x = sectorStart + 500; enemies = [mk('fist', p.x - 60), mk('fist', p.x - 90), mk('bat', p.x - 120), mk('fist', p.x - 150), mk('fist', p.x - 175)]; { let seen = 0; run(4, () => { p.hp = 100; p.x = sectorStart + 500; if (enemies.some(o => o.moveState === 'flank')) seen++ }); ok(seen === 0, 'no flanking in waves 1-4') }
    // 3. Dodge: repeated hero punches at tier 4 cause some (not all) backsteps; none at tier 0.
    for (const w of [3, 22]) { goto(w); spawnLeft = 0; p.x = sectorStart + 500; p.face = 1; enemies = [mk('fist', p.x + 110, { cd: 9 }), mk('bat', p.x + 120, { cd: 9 }), mk('runner', p.x + 100, { cd: 9 })]; let swings = 0, dodges = 0; const st = new Map(); run(10, i => { p.hp = 100; for (const o of enemies) { o.hp = 400; o.cd = 9; if (o.moveState === 'dodge' && st.get(o) !== 'dodge') dodges++; st.set(o, o.moveState) } if (i % 30 === 0 && p.cd <= 0) { p.face = 1; melee('punch', 1, 126, .23, 10); swings++ } }); out['dodgeW' + w] = { swings, dodges }; if (w === 3) ok(dodges === 0, 'no dodges in tier 0'); else ok(dodges > 0 && dodges < swings * 3 * .6, 'tier 4 should dodge sometimes, not always') }
    // 4. Retreat after a strike (wave >= 3, lower-aggression enemies only).
    goto(8); spawnLeft = 0; p.x = sectorStart + 500; aiSerial = 1; enemies = [mk('fist', p.x + 65, { face: -1, cd: .05 })]; { let ret = 0; run(3, () => { p.hp = 100; p.x = sectorStart + 500; if (enemies[0].moveState === 'retreat') ret++ }); out.retreat = { aggr: enemies[0].aggr, frames: ret }; ok(ret > 0, 'cautious enemy should step back after striking') }
    // 5. Boss powers 5/10/15/20/25: alone, tell first, power fires, hero takes damage only after the tell.
    const POW = { 5: 'lunge', 10: 'acid', 15: 'frost', 20: 'void', 25: 'lava' }, DIST = { 5: 260, 10: 300, 15: 160, 20: 300, 25: 300 };
    out.bosses = {};
    for (const w of [5, 10, 15, 20, 25]) {
      goto(w); run(.05); const boss = enemies.find(o => o.boss); ok(boss && enemies.length === 1, w + ': boss should open alone'); if (!boss) continue;
      boss.pcd = 0; boss.cd = 9; p.x = boss.x - DIST[w]; let tellAt = -1, fireAt = -1, dmgAt = -1, kind = '', last = 100;
      run(4, i => { if (boss.power && !kind) { kind = boss.power; tellAt = i } if (kind && fireAt < 0 && boss.powerT <= 0 && boss.power) fireAt = i; if (p.hp < last && dmgAt < 0) dmgAt = i; last = p.hp; boss.cd = 9; if (w === 15) p.x = boss.x - DIST[w] });
      out.bosses[w] = { name: SF_CAMPAIGN.profile(w).name, hp: boss.max, power: kind, tellFrames: fireAt - tellAt, firstDamageFrame: dmgAt - tellAt, hpLeft: +p.hp.toFixed(1) };
      ok(kind === POW[w], w + ': expected ' + POW[w] + ' got ' + kind); ok(fireAt - tellAt >= 26, w + ': tell must last >= .45 s'); ok(dmgAt > fireAt - 1 && dmgAt >= 0, w + ': power should land after its tell');
    }
    // 6. Fair evasion per power. Roll (dodgeT), guard (block key), jump (p.y held above floor).
    const evade = (w, how, kind) => { goto(w); run(.05); const boss = enemies.find(o => o.boss); boss.pcd = 0; boss.cd = 9; p.x = boss.x - DIST[w]; if (w === 25 && kind === 'shock') { boss.phase = 2; boss.hp = boss.max * .5 } let used = '';
      if (how === 'block') keys.add('block');
      run(3.5, () => { boss.cd = 9; if (boss.power) used = boss.power; if (how === 'roll' && (boss.powerA > 0 || boss.powerT > 0 && boss.powerT < .1 || hazards.some(h => h.kind !== 'tell'))) { dodgeT = Math.max(dodgeT, .05) } if (how === 'jump') { p.y = F - 40; p.vy = 0 } if (w === 15) p.x = boss.x - DIST[w] });
      keys.delete('block'); return { used, hp: +p.hp.toFixed(1) } };
    out.evade = {
      lungeRoll: evade(5, 'roll'), lungeGuard: evade(5, 'block'), acidJump: evade(10, 'jump'), frostGuard: evade(15, 'block'), frostRoll: evade(15, 'roll'),
      voidRoll: evade(20, 'roll'), voidGuard: evade(20, 'block'), lavaJump: evade(25, 'jump'), shockJump: evade(25, 'jump', 'shock'), shockGuard: evade(25, 'block', 'shock')
    };
    for (const [k, v] of Object.entries(out.evade)) { ok(v.used, k + ': power never used'); ok(k.endsWith('Guard') ? v.hp >= 100 - 2 * 4 - .01 : v.hp === 100, k + ': evasion failed hp=' + v.hp) }
    // 7. Interruption: hit the boss during each tell -> power cancelled, tell never becomes damage, cooldown applied.
    out.interrupt = {};
    for (const w of [5, 10, 15, 20, 25]) { goto(w); run(.05); const boss = enemies.find(o => o.boss); boss.pcd = 0; boss.cd = 9; p.x = boss.x - DIST[w]; run(.2, () => { boss.cd = 9 }); const k = boss.power, x0 = boss.x; hurt(boss, 1, 10, 1, 'punch'); run(1 / 60); const cleared = !boss.power && boss.wind === 0 && boss.pcd >= 1.5; boss.stun = 0; let dmg = 0, pools = 0; run(1.2, () => { boss.cd = 9; boss.pcd = Math.max(boss.pcd, .5); if (p.hp < 100) dmg++; p.hp = 100; pools = Math.max(pools, hazards.filter(h => h.kind !== 'tell').length) }); out.interrupt[w] = { power: k, cleared, laterDamageFrames: dmg, pools, moved: +(boss.x - x0).toFixed(1) }; ok(k && cleared, w + ': interrupt should clear the power'); ok(dmg === 0 && pools === 0, w + ': no ghost power after interrupt') }
    // 8. Wave 25 phases: lava -> shockwaves -> both, plus summons at 66% / 33%.
    goto(25); run(.05); { const boss = enemies.find(o => o.boss); const seen = { 1: new Set(), 2: new Set(), 3: new Set() }; let adds = 0; const track = () => { boss.cd = 9; seen[boss.phase || 1].add(boss.power); p.hp = 100; p.x = boss.x - 300; for (const o of enemies) if (!o.boss) o.hp = 0 };
      run(5, track); hurt(boss, boss.max * .36, 10, 1, 'punch'); boss.stun = 0; adds += spawnLeft; run(6, track); hurt(boss, boss.max * .32, 10, 1, 'punch'); boss.stun = 0; adds += spawnLeft; run(8, track);
      for (const k in seen) seen[k].delete(''), seen[k].delete(undefined); out.finalPhases = { p1: [...seen[1]], p2: [...seen[2]], p3: [...seen[3]], summoned: adds, phase: boss.phase };
      ok(seen[1].has('lava') && !seen[1].has('shock'), 'phase 1 should use lava'); ok(seen[2].has('shock'), 'phase 2 should use shockwaves'); ok(seen[3].has('shock') && seen[3].has('lava'), 'phase 3 should alternate both'); ok(adds >= 4, 'wave 25 should summon escorts');
      hurt(boss, 99999, 10, 1, 'punch'); run(1, () => { p.hp = 100 }); out.finalClear = { enemies: enemies.length, spawnLeft, hazards: hazards.length, stageClear }; ok(stageClear && hazards.length === 0, 'boss death should clear hazards and the stage') }
    // 9. Stage transitions 4 -> 5 -> 6 and 24 -> 25 still advance.
    for (const w of [4, 5, 24]) { goto(w); let g = 0; while ((enemies.length || spawnLeft > 0) && g++ < 6000) { for (const o of enemies) o.hp > 0 && hurt(o, 99999, 10, 1, 'punch'); p.hp = 100; update(1 / 60) } for (let i = 0; i < 120 && wave === w; i++) { p.x = sectorEnd - 5; p.y = F; update(1 / 60) } ok(wave === w + 1, 'stuck after wave ' + w) }
    return { out, fail };
  });
  const hashes = Object.fromEntries(srcs.map(([k, s]) => [k, crypto.createHash('sha256').update(s).digest('hex').slice(0, 12)]));
  if (process.env.BASE_FILE) { const { pg: p2 } = await load(b, path.relative(path.resolve(__dirname, '..'), path.resolve(process.env.BASE_FILE)), false); const s2 = await p2.evaluate(n => n.map(k => [k, String(eval(k))]), HERO_FNS); for (const [k, s] of s2) if (crypto.createHash('sha256').update(s).digest('hex').slice(0, 12) !== hashes[k]) r.fail.push('hero/combat function changed: ' + k) }
  // 10. Final win through the real frame loop, then PLAY AGAIN restarts at wave 1.
  const { pg: pw, errs: e2 } = await load(b, file, true);
  await pw.evaluate(() => { muted = true; enemies = []; pickups = []; spawnLeft = 0; wave = 24; next(); const boss = enemies.find(o => o.boss); hurt(boss, 99999, 10, 1, 'punch') });
  await pw.waitForTimeout(1500);
  const win = await pw.evaluate(() => ({ state, title: document.querySelector('#menu').innerText.split('\n').slice(0, 3).join(' | ') }));
  await pw.click('#start'); await pw.waitForTimeout(400);
  const again = await pw.evaluate(() => ({ state, wave, hp: p.hp, hazards: hazards.length, boss: enemies.some(o => o.boss) }));
  r.out.finalWin = { win, again };
  if (win.state !== 'over' || !/CONQUERED/.test(win.title)) r.fail.push('final win screen missing');
  if (again.state !== 'play' || again.wave !== 1 || again.hp !== 100 || again.hazards || again.boss) r.fail.push('play again should restart at wave 1');
  console.log(JSON.stringify({ ...r.out, heroFnHashes: hashes }, null, 1));
  const all = errs.concat(e2); if (all.length) r.fail.push('page errors: ' + all.join(' | '));
  await b.close();
  if (r.fail.length) { console.log('FAIL\n- ' + r.fail.join('\n- ')); process.exit(1) } else console.log('PASS campaign-mechanics (' + file + ')');
})();

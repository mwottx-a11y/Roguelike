// Runs every rune, modifier, fusion, relic and tome through the sim to catch crashes: node tools/contenttest.mjs
import { Run, TUNE, inGap } from '../src/game.js';
import { RUNES, RELICS, PASSIVES, FUSIONS, DUETS, SPELL_IDS, fusionOf, CHARS, BIOMES, VENUES, FINALE, ENEMIES, MAX_RUNE_LVL } from '../src/data.js';
const spells = Object.keys(RUNES).filter(id => RUNES[id].type === 'spell' && !RUNES[id].duet), mods = Object.keys(RUNES).filter(id => RUNES[id].type === 'mod');
let fails = 0; const dps = {};
const drive = (run, secs) => { const k0 = run.kills; let dmg = 0; const h0 = run.hit.bind(run); run.hit = (e, b, el, o) => { const hp = e.hp; h0(e, b, el, o); dmg += Math.max(0, hp - Math.max(0, e.hp)); }; for (let i = 0; i < secs * 30; i++) { run.pending.length = 0; run.p.hp = Math.max(run.p.hp, 50); run.input.x = Math.sin(i / 50); run.input.z = Math.cos(i / 50); if (i % 90 === 0) run.input.dash = true; if (run.drop >= 100) run.input.drop = true; run.update(1 / 30); if (run.state !== 'play') { run.state = 'play'; } } return dmg / secs; };
const attempt = (label, f) => { try { return f(); } catch (e) { fails++; console.log('FAIL', label, e.stack.split('\n').slice(0, 3).join(' | ')); } };
for (const id of spells) for (const lvl of [1, 3, 5]) attempt(`${id}@${lvl}`, () => {
  const run = new Run({ char: 'cantor' }); run.passives.slot = 3; run.recalc(); run.startStage(2, 'swarm'); run.stage.t = 30;
  for (let i = 0; i < 6; i++) run.wheel[i] = null; run.wheel[0] = { id, lvl }; run.wheelChanged();
  const d = drive(run, 25); if (lvl === 5) dps[id] = Math.round(d);
});
for (const m of mods) for (const sp of ['fireball', 'hound', 'mines', 'rift', 'aegis']) attempt(`${m}+${sp}`, () => {
  const run = new Run({ char: 'cantor' }); run.passives.slot = 3; run.recalc(); run.startStage(1, 'calm'); run.stage.t = 30;
  [m, sp, 'echo', m, 'decoy', 'bolt'].forEach((id, i) => run.wheel[i] = { id, lvl: 5 }); run.wheelChanged(); drive(run, 12);
});
attempt('all relics + tomes', () => {
  for (const ch of CHARS) { const run = new Run({ char: ch.id }); for (const id in PASSIVES) run.passives[id] = PASSIVES[id].max; run.passives.slot = 3; for (const id in RELICS) run.applyChoice({ kind: 'relic', id });
    ['blood', 'meteor', 'coda', 'dynamo', 'staccato', 'thorns'].forEach((id, i) => run.wheel[i] = { id, lvl: 4 }); run.wheelChanged(); run.startStage(3, 'dark'); run.stage.t = 20; drive(run, 30); run.spawnBoss(); drive(run, 15); run.shopOffers(); run.levelChoices(); run.summary(); }
});
attempt('shield blocks', () => { const run = new Run({ char: 'cantor' }); run.shield = 2; const hp = run.p.hp; run.hurt(50); if (run.p.hp !== hp || run.shield !== 1 || run.c.blocks !== 1) throw new Error('shield did not block'); run.p.inv = 0; run.hurt(50); run.p.inv = 0; run.hurt(50); if (run.p.hp >= hp) throw new Error('unshielded hit did no damage'); });
attempt('decoy lures', () => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; const e = run.spawn('slime', 3, 0); run.decoy = { x: 6, z: 0, t: 5, dmg: 1, r: 1, o: {} }; const x0 = e.x; for (let i = 0; i < 20; i++) { run.stage.spawnAcc = -99; run.update(1 / 30); } if (!(e.x > x0)) throw new Error('enemy did not walk toward the decoy'); });
attempt('coda halves the tail', () => { const run = new Run({ char: 'cantor' }); run.passives.slot = 1; run.recalc(); const seen = [0, 0, 0, 0]; ['bolt', 'coda', 'nova', 'thorns'].forEach((id, i) => run.wheel[i] = { id, lvl: 1 }); run.wheelChanged(); const c0 = run.cast.bind(run); run.cast = (id, l, c) => { seen[['bolt', 'coda', 'nova', 'thorns'].indexOf(id)]++; return c0(id, l, c); }; for (let i = 0; i < 40; i++) run.fireStep(); if (!(seen[0] > seen[2] * 1.6 && seen[2] > 0)) throw new Error('coda pattern wrong ' + seen); });
for (const f of FUSIONS) attempt('fusion ' + f.id, () => { const run = new Run({ char: 'cantor' }); run.wheel[0] = { id: f.a, lvl: 5 }; run.wheel[1] = { id: f.b, lvl: 5 }; run.wheelChanged(); const o = run.levelChoices().find(c => c.kind === 'fuse'); if (!o) throw new Error('no fusion offered'); run.applyChoice(o); drive(run, 15); });
// every pair of spells fuses, and every one of the generated duets can be offered, taken and cast
attempt('every pair fuses', () => { let n = 0; for (const a of SPELL_IDS) for (const b of SPELL_IDS) if (a !== b) { const f = fusionOf(a, b); if (!f || !RUNES[f.id] || f !== fusionOf(b, a)) throw new Error('no fusion for ' + a + ' + ' + b); n++; } if (n !== SPELL_IDS.length * (SPELL_IDS.length - 1) || FUSIONS.length + DUETS.length !== n / 2) throw new Error('pair count'); });
const duetDps = [];
for (const f of DUETS) attempt('duet ' + f.id, () => { const run = new Run({ char: 'cantor' }); run.startStage(2, 'swarm'); run.stage.t = 30; run.wheel[0] = { id: f.a, lvl: 5 }; run.wheel[1] = { id: f.b, lvl: 5 }; run.wheel[2] = null; run.wheelChanged(); const o = run.levelChoices().find(c => c.kind === 'fuse'); if (!o || o.id !== f.id) throw new Error('duet not offered'); run.applyChoice(o); if (run.wheel[0].id !== f.id || run.wheel[1]) throw new Error('duet did not merge'); const d = drive(run, 8); duetDps.push([f.name, Math.round(d)]); });
// every biome at an early and a late stage, with its boss; every creature
for (const b of BIOMES) for (const n of [0, 3]) attempt(`biome ${b.id} stage ${n + 1}`, () => { const run = new Run({ char: 'cantor' }); run.passives.slot = 2; run.recalc(); ['fireball', 'nova', 'chain', 'blades', 'thorns'].forEach((id, i) => run.wheel[i] = { id, lvl: 4 }); run.wheelChanged(); run.startStage(n, 'calm', b.id); if (run.stage.biome !== (n === 4 ? FINALE : b)) throw new Error('wrong biome'); run.stage.t = run.stage.dur * 0.75; drive(run, 20); for (const [k] of run.stage.roster) run.spawn(k, run.p.x + 3, run.p.z + 3); drive(run, 6); run.spawnBoss(); drive(run, 14); });
for (const k in ENEMIES) attempt('creature ' + k, () => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; for (let i = 0; i < 4; i++) run.spawn(k, 4 + i, 2); for (let i = 0; i < 300; i++) { run.stage.spawnAcc = -99; run.p.hp = 100; run.update(1 / 30); } });
// once the wheel is full an upgrade to a rune on it is always offered (while one is below MAX); with a slot still
// empty upgrades come only by chance
attempt('upgrades are offered in proportion to how full the wheel is', () => {
  // k of n slots filled: at least one upgrade k/n of the time, two (k-1)/(2n) of the time, never three
  const N = 3000, rows = [];
  for (let extra = 0; extra <= 3; extra++) for (let k = 1; k <= 3 + extra; k++) {
    const run = new Run({ char: 'cantor' }); run.passives.slot = extra; run.recalc(); const n = run.size, ids = ['bolt', 'fireball', 'nova', 'chain', 'blades', 'thorns'];
    for (let i = 0; i < run.wheel.length; i++) run.wheel[i] = i < k ? { id: ids[i], lvl: 1 + (i % 3) } : null; run.wheelChanged();
    let one = 0, two = 0;
    for (let t = 0; t < N; t++) { const ch = run.levelChoices(), up = ch.filter(c => c.kind === 'up');
      if (up.length > 2) throw new Error('three upgrades offered'); if (up.length === 2 && up[0].slot === up[1].slot) throw new Error('the same upgrade twice');
      for (const c of up) if (!run.wheel[c.slot] || run.wheel[c.slot].id !== c.id || run.wheel[c.slot].lvl !== c.lvl || c.lvl >= MAX_RUNE_LVL) throw new Error('bad upgrade offer');
      if (k >= n && !up.length) throw new Error('full wheel, no upgrade among ' + ch.map(c => c.kind + ':' + c.id));
      one += up.length > 0; two += up.length > 1; }
    const p1 = k / n, p2 = (k - 1) / (2 * n); rows.push(`${k}/${n} ${Math.round(one / N * 100)}%,${Math.round(two / N * 1000) / 10}%`);
    if (Math.abs(one / N - p1) > 0.04 || Math.abs(two / N - p2) > 0.04) throw new Error(`${k} of ${n} filled: an upgrade ${(one / N).toFixed(3)} of the time (want ${p1.toFixed(3)}), two ${(two / N).toFixed(3)} (want ${p2.toFixed(3)})`);
  }
  console.log('upgrade offered (at least one, two) by filled/slots: ' + rows.join('  '));
  // only one rune below MAX: never two upgrades, whatever the wheel
  { const run = new Run({ char: 'cantor' }); run.passives.slot = 1; run.recalc(); ['bolt', 'nova', 'thorns'].forEach((id, i) => run.wheel[i] = { id, lvl: i ? MAX_RUNE_LVL : 2 }); run.wheel[3] = null; run.wheelChanged();
    for (let t = 0; t < 400; t++) { const up = run.levelChoices().filter(c => c.kind === 'up'); if (up.length > 1 || (up[0] && up[0].id !== 'bolt')) throw new Error('offered an upgrade to a MAX rune'); } }
  // a full wheel always has a choice that costs no slot: an upgrade, or with everything at MAX a tome
  for (let t = 0; t < 600; t++) { const run = new Run({ char: CHARS[t % CHARS.length].id }); run.passives.slot = t % 4; run.recalc(); const ids = Object.keys(RUNES).filter(id => !RUNES[id].fusion); run.unlocked = ids; const maxed = t % 3 === 0;
    for (let i = 0; i < run.size; i++) run.wheel[i] = { id: ids[(Math.random() * ids.length) | 0], lvl: maxed ? MAX_RUNE_LVL : 1 + ((Math.random() * 5) | 0) }; run.wheelChanged();
    const ch = run.levelChoices(), low = run.wheel.some((w, i) => i < run.size && w.lvl < MAX_RUNE_LVL);
    if (low && !ch.some(c => c.kind === 'up')) throw new Error('full wheel with a rune below MAX, no upgrade');
    if (!low && !ch.some(c => c.kind === 'passive')) throw new Error('full wheel at MAX: nothing but replacements among ' + ch.map(c => c.kind + ':' + c.id));
    if (ch.length > run.s.choices || new Set(ch.map(c => c.kind + c.id + (c.slot ?? ''))).size !== ch.length) throw new Error('too many or duplicate choices'); }
});
attempt('routes vary', () => { const first = new Set(); for (let t = 0; t < 300; t++) { const run = new Run({ char: 'cantor' }), seen = [run.stage.biome.id]; first.add(seen[0]); for (let n = 1; n <= 5; n++) { const opt = run.nextStageOptions(); if (opt.length !== 2 || (n < 4 && opt[0].biome === opt[1].biome)) throw new Error('no choice of biome before stage ' + (n + 1)); run.startStage(n, opt[t & 1].id, opt[t & 1].biome.id); seen.push(run.stage.biome.id); } if (new Set(seen.slice(0, 4)).size !== 4 || seen[4] !== FINALE.id || seen.slice(0, 4).includes(FINALE.id)) throw new Error('route ' + seen); } if (first.size !== VENUES.length) throw new Error('only ' + first.size + ' opening biomes'); });
// ---- bosses: every one shows its signature on stages 1, 2 and 4, turns to it at half health, and the attack is real
for (const b of BIOMES) for (const n of b.final ? [4] : [0, 1, 3]) attempt(`boss ${b.id} stage ${n + 1}`, () => {
  const run = new Run({ char: 'cantor' }); run.startStage(n, 'calm', b.id); run.spawnBoss(); const e = run.stage.boss; e.hp = e.maxHp = 1e12;
  if (!e.seq.includes(b.sig)) throw new Error('signature ' + b.sig + ' not in the move list ' + e.seq);
  // a hurt counts only if the signature itself dealt it: its marked ground or wave, a shot it fired, or (for the three
  // where the body is the weapon) the boss landing on you. Anything else in the arena at the time does not.
  const seen = new Set(); let hurts = 0, made = 0; const body = ['hops', 'rink', 'dive'].includes(b.sig);
  run.hurt = (d, by) => { if (by && ((typeof by.by === 'string' && by.by.includes(b.sigName)) || by._sig || (body && by === e && e.mode === b.sig))) hurts++; run.p.inv = 0; };
  const eb0 = run.ebullet.bind(run); run.ebullet = (...a) => { const k = run.bullets.length; eb0(...a); if (run.bullets.length > k && e.mode === b.sig) run.bullets[run.bullets.length - 1]._sig = 1; };
  for (let i = 0; i < 30 * 70; i++) {
    if (i === 30 * 45) e.hp = e.maxHp * 0.4;
    run.pending.length = 0; run.stage.spawnAcc = -99; run.input.x = run.input.z = 0; const z0 = run.zones.length + run.bullets.length; run.update(1 / 30); if (run.state !== 'play') throw new Error('state ' + run.state);
    seen.add(e.mode); if (e.mode === b.sig && run.zones.length + run.bullets.length > z0) made++;
    if (!Number.isFinite(e.x + e.z + run.p.x + run.p.z)) throw new Error('NaN position in ' + e.mode);
  }
  if (!seen.has(b.sig)) throw new Error('never used ' + b.sig + ' (saw ' + [...seen] + ')');
  if (!e.raged) throw new Error('did not enrage at half health');
  if (!made) throw new Error(b.sig + ' made no hazard');
  if (!hurts) throw new Error(b.sig + ' never touched a player standing still');
  if (e.under) { for (let i = 0; i < 200 && e.under; i++) run.update(1 / 30); if (e.under) throw new Error('stuck underground'); }
});
attempt('a lane hits what is on it', () => {
  const at = (x, z, o = {}) => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; run.stage.spawnAcc = -1e9; run.p.x = x; run.p.z = z; run.p.inv = o.inv || 0; const hp = run.p.hp; run.zones.push({ type: 'hazard', enemy: true, x: 0, z: 0, r: 0, line: { a: 0, len: 10, w: 2 }, t: 0, dur: 0.1, dmg: 10 }); for (let i = 0; i < 6; i++) run.update(1 / 30); return run.p.hp < hp; };
  if (!at(5, 0.9) || !at(0.2, 0) || !at(9.9, -0.8)) throw new Error('missed a player on the lane');
  if (at(5, 1.4) || at(-0.6, 0) || at(10.6, 0) || at(5, 0, { inv: 1 })) throw new Error('hit a player off the lane (or one mid-dash)');
});
attempt('a wave hits once, spares the gap and a dash', () => {
  const go = o => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; run.stage.spawnAcc = -1e9; run.p.x = 5; run.p.z = 0; let n = 0; run.hurt = () => { n++; }; run.zones.push({ type: 'wave', enemy: true, x: 0, z: 0, r: 1, v: 5, R: 12, gap: o.gap, t: 0, dur: 11 / 5, dmg: 10 }); for (let i = 0; i < 90; i++) { run.stage.spawnAcc = -1e9; if (o.inv) run.p.inv = 1; run.update(1 / 30); } if (run.zones.length) throw new Error('wave never ended'); return n; };
  if (go({}) !== 1) throw new Error('a wave should hit exactly once: ' + go({}));
  if (go({ gap: { a: 0.2, h: 0.5 } }) !== 0) throw new Error('hit in the gap');
  if (go({ gap: { a: Math.PI, h: 0.5 } }) !== 1) throw new Error('gap on the far side should not help');
  if (go({ inv: 1 }) !== 0) throw new Error('hit through a dash');
  if (!inGap({ a: 3.1, h: 0.3 }, -3.1) || inGap({ a: 0, h: 0.3 }, 0.4) || inGap(null, 0)) throw new Error('inGap');
});
// ---- the end screen can say what ended the run
attempt('cause of death is named', () => {
  const die = f => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; run.stage.spawnAcc = -1e9; run.p.hp = 1; f(run); for (let i = 0; i < 90 && run.state !== 'dead'; i++) { run.stage.spawnAcc = -1e9; run.update(1 / 30); } if (run.state !== 'dead') throw new Error('survived'); return run.summary().killer; };
  const a = die(run => { run.spawn('skel', run.p.x + 0.3, run.p.z); }); if (a !== 'SKELETON') throw new Error('contact: ' + a);
  const b = die(run => { run.zones.push({ type: 'hazard', enemy: true, x: run.p.x, z: run.p.z, r: 2, t: 0, dur: 0.1, dmg: 50, by: 'LAVA VENTS' }); }); if (b !== 'LAVA VENTS') throw new Error('zone: ' + b);
  const c = die(run => { const e = run.spawn('eye', run.p.x + 30, run.p.z); run.actor = e; run.ebullet(run.p.x + 0.5, run.p.z, Math.PI, 4, 50); run.actor = null; }); if (c !== 'WATCHER') throw new Error('bullet: ' + c);
  const d = die(run => { run.startStage(2, 'calm', 'reef'); run.enemies.length = 0; run.spawnBoss(); const e = run.stage.boss; e.mode = 'tide'; e.x = run.p.x + 30; run.zones.push({ type: 'wave', enemy: true, x: run.p.x - 1, z: run.p.z, r: 0.2, v: 5, R: 6, t: 0, dur: 1.2, dmg: 500, by: e.name + "'S RIPTIDE" }); run.p.hp = 1; }); if (d !== "TIDE MOTHER'S RIPTIDE") throw new Error('boss: ' + d);
});
// ---- playing in time
attempt('the pulse follows the wheel', () => {
  for (const slots of [3, 4, 5, 6]) { const run = new Run({ char: 'cantor' }); run.passives.slot = slots - 3; run.recalc(); run.enemies.length = 0; if (run.size !== slots) throw new Error('size'); let hits = 0, steps = 0, s0 = run.step;
    for (let i = 0; i < 120 * 12; i++) { run.stage.spawnAcc = -1e9; run.update(1 / 120); if (run.step !== s0) { const fired = s0; s0 = run.step; steps++; const b = run.beatOff(), on = Math.abs(b.off) < 0.012, want = slots < 6 || fired % 3 === 0; if (on !== want) throw new Error(`${slots} slots, slot ${fired}: off ${b.off.toFixed(3)}`); hits += on; if (!(b.win > 0.04 && b.win <= TUNE.beatWin)) throw new Error('window ' + b.win); } }
    if (!steps || !hits) throw new Error('no steps'); }
});
attempt('a dash on the beat is rewarded, one off it is not', () => {
  const run = new Run({ char: 'cantor' }); run.enemies.length = 0; const e = run.spawn('slime', 1, 0); e.hp = e.maxHp = 1e6;
  const wait = on => { let s0 = run.step, g = 0; while (g++ < 2000) { run.stage.spawnAcc = -1e9; run.update(1 / 120); if (on ? run.step !== s0 : Math.abs(Math.abs(run.beatOff().off) - run.beatOff().len / 2) < 0.02) return; s0 = run.step; } throw new Error('no beat'); };
  wait(true); run.p.dashN = 1; run.p.dashT = 0; run.input.dash = true; const hp = e.hp; run.update(1 / 120);
  if (run.c.onBeat !== 1 || run.groove !== 1 || !(e.hp < hp) || !run.call || run.call.text !== 'ON BEAT') throw new Error('on-beat dash not rewarded: ' + JSON.stringify([run.c.onBeat, run.groove, run.call]));
  if (!(run.p.dashCd < run.dashMax() * 0.65)) throw new Error('no recharge refund');
  for (let i = 0; i < 60; i++) run.update(1 / 120); wait(false); run.p.dashN = 1; run.p.dashT = 0; run.input.dash = true; run.update(1 / 120);
  if (run.c.onBeat !== 1 || run.c.dashes !== 2 || run.groove !== 1) throw new Error('off-beat dash was rewarded');
  const d0 = run.dyn; if (!(Math.abs(d0 - (1 + TUNE.grooveDmg)) < 1e-9)) throw new Error('groove damage ' + d0);
  run.p.inv = 0; run.hurt(5); if (run.groove !== 0) throw new Error('a hit should halve groove');
  run.groove = 3; run.grooveT = 0.05; for (let i = 0; i < 20; i++) run.update(1 / 120); if (run.groove !== 2) throw new Error('groove should fade a level');
});
// ---- the beat grid finds a player who is consistently late (a device that hides its audio delay)
attempt('the beat window follows a late player, and ignores a random one', () => {
  const play = (late, n, rand, wild = 0) => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; let hits = 0, last = 0;
    for (let k = -wild; k < n; k++) { let s0 = run.step, g = 0, wait = rand || k < 0 ? Math.random() * 0.42 : late; while (g++ < 4000) { run.stage.spawnAcc = -1e9; run.p.hp = run.s.maxHp; run.update(1 / 240); if (run.step !== s0) break; } while (wait > 0) { run.stage.spawnAcc = -1e9; run.update(1 / 240); wait -= 1 / 240; }
      run.p.dashN = 1; run.p.dashT = 0; run.p.dashCd = 0; const b0 = run.c.onBeat; run.input.dash = true; run.update(1 / 240); if (k >= n - 10) hits += run.c.onBeat - b0; for (let i = 0; i < 80; i++) run.update(1 / 240); }
    return { hits, bias: run.bias }; };
  const a = play(0.13, 40); if (a.hits < 9 || Math.abs(a.bias - 0.13) > 0.03) throw new Error('did not learn a 130 ms lag: ' + JSON.stringify(a));
  const b = play(0.02, 12); if (b.hits < 10) throw new Error('an on-time player lost the beat: ' + JSON.stringify(b));
  const drift = []; for (let t = 0; t < 40; t++) drift.push(Math.abs(play(0, 60, true).bias)); drift.sort((x, y) => x - y); if (drift[39] > 0.05 || drift[20] > 0.01) throw new Error(`random dashing dragged the grid: median ${drift[20].toFixed(3)}, worst ${drift[39].toFixed(3)} of 40 sessions`);
  const c = play(0.13, 40, false, 20); if (c.hits < 9 || Math.abs(c.bias - 0.13) > 0.03) throw new Error('a late player who dodged at random first was not found: ' + JSON.stringify(c));
});
// ---- damage is credited to what dealt it
attempt('damage shares add up', () => {
  const run = new Run({ char: 'cantor' }); run.passives.slot = 2; run.recalc(); run.startStage(2, 'swarm'); run.stage.t = 30; ['fireball', 'chain', 'amp', 'plague', 'hex'].forEach((id, i) => run.wheel[i] = { id, lvl: 4 }); run.wheelChanged();
  const per = drive(run, 30), tot = Object.values(run.dmgBy).reduce((a, b) => a + b, 0), sh = run.dmgShare();
  if (tot > per * 30 * 1.001 || tot < per * 30 * 0.95) throw new Error(`tally ${tot} vs dealt ${per * 30}`);   // (drive() counts a reaction's splash on its own target twice, so it reads a little high)
  for (const id of ['fireball', 'chain', 'plague', 'hex']) if (!(sh.by[id] > 0.01)) throw new Error('no share for ' + id + ' ' + JSON.stringify(sh.by));
  if (sh.by.amp || !(sh.by._burn > 0) || Math.abs(Object.values(sh.by).reduce((a, b) => a + b, 0) - 1) > 1e-6 || !sh.stage) throw new Error('shares ' + JSON.stringify(sh.by));
  if ((sh.by._other || 0) > 0.05) throw new Error('too much damage has no source: ' + sh.by._other);
});
// ---- a run saved at the shop comes back the same
attempt('checkpoint round trip', () => {
  for (let t = 0; t < 40; t++) {
    const run = new Run({ char: CHARS[t % CHARS.length].id, volume: t % 3 }); run.passives.slot = t % 4; run.passives.might = 2; run.recalc();
    for (const id of Object.keys(RELICS).slice(t % 7, t % 7 + 4)) run.applyChoice({ kind: 'relic', id });
    ['fireball', 'chain', 'amp'].forEach((id, i) => run.wheel[i] = { id, lvl: 1 + (t + i) % 5 }); if (t % 5 === 0) { run.wheel[0] = { id: FUSIONS[t % FUSIONS.length].id, lvl: 5, fused: true }; run.fusedIds.push(run.wheel[0].id); } run.wheelChanged();
    const n = t % 5; for (let k = 1; k <= n; k++) { const o = run.nextStageOptions()[0]; run.startStage(k, o.id, o.biome.id); }
    drive(run, 3); run.gold = 123 + t; run.level = 9; run.xp = 4.5; run.kills = 777; run.p.hp = Math.min(run.s.maxHp, 61); run.state = 'shop';
    const a = run.snapshot(), wire = JSON.parse(JSON.stringify(a));
    if (!Run.valid(wire)) throw new Error('snapshot not valid');
    const back = new Run({ char: wire.char, volume: wire.volume }); back.restore(wire); const b = back.snapshot();
    if (JSON.stringify(a) !== JSON.stringify(b)) { const k = Object.keys(a).find(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])); throw new Error(`differs at ${k}: ${JSON.stringify(a[k])} vs ${JSON.stringify(b[k])}`); }
    if (back.state !== 'shop' || back.size !== run.size || back.s.maxHp !== run.s.maxHp || back.s.dmg !== run.s.dmg || back.stage.n !== n || back.stage.biome !== run.stage.biome) throw new Error('restored run differs');
    const opt = back.nextStageOptions(); back.shopOffers(); back.startStage(n + 1, opt[1].id, opt[1].biome.id); if (n < 3 && back.visited.filter(id => id === back.stage.biome.id).length !== 1) throw new Error('route broken after restore: ' + back.visited); drive(back, 4);
  }
  for (const bad of [null, {}, { v: 2 }, { ...new Run({ char: 'cantor' }).snapshot(), relics: ['nope'] }, { ...new Run({ char: 'cantor' }).snapshot(), biome: 'moon' }, { ...new Run({ char: 'cantor' }).snapshot(), wheel: [{ id: 'gone', lvl: 1 }] }]) if (Run.valid(bad)) throw new Error('accepted a bad checkpoint');
});
// ---- regressions from the independent review of the boss and beat round
attempt('a charge only ever follows its own aim', () => {
  for (const b of BIOMES) for (const n of b.final ? [4] : [0, 1, 3]) { if (!b.seq.includes('aim')) continue;
    for (let t = 0; t < 6; t++) { const run = new Run({ char: 'cantor' }); run.startStage(n, 'calm', b.id); run.spawnBoss(); const e = run.stage.boss; e.hp = e.maxHp = 1e12; run.hurt = () => {}; let prev = e.mode, cut = false, charges = 0;
      for (let i = 0; i < 30 * 50; i++) { run.pending.length = 0; run.stage.spawnAcc = -99; run.input.x = Math.sin(i / 40); run.input.z = Math.cos(i / 55); run.update(1 / 30);
        if (!cut && e.mode === 'aim' && e.mt > 0.1 + t * 0.1) { cut = true; e.hp = e.maxHp * 0.4; }                // enraged part-way through taking aim
        if (e.mode !== prev) { if (e.mode === 'dash') { charges++; if (prev !== 'aim') throw new Error(`${b.id} stage ${n + 1}: charged straight out of ${prev}`); } prev = e.mode; }
        if (!Number.isFinite(e.x + e.z) || ((e.mode === 'dash' || e.mode === 'rink') && !Number.isFinite(e.ca))) throw new Error(`${b.id}: boss position ${e.x},${e.z} angle ${e.ca} in ${e.mode}`);
        const ar = run.stage.arena; if (ar && Math.hypot(e.x - ar.x, e.z - ar.z) > ar.r + 0.01 && e.mode !== 'jump') throw new Error(`${b.id}: boss left the arena in ${e.mode}`); }
      if (!cut || !e.raged || !charges) throw new Error(`${b.id} stage ${n + 1}: never aimed, enraged and charged again (${cut}, ${e.raged}, ${charges})`); } }
});
attempt('ice wake still charges after a charge that ended on the wall', () => {
  for (const n of [1, 3]) { const run = new Run({ char: 'cantor' }); run.startStage(n, 'calm', 'vault'); run.spawnBoss(); const e = run.stage.boss, ar = run.stage.arena; e.hp = e.maxHp = 1e12; run.hurt = () => {}; let prev = e.mode, shots = 0, wakes = 0, t0 = 0;
    const eb0 = run.ebullet.bind(run); run.ebullet = (...a) => { if (e.mode === 'rink') shots++; eb0(...a); };
    for (let i = 0; i < 30 * 40; i++) { run.pending.length = 0; run.stage.spawnAcc = -99; run.input.x = run.input.z = 0; run.update(1 / 30);
      if (e.mode !== prev) { if (prev === 'rink') { if (!shots || i - t0 < 18) throw new Error(`stage ${n + 1}: ice wake ended after ${((i - t0) / 30).toFixed(2)} s (${shots} shots): it never took aim`); wakes++; }
        if (e.mode === 'rink') { shots = 0; t0 = i; e.x = ar.x + ar.r * 1.02; e.z = ar.z; }                              // it begins from just past the wall, as a charge leaves it
        prev = e.mode; } }
    if (wakes < 2) throw new Error('too few ice wakes: ' + wakes); }
});
attempt('a stun cannot strand a boss in the air or under the sand', () => {
  for (const [id, sig] of [['dunes', 'dive'], ['crypt', 'hops'], ['foundry', 'jump']]) { const run = new Run({ char: 'cantor' }); run.startStage(1, 'calm', id); run.spawnBoss(); const e = run.stage.boss; e.hp = e.maxHp = 1e12; run.hurt = () => {}; let tried = 0, away = 0;
    for (let i = 0; i < 30 * 60; i++) { run.pending.length = 0; run.stage.spawnAcc = -99; run.input.x = run.input.z = 0; if (e.under || e.y > 0) { e.stun = 3; tried++; away++; } else away = 0; run.update(1 / 30);
      if (away > 30 * 4) throw new Error(`${id}: ${sig} left the boss ${e.under ? 'underground' : 'in the air'} for 4 s`); }
    if (!tried) throw new Error(id + ': the boss never left the ground'); }
});
attempt('burn and poison are credited separately', () => {
  const run = new Run({ char: 'cantor' }); run.enemies.length = 0; for (let i = 0; i < 6; i++) run.wheel[i] = null; run.wheelChanged(); const e = run.spawn('slime', 9, 0); e.hp = e.maxHp = 1e6; e.spd = 0;
  for (let i = 0; i < 90; i++) { run.stage.spawnAcc = -1e9; e.burn = 10; e.burnT = 2; e.psn = 4; e.psnT = 2; run.update(1 / 30); }
  const f = run.dmgBy._burn || 0, q = run.dmgBy._psn || 0, all = Object.values(run.dmgBy).reduce((a, b) => a + b, 0); if (!(f > 0 && q > 0) || Math.abs(q / f - 0.4) > 0.02 || Math.abs(all - (1e6 - e.hp)) > 0.5) throw new Error(`burn ${f}, poison ${q}, tallied ${all}, lost ${1e6 - e.hp}`);
});
attempt('the heard pulse allows for the audio delay', () => {
  for (const L of [0.05, 0.15, 0.3]) for (const slots of [4, 6]) for (const drop of [0, 1]) {
    const run = new Run({ char: 'cantor' }); run.passives.slot = slots - 3; run.recalc(); run.enemies.length = 0; run.audio = Object.create(run.audio); run.audio.lag = () => L;
    let s0 = run.step, checked = 0; const due = [];
    for (let i = 0; i < 240 * 10; i++) { run.stage.spawnAcc = -1e9; if (drop) run.dropT = 9; run.p.hp = run.s.maxHp; run.update(1 / 240); const t = (i + 1) / 240;
      if (run.step !== s0) { const fired = s0; s0 = run.step; if (drop || slots < 6 || fired % 3 === 0) due.push(t + L); }          // this step is heard L seconds from now
      while (due.length && due[0] <= t + 1e-9) { due.shift(); if (i < 480) continue; const b = run.beatOff(); if (Math.abs(b.off) > 0.015 || !(b.until >= 0 && b.until <= b.len + 1e-9)) throw new Error(`delay ${L}, ${slots} slots${drop ? ', DROP' : ''}: ${b.off.toFixed(3)} s off when the beat sounds (pulse ${b.len.toFixed(3)})`); checked++; } }
    if (checked < 5) throw new Error('nothing checked'); }
});
attempt('a dash after the stage is won is not judged', () => {
  const run = new Run({ char: 'cantor' }); run.enemies.length = 0; let s0 = run.step, g = 0; while (run.step === s0 && g++ < 2000) { run.stage.spawnAcc = -1e9; run.update(1 / 120); }
  run.state = 'clear'; run.p.dashN = 1; run.p.dashT = 0; run.input.dash = true; run.update(1 / 120);
  if (run.c.onBeat || run.c.dashes || run.call || run.groove) throw new Error('judged: ' + JSON.stringify([run.c.onBeat, run.c.dashes, run.call, run.groove]));
});
attempt('checkpoints restore() cannot load are refused', () => {
  const ok = () => JSON.parse(JSON.stringify(new Run({ char: 'cantor' }).snapshot())), cut = k => { const d = ok(); delete d[k]; return d; };
  if (!Run.valid(ok())) throw new Error('a fresh snapshot is not valid');
  const bad = { 'no fusedIds': cut('fusedIds'), 'no passives': cut('passives'), 'no counters': cut('c'), 'no route': cut('route'), 'stage a million': { ...ok(), n: 1e6 }, 'half a stage': { ...ok(), n: 2.5 }, 'empty route': { ...ok(), route: [] }, 'route repeats': { ...ok(), route: ok().route.map((id, i, r) => r[0]) },
    'gold is text': { ...ok(), gold: 'x' }, 'hp is null': { ...ok(), hp: null }, 'volume 99': { ...ok(), volume: 99 }, 'nine hundred slots': { ...ok(), passives: { slot: 900 } }, 'unknown fusion': { ...ok(), fusedIds: ['nope'] }, 'finale too early': { ...ok(), biome: FINALE.id }, 'wheel is text': { ...ok(), wheel: 'x' } };
  for (const k in bad) { if (Run.valid(bad[k])) throw new Error('accepted: ' + k); }
  for (const k in bad) { let threw = false; try { new Run({ char: 'cantor' }).restore(bad[k]); } catch (e) { threw = true; } void threw; }   // (restore may throw on these; valid() is what keeps them out)
});
// ---- regressions from the independent review of the music-form and content rounds
attempt('a long run keeps touring every venue', () => {
  for (let t = 0; t < 60; t++) { const run = new Run({ char: 'cantor' }); const seen = [run.stage.biome.id];
    for (let n = 1; n <= 44; n++) { const opt = run.nextStageOptions(); if (opt.length !== 2 || !opt[0].biome || !opt[1].biome) throw new Error('options'); if (n !== 4 && (opt[0].biome === opt[1].biome || opt.some(o => o.biome === run.stage.biome))) throw new Error(`stage ${n + 1}: offered ${opt.map(o => o.biome.id)} from ${run.stage.biome.id}`);
      const o = opt[t % 3 === 2 ? (Math.random() * 2) | 0 : t % 3]; run.startStage(n, o.id, o.biome.id); if (n !== 4) seen.push(run.stage.biome.id); if (run.visited.length > VENUES.length || new Set(run.visited).size !== run.visited.length) throw new Error('visited ' + run.visited); }
    const tail = new Set(seen.slice(-24)).size; if (tail < (t % 3 === 0 ? VENUES.length : 6)) throw new Error(`policy ${t % 3}: only ${tail} biomes in the last 24 stages (${seen.slice(-24)})`); }
});
attempt('a hex duet keeps its full blast', () => {
  const blast = (ids) => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; run.stage.spawnAcc = -1e9; for (let i = 0; i < 6; i++) run.wheel[i] = null; ids.forEach((id, i) => run.wheel[i] = { id, lvl: 5 }); run.wheelChanged(); let o = null; if (ids.length === 2) { o = run.levelChoices().find(c => c.kind === 'fuse'); run.applyChoice(o); }
    const e = run.spawn('slime', 2, 0); e.hp = e.maxHp = 1e7; e.spd = 0; let first = 0, low = Infinity; for (let i = 0; i < 240; i++) { run.stage.spawnAcc = -1e9; run.update(1 / 60); if (e.hexT > 0) { first = first || e.hexDmg; low = Math.min(low, e.hexDmg); } } if (!first) throw new Error('never hexed by ' + ids); return { first, low, id: o && o.id }; };
  for (const pair of [['bolt', 'hex'], ['hex', 'siphon'], ['fireball', 'hex']]) { const b = blast(pair); if (b.low < b.first * 0.999) throw new Error(`${b.id}: blast fell from ${b.first.toFixed(1)} to ${b.low.toFixed(1)}`); }
});
attempt('a card still does what it says after the wheel is rearranged', () => {
  { const run = new Run({ char: 'cantor' }); run.passives.slot = 1; run.recalc(); ['bolt', 'nova', 'bolt', 'chain'].forEach((id, i) => run.wheel[i] = { id, lvl: [1, 5, 4, 2][i] }); run.wheelChanged();
    run.swap(0, 2); run.applyChoice({ kind: 'up', id: 'bolt', slot: 2, lvl: 4 }); const got = run.wheel.filter(Boolean).map(w => w.id + w.lvl).join(); if (got !== 'bolt5,nova5,bolt1,chain2') throw new Error('upgrade went to ' + got); }
  { const run = new Run({ char: 'cantor' }); run.passives.slot = 1; run.recalc(); ['fireball', 'chain', 'bolt', 'nova'].forEach((id, i) => run.wheel[i] = { id, lvl: i < 2 ? 5 : 2 }); run.wheelChanged(); const o = run.levelChoices().find(c => c.kind === 'fuse'); if (!o) throw new Error('no fusion card');
    run.swap(1, 3); run.applyChoice(o); if (run.c.fusions !== 1 || !run.wheel.some(w => w && w.id === o.id) || run.wheel.filter(Boolean).length !== 3) throw new Error('fusion lost after a swap: ' + run.wheel.map(w => w && w.id)); }
});
attempt('held-back creatures still arrive', () => {
  for (const b of VENUES) for (const n of [0, 1, 2]) for (let t = 0; t < 8; t++) { const run = new Run({ char: 'cantor' }); run.startStage(n, 'calm', b.id);
    for (const [k, at] of run.stage.roster) { const heavy = ENEMIES[k].xp >= 5; if (at > 1 && !(n === 0 && heavy)) throw new Error(`${b.id} stage ${n + 1}: ${k} due at ${at.toFixed(2)}, never`); if (!(at >= 0)) throw new Error('threshold ' + at); } }
});
attempt('bulwark forges shields beside aegis', () => {
  const forged = ids => { const run = new Run({ char: 'cantor' }); run.enemies.length = 0; for (let i = 0; i < 6; i++) run.wheel[i] = null; ids.forEach((id, i) => run.wheel[i] = { id, lvl: 5 }); run.wheelChanged(); if (ids.length === 2) run.applyChoice(run.levelChoices().find(c => c.kind === 'fuse'));
    let own = 0, extra = 0, a0 = run.aegisAt, b0 = run.bulwarkAt; for (let i = 0; i < 30 * 120; i++) { run.stage.spawnAcc = -1e9; run.stage.t = 0; run.p.hp = run.s.maxHp; run.update(1 / 30); if (run.aegisAt !== a0) { a0 = run.aegisAt; own++; } if (run.bulwarkAt !== b0) { b0 = run.bulwarkAt; extra++; } run.shield = 0; } return { own, extra }; };
  const solo = forged(['aegis']), one = forged(['bolt', 'aegis']), two = forged(['chakram', 'aegis']);
  if (solo.extra || !solo.own || !one.own || !one.extra || !two.own || !(two.extra > one.extra)) throw new Error('shields forged (aegis, bulwark): alone ' + JSON.stringify(solo) + ', one steel ' + JSON.stringify(one) + ', two steel ' + JSON.stringify(two));
});
duetDps.sort((a, b) => b[1] - a[1]); console.log(`duets: ${duetDps.length} cast; damage/sec strongest ${duetDps.slice(0, 3).map(d => d.join(' ')).join(', ')}; median ${duetDps[duetDps.length >> 1].join(' ')}; weakest ${duetDps.slice(-3).map(d => d.join(' ')).join(', ')}`);
console.log('lvl-5 solo damage/sec (stage 3 swarm):', Object.entries(dps).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(fails ? `${fails} FAILURES` : 'all content ran clean');
process.exit(fails ? 1 : 0);

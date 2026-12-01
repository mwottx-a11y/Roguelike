// blend.js, mixer.js and audio.js: the allocator's rules, the DJ's transitions, and the whole engine driven
// step by step on the fake AudioContext (budgets, clean scheduling, the hold loop).
import { FakeAudioContext, lintSources, lintEnvelopes, lintSchedule, lintGraph, maxInWindow, liveAt, valueAt } from '../fakectx.mjs';
import { Song, genreMix, accentLevels, accentMul } from '../../src/music.js';
import { GENRES } from '../../src/genres/index.js';
import { seats, allocate, layersOf, renderBar, HYBRIDS, ALL_STYLES, mixForStyle, tempoOf } from '../../src/blend.js';
import { Mixer, conduct, tierOf, DROP_HOLD } from '../../src/mixer.js';
import { Audio, RUNE_VOICE, FUSION_VOICE, MOD_HIT } from '../../src/audio.js';
import { PATCH, LOUD } from '../../src/synth.js';
import { RUNES } from '../../src/data.js';
import { Run, STEP_Q } from '../../src/game.js';

const IDS = Object.keys(GENRES), METERS = [[3, 4], [4, 4], [5, 4], [6, 8]];
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const table = (mix, prev, first) => allocate(seats(mix, prev), prev, { first });
const pairs = []; for (let i = 0; i < IDS.length; i++) for (let j = i + 1; j < IDS.length; j++) pairs.push([IDS[i], IDS[j]]);

export default async function (t) {
  t.section('hybrids: 28 rows, one per pair, unique short names, valid pins and devices');
  t.eq(Object.keys(HYBRIDS).length, 28, 'hybrid rows');
  const names = new Set();
  for (const [a, b] of pairs) {
    const row = HYBRIDS[[a, b].sort().join('+')]; if (!t.ok(!!row, `row for ${a}+${b}`)) continue;
    names.add(row.name); t.ok(row.name.length <= 24, `name length ${row.name}`);
    for (const part in row.pin) t.ok(row.pin[part] === a || row.pin[part] === b, `${row.name}: pin ${part} is one of the pair`);
    t.ok(!(row.pin.kit === 'latin'), `${row.name}: latin kit is never pinned`);
  }
  t.eq(names.size, 28, 'unique hybrid names'); t.eq(ALL_STYLES.length, 36, 'collection size');
  for (const s of ALL_STYLES) { const T = table(genreMix(mixForStyle(s.id)), null); t.ok(T.style.id === s.id, `mixForStyle(${s.id}) gives ${T.style.id}`); }

  t.section('allocator: one kit, one bass, equal-power layers, thresholds, no flapping');
  let flaps = 0, ladders = 0;
  for (const [a, b] of pairs) for (const [x, y] of [[a, b], [b, a]]) {
    let prev = null, changes = 0, last = null;
    for (let s = 0; s <= 100; s += 2) {                               // y rises from 0% to 100% against x
      const T = table([[x, 100 - s], [y, s]].filter(m => m[1] > 0).sort((p, q) => q[1] - p[1]), prev);
      t.ok(T.seats.includes(T.own.kit) && T.seats.includes(T.own.bass) && T.seats.includes(T.own.color), `${x}/${y} ${s}%: owners are seated`);
      for (const part of ['tops', 'comp']) { let sq = 0; for (const g in T.lvl[part]) sq += T.lvl[part][g] ** 2; t.near(sq, 1, 1e-9, `${x}/${y} ${s}%: ${part} power`); }
      for (const g of T.seats) if (g === 'latin' && T.seats.length > 1 && T.share.latin < 0.45) t.ok(T.own.kit !== 'latin' && (T.own.bass !== 'latin' || (T.hybrid && HYBRIDS[T.hybrid].pin.bass === 'latin')), `${x}/${y} ${s}%: latin owns no rhythm section below half (unless a hybrid pins its bass)`);
      t.eq(T.lead.length, 4, 'lead table');
      const sig = T.own.kit + T.own.bass; if (last && sig !== last) changes++; last = sig; prev = T;
    }
    ladders += changes;
    // +-4% noise around every share: an exclusive stem must not change hands more than once
    for (let s = 10; s <= 90; s += 10) {
      let p = null, n = 0, l = null;
      for (const d of [0, 4, -4, 4, -4, 0, 4, -4]) { const T = table([[x, 100 - s - d], [y, s + d]].sort((u, v) => v[1] - u[1]), p); const g = T.own.kit + '/' + T.own.bass; if (l && g !== l) n++; l = g; p = T; }
      if (n > 1) flaps++;
    }
  }
  t.eq(flaps, 0, 'stems that flap under +-4% share noise'); t.report('rhythm-section handovers per 0-100% sweep (mean)', ladders / 56);
  for (const g of IDS) { const T = table([[g, 5], [IDS[(IDS.indexOf(g) + 1) % 8], 3], [IDS[(IDS.indexOf(g) + 3) % 8], 2]], null); const guest = T.seats[2]; t.ok(T.own.kit !== guest && T.own.bass !== guest && !(guest in T.lvl.comp), `${g}: the guest holds no kit, bass or chords`); }

  t.section('mixed bars are legal: one bass at a time, a kit on the one, nothing past the bar, small clash rate');
  const combos = [...IDS.map(g => [[g, 1]]), ...pairs.map(p => [[p[0], 5], [p[1], 5]]), ...pairs.map(p => [[p[0], 7], [p[1], 3]]), ...pairs.filter((_, i) => i % 3 === 0).map((p, i) => [[p[0], 5], [p[1], 3], [IDS[(i * 5 + 2) % 8], 2]].filter((m, k, a) => a.findIndex(q => q[0] === m[0]) === k))];
  let clash = 0, longs = 0, diff = 0;
  for (const mix of combos) for (const [beats, unit] of METERS) for (const seed of [3, 11]) {
    const song = new Song(seed * 7919, mix), T = table(mix.slice().sort((p, q) => q[1] - p[1]), null), tag = T.style.id + ' ' + beats + '/' + unit;
    for (let idx = 0; idx < 16; idx += 3) {
      const bar = renderBar(song, T, idx, beats, unit), bass = [];
      t.ok(bar.events[0].some(e => e.part === 'kit' && e.o === 0), `${tag} bar ${idx}: kit on the one`);
      for (let b = 0; b < beats; b++) for (const e of bar.events[b]) {
        t.ok(typeof e.n === 'string' || (Number.isFinite(e.n) && e.n > 20 && e.n < 110), `${tag}: pitch ${e.n}`);
        t.ok(e.o >= 0 && e.o < 1 && b + e.o + (e.d || 0) <= beats + 1e-6, `${tag} bar ${idx}: event inside the bar (${e.part} ${b}+${e.o} d${e.d})`);
        if (e.part === 'bass') bass.push([b + e.o, b + e.o + e.d]);
        if (e.part === 'lead' && !e.dbl && e.d >= 1) {
          longs++; const a0 = b + e.o, a1 = a0 + e.d;
          for (let c = 0; c < beats; c++) for (const q of bar.events[c]) if (q.part === 'comp' && c + q.o < a1 && c + q.o + q.d > a0) for (const m of q.ns || [q.n]) { const d = (((m - e.n) % 12) + 12) % 12; if (d === 1 || d === 11) { clash++; break; } }
        }
      }
      bass.sort((p, q) => p[0] - q[0]); for (let i = 1; i < bass.length; i++) t.ok(bass[i][0] >= bass[i - 1][1] - 1e-6, `${tag} bar ${idx}: one bass note at a time`);
    }
  }
  t.report('long lead notes with a chord tone a semitone away', clash / Math.max(1, longs)); t.ok(clash / Math.max(1, longs) < 0.03, 'semitone clashes under 3% of long lead notes');
  for (const [a, b] of pairs) { const s = new Song(5, [[a, 1]]), one = JSON.stringify(renderBar(s, table([[a, 1]], null), 0, 4, 4).events), two = JSON.stringify(renderBar(s, table([[a, 9], [b, 1]], null), 0, 4, 4).events); if (one !== two) diff++; }
  t.eq(diff, 28, 'adding a second class at 10% changes what is played');

  t.section('mixer: swaps land on phrase downbeats after a build bar; cuts are immediate; it settles; it is deterministic');
  const session = seed => {
    const R = seeded(seed), M = new Mixer(), log = []; let mix = [[IDS[Math.floor(R() * 8)], 5]], beats = 4, unit = 4, drop = 0, boss = false, kills = 0;
    M.cue(mix); M.reset(new Song(seed, mix), { intro: R() < 0.5 });
    for (let bar = 0; bar < 96; bar++) {
      const r = R();
      if (bar < 80 && r < 0.12) { mix = genreMix(Object.fromEntries(['fire', 'frost', 'volt', 'void', 'nature', 'steel', 'arcane', 'mod'].filter(() => R() < 0.4).map(e => [e, 1 + Math.floor(R() * 5)]))); M.cue(mix); }
      else if (bar < 80 && r < 0.16) { const n = 3 + Math.floor(R() * 4); beats = n; unit = n >= 6 ? 8 : 4; }
      else if (bar < 80 && r < 0.2) drop = 2; else if (bar === 60 && R() < 0.5) boss = true;
      kills += Math.floor(R() * 6);
      const sc = M.bar({ beat: 0, beats, unit, dur: unit === 8 ? 0.21 : 0.42, drop: drop > 0, boss, sig: { prog: bar / 96, kills, bossHp: 1 } }); if (drop > 0) drop--;
      log.push({ bar, idx: sc.idx, state: sc.state, kit: sc.table.own.kit, bass: sc.table.own.bass, noBass: sc.noBass, level: sc.level, style: sc.table.style.id, n: sc.layers.length });
    }
    return { log, M, mix };
  };
  let lands = 0, builds = 0;
  for (let s = 1; s <= 120; s++) {
    const { log, M, mix } = session(s);
    for (let i = 1; i < log.length; i++) {
      const a = log[i - 1], b = log[i];
      if (b.state === 'land') { lands++; t.ok(b.idx % 4 === 0, `session ${s} bar ${i}: swap lands on a phrase downbeat (idx ${b.idx})`); t.ok(a.state === 'build', `session ${s} bar ${i}: a build bar precedes the landing`); }
      if (b.state === 'build') builds++;
      if ((a.kit !== b.kit || a.bass !== b.bass)) t.ok(b.state === 'land' || b.state === 'cut' || b.state === 'steady', `session ${s} bar ${i}: rhythm section changed in state ${b.state}`);
      t.ok(!(a.noBass && b.noBass), `session ${s}: never two bars without bass`);
      t.ok(b.level >= 1 && b.level <= 3 && b.n >= 3, `session ${s}: level and layers in range`);
    }
    const want = allocate(seats(mix, M.air), M.air, {});
    t.ok(want.own.kit === M.air.own.kit && want.own.bass === M.air.own.bass, `session ${s}: settled on the wish 16 bars after the last cue`);
    if (s <= 10) t.eq(JSON.stringify(session(s).log), JSON.stringify(log), `session ${s} is deterministic`);
  }
  t.report('swap landings over 120 sessions', lands); t.ok(lands > 20, 'the simulation exercises swaps');
  t.eq(tierOf(0.42), 2, 'tier 4/4'); t.eq(tierOf(0.21), 1, 'tier 6/8'); t.eq(tierOf(0.105), 0, 'tier 6/8 legacy drop');
  { const S = { E: 0.3, base: 0, level: 1, kills: 0, wait: 0 }; let k = 0, max = 0; for (let i = 0; i < 60; i++) { k += i > 30 ? 12 : 1; max = Math.max(max, conduct(S, { prog: i / 60, kills: k }, 1.7, false, !(i & 1))); } t.eq(max, 3, 'a kill surge late in a stage reaches level 3'); }

  t.section('engine on the fake context: every style, four meters, drop and boss; clean scheduling inside the budgets');
  let worstOsc = 0, worstNodes = 0, worstLive = 0, lint = [];
  const run = (weights, beats, unit, o = {}) => {
    const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(o.seed || 5) });
    au.init(ctx); ctx.markPersistent(); au.setMix(weights, { first: Object.keys(weights)[0] }); au.newSong(o.seed || 5, { intro: !!o.intro });
    const dur = (unit === 8 ? 0.21 : 0.42) / (o.drop ? 2 : 1), steps = o.steps || beats * 10; let now = 0.1, kills = 0;
    const DEFS = Object.keys(RUNES).map(id => ({ id, ...RUNES[id] }));   // every skill answers, in turn: every voice and figure is exercised
    for (let i = 0; i < steps; i++) {
      ctx.currentTime = now + (o.jitter ? (seeded(i + 3)() - 0.5) * 0.03 : 0);
      if (o.swapAt === i) au.setMix(o.swapTo, {});
      au.step({ beat: i % beats, beats, unit, dur, def: i % 2 ? DEFS[(i >> 1) % DEFS.length] : null, slot: i % beats, lvl: 3, drop: !!o.drop && i >= beats * 2, boss: !!o.boss && i >= beats * 3, ready: false, sig: { prog: i / steps, kills: (kills += 2), bossHp: 0.5 } });
      now += dur;
    }
    ctx.currentTime = now;
    const starts = [...ctx.oscStarts, ...ctx.bufStarts].sort((a, b) => a - b);
    worstOsc = Math.max(worstOsc, maxInWindow(starts, 1)); worstNodes = Math.max(worstNodes, maxInWindow(ctx.births.slice().sort((a, b) => a - b), 1));
    for (let T = 0.5; T < now; T += 0.37) worstLive = Math.max(worstLive, liveAt(ctx, T));
    lint.push(...lintSources(ctx, 3), ...lintEnvelopes(ctx, { max: 3 }), ...lintSchedule(ctx, { max: 3 }), ...lintGraph(ctx, 3));
    t.ok(liveAt(ctx, now + 8) === 0, 'no source left running 8 s after the last step');
    return { ctx, au, now };
  };
  for (const s of ALL_STYLES) for (const [beats, unit] of METERS) run(mixForStyle(s.id), beats, unit, { seed: 3 + beats });
  for (const [beats, unit] of METERS) { run({ fire: 5, frost: 5, mod: 2 }, beats, unit, { drop: true, boss: true, jitter: true, steps: beats * 16 }); run({ volt: 4, void: 4, nature: 3 }, beats, unit, { intro: true, swapAt: beats * 3, swapTo: { arcane: 6, steel: 5 }, steps: beats * 24 }); }
  t.eq(lint.length, 0, 'scheduling lint is clean: ' + lint.slice(0, 4).join(' | '));
  t.report('worst source starts in any 1 s', worstOsc); t.report('worst node creations in any 1 s', worstNodes); t.report('worst simultaneous sources', worstLive);
  t.ok(worstOsc <= 150, 'source starts per second inside the budget (150: the song\'s own voices added about 20 to the old 130)'); t.ok(worstNodes <= 420, 'node creations per second inside the budget'); t.ok(worstLive <= 80, 'simultaneous sources inside the budget');

  t.section('hold: the booth loop plays without advancing the song, and releases cleanly');
  { const { ctx, au, now } = run({ fire: 5, frost: 3 }, 4, 4, { steps: 20 }); const idx = au.scene.idx, before = ctx.count.total; let T = now;
    au.hold(true, 'level'); au.hold(true, 'level'); for (let i = 0; i < 1800; i++) { T += 1 / 60; ctx.currentTime = T; au.idle(1 / 60); }
    t.eq(au.scene.idx, idx, 'the bar does not advance while held'); t.ok(ctx.count.total > before + 100, 'the booth loop keeps playing'); t.eq(au.mixer.bars, 5, 'the mixer is frozen');
    au.hold(false); t.eq(au.held, 0, 'released'); au.step({ beat: 0, beats: 4, unit: 4, dur: 0.42 }); t.ok(au.scene.idx !== idx, 'the next downbeat moves on'); }
  t.ok(DROP_HOLD === true || DROP_HOLD === false, 'DROP_HOLD is a switch');

  // Each of these was a defect a reviewer measured in the first version of the engine. They stay fixed.
  t.section('review regressions: drop timing, fast wheels, intro, frozen clock, silent menus, the muffle, echoes, the build roll');
  const mk = (weights, o = {}) => {
    const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(o.seed || 5) });
    au.init(ctx); ctx.markPersistent(); au.setMix(weights, { first: Object.keys(weights)[0] }); au.newSong(o.seed || 5, { intro: !!o.intro });
    const log = [], note = au.syn.note.bind(au.syn), drum = au.syn.drum.bind(au.syn);
    au.syn.note = (route, ev, at, ...x) => { log.push({ k: 'note', part: route.out === au.fxg ? 'fx' : '', n: ev.n, t: at, now: ctx.currentTime }); return note(route, ev, at, ...x); };
    au.syn.drum = (out, kit, name, at, v) => { log.push({ k: 'drum', kit, n: name, t: at, now: ctx.currentTime, fx: out === au.fxg }); return drum(out, kit, name, at, v); };
    return { ctx, au, log };
  };
  if (DROP_HOLD) {   // in a DROP every event lands inside the half beat its step covers, and the bass never doubles
    let out = 0, n = 0;
    for (const s of ALL_STYLES) for (const [beats, unit] of METERS) {
      const { ctx, au, log } = mk(mixForStyle(s.id), { seed: 9 }), dur = (unit === 8 ? 0.21 : 0.42) / 2; let now = 1;
      for (let i = 0; i < beats * 4; i++) { ctx.currentTime = now; const k = log.length; au.step({ beat: i % beats, beats, unit, dur, drop: true, slot: i % beats }); for (const e of log.slice(k)) { n++; if (e.t < now + 0.03 - 1e-9 || e.t >= now + 0.03 + dur - 1e-9) out++; } now += dur; }
    }
    t.eq(out, 0, `DROP: no event of ${n} is scheduled outside its own half beat`);
    const { ctx, au, log } = mk({ void: 5 }, { seed: 9 }); let now = 1;   // 6/8: the floor is the group heads, not every eighth
    for (let i = 0; i < 12; i++) { ctx.currentTime = now; au.step({ beat: i % 6, beats: 6, unit: 8, dur: 0.105, drop: true, slot: i % 6 }); now += 0.105; }
    const acc = au.scene.frame.accents, kicks = log.filter(e => e.k === 'drum' && e.n === 'kick').length;
    t.ok(kicks <= acc.length + 3, `DROP in 6/8: ${kicks} kicks in the bar (group heads ${acc.length}), not one per eighth`);
  }
  { const M = new Mixer(); M.cue(genreMix({ fire: 5, void: 3 }), {}); M.reset(null, {}); let cuts = 0, crashes = 0;   // a steady band on a very fast wheel is not a cut every bar
    for (let i = 0; i < 24; i++) { const sc = M.bar({ beat: 0, beats: 6, unit: 8, dur: 0.1 }); if (sc.state === 'cut') cuts++; if (sc.fx.crash) crashes++; t.ok(sc.tier === 0, 'tier 0'); }
    t.ok(cuts <= 1 && crashes <= 1, `tier 0, steady mix: ${cuts} cuts and ${crashes} crashes in 24 bars`); }
  for (const at of [0, 1]) { const M = new Mixer(); M.cue(genreMix({ volt: 5 }), {}); M.reset(null, { intro: true }); let sc;   // a DROP in the intro has the tune
    for (let i = 0; i <= at; i++) sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: i === at ? 0.21 : 0.42, drop: i === at });
    t.ok(sc.drop && sc.layers.some(l => l.part === 'lead') && sc.layers.some(l => l.part === 'comp'), `DROP on bar ${at} of a stage plays the full band`); }
  { const M = new Mixer(); M.cue(genreMix({ frost: 5 }), {}); M.reset(null, { intro: true }); M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42 }); const sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42 });
    t.ok(sc.intro === 1 && sc.enterBar === 1 && sc.entering && sc.entering.length, 'intro bar 2: the chords are filtered in'); }
  { const { ctx, au, log } = mk({ fire: 5 }); ctx.state = 'suspended'; ctx.currentTime = 2;   // a frozen clock schedules nothing
    for (let i = 0; i < 40; i++) au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42 });
    au.hold(true, 'pause'); for (let i = 0; i < 200; i++) au.idle(1 / 60); au.grace(); au.outro();
    t.eq(log.length, 0, 'a context that is not running: nothing is scheduled'); t.eq(ctx.oscStarts.length + ctx.bufStarts.length, 0, 'and no source is started');
    ctx.state = 'running'; au.hold(false); au.step({ beat: 0, beats: 4, unit: 4, dur: 0.42 }); t.ok(log.length > 0, 'it plays again once the context runs'); }
  { const { ctx, au, log } = mk({ fire: 5 }); let now = 1;   // a menu opened before the new song's first step loops the last bar (metal: no swing)
    for (let i = 0; i < 8; i++) { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42 }); now += 0.42; }
    au.newSong(77, { intro: true }); const k = log.length; au.hold(true, 'tut');
    for (let i = 0; i < 300; i++) { now += 1 / 60; ctx.currentTime = now; au.idle(1 / 60); }
    t.ok(log.length > k + 20, `overlay before the first bar of a new song: the booth loop plays (${log.length - k} events in 5 s)`);
    const bt = log.slice(k).map(e => e.t), grid = bt.map(x => ((x - bt[0]) / 0.105) % 1).filter(x => x > 1e-6 && x < 1 - 1e-6);
    t.eq(grid.length, 0, 'the booth loop is on the audio clock: every event sits on the sixteenth grid of one steady pulse'); }
  for (const frames of [0, 1, 2, 5]) { const { ctx, au } = mk({ fire: 5 }); let now = 1;   // the muffle always wins
    for (let i = 0; i < 5; i++) { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42 }); now += 0.42; }
    ctx.currentTime = now - 0.42 + frames / 60; au.hold(true, 'pause');
    t.near(valueAt(au.mlp.frequency, ctx.currentTime + 3), 650, 5, `overlay ${frames} frame(s) after a downbeat: the master filter is closed 3 s later`); }
  { let phantom = 0, leaving = 0;   // only what was playing is echoed out
    const EL = Object.values(GENRES).map(g => g.elem);
    for (let s = 0; s < 60; s++) { const M = new Mixer(), R = seeded(s + 11); let prev = null; M.cue(genreMix({ [EL[s % 8]]: 5 }), {}); M.reset(null, {});
      for (let i = 0; i < 40; i++) { if (i % 5 === 4) { const w = {}; w[EL[(R() * 8) | 0]] = 2 + R() * 4; w[EL[(R() * 8) | 0]] = 1 + R() * 3; w[EL[(R() * 8) | 0]] = 0.5 + R() * 2; M.cue(genreMix(w), {}); }
        const sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42, sig: { prog: 0.02 * (s % 20), kills: i } });
        for (const l of sc.leave) { leaving++; if (prev && !prev.includes(l.g + ':' + l.part)) phantom++; }
        prev = sc.layers.map(l => l.g + ':' + l.part); } }
    t.ok(leaving > 20, 'the simulation echoes layers out'); t.eq(phantom, 0, `no layer is echoed out that was not on air the bar before (${leaving} leaving layers)`); }
  { const M = new Mixer(); M.cue(genreMix({ frost: 5 }), {}); M.reset(null, {}); let built = null;   // the build bar rolls on the incoming kit
    for (let i = 0; i < 30 && !built; i++) { if (i === 4) M.cue(genreMix({ fire: 6, frost: 2 }), {}); const sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42 }); if (sc.state === 'build' && sc.roll) built = sc; }
    t.ok(built && built.rollKit === GENRES.metal.drumKit, 'DRUMS > METAL: the roll is played on the metal kit'); }
  { const { ctx, au, log } = mk({ fire: 5 }); let now = 1;   // stage clear: the home chord is not on the muffled bus and the loop waits for it
    for (let i = 0; i < 8; i++) { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42 }); now += 0.42; }
    ctx.currentTime = now; const k = log.length; au.outro(); t.ok(log.length - k === 3 && log.slice(k).every(e => e.part === 'fx' || e.fx), 'the outro plays on the effects bus');
    au.hold(true, 'relic'); const k2 = log.length, t0 = now; for (let i = 0; i < 110; i++) { now += 1 / 60; ctx.currentTime = now; au.idle(1 / 60); }
    t.eq(log.slice(k2).filter(e => e.t < t0 + 2).length, 0, 'the booth loop is silent under the home chord'); }
  { const au = new Audio({ music: false, sfx: true, rand: seeded(5) }), ctx = new FakeAudioContext(); au.init(ctx); ctx.markPersistent();   // muted: the DJ still keeps the books
    for (let i = 0; i < 40; i++) au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42 });
    t.eq(au.mixer.bars, 10, 'music off: the mixer still counts bars'); t.eq(ctx.oscStarts.length + ctx.bufStarts.length, 0, 'music off: nothing sounds'); }

  t.section('the wider band: a song draws its players, keeps the calibrated balance, and swings in its own way');
  { // every genre brings different players to different songs, and the swapped player is levelled to the reference
    let differ = 0, gains = [];
    for (const g of IDS) { const seen = new Set(); for (let sd = 1; sd <= 30; sd++) { const so = new Song(sd, [[g, 1]]), b = so.band(g); seen.add(b.lead[0] + b.bass + b.comp + b.color); } if (seen.size >= 6) differ++; }
    t.eq(differ, IDS.length, 'every genre fields at least six different line-ups over 30 songs');
    for (const g of IDS) for (const part of ['bass', 'comp', 'color']) for (const P of GENRES[g].band[part]) { const k = { bass: 1, comp: 2, color: 0 }[part], R = GENRES[g].inst[part]; gains.push(Math.pow(10, (LOUD[R][k] - LOUD[P][k]) / 20)); }
    t.report('band gain range over every pool entry', Math.min(...gains).toFixed(2) + ' .. ' + Math.max(...gains).toFixed(2));
    t.ok(gains.every(x => x >= 0.3 && x <= 3), 'every swap is within the 0.3..3 gain the engine allows (no player needs more)');
  }
  { // swing: jazz swings its skip notes in 4/4 and in 6/8; funk leans on its sixteenths; metal is straight
    const onsets = (weights, beats, unit, seed) => {
      const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(3) }); au.init(ctx); ctx.markPersistent(); au.setMix(weights, { first: Object.keys(weights)[0] }); au.newSong(seed);
      const hits = [], drum = au.syn.drum.bind(au.syn); let t0 = 0, bd = 0;
      const bar = au.mixer.bar.bind(au.mixer); au.mixer.bar = m => { const sc = bar(m); sc.maxP = { kit: 3, tops: 3, bass: 3, comp: 3, color: 3, lead: 3 }; return sc; };   // full energy: every sixteenth plays
      au.syn.drum = (out, kit, name, at, v) => { hits.push({ name, x: (at - t0) / bd }); return drum(out, kit, name, at, v); };
      const dur = unit === 8 ? 0.21 : 0.42; let now = 1;
      for (let i = 0; i < beats * 6; i++) { ctx.currentTime = now; t0 = now + 0.03; bd = dur; au.step({ beat: i % beats, beats, unit, dur }); now += dur; }
      return { hits, feel: au.scene.feel, feelG: au.scene.feelG };
    };
    for (const [beats, unit] of [[4, 4], [6, 8]]) {
      let late = 0, n = 0, feel = null;
      for (const sd of [3, 4, 5, 6]) { const r = onsets({ frost: 6 }, beats, unit, sd); feel = r.feel; for (const h of r.hits) if (h.name === 'ride' && h.x > 0.05) { n++; if (h.x > 0.58 && h.x < 0.7) late++; } }
      t.ok(n > 0 && late === n, `jazz ${beats}/${unit}: every ride skip note is swung late (${late}/${n} between 0.58 and 0.70 of the beat)`);
    }
    let sw16 = 0, n16 = 0; for (const sd of [3, 4, 5]) for (const h of onsets({ volt: 6 }, 4, 4, sd).hits) { const q = h.x % 0.5; if (h.name === 'hat' && q > 0.2 && q < 0.35) { n16++; if (q > 0.27) sw16++; } }
    t.ok(n16 > 0 && sw16 === n16, `funk 4/4: its sixteenth hats land late (${sw16}/${n16})`);
    let off = 0; for (const h of onsets({ fire: 6 }, 4, 4, 3).hits) { const q = (h.x % 0.25 + 0.25) % 0.25; if (q > 1e-6 && q < 0.25 - 1e-6) off++; }
    t.eq(off, 0, 'metal 4/4: every hit on the straight sixteenth grid');
  }
  { // per-skill voices: every spell has its own voice, every modifier a hit, every patch exists
    const spells = Object.keys(RUNES).filter(id => RUNES[id].type === 'spell' && !RUNES[id].fusion), mods = Object.keys(RUNES).filter(id => RUNES[id].type === 'mod');
    t.ok(spells.every(id => RUNE_VOICE[id] && PATCH[RUNE_VOICE[id][0]]), 'every spell has a voice, and it is a real patch');
    t.ok(new Set(spells.map(id => RUNE_VOICE[id].join())).size === spells.length, 'no two spells share voice and figure');
    for (const el of new Set(spells.map(id => RUNES[id].elem))) { const v = spells.filter(id => RUNES[id].elem === el).map(id => RUNE_VOICE[id][0]); t.ok(new Set(v).size === v.length, `${el}: every spell of the class has its own instrument`); }
    t.ok(mods.every(id => MOD_HIT[id] && MOD_HIT[id].length >= 1), 'every modifier has a hit');
    t.ok(Object.values(FUSION_VOICE).every(p => PATCH[p]), 'every fusion voice is a real patch');
  }
  { // accents: the downbeat answers loudest and a weak beat softest; damage averages 1 over a full wheel
    const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(3) }); au.init(ctx); ctx.markPersistent(); au.setMix({ fire: 5 }, { first: 'fire' }); au.newSong(9);
    const vel = [], note = au.syn.note.bind(au.syn); au.syn.note = (r, ev, at, bd, g, inst) => { if (inst === 'brass') vel.push(ev.v); return note(r, ev, at, bd, g, inst); };
    let now = 1; for (let i = 0; i < 8; i++) { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42, def: { id: 'fireball', ...RUNES.fireball }, slot: i % 4, lvl: 3 }); now += 0.42; }
    t.ok(vel.length === 8 && vel[0] > vel[2] && vel[2] > vel[1] && Math.abs(vel[1] - vel[3]) < 1e-9, `fireball answers by accent: downbeat ${vel[0].toFixed(2)} > beat 3 ${vel[2].toFixed(2)} > beats 2 and 4 ${vel[1].toFixed(2)}`);
    for (const [b, u] of [[1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 8], [5, 8], [4, 8]]) { const m = accentMul(b, u); t.near(m.reduce((x, y) => x + y, 0) / b, 1, 1e-9, `${b}/${u}: accents average 1`); t.ok(m[0] === Math.max(...m) && (b === 1 || m[0] > 1.08), `${b}/${u}: the downbeat is the strongest (x${m[0].toFixed(3)})`); }
    t.eq(accentLevels(6, 8).join(''), '200100', '6/8: downbeat, then the second group head');
    const r = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); r.passives.slot = 1; r.recalc();
    r.wheel[0] = { id: 'bolt', lvl: 1 }; r.wheel[1] = { id: 'grace', lvl: 1 }; r.wheel[2] = { id: 'nova', lvl: 1 }; r.wheel[3] = { id: 'chain', lvl: 1 }; r.wheelChanged();
    t.eq(r.slotAccents().join(','), '2,-1,0,0', 'a Grace Note takes no beat: 4 slots with one grace play 3/4, and the slot after it is beat two');
  }
  { // tempo: the strongest class sets it; it glides; damage per second does not depend on it
    t.eq(tempoOf(genreMix({ fire: 5 })), GENRES.metal.tempo, 'a pure wheel runs at its genre tempo');
    const mid = tempoOf(genreMix({ fire: 5, frost: 3 })); t.ok(mid < GENRES.metal.tempo && mid > (GENRES.metal.tempo + GENRES.jazz.tempo) / 2, `metal 5 + jazz 3: between the two, nearer metal (${mid.toFixed(3)})`);
    const dps = {};
    for (const [lbl, id] of [['metal', 'fireball'], ['jazz', 'nova'], ['funk', 'chain'], ['chip rock', 'blades']]) {
      const r = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); r.wheel[0] = { id, lvl: 3 }; r.wheel[1] = r.wheel[2] = null; r.wheelChanged(); r.gTempo = r.tTarget;
      let hits = 0; const cast = r.cast.bind(r); r.cast = (cid, lv, c) => { hits += c.dmg; }; r.shoot = () => {};
      const T = 30; let time = 0; r.stepT = 0; while (time < T) { time += 1 / 60; r.stepT -= r.stepRate(1 / 60); while (r.stepT <= 0) { r.stepT += r.stepLen(); r.fireStep(); } }
      dps[lbl] = { per: hits / T, bpm: r.bpm() }; void cast;
    }
    const v = Object.values(dps).map(x => x.per), lo = Math.min(...v), hi = Math.max(...v);
    t.report('damage per second of one level-3 spell at its genre tempo (cast multiplier units)', Object.entries(dps).map(([k, x]) => `${k} ${x.per.toFixed(3)} @${x.bpm}`).join(', '));
    t.ok(hi / lo < 1.03, `damage per second is the same whatever the tempo (spread ${(100 * (hi / lo - 1)).toFixed(1)}%)`);
    t.ok(new Set(Object.values(dps).map(x => x.bpm)).size === 4, 'and the four wheels run at four different tempos');
  }

  t.section('review regressions (tempo and accents): running effects, the pluck, a wheel changed mid-loop, one beat, keys, a DROP');
  { const mk = (id, T) => { const r = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); r.wheel[0] = { id, lvl: 3 }; r.wheel[1] = r.wheel[2] = null; r.wheelChanged(); r.tTarget = r.gTempo = T; r.shoot = () => {}; return r; };
    // an effect that keeps running hits on its own clock: its damage per hit must not depend on the tempo
    for (const [id, key] of [['blades', 'orbs'], ['hound', 'pets'], ['f_tesla', 'storm'], ['f_jugger', 'jugger'], ['wake', 'wake']]) {
      const v = [0.86, 1.15].map(T => { const r = mk(id, T); r.step = 0; r.fireStep(); const x = r[key]; return Array.isArray(x) ? x[x.length - 1].dmg : x.dmg; });
      t.near(v[0] / v[1], 1, 1e-9, `${id}: the running effect hits as hard at 123 BPM as at 164 BPM`);
    }
    const bolt = [0.86, 1.15].map(T => { const r = mk('bolt', T); let d = 0; r.cast = (cid, lv, c) => { d = c.dmg; }; r.step = 0; r.fireStep(); return d; });
    t.near(bolt[0] / bolt[1], 1.15 / 0.86, 1e-9, 'an instant spell is compensated: per cast it hits 1.15/0.86 harder at the slow tempo');
    const pl = [0.86, 1.15].map(T => { const r = mk('bolt', T); let d = 0; r.nearest = () => ({ x: 1, z: 1 }); r.shoot = (tg, b) => { d = b.dmg; }; r.step = 1; r.fireStep(); return d; });
    t.near(pl[0] / pl[1], 1.15 / 0.86, 1e-9, 'the empty-slot pluck is compensated too');
    // a Grace Note added mid-loop: what the slot is charged is what the wheel strip shows
    const r = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); r.passives.slot = 2; r.recalc();
    ['bolt', 'nova', 'chain', 'fireball', 'lance'].forEach((id, i) => { r.wheel[i] = { id, lvl: 1 }; }); r.wheelChanged(); r.step = 0;
    for (let k = 0; k < 3; k++) r.fireStep();
    r.wheel[0] = { id: 'grace', lvl: 1 }; r.wheelChanged(); r.gTempo = r.tTarget; const ui = r.slotAccents(), lv = accentLevels(r.beats, 4), m = accentMul(r.beats, 4);
    let got = []; r.cast = (cid, l, c) => { got.push(c.dmg); }; r.fireStep(); r.fireStep();
    const want = [3, 4].map(i => m[lv.indexOf(ui[i]) >= 0 ? (() => { let b = 0; for (let j = 0; j < i; j++) if (ui[j] >= 0) b++; return b; })() : 0] * r.tComp());
    t.ok(got.length === 2 && got.every((x, i) => Math.abs(x - want[i]) < 1e-9), `after a Grace Note lands mid-loop, slots 3 and 4 are charged the accent the strip shows (${got.map(x => x.toFixed(4))} vs ${want.map(x => x.toFixed(4))})`);
    // one beat: no accent shown, none applied
    const one = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); one.wheel[0] = { id: 'bolt', lvl: 1 }; one.wheel[1] = { id: 'grace', lvl: 1 }; one.wheel[2] = { id: 'grace', lvl: 1 }; one.wheelChanged();
    t.eq(one.slotAccents().join(','), '0,-1,-1', 'a one-beat wheel shows no accent'); t.eq(one.acc.join(), '1', 'and applies none');
  }
  { const s = new Song(1, [['jazz', 1]], { avoid: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }); t.ok(s.keyPc >= 0 && s.keyPc < 12 && Number.isFinite(s.tonic) && !!s.frame(0, 4, 4), 'an avoid list that excludes every key still gives a key'); }
  { const s = new Song(3, [['jazz', 1]]), real = s.band('jazz'), draft = { ...GENRES.jazz, band: { lead: [['square', 'square']], bass: ['acid'], comp: ['pwm'], color: ['glock'] } };
    t.ok(s.band(draft).bass === 'acid' && s.band('jazz') === real, 'a draft pack with a real id gets its own band, and the real band is untouched'); }
  if (DROP_HOLD) { // in a DROP the answer is as hard as the band's beat: the off-beat half is weak, and it swings with the band
    const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(3) }); au.init(ctx); ctx.markPersistent(); au.setMix({ fire: 5 }, { first: 'fire' }); au.newSong(9);
    const vel = [], note = au.syn.note.bind(au.syn); au.syn.note = (rt, ev, at, bd, g, inst) => { if (inst === 'brass') vel.push(ev.v); return note(rt, ev, at, bd, g, inst); };
    let now = 1; for (let i = 0; i < 8; i++) { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.21, drop: true, def: { id: 'fireball', ...RUNES.fireball }, slot: i % 4, lvl: 3 }); now += 0.21; }
    t.ok(vel[0] > vel[4] && vel[4] > vel[2] && [1, 3, 5, 7].every(i => vel[i] === vel[2]), `DROP: band downbeat ${vel[0].toFixed(2)} > beat 3 ${vel[4].toFixed(2)} > beat 2 = every off-beat ${vel[2].toFixed(2)}`);
  }
}

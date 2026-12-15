// The hired band: every spell is a musician (music.js RUNE_CHAIR / chairsOf), the allocator seats them (blend.js),
// the engine plays them and auditions a wheel that does not exist yet (audio.js audition).
import { FakeAudioContext, lintSources, lintEnvelopes, lintSchedule, lintGraph, liveAt } from '../fakectx.mjs';
import { Song, genreMix, chairsOf, chairElem, RUNE_CHAIR, CHAIR_NAME, ELEM_GENRE } from '../../src/music.js';
import { GENRES } from '../../src/genres/index.js';
import { seats, allocate, layersOf, tempoOf, chairInst, sameBand } from '../../src/blend.js';
import { Audio } from '../../src/audio.js';
import { PATCH, LOUD } from '../../src/synth.js';
import { RUNES, FUSIONS, MAX_RUNE_LVL } from '../../src/data.js';
import { Run } from '../../src/game.js';

const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const SPELLS = Object.keys(RUNES).filter(id => RUNES[id].type !== 'mod' && !RUNES[id].fusion), MODS = Object.keys(RUNES).filter(id => RUNES[id].type === 'mod');
const PARTS = ['kit', 'bass', 'comp', 'lead', 'color'];
// a wheel as the game describes it: weights by class, the players, and the band they make
const wheelOf = list => {
  const w = {}, players = []; let first = null;
  list.forEach((r, i) => { const d = RUNES[r.id]; if (!i) first = d.elem; w[d.elem] = (w[d.elem] || 0) + (d.type === 'mod' ? r.lvl * 0.6 : r.lvl); players.push({ id: r.id, lvl: r.lvl, slot: i, mod: d.type === 'mod' }); });
  return { w, first, chairs: chairsOf(players) };
};
const tableOf = (mx, prev) => allocate(seats(genreMix(mx.w), prev), prev, { first: ELEM_GENRE[mx.first], chairs: mx.chairs });
const g = id => ELEM_GENRE[chairElem(id)];

export default async function (t) {
  t.section('the chair table: every spell has one, each class is a whole band, every instrument exists');
  t.eq(Object.keys(RUNE_CHAIR).length, 35, 'chairs');
  for (const id of SPELLS) { t.ok(!!RUNE_CHAIR[id], `${id} has a chair`); t.eq(chairElem(id), RUNES[id].elem, `${id}: the chair's class is the spell's`); }
  for (const id of MODS) t.ok(!RUNE_CHAIR[id], `${id} (a modifier) holds no chair`);
  const byElem = {};
  for (const id in RUNE_CHAIR) {
    const [part, pool] = RUNE_CHAIR[id]; t.ok(PARTS.includes(part), `${id}: ${part} is a chair`); t.ok(!!CHAIR_NAME[part], `${part} has a name`);
    (byElem[chairElem(id)] = byElem[chairElem(id)] || []).push(part);
    if (part === 'kit') t.ok(!pool, `${id}: a drummer brings the class's kit, not a patch`);
    else { t.ok(pool && pool.length >= 1, `${id}: has instruments`); for (const p of pool) { t.ok(!!PATCH[p], `${id}: patch ${p} exists`); t.ok(Array.isArray(LOUD[p]) && LOUD[p].length === 4 && LOUD[p].every(Number.isFinite), `${id}: ${p} has a measured loudness`); } }
  }
  for (const e in byElem) t.eq(byElem[e].slice().sort().join(), PARTS.slice().sort().join(), `${e}: one of each chair`);
  // no two spells of a class play the same instrument first: five spells, five different sounds
  for (const e in byElem) { const firsts = Object.keys(RUNE_CHAIR).filter(id => chairElem(id) === e && RUNE_CHAIR[id][1]).map(id => RUNE_CHAIR[id][1][0]); t.eq(new Set(firsts).size, firsts.length, `${e}: four different lead instruments of the chairs`); }

  t.section('chairsOf: levels sort the players, fusions keep both parents\' chairs, modifiers are hand percussion');
  { const c = chairsOf([{ id: 'barrage', lvl: 1, slot: 0 }, { id: 'meteor', lvl: 3, slot: 1 }, { id: 'blizzard', lvl: 3, slot: 2 }, { id: 'amp', lvl: 2, slot: 3, mod: true }, { id: 'echo', lvl: 1, slot: 4, mod: true }]);
    t.eq(c.kit.map(x => x.id).join(), 'meteor,blizzard,barrage', 'higher level first, then the earlier slot'); t.eq(c.perc, 3, 'modifier levels add up'); t.eq(c.kit[0].g, 'metal', 'genre of the class');
    const f = FUSIONS[0], cf = chairsOf([{ id: f.id, lvl: MAX_RUNE_LVL, slot: 0, parts: [f.a, f.b] }]);
    t.eq(PARTS.reduce((n, p) => n + cf[p].length, 0), 2, 'a fusion sits in two chairs'); t.ok(PARTS.every(p => cf[p].every(x => x.by === f.id && x.lvl === MAX_RUNE_LVL)), 'both under the fusion\'s name at full level');
    const e = chairsOf([]); t.ok(PARTS.every(p => e[p].length === 0) && e.perc === 0, 'an empty wheel hires nobody'); }

  t.section('the allocator seats the hired band: a chair belongs to its spell, whatever the class shares say');
  { // one level-1 drummer against a wheel full of level-5 baroque: the drums are still the drummer's
    const mx = wheelOf([{ id: 'bolt', lvl: 5 }, { id: 'beam', lvl: 5 }, { id: 'decoy', lvl: 5 }, { id: 'wisps', lvl: 5 }, { id: 'meteor', lvl: 1 }]), T = tableOf(mx, null);
    t.eq(T.own.kit, 'metal', 'a level-1 drummer still takes the drums'); t.eq(T.own.bass, 'baroque', 'the bassist keeps the bass'); t.eq(T.who.kit, 'meteor', 'who: the drummer'); t.eq(T.sess.kit, false, 'hired, not session');
    t.eq(Object.keys(T.lvl.tops)[0], 'metal', 'the hats follow the drummer'); t.eq(T.feelG, 'metal', 'and so does the feel');
    const L = layersOf(T, 0, null), kit = L.find(l => l.part === 'kit'), bass = L.find(l => l.part === 'bass');
    t.eq(kit.onlyP, 2, 'a level-1 drummer plays a simpler part'); t.eq(bass.onlyP, undefined, 'a level-5 bassist plays everything'); t.eq(bass.inst, 'cello', 'on the spell\'s own instrument');
    // the same wheel without the drummer: a session drummer, quieter and plainer
    const T0 = tableOf(wheelOf([{ id: 'bolt', lvl: 5 }, { id: 'beam', lvl: 5 }, { id: 'decoy', lvl: 5 }, { id: 'wisps', lvl: 5 }]), null), k0 = layersOf(T0, 0, null).find(l => l.part === 'kit');
    t.eq(T0.sess.kit, true, 'no drummer: a session player'); t.eq(k0.onlyP, 1, 'who plays the core only'); t.near(k0.lvl, 0.85, 1e-9, 'a little under a hired one'); t.ok(!sameBand(T, T0) , 'hiring a drummer is a different band'); }
  { // five spells of five classes, all different chairs: five genres play at once, though only three are seated
    const mx = wheelOf([{ id: 'meteor', lvl: 2 }, { id: 'wake', lvl: 2 }, { id: 'totem', lvl: 2 }, { id: 'thorns', lvl: 2 }, { id: 'hex', lvl: 2 }]), T = tableOf(mx, null), L = layersOf(T, 0, null);
    t.eq(T.own.kit, 'metal', 'kit'); t.eq(T.own.bass, 'jazz', 'bass'); t.eq(Object.keys(T.lvl.comp).join(), 'funk', 'chords'); t.eq(T.lead[0].g, 'celtic', 'lead'); t.eq(T.own.color, 'synthwave', 'colour');
    t.eq(new Set(L.filter(l => PARTS.includes(l.part)).map(l => l.g)).size, 5, 'five genres in one band'); t.ok(Object.values(T.sess).every(v => !v), 'nobody is a session player');
    t.eq(L.find(l => l.part === 'lead').inst, 'fiddle', 'the soloist\'s instrument'); t.eq(L.find(l => l.part === 'color').inst, 'glass', 'the colour player\'s'); t.eq(L.find(l => l.part === 'comp').inst, 'clav', 'the chord player\'s'); }
  { // two for one chair: the higher level plays; level for level the one already playing stays, else the earlier slot
    const a = wheelOf([{ id: 'meteor', lvl: 2 }, { id: 'blizzard', lvl: 3 }]), Ta = tableOf(a, null); t.eq(Ta.own.kit, 'jazz', 'the higher level drums'); t.eq(Ta.who.kit, 'blizzard', 'who');
    t.ok(Ta.lvl.tops.metal > 0 && Ta.lvl.tops.jazz > Ta.lvl.tops.metal, 'the other drummer sits in on the hats, under the first');
    const b = wheelOf([{ id: 'meteor', lvl: 3 }, { id: 'blizzard', lvl: 3 }]); t.eq(tableOf(b, null).own.kit, 'metal', 'a tie: the earlier slot'); t.eq(tableOf(b, Ta).own.kit, 'jazz', 'a tie: the one already playing stays');
    const c = wheelOf([{ id: 'meteor', lvl: 4 }, { id: 'blizzard', lvl: 3 }]); t.eq(tableOf(c, Ta).own.kit, 'metal', 'out-levelled: the chair changes hands'); }
  { // chords are shared by up to two players; the tune is traded between the soloists only
    const T = tableOf(wheelOf([{ id: 'beam', lvl: 3 }, { id: 'shards', lvl: 1 }, { id: 'totem', lvl: 1 }, { id: 'meteor', lvl: 5 }]), null);
    t.eq(Object.keys(T.lvl.comp).length, 2, 'two chord players'); t.ok(T.lvl.comp.baroque > T.lvl.comp.jazz, 'the higher level leads them'); t.near(Object.values(T.lvl.comp).reduce((n, v) => n + v * v, 0), 1, 1e-9, 'at equal power');
    t.eq(T.sess.lead, true, 'no soloist: a session lead'); const L = layersOf(T, 3, new Song(5)); t.ok(!L.some(l => l.part === 'harm') && !L.some(l => l.dbl), 'a session soloist sings alone');
    const T2 = tableOf(wheelOf([{ id: 'meteor', lvl: 5 }, { id: 'barrage', lvl: 5 }, { id: 'bolt', lvl: 1 }, { id: 'nova', lvl: 1 }]), null);
    t.ok(T2.lead.every(s => s.g === 'baroque' || s.g === 'jazz'), 'only the soloists carry the tune'); t.ok(T2.lead.some(s => s.g === 'jazz') && T2.lead.some(s => s.g === 'baroque'), 'and they trade it'); }
  { // modifiers: hand drums beside the drummer's hats
    const T = tableOf(wheelOf([{ id: 'meteor', lvl: 3 }, { id: 'amp', lvl: 2 }]), null); t.ok(T.lvl.tops.latin > 0 && T.lvl.tops.metal > T.lvl.tops.latin, 'latin percussion under the drummer');
    const T3 = tableOf(wheelOf([{ id: 'meteor', lvl: 3 }, { id: 'amp', lvl: 5 }, { id: 'echo', lvl: 5 }]), null); t.ok(T3.lvl.tops.latin > T.lvl.tops.latin, 'more modifiers, more of it'); }
  t.eq(tempoOf(genreMix({ arcane: 20, fire: 1 }), null) < tempoOf(genreMix({ arcane: 20, fire: 1 }), chairsOf([{ id: 'meteor', lvl: 1, slot: 0 }])), true, 'a metal drummer pulls the pace up');
  t.near(tempoOf(genreMix({ arcane: 5 }), chairsOf([{ id: 'meteor', lvl: 1, slot: 0 }])), (GENRES.baroque.tempo + GENRES.metal.tempo) / 2, 1e-9, 'half the classes, half the drummer');

  t.section('random wheels: the rules hold for every band, every layer has an instrument, and without chairs nothing changed');
  { const R = seeded(11); let n = 0, swaps = 0; const all = [...SPELLS, ...MODS];
    for (let k = 0; k < 4000; k++) {
      const size = 1 + ((R() * 7) | 0), list = []; for (let i = 0; i < size; i++) list.push({ id: all[(R() * all.length) | 0], lvl: 1 + ((R() * 5) | 0) });
      if (!list.some(r => RUNES[r.id].type !== 'mod')) list[0] = { id: 'bolt', lvl: 1 };
      const mx = wheelOf(list), ch = mx.chairs, T = tableOf(mx, null), song = new Song(k % 40 + 1); n++;
      for (const part of ['kit', 'bass']) { if (ch[part].length) { t.ok(ch[part].some(c => c.g === T.own[part] && c.lvl === ch[part][0].lvl), `${part} goes to a top-level holder`); t.eq(T.sess[part], false, `${part} hired`); } else t.eq(T.sess[part], true, `${part} session`); }
      if (ch.color.length) t.eq(T.own.color, ch.color[0].g, 'colour holder'); else t.eq(T.sess.color, true, 'no colour player');
      if (ch.comp.length) t.ok(Object.keys(T.lvl.comp).every(x => ch.comp.some(c => c.g === x)), 'chords come from chord players'); else t.eq(Object.keys(T.lvl.comp).length, 1, 'one session chord player');
      if (ch.lead.length) t.ok(T.lead.every(s => ch.lead.some(c => c.g === s.g)), 'the tune stays with the soloists');
      for (const p of ['tops', 'comp']) t.near(Object.values(T.lvl[p]).reduce((s, v) => s + v * v, 0), 1, 1e-9, `${p} at equal power`);
      for (let rep = 0; rep < 4; rep++) for (const l of layersOf(T, rep, song)) {
        t.ok(!!GENRES[l.g], 'a layer has a genre'); t.ok(l.lvl > 0 && l.lvl <= 1 + 1e-9, 'a level in (0,1]');
        if (l.inst) t.ok(!!PATCH[l.inst], `patch ${l.inst} exists`);
        if (l.part === 'color') t.ok(ch.color.length > 0, 'a colour part only with a colour player');
      }
      // a second look with the first as history never moves a chair that did not have to move
      const T2 = tableOf(mx, T); if (!sameBand(T, T2)) swaps++;
      // legacy: no chairs, the old answer, and none of the new fields set
      const T0 = allocate(seats(genreMix(mx.w), null), null, { first: ELEM_GENRE[mx.first] }); t.eq(T0.hired, false, 'not hired'); t.eq(Object.keys(T0.sess).length, 0, 'no session flags');
      t.ok(layersOf(T0, 0, song).every(l => !['kit', 'bass', 'tops'].includes(l.part) || l.part === 'tops' || l.onlyP === undefined), 'legacy kit and bass play their full parts');
    }
    t.report('random wheels', n); t.eq(swaps, 0, 'the same wheel twice is the same band (no flapping)'); }
  // chairInst: a song picks one instrument from the pool and keeps it; different songs spread over the pool
  { const c = chairsOf([{ id: 'hound', lvl: 1, slot: 0 }]).lead[0], seen = new Set(); for (let s = 1; s <= 60; s++) { const a = chairInst(new Song(s), c); t.eq(a, chairInst(new Song(s), c), 'stable within a song'); seen.add(a); } t.eq(seen.size, 3, 'every instrument of the pool is used across songs'); t.eq(chairInst(null, c), 'supersaw', 'no song: the first'); }

  t.section('the game: mixOf describes the band, the wheel hands it to the desk, the tempo follows the drummer');
  { const r = new Run({ char: 'cantor', volume: 0, metaLevels: {}, unlocked: [], skin: 0 }); r.passives.slot = 3; r.recalc();
    let sent = null; r.audio = new Proxy(r.audio, { get: (o, k) => (k === 'setMix' ? (w, opt) => { sent = opt; } : o[k]) });
    r.wheel[0] = { id: 'bolt', lvl: 2 }; r.wheel[1] = { id: 'meteor', lvl: 1 }; r.wheel[2] = { id: 'amp', lvl: 2 }; for (let i = 3; i < r.size; i++) r.wheel[i] = null; r.wheelChanged();
    t.eq(r.band.kit[0].id, 'meteor', 'the run knows its drummer'); t.eq(r.band.lead[0].id, 'bolt', 'and its soloist'); t.eq(r.band.perc, 2, 'and its hand drums'); t.eq(sent && sent.chairs, r.band, 'the desk got the same band');
    const before = r.tTarget; r.wheel[1] = null; r.wheelChanged(); t.ok(r.tTarget < before, 'without the metal drummer the wheel slows');
    const f = FUSIONS[0]; r.wheel[1] = { id: f.id, lvl: 1 }; const mx = r.mixOf(r.wheel); t.ok(PARTS.some(p => mx.chairs[p].some(c => c.by === f.id && c.lvl === MAX_RUNE_LVL)), 'a fused rune plays its parents\' chairs at full level');
    const seven = r.wheel.slice(0, r.size).concat([{ id: 'scythe', lvl: 1 }]); t.eq(r.mixOf(seven, seven.length).chairs.kit.some(c => c.id === 'scythe'), true, 'mixOf can try a wheel one rune longer'); }

  t.section('engine on the fake context with hired bands: clean scheduling, swaps mid-song, every chair instrument sounds');
  let lint = [];
  const drive = (au, ctx, steps, beats, unit, at, fn) => { const dur = unit === 8 ? 0.21 : 0.42; let now = at; for (let i = 0; i < steps; i++) { ctx.currentTime = now; if (fn) fn(i); au.step({ beat: i % beats, beats, unit, dur, slot: i % beats, lvl: 3, sig: { prog: i / steps, kills: i * 2, bossHp: 0.5 }, boss: i > steps * 0.8 }); now += dur; } ctx.currentTime = now; return now; };
  const boot = (mx, seed = 5) => { const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(seed) }); au.init(ctx); ctx.markPersistent(); au.setMix(mx.w, { first: mx.first, chairs: mx.chairs }); au.newSong(seed, {}); const used = new Set(), note = au.syn.note.bind(au.syn); au.syn.note = (route, ev, at, bd, gain, inst) => { used.add(inst || ev.i); t.ok(Number.isFinite(gain) && gain >= 0 && gain < 4, 'a finite, sane gain'); return note(route, ev, at, bd, gain, inst); }; return { ctx, au, used }; };
  { const R = seeded(23), all = [...SPELLS, ...MODS], heard = new Set(), want = new Set(); let k = 0;
    for (const [beats, unit] of [[3, 4], [4, 4], [5, 4], [6, 8]]) for (let rep = 0; rep < 6; rep++) {
      const mkw = () => { const list = []; for (let i = 0, n = 2 + ((R() * 5) | 0); i < n; i++) list.push({ id: all[(R() * all.length) | 0], lvl: 1 + ((R() * 5) | 0) }); if (!list.some(r => RUNES[r.id].type !== 'mod')) list[0] = { id: 'fireball', lvl: 2 }; return wheelOf(list); };
      const a = mkw(), b = mkw(), { ctx, au, used } = boot(a, 3 + k++);
      const now = drive(au, ctx, beats * 28, beats, unit, 0.1, i => { if (i === beats * 9) au.setMix(b.w, { first: b.first, chairs: b.chairs }); });
      lint.push(...lintSources(ctx, 3), ...lintEnvelopes(ctx, { max: 3 }), ...lintSchedule(ctx, { max: 3 }), ...lintGraph(ctx, 3)); t.ok(liveAt(ctx, now + 8) === 0, 'nothing left running');
      for (const u of used) heard.add(u);
      for (const mx of [b]) for (const p of ['bass', 'comp', 'lead', 'color']) { const c = mx.chairs[p][0]; if (c && au.mixer.air) { const T = au.mixer.air; if ((p === 'bass' && T.who.bass === c.by) || (p === 'color' && T.who.color === c.by)) want.add(chairInst(au.song, T.inst[p])); } }
    }
    t.eq(lint.length, 0, 'scheduling lint is clean: ' + lint.slice(0, 4).join(' | '));
    t.ok(want.size > 3, 'the simulation ends with hired bass and colour players'); for (const w of want) t.ok(heard.has(w), `the hired ${w} was actually played`); }
  { // the full metal band against one soloist with a session band: the session band schedules fewer notes
    const count = mx => { const { ctx, au } = boot(mx, 9); let n = 0; const note = au.syn.note; au.syn.note = (...x) => { n++; return note(...x); }; const drum = au.syn.drum.bind(au.syn); au.syn.drum = (...x) => { n++; return drum(...x); }; drive(au, ctx, 4 * 24, 4, 4, 0.1); return n; };
    const solo = count(wheelOf([{ id: 'fireball', lvl: 3 }])), band = count(wheelOf([{ id: 'fireball', lvl: 3 }, { id: 'meteor', lvl: 3 }, { id: 'mines', lvl: 3 }, { id: 'breath', lvl: 3 }, { id: 'wall', lvl: 3 }]));
    t.report('notes in 24 bars: one soloist with a session band / the full hired band', solo + ' / ' + band); t.ok(band > solo * 1.25, 'a hired band plays clearly more than a session band'); }

  t.section('audition: hear a wheel before picking it; the song and the mixer are not touched');
  { const cur = wheelOf([{ id: 'bolt', lvl: 2 }, { id: 'beam', lvl: 1 }]), next = wheelOf([{ id: 'bolt', lvl: 2 }, { id: 'beam', lvl: 1 }, { id: 'meteor', lvl: 1 }, { id: 'rift', lvl: 1 }]);
    const { ctx, au, used } = boot(cur, 7); let T = drive(au, ctx, 20, 4, 4, 0.1);
    const kits = []; const drum = au.syn.drum.bind(au.syn); au.syn.drum = (out, kit, name, at, v) => { kits.push(kit); return drum(out, kit, name, at, v); };
    t.eq(au.audition(next, 1.1), false, 'no audition while the game is running'); t.eq(au.aud, null, 'nothing armed');
    au.hold(true, 'level'); const idx = au.scene.idx, bars = au.mixer.bars, table = au.mixer.air, tick = n => { for (let i = 0; i < n; i++) { T += 1 / 60; ctx.currentTime = T; au.idle(1 / 60); } };
    tick(240); const muffledKits = new Set(kits); kits.length = 0; used.clear();
    t.eq(au.audition(next, 1.1), true, 'an audition starts behind a menu'); tick(600);
    t.ok(kits.includes(GENRES.metal.drumKit), 'the metal drummer is heard'); t.ok(!muffledKits.has(GENRES.metal.drumKit), 'and was not there before'); t.ok(RUNE_CHAIR.rift[1].some(p => used.has(p)), 'the void bassist is heard on its own instrument');
    t.eq(au.scene.idx, idx, 'the live scene did not move'); t.eq(au.mixer.bars, bars, 'the mixer did not count a bar'); t.eq(au.mixer.air, table, 'the mixer still holds the real band'); t.ok(au.aud.idx > idx, 'the audition moved on through the song by itself');
    kits.length = 0; t.eq(au.audition(null), false, 'stop'); t.eq(au.aud, null, 'disarmed'); tick(300); t.ok(!kits.includes(GENRES.metal.drumKit), 'back to the real band');
    au.audition(next, 1.3); t.ok(!!au.aud, 'armed again'); au.hold(false); t.eq(au.aud, null, 'leaving the menu ends the audition');
    const n0 = ctx.count.total; au.step({ beat: 0, beats: 4, unit: 4, dur: 0.42 }); t.ok(ctx.count.total > n0, 'and the game\'s music goes on');
    T += 1; ctx.currentTime = T; lint = [...lintSources(ctx, 3), ...lintEnvelopes(ctx, { max: 3 }), ...lintSchedule(ctx, { max: 3 }), ...lintGraph(ctx, 3)]; t.eq(lint.length, 0, 'audition scheduling is clean: ' + lint.slice(0, 3).join(' | ')); }
  { // every wheel a card could offer can be auditioned in every metre without a throw
    const R = seeded(31), all = [...SPELLS, ...MODS]; let n = 0;
    for (const [beats, unit] of [[3, 4], [4, 4], [5, 4], [6, 8]]) for (let k = 0; k < 12; k++) {
      const list = []; for (let i = 0, c = 1 + ((R() * 6) | 0); i < c; i++) list.push({ id: all[(R() * all.length) | 0], lvl: 1 + ((R() * 5) | 0) }); if (RUNES[list[0].id].type === 'mod') list[0] = { id: 'nova', lvl: 1 };
      const cur = wheelOf(list), next = wheelOf(list.concat([{ id: SPELLS[(R() * SPELLS.length) | 0], lvl: 1 }])), { ctx, au } = boot(cur, 40 + k); let T = drive(au, ctx, beats * 6, beats, unit, 0.1);
      au.hold(true, 'shop'); au.audition(next, tempoOf(genreMix(next.w), next.chairs) / tempoOf(genreMix(cur.w), cur.chairs)); for (let i = 0; i < 400; i++) { T += 1 / 60; ctx.currentTime = T; au.idle(1 / 60); } au.hold(false); n++;
    }
    t.eq(n, 48, 'auditions ran'); }
}

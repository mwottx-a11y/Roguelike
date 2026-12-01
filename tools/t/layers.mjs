// The song's form (verse, pre-chorus, refrain), its keys, and its own extra voices (src/layers.js): the
// counter-melody, the pad, the harmony voice and the boss's melody; then how the mixer brings them in.
import { Song, genreMix, MODES } from '../../src/music.js';
import { GENRES } from '../../src/genres/index.js';
import { counterBar, padBar, menaceBar, harmOf } from '../../src/layers.js';
import { seats, allocate, layersOf, layerEvents } from '../../src/blend.js';
import { Mixer, DROP_HOLD } from '../../src/mixer.js';
import { Audio } from '../../src/audio.js';
import { FakeAudioContext } from '../fakectx.mjs';

const IDS = Object.keys(GENRES), GAME = [[3, 4], [4, 4], [5, 4], [6, 8]], SONGS = 120;
const mk = (seed, variant) => { const s = new Song(seed, [[IDS[seed % 8], 1]]); if (variant) s.setVariant(variant); return s; };
const pcOf = (f, n) => (((n - f.tonic) % 12) + 12) % 12, inScale = (f, n) => f.chord.scale.includes(pcOf(f, n)), isCT = (f, n) => f.chord.pcs.includes(pcOf(f, n));
const flat = ev => { const out = []; ev.forEach((l, b) => l.forEach(e => out.push({ ...e, beat: b, t: b + e.o }))); return out; };
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function tally(t) {
  const m = new Map();
  return { no(cond, msg, at) { let f = m.get(msg); if (!f) m.set(msg, f = { n: 0, bad: 0, at: null }); f.n++; if (!cond) { f.bad++; if (!f.at) f.at = at; } return cond; },
    done() { for (const [msg, f] of m) t.ok(f.bad === 0, `${msg} (${f.n - f.bad}/${f.n}${f.bad ? ', first: ' + f.at : ''})`); } };
}

export default async function (t) {
  t.section('form and keys: 12 and 16 bars, a refrain that returns, a lift, varied keys');
  {
    let n12 = 0, lifted = 0; const keys = new Set(), modes = new Set(), boss = new Set();
    for (let seed = 1; seed <= SONGS; seed++) {
      const s = mk(seed); if (s.len === 12) n12++; if (s.lift) lifted++; keys.add(s.keyPc); modes.add(s.mode);
      s.setVariant('boss'); boss.add(s.activeMode); t.ok(MODES[s.activeMode][2] === 3 && s.tonicAt(0) !== s.tonic, `seed ${seed}: the boss plays in a minor mode, in another key`); s.setVariant(null);
      // the refrain comes back note for note; the verse is other music
      const sig = i => s.frame(i, 4, 4).theme.filter(n => n.beat < 2).map(n => (n.beat + n.o) + ':' + n.d + ':' + (n.n - s.tonicAt(i))).join(' ');   // a bar's opening figure, key taken out
      if (s.len === 16) t.ok(sig(8) === sig(12) && sig(9) === sig(13), `seed ${seed}: the refrain's second statement opens like the first`);
      t.ok(sig(0) !== sig(8) && sig(4) !== sig(8), `seed ${seed}: verse and pre-chorus do not open like the refrain`);
      // the lift is a real key change: the refrain's bars sit `lift` semitones above the verse's key
      t.ok(s.tonicAt(8) - s.tonicAt(0) === s.lift && s.tonicAt(s.len - 1) - s.tonicAt(7) === s.lift, `seed ${seed}: the refrain is ${s.lift} semitones up`);
      t.ok(s.leadSlot(0) === 1 && s.leadSlot(1) === 2 && s.leadSlot((s.len >> 2) - 1) === 3 && (s.len === 12 || s.leadSlot(2) === 0), `seed ${seed}: lead slots follow the sections`);
    }
    t.report('12-bar songs / songs whose refrain lifts, of ' + SONGS, n12 + ' / ' + lifted);
    t.ok(n12 >= SONGS * 0.25 && n12 <= SONGS * 0.65, 'both forms are common'); t.ok(lifted >= SONGS * 0.6, 'most refrains lift into their own key');
    t.eq(keys.size, 12, 'all twelve keys occur'); t.ok(modes.size >= 5, `the songs use many modes (${[...modes]})`); t.ok(boss.size >= 3, `the boss has several minor modes (${[...boss]})`);
    // a run of stages: no key repeats within three songs, and with the lift a stage visits two keys
    let prev = [], rep = 0, heard = new Set();
    for (let i = 0; i < 40; i++) { const s = new Song(1000 + i, [['jazz', 1]], { prevKey: prev[0], avoid: prev }); if (prev.includes(s.keyPc)) rep++; prev = [s.keyPc, ...prev].slice(0, 2); heard.add(s.keyPc); heard.add((s.keyPc + s.lift) % 12); }
    t.eq(rep, 0, 'forty stages in a row: never the key of either of the last two'); t.eq(heard.size, 12, 'and every key is heard');
  }

  t.section('the song\'s own voices: counter-melody, pad, the boss\'s melody, the harmony voice');
  {
    const T = tally(t); let cNotes = 0, cMove = 0, answers = 0, bars = 0, mHalf = 0, mBars = 0, hNotes = 0, hLead = 0;
    for (let seed = 1; seed <= SONGS; seed++) for (const variant of [null, 'boss']) {
      const s = mk(seed, variant);
      for (const [b, u] of GAME) for (let i = 0; i < s.len; i++) {
        const f = s.frame(i, b, u), at = `seed ${seed}${variant ? ' boss' : ''} ${b}/${u} bar ${i}`, ppb = f.ppb;
        const sounding = tm => f.theme.find(n => n.beat + n.o <= tm + 1e-9 && n.beat + n.o + n.d > tm + 1e-9);
        // counter-melody
        const C = flat(s.extra(i, b, u, 'counter')); bars++; if (C.length > f.groups.length) answers++;
        T.no(s.extra(i, b, u, 'counter') === s.extra(i, b, u, 'counter') && Object.isFrozen(s.extra(i, b, u, 'counter')), 'extra parts are cached and frozen', at);
        C.forEach((e, k) => {
          cNotes++; if (k && e.n !== C[k - 1].n) cMove++;
          T.no(inScale(f, e.n), 'counter: every note is in the bar\'s scale', at + ' ' + e.n);
          T.no(e.d * ppb < 2 - 1e-9 || isCT(f, e.n), 'counter: a note of a beat or more is a chord tone', at + ' ' + e.n);
          T.no(e.t + e.d <= b + 1e-9 && (!C[k + 1] || e.t + e.d <= C[k + 1].t + 1e-9), 'counter: one voice, inside the bar', at);
          const L = sounding(e.t); if (L) { const d = (((L.n - e.n) % 12) + 12) % 12; T.no(e.n < L.n && d !== 1 && d !== 11, 'counter: under the tune note it starts against, never a semitone from it', at + ` ${e.n} under ${L.n}`); }
          T.no(e.n >= 50 && e.n <= 84, 'counter: stays in its register', at + ' ' + e.n);
          if (k) T.no(Math.abs(e.n - C[k - 1].n) <= 12, 'counter: no leap wider than an octave', at);
        });
        // pad
        const P = flat(s.extra(i, b, u, 'pad'));
        T.no(P.length === 1 && P[0].ns.length === 3 && P[0].ns.every(n => isCT(f, n)) && P[0].d === b && P[0].x.pad === 1, 'pad: the bar\'s triad, held for the bar', at);
        // the boss's melody (only ever played in the boss variant)
        if (variant) {
          const M = flat(s.extra(i, b, u, 'menace')); mBars++;
          T.no(M.length >= 1 && M[0].t === 0 && isCT(f, M[0].n) && M[0].p === 0, 'menace: every bar starts on a chord tone that always plays', at);
          let cover = 0;
          M.forEach((e, k) => {
            cover += e.d;
            T.no(inScale(f, e.n), 'menace: every note is in the bar\'s (minor) scale', at + ' ' + e.n);
            T.no(e.d * ppb < 2 - 1e-9 || isCT(f, e.n), 'menace: a held note is a chord tone', at);
            T.no(e.n >= 48 && e.n <= 74, 'menace: low and in the middle, under the tune\'s register', at + ' ' + e.n);
            if (k) { T.no(Math.abs(e.t - (M[k - 1].t + M[k - 1].d)) < 1e-9, 'menace: an unbroken line', at); if (Math.abs(e.n - M[k - 1].n) === 1) mHalf++; }
          });
          T.no(Math.abs(cover - b) < 1e-9, 'menace: fills the bar', at + ' ' + cover);
          T.no(M.length <= Math.max(4, b + 1), 'menace: slow (few notes to the bar)', at + ' ' + M.length);
        }
        // the harmony voice, under each genre's performance of the tune
        if (b === 4 && u === 4 || (seed % 5 === 0)) for (const id of IDS) {
          const lead = s.stem(i, b, u, id, 'lead'), H = flat(harmOf(lead, f)), Lf = flat(lead);
          hLead += Lf.length; hNotes += H.length;
          for (const h of H) {
            const l = Lf.find(e => Math.abs(e.t - h.t) < 1e-9 && e.d === h.d);
            T.no(!!l && h.n < l.n && l.n - h.n >= 3 && l.n - h.n <= 9, 'harmony: a third to a sixth under a note of the tune, same onset and length', at + ' ' + id);
            T.no(inScale(f, h.n) && (!l || !isCT(f, l.n) || isCT(f, h.n)), 'harmony: in the scale; a chord tone under a chord tone', at + ' ' + id);
            T.no(h.p >= 1 && h.v < (l ? l.v : 1), 'harmony: quieter than the tune and never p0', at + ' ' + id);
          }
        }
      }
    }
    T.done();
    t.report('counter-melody: bars with an answering figure %', (100 * answers / bars).toFixed(1));
    t.report('counter-melody: notes that move from the one before %', (100 * cMove / cNotes).toFixed(1));
    t.report('boss melody: half steps per bar', (mHalf / mBars).toFixed(2));
    t.report('harmony voice: share of the tune\'s notes it shadows %', (100 * hNotes / hLead).toFixed(1));
    t.ok(answers / bars >= 0.25, 'the counter-melody answers the tune in at least a quarter of the bars'); t.ok(mHalf / mBars >= 0.3, 'the boss\'s melody leans on half steps');
    t.ok(hNotes / hLead >= 0.35, 'the harmony voice shadows a good share of the tune');
  }

  t.section('the mixer: sections bring the voices in; the DROP is the refrain; the boss brings its melody');
  {
    const run = (seed, level, o = {}) => {
      const song = new Song(seed, [['jazz', 1]], { len: o.len }), M = new Mixer(); M.cue(genreMix({ frost: 5, fire: 3 }), {}); M.reset(song, {});
      const out = []; for (let i = 0; i < (o.bars || song.len * 2); i++) { const sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42, boss: !!o.boss && i >= o.boss, drop: !!o.drop && i === o.drop, sig: level ? { prog: level === 3 ? 1 : level === 1 ? 0 : 0.45, kills: i * (level === 3 ? 9 : 0), bossHp: 0.3 } : undefined }); out.push(sc); }
      return { song, out };
    };
    for (const len of [12, 16]) {
      const { song, out } = run(11, 0, { len }), parts = sc => sc.layers.map(l => l.part), N = len;
      t.eq(out.map(sc => sc.part).slice(0, N).filter((p, i) => i % 4 === 0).join(''), len === 16 ? 'VBRR' : 'VBR', `${len} bars: verse, pre-chorus, refrain`);
      t.ok(out[N].idx === 0 && out[N].cycle === 1, `${len} bars: the song comes round after ${len} bars`);
      t.ok(!parts(out[0]).includes('harm') && !parts(out[0]).includes('counter') && !parts(out[0]).includes('pad'), 'first verse: the tune alone over the band');
      t.ok(parts(out[4]).includes('counter') && parts(out[4]).includes('pad') && !parts(out[4]).includes('harm'), 'pre-chorus: the counter-melody and the pad come in');
      t.ok(['harm', 'counter', 'pad'].every(p => parts(out[8]).includes(p)), 'refrain: harmony voice, counter-melody and pad together');
      t.ok(parts(out[N]).includes('counter'), 'second verse: the counter-melody stays');
      t.ok(out.every(sc => !parts(sc).includes('menace')), 'no boss, no boss melody');
      t.ok(out.every(sc => sc.layers.filter(l => l.part === 'lead' && !l.dbl).length === 1), 'one tune at a time');
      const cn = out[8].layers.find(l => l.part === 'counter'), ld = out[8].layers.find(l => l.part === 'lead');
      t.ok(cn.inst !== ld.inst, `the counter-melody has its own instrument (${cn.inst} against ${ld.inst})`);
      for (const sc of out) for (const l of sc.layers) { const ev = layerEvents(song, sc.table, l, sc.idx, 4, 4); t.ok(Array.isArray(ev) && ev.length === 4, 'every layer resolves to a bar of events'); }
      void song;
    }
    { const { out } = run(11, 1); t.ok(out.slice(0, 4).every(sc => sc.layers.every(l => !['harm', 'counter', 'pad'].includes(l.part))), 'at the lowest energy the verse is bare');
      t.ok(out[8].maxP.kit > out[0].maxP.kit || out[8].maxP.comp > out[0].maxP.comp, 'the refrain plays fuller than the verse'); }
    { const song = new Song(11, [['jazz', 1]]), M = new Mixer(); M.cue(genreMix({ frost: 5 }), {}); M.reset(song, { intro: true }); let sc; for (let i = 0; i < 3; i++) sc = M.bar({ beat: 0, beats: 4, unit: 4, dur: 0.42 });
      t.ok(sc.idx === 0 && sc.cycle === 0 && !sc.layers.some(l => l.part === 'counter'), 'after a stage intro the first verse is still the first: no counter-melody yet'); }
    if (DROP_HOLD) { const { song, out } = run(11, 0, { drop: 2, bars: 6 }); t.eq(out[2].idx, song.len - 4, 'a DROP jumps to the refrain\'s closing phrase'); t.ok(out[2].part === 'R' && out[2].layers.some(l => l.part === 'harm'), 'and plays it in harmony'); }
    { const { out } = run(11, 0, { boss: 3, bars: 8 }); t.ok(!out[2].layers.some(l => l.part === 'menace') && out.slice(3).every(sc => sc.layers.some(l => l.part === 'menace')), 'the boss\'s melody plays from the bar the boss arrives, in every bar');
      t.ok(out[3].state === 'cut' && out[3].fx.impact === 1, 'and the boss arrives on a hard cut'); }
  }

  t.section('the engine plays the new voices: the boss in its key, levels, budget');
  {
    const ctx = new FakeAudioContext(), au = new Audio({ music: true, sfx: true, rand: seeded(5) }); au.init(ctx); ctx.markPersistent(); au.setMix({ frost: 5, fire: 3 }, { first: 'frost' }); au.newSong(11);
    const log = [], note = au.syn.note.bind(au.syn); let part = '';
    au.syn.note = (r, ev, at, bd, g, inst) => { log.push({ n: ev.n, inst, g, v: ev.v, at }); return note(r, ev, at, bd, g, inst); };
    let now = 1; const step = (i, boss) => { ctx.currentTime = now; au.step({ beat: i % 4, beats: 4, unit: 4, dur: 0.42, boss, sig: { prog: 0.5, kills: i, bossHp: 0.5 } }); now += 0.42; };
    for (let i = 0; i < 4 * 12; i++) step(i, false);
    const home = au.song.tonic, k0 = log.length, mi = au.song.menaceInst;
    t.ok(au.scene.part === 'R' && au.scene.L.some(l => l.part === 'harm') && au.scene.L.some(l => l.part === 'counter') && au.scene.L.some(l => l.part === 'pad'), 'bar 12 of the song is the refrain, with harmony voice, counter-melody and pad on the desk');
    for (let i = 0; i < 4 * 6; i++) step(i, true);
    const sc = au.scene, men = sc.L.filter(l => l.part === 'menace');
    t.ok(au.song.variant === 'boss' && MODES[au.song.activeMode][2] === 3 && sc.frame.tonic - au.song.shift[sc.idx] === home + au.song.bossShift, 'boss: the band is in the minor mode, a step from home');
    t.ok(men.length === 2 && men[0].inst === mi && men[1].gain < men[0].gain, 'boss: its melody is on the desk, doubled an octave down and quieter there');
    t.ok(log.slice(k0).some(e => e.inst === mi), 'boss: its melody is heard');
    t.ok(!sc.L.some(l => l.inst === 'sawlead' && l.dbl && l.part === 'lead' && au.song.band(l.g).lead.indexOf('sawlead') < 0), 'the old boss double of the tune is gone');
    void part;
  }
}

import Phaser from 'phaser';
import { G, C, makeRoot, metrics, txt, img, btn, panel, tap, box, hexs } from './kit.js';
import { save, persist, checkFeats, saveRun, loadRun, clearRun } from '../save.js';
import { Run, xpNeed, TUNE } from '../game.js';
import { ELEM_GENRE, GENRES, genreMix, RUNE_CHAIR, CHAIR_NAME, chairElem } from '../music.js';
import { allocate, seats, ALL_STYLES, tempoOf } from '../blend.js';
import { RUNES, ELEM, PASSIVES, RELICS, MAX_RUNE_LVL, BIOMES, BIOME_BY_ID, MUTATORS, fusionOf, fusionPartners } from '../data.js';

// damage sources that are not a rune on the wheel
const SRC_NAME = { _burn: 'Burn', _psn: 'Poison', _react: 'Reactions', _beat: 'On-beat dash', _drop: 'DROP', _pluck: 'Empty slots', _relic: 'Relics', _other: 'Other' };
const srcName = id => SRC_NAME[id] || (RUNES[id] ? RUNES[id].name : id);

const fmtTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export class RunScene extends Phaser.Scene {
  constructor() { super('run'); }
  create() {
    G.world.reset();
    // CONTINUE on the menu: the run picks up at the shop it was last saved at (see checkpoint)
    const sv = G.resume ? loadRun() : null; G.resume = false;
    let back = !!sv && Run.valid(sv.run) && save.chars.includes(sv.run.char);
    const mk = b => new Run({ char: b ? sv.run.char : save.char, volume: b ? Math.min(sv.run.volume, save.maxVolume) : save.volume, metaLevels: save.meta, unlocked: save.runes, fx: G.world.fx, audio: G.audio, skin: save.skin, beatBias: save.beatBias });
    this.run = mk(back); this.shopData = null;
    if (back) { try { this.run.restore(sv.run); this.shopData = this.thawShop(sv.shop); } catch (e) { back = false; G.world.reset(); this.run = mk(false); } }
    if (!back) clearRun();
    this.ov = null; this.ovKind = null; this.paused = false; this.joy = null; this.deadT = 0; this.banked = null; this.swapSel = -1; this.toastQ = []; this.toastT = 0; this.setlist = []; this.styleFlash = null; this._dk = null; this._dkT = 0; this._quit = false; this._sfxed = false; this.root = null; this.ovRoot = null;
    this.keys = this.input.keyboard ? this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,SHIFT,E,ESC,P') : null;
    this.jg = this.add.graphics().setDepth(5);
    this.buildHud();
    this.input.on('pointerdown', (p, over) => { if (over.length || this.ov) return; if (!this.joy) this.joy = { id: p.id, ox: p.x, oy: p.y, x: p.x, y: p.y }; });
    this.input.on('pointermove', p => { if (this.joy && this.joy.id === p.id) { this.joy.x = p.x; this.joy.y = p.y; } });
    const up = p => { if (this.joy && this.joy.id === p.id) this.joy = null; };
    this.input.on('pointerup', up); this.input.on('pointerupoutside', up);
    this.scale.on('resize', this.relayout, this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.relayout, this); G.audio.hold(false); });
    if (back) this.setlist = Array.isArray(sv.setlist) ? sv.setlist.slice() : [];
    else if (!save.seenTutorial) this.openTutorial();
  }
  // The run, as it stands at the shop, goes to storage: closing the game (or a phone dropping the tab) costs at
  // most the stage in progress. d = the shop's offers and roads, so coming back cannot reroll them.
  checkpoint(d) { save.beatBias = this.run.bias; persist(); saveRun({ run: this.run.snapshot(), setlist: this.setlist, shop: { offers: d.offers, next: d.next.map(q => ({ mut: q.id, biome: q.biome.id })) } }); }
  thawShop(sh) {
    try {
      const next = sh.next.map(q => ({ ...MUTATORS.find(mu => mu.id === q.mut), biome: BIOME_BY_ID[q.biome] }));
      const ok = next.length === 2 && next.every(q => q.id && q.biome) && sh.offers.every(o => o.kind === 'heal' || (o.kind === 'relic' && RELICS[o.id]) || (o.kind === 'up' && RUNES[o.id]));
      return ok ? { offers: sh.offers, next } : null;
    } catch (e) { return null; }
  }
  relayout() { const k = this.ovKind, d = this.ovData; this.joy = null; this.buildHud(); if (k) this.openOverlay(k, d); }

  // ---------------- HUD ----------------
  buildHud() {
    if (this.root) this.root.destroy(true);
    if (this.ovRoot) { this.ovRoot.destroy(true); this.ovRoot = null; this.ov = null; }
    const r = makeRoot(this, true), m = this.hm = this.m, run = this.run, h = this.hud = {};
    const top = m.top, L = 10 + m.left, R = m.UW - 10 - m.right;
    h.g = this.add.graphics(); r.add(h.g);
    h.lvl = txt(this, r, L, 22 + top, '', 13, C.cyan, 0, 0.5, { bold: true });
    h.hp = txt(this, r, L + 66, 39 + top, '', 10, C.text, 0.5, 0.5);
    h.gold = txt(this, r, R - 34, 22 + top, '', 13, C.gold, 1, 0.5, { bold: true });
    img(this, r, R - 26, 22 + top, 'coin', 2).setOrigin(0.5);
    h.time = txt(this, r, m.cx, 24 + top, '', 18, C.text, 0.5, 0.5, { bold: true });
    h.stage = txt(this, r, m.cx, 42 + top, '', 9, C.dim);
    h.combo = txt(this, r, R, 64 + top, '', 20, C.gold, 1, 0.5, { bold: true });
    h.boss = txt(this, r, m.cx, 66 + top, '', 11, C.red, 0.5, 0.5, { bold: true });
    h.relics = this.add.container(L, 58 + top); r.add(h.relics); h.relicN = -1;
    h.toast = txt(this, r, m.cx, m.UH * 0.27, '', 30, C.text, 0.5, 0.5, { bold: true, stroke: 6 }).setAlpha(0);
    h.call = txt(this, r, m.cx, m.UH * 0.5 - 58, '', 15, C.gold, 0.5, 0.5, { bold: true, stroke: 4 }).setAlpha(0); h.callId = this.run.call ? this.run.call.id : -1;   // ON BEAT / EARLY / LATE, over the player
    btn(this, r, R - 8, 22 + top, 24, 24, 'II', () => this.openOverlay('pause'), { size: 11 });
    // wheel strip
    const by = m.UH - m.bot;
    h.wheelY = by - 32; h.wheel = this.wheelRow(r, m.cx, h.wheelY, 32, null);
    h.meter = txt(this, r, L, by - 88, '', 18, C.cyan, 0, 0.5);        // above the wheel strip: a long style name must not run under it
    h.bpm = txt(this, r, L + 50, by - 86, '', 9, C.dim, 0, 0.5);        // the band's tempo: the leading class sets it
    h.meterSub = txt(this, r, L, by - 73, '', 8, C.dim, 0, 0.5);
    // action buttons
    const bx = R - 40, mk = (y, label, key, cb) => {
      const c = this.add.container(bx, y), g = this.add.graphics(); c.add(g); r.add(c);
      c.g = g; c.t = txt(this, c, 0, -2, label, 13, C.text, 0.5, 0.5, { bold: true }); c.k = txt(this, c, 0, 13, m.touch ? '' : key, 8, C.dim);
      tap(this, c, 76, 76, cb, { instant: true }); return c;
    };
    h.dash = mk(by - 112, 'DASH', 'SPACE', () => { run.input.dash = true; });
    h.drop = mk(by - 196, 'DROP', 'E', () => { run.input.drop = true; });
    this.hudTick(true);
    this.m = metrics(this);
  }
  wheelRow(parent, cx, cy, size, onTap) {
    const run = this.run, c = this.add.container(cx, cy), n = run.size, sp = size + 4, w = { c, slots: [], n, size };
    parent.add(c);
    w.hl = this.add.graphics(); c.add(w.hl); w.ac = this.add.graphics(); c.add(w.ac);   // ac: the accent marks under the slots
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * sp, s = this.add.container(x, 0); c.add(s);
      s.im = img(this, s, 0, 0, 'slot_empty', size / 13);
      s.lv = txt(this, s, size / 2 - 1, size / 2 - 1, '', 9, C.gold, 1, 1, { bold: true });
      s.res = txt(this, s, -size / 2 + 1, -size / 2, '', 8, C.green, 0, 0, { bold: true });
      if (onTap) tap(this, s, size + 2, size + 2, () => onTap(i), { instant: true });
      w.slots.push(s);
    }
    // fusion links: a marker between neighbours that form a recipe (grey = not both MAX yet, gold = ready)
    w.links = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (j === i || (n === 2 && i === 1)) continue; const wrap = j === 0, x = wrap ? ((n - 1) / 2) * sp + size / 2 + 5 : (i - (n - 1) / 2) * sp + sp / 2; const t = txt(this, c, x, -size / 2 - 1, 'o', 9, C.dim, 0.5, 1); t.pair = [i, j]; w.links.push(t); }
    w.refresh = () => {
      // the meter's accents: a long gold bar under the downbeat (spells there hit hardest), a short one under the
      // other group heads, nothing under a weak beat
      const acc = run.slotAccents(); w.ac.clear();
      for (let i = 0; i < n; i++) { const a = acc[i], x = (i - (n - 1) / 2) * sp; if (a > 0) { const bw = a === 2 ? size * 0.7 : size * 0.32; w.ac.fillStyle(a === 2 ? 0xffcd75 : 0x9a94b8, a === 2 ? 1 : 0.8); w.ac.fillRect(x - bw / 2, size / 2 + 6, bw, 2); } }   // under the firing flash (+2..+5), so the two never read as one
      for (let i = 0; i < n; i++) { const q = run.wheel[i], s = w.slots[i]; s.im.setFrame(q ? 'rune_' + q.id : 'slot_empty'); s.lv.setText(q ? (q.fused ? '' : q.lvl >= MAX_RUNE_LVL ? 'MAX' : String(q.lvl)) : ''); s.res.setText(run.res[i] ? '+' + run.res[i] : ''); }
      for (const t of w.links) { const a = run.wheel[t.pair[0]], b = run.wheel[t.pair[1]], f = a && b && fusionOf(a.id, b.id), ready = f && a.lvl >= MAX_RUNE_LVL && b.lvl >= MAX_RUNE_LVL; t.setVisible(!!f && (ready || !f.duet)); if (f) { t.setText(ready ? 'FUSE' : 'o-o').setColor(ready ? C.gold : C.dim); } }
    };
    w.refresh(); return w;
  }
  hudTick(force) {
    const h = this.hud, run = this.run, m = this.hm, p = run.p, s = run.s, g = h.g, st = run.stage, top = m.top, L = 10 + m.left;
    g.clear();
    // xp
    g.fillStyle(C.ink, 0.8); g.fillRect(0, top, m.UW, 8);
    g.fillStyle(0x73eff6, 1); g.fillRect(0, top + 1, m.UW * Math.min(1, run.xp / xpNeed(run.level)), 5);
    // hp
    box(g, L, 32 + top, 132, 14, 0x2a1020, C.ink);
    const hpq = Math.max(0, p.hp / s.maxHp); g.fillStyle(hpq < 0.3 ? 0xff3050 : 0xe0425e, 1); g.fillRect(L + 2, 34 + top, 128 * hpq, 10); g.fillStyle(0xffffff, 0.25); g.fillRect(L + 2, 34 + top, 128 * hpq, 3);
    h.meter.setText(run.meter); h.bpm.setText(run.bpm() + ' BPM' + (this._dk && this._dk.part ? '  ' + (run.stage.boss ? 'BOSS' : { V: 'VERSE', B: 'BUILD', R: 'REFRAIN' }[this._dk.part]) : '')).setX(L + h.meter.width + 4); this.styleTick(h, run);
    h.hp.setText(`${Math.ceil(p.hp)}/${s.maxHp}${run.shield ? '  +' + run.shield + ' SHIELD' : ''}`); h.lvl.setText('LV ' + run.level); h.gold.setText(String(run.gold));
    h.time.setText(st.boss ? 'BOSS' : st.bossDone ? 'CLEAR' : fmtTime(Math.max(0, st.dur - st.t))); h.time.setColor(st.boss ? C.red : C.text);
    h.stage.setText(`STAGE ${st.n + 1}  ${st.biome.name}${run.volume ? '  VOL ' + run.volume : ''}`);
    h.combo.setText(run.combo >= 5 ? 'x' + run.combo : ''); if (run.combo >= 5) h.combo.setScale(1 + Math.min(0.5, run.comboT > 2.4 ? 0.25 : 0));
    if (st.boss) { const b = st.boss, w = Math.min(300, m.UW - 40), x = m.cx - w / 2; box(g, x, 74 + top, w, 12, 0x2a1020, C.ink); g.fillStyle(0xff3050, 1); g.fillRect(x + 2, 76 + top, (w - 4) * Math.max(0, b.hp / b.maxHp), 8); if (!b.raged) { g.fillStyle(0xffffff, 0.85); g.fillRect(x + w / 2 - 1, 74 + top, 2, 12); } h.boss.setText(b.name); } else h.boss.setText('');
    if (h.relicN !== run.relics.length || force) { h.relicN = run.relics.length; h.relics.removeAll(true); run.relics.forEach((id, i) => img(this, h.relics, 8 + (i % 8) * 17, 6 + Math.floor(i / 8) * 17, RELICS[id].icon, 2, 0xffcd75)); }
    // wheel strip
    const w = h.wheel; if (w.n !== run.size) { w.c.destroy(true); h.wheel = this.wheelRow(this.root, m.cx, h.wheelY, 32, null); return; }
    if (force || this._wv !== this.wheelSig()) { this._wv = this.wheelSig(); w.refresh(); }
    w.hl.clear();
    const sp = w.size + 4, wx = -(w.n - 1) / 2 * sp;
    box(w.hl, wx - sp / 2 - 3, -w.size / 2 - 5, w.n * sp + 6, w.size + 10, C.ink, undefined, 0.6);
    for (let i = 0; i < w.n; i++) { const f = Math.max(0, run.fire[i]), sl = w.slots[i]; sl.setScale(1 + f * 0.28); sl.y = -f * 7; if (f > 0) { const q = run.wheel[i], col = q ? ELEM[RUNES[q.id].elem].c : 0xcfc4ff; w.hl.fillStyle(col, f * 0.9); w.hl.fillRect(wx + i * sp - sp / 2, w.size / 2 + 2, sp, 3); } }
    if (run.pend.any) { w.hl.fillStyle(0xffffff, 0.9); w.hl.fillRect(wx + run.step * sp - 4, -w.size / 2 - 5, 8, 3); }
    // buttons
    const circ = (c, q, col, ready, label) => { const G2 = c.g; G2.clear(); G2.fillStyle(C.ink, 0.55); G2.fillCircle(0, 0, 34); G2.lineStyle(4, 0x4a4266, 1); G2.strokeCircle(0, 0, 32); if (q > 0) { G2.lineStyle(4, col, 1); G2.beginPath(); G2.arc(0, 0, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, q)); G2.strokePath(); } if (ready) { G2.fillStyle(col, 0.25 + 0.2 * run.beat); G2.fillCircle(0, 0, 30); } c.t.setText(label); c.t.setColor(ready ? C.text : C.dim); };
    circ(h.dash, p.dashN >= s.dashes ? 1 : 1 - p.dashCd / run.dashMax(), 0x73eff6, p.dashN > 0 && !s.noDash, s.dashes > 1 ? `DASH ${p.dashN}` : 'DASH');
    { // the beat, drawn on the DASH button: a ring closes on the rim and meets it as the beat sounds. Gold: dash now.
      const G2 = h.dash.g, b = run.pulse(), q = Math.min(1, b.until / b.len), hot = Math.min(b.since, b.until) <= run.beatWindow(b.len);
      if (p.dashN > 0 && !s.noDash && run.state === 'play') { G2.lineStyle(hot ? 4 : 2, hot ? 0xffcd75 : 0xffffff, hot ? 1 : 0.2 + 0.5 * (1 - q)); G2.strokeCircle(0, 0, 33 + 15 * q); }
      for (let k = 0; k < TUNE.grooveMax; k++) { G2.fillStyle(k < run.groove ? 0xffcd75 : 0x4a4266, k < run.groove ? 1 : 0.7); G2.fillRect(-52, 13 - k * 10, 6, 8); }   // GROOVE, a level per on-beat dash in a row
      if (!save.seenBeat && run.c.dashes >= 2 && run.state === 'play') { save.seenBeat = true; persist(); if (!run.c.onBeat) this.toastQ.push({ text: 'DASH AS THE RING TURNS GOLD', color: 0xffcd75 }); }
      const cl = run.call; if (cl && cl.id !== h.callId) { h.callId = cl.id; this.tweens.killTweensOf(h.call); h.call.setText(cl.text).setColor(hexs(cl.color)).setAlpha(1).setScale(1.35).setY(m.UH * 0.5 - 58); this.tweens.add({ targets: h.call, scale: 1, duration: 120, ease: 'Back.easeOut' }); this.tweens.add({ targets: h.call, alpha: 0, y: m.UH * 0.5 - 74, delay: 380, duration: 260 }); }
    }
    const dr = run.dropT > 0; circ(h.drop, dr ? run.dropT / s.dropDur : run.drop / 100, 0xff5ccd, run.drop >= 100 || dr, dr ? 'x2!' : 'DROP');
    h.drop.setScale(run.drop >= 100 ? 1.05 + 0.08 * run.beat : 1);
    // toasts
    while (run.toasts.length) this.toastQ.push(run.toasts.shift());
    this.toastT -= this.game.loop.delta / 1000;
    if (this.toastT <= 0 && this.toastQ.length) { const t = this.toastQ.shift(); h.toast.setScale(1).setText(t.text).setColor(hexs(t.color)).setAlpha(1); const k = Math.min(1, (m.UW - 28) / h.toast.width); h.toast.setScale(k * 1.5); this.tweens.add({ targets: h.toast, scale: k, duration: 180, ease: 'Back.easeOut' }); this.tweens.add({ targets: h.toast, alpha: 0, delay: 900, duration: 300 }); this.toastT = 0.8; }
  }
  // The band's style sits under the meter. Handovers flash there, a pending one is announced, and a style that
  // has been on air for 8 bars joins the run's setlist and the collection.
  styleTick(h, run) {
    const dts = this.game.loop.delta / 1000; let t; while ((t = G.audio.takeToast())) this.styleFlash = { text: t, t: 2.6 };
    if ((this._dkT = (this._dkT || 0) - dts) <= 0 || !this._dk) { this._dk = G.audio.decks(); this._dkT = 0.2; }   // the readout is refreshed five times a second
    const dk = this._dk;
    if (!dk || !dk.style) { h.meterSub.setText(run.size >= 6 ? 'DOUBLE TIME' : 'TIME'); return; }
    const st = dk.style;
    if (run.state === 'play' && dk.styleBars >= 8 && !this.setlist.includes(st.id)) {
      this.setlist.push(st.id);
      if (!save.styles.includes(st.id)) { save.styles.push(st.id); persist(); this.toastQ.push({ text: 'NEW STYLE: ' + this.styleName(st.id).toUpperCase(), color: 0xffcd75 }); }
    }
    if (this.styleFlash && (this.styleFlash.t -= dts) <= 0) this.styleFlash = null;
    const fl = this.styleFlash, next = !fl && dk.pending && this.time.now % 2400 < 1100;
    h.meterSub.setText(fl ? fl.text : next ? 'NEXT: ' + dk.pending.toUpperCase() : st.name.toUpperCase()).setColor(fl || next || st.id.includes('+') ? C.gold : C.dim);
  }
  styleName(id) { const s = ALL_STYLES.find(q => q.id === id); return s ? s.name : id; }
  // ----- the band: every spell is a musician (music.js RUNE_CHAIR)
  // the band a wheel would seat (blend.js allocate, against what is on air so that ties stay with whoever is playing)
  bandTable(mx) { const air = G.audio.mixer.air; return allocate(seats(genreMix(mx.w), air), air, { first: ELEM_GENRE[mx.first], chairs: mx.chairs }); }
  // the wheel a draft option would leave. A new rune on a full wheel is tried as a seventh player: which slot it
  // replaces has not been chosen yet.
  mixWith(opt) { const run = this.run; if (!run.needsSlot(opt)) return run.mixIf(opt); const wh = run.wheel.slice(0, run.size).concat([{ id: opt.id, lvl: 1 }]); return run.mixOf(wh, wh.length); }
  // a rune's chair in words: "METAL DRUMS"
  chairLabel(id) { const R = RUNES[id], ch = RUNE_CHAIR[id]; return R.type === 'mod' ? 'LATIN PERCUSSION' : ch ? (GENRES[ELEM_GENRE[chairElem(id)]].name + ' ' + CHAIR_NAME[ch[0]]).toUpperCase() : ''; }
  // What taking a draft option does to the band, in a few words (null: nothing you would hear in the line-up).
  bandNote(opt) {
    if (opt.kind !== 'rune' && opt.kind !== 'up') return null;
    const run = this.run, R = RUNES[opt.id], mx = this.mixWith(opt); if (!mx || R.fusion) return null;
    if (R.type === 'mod') return opt.kind === 'rune' ? (run.band && run.band.perc > 0 ? 'MORE HAND DRUMS' : 'ADDS HAND DRUMS') : null;
    const ch = RUNE_CHAIR[opt.id]; if (!ch) return null;
    const role = ch[0], many = role === 'comp' || role === 'lead', NAME = CHAIR_NAME[role].toUpperCase(), a = this.bandTable(run.mixOf(run.wheel)), b = this.bandTable(mx);
    const has = T => (many ? T.who[role].includes(opt.id) : T.who[role] === opt.id), nm = id => RUNES[id].name.toUpperCase();
    if (has(b)) {
      if (has(a)) return opt.kind === 'up' && opt.lvl === 2 ? 'NOW PLAYS ITS FULL PART' : null;
      const others = many ? b.who[role].filter(id => id !== opt.id) : [];
      if (others.length) return (role === 'lead' ? 'TRADES THE LEAD WITH ' : 'SHARES CHORDS WITH ') + nm(others[0]);
      const was = many ? a.who[role][0] : a.who[role];
      return was ? 'TAKES ' + NAME + ' FROM ' + nm(was) : 'JOINS ON ' + NAME;
    }
    const cur = many ? b.who[role][0] : b.who[role];
    return cur && cur !== opt.id ? 'SITS OUT: ' + nm(cur) + ' HAS ' + NAME : null;
  }
  // HEAR: the song plays on with the band this option would seat, until tapped again or the menu closes
  hear(opt, b) {
    const run = this.run, stop = this.audOpt === opt; this.audOpt = null;
    for (const q of (this.ov && this.ov.hear) || []) { q.label.setText('HEAR').setColor(C.cyan); }
    if (stop) { G.audio.audition(null); return; }
    const mx = this.mixWith(opt); if (!mx) return;
    if (G.audio.audition(mx, tempoOf(genreMix(mx.w), mx.chairs) / (run.gTempo || 1))) { this.audOpt = opt; b.label.setText('STOP').setColor(C.gold); }
  }
  // What a draft option would do to the band, if it would change the style: { name, isNew }. Compared with where
  // the wheel is already heading (not with what is on air), and on a full wheel checked for every slot the new
  // rune could replace: the card only names a style when every slot gives that one.
  mixStyle(opt) {
    const run = this.run, air = G.audio.mixer.air, sty = mx => allocate(seats(genreMix(mx.w), air), air, { first: ELEM_GENRE[mx.first] }).style;
    const now = sty(run.mixOf(run.wheel)).name;
    const slots = run.needsSlot(opt) ? [...Array(run.size).keys()] : [undefined];
    const out = slots.map(s => run.mixIf(opt, s)).filter(Boolean).map(sty).filter(s => s.name !== now);
    if (!out.length) return null;
    if (out.length < slots.length || out.some(s => s.name !== out[0].name)) return { name: 'varies by slot', isNew: false };
    return { name: out[0].name, isNew: !save.styles.includes(out[0].id) };
  }
  wheelSig() { const r = this.run; let s = ''; for (let i = 0; i < r.size; i++) { const q = r.wheel[i]; s += q ? q.id + q.lvl + r.res[i] : '-'; } return s; }

  // ---------------- frame ----------------
  update(t, dms) {
    if (G.hidden) return;
    const dt = Math.min(0.05, dms / 1000), run = this.run, K = this.keys, m = this.hm;
    let ix = 0, iz = 0;
    if (K) {
      if (K.A.isDown || K.LEFT.isDown) ix -= 1; if (K.D.isDown || K.RIGHT.isDown) ix += 1; if (K.W.isDown || K.UP.isDown) iz -= 1; if (K.S.isDown || K.DOWN.isDown) iz += 1;
      if (Phaser.Input.Keyboard.JustDown(K.SPACE) || Phaser.Input.Keyboard.JustDown(K.SHIFT)) run.input.dash = true;
      if (Phaser.Input.Keyboard.JustDown(K.E)) run.input.drop = true;
      if (Phaser.Input.Keyboard.JustDown(K.ESC) || Phaser.Input.Keyboard.JustDown(K.P)) { if (!this.ov) this.openOverlay('pause'); else if (this.ovKind === 'pause') this.closeOverlay(); }
    }
    this.jg.clear();
    if (this.joy && !this.ov) {
      const j = this.joy, R = 52 * m.S; let dx = j.x - j.ox, dy = j.y - j.oy; const d = Math.hypot(dx, dy);
      if (d > R) { j.ox += dx * (1 - R / d); j.oy += dy * (1 - R / d); dx = j.x - j.ox; dy = j.y - j.oy; }
      if (d > R * 0.12) { ix = dx / R; iz = dy / R; }
      this.jg.lineStyle(3 * m.S, 0xffffff, 0.25); this.jg.strokeCircle(j.ox, j.oy, R); this.jg.fillStyle(0xffffff, 0.35); this.jg.fillCircle(j.x, j.y, 20 * m.S);
    }
    run.input.x = ix; run.input.z = iz;
    const W = G.world;
    if (this.ov) G.audio.idle(dt);
    if (!this.ov) {
      if (W.hitstopT > 0) W.hitstopT -= dt; else run.update(dt);
      if (run.pending.length && (run.state === 'play' || (run.state === 'clear' && run.stage.clearT <= 0.3))) this.openOverlay(run.pending.shift());   // the stage-clear chord gets its two seconds in the open; the relic and the level-ups follow it
      else if (run.state === 'shop') { const d = this.shopData; this.shopData = null; this.openOverlay('shop', d || undefined); }
      else if (run.state === 'dead') { if (!this.deadT) clearRun(); this.deadT += dt; if (this.deadT > 1.3) this.openOverlay('over'); }
    }
    W.render(run, this.ov ? dt * 0.15 : dt);
    this.hudTick(false);
    if (this.ov && this.ov.tick) this.ov.tick();
  }

  // ---------------- overlays ----------------
  openOverlay(kind, data) {
    if (this.ovRoot) this.ovRoot.destroy(true);
    if (this.audOpt) { this.audOpt = null; G.audio.audition(null); }
    this.joy = null; this.run.input.x = this.run.input.z = 0;
    const m = this.m, o = this.ovRoot = this.add.container(0, 0).setScale(m.S).setDepth(10);
    const dim = this.add.graphics(); dim.fillStyle(0x0b0714, kind === 'over' || kind === 'pause' ? 0.88 : 0.78); dim.fillRect(0, 0, m.UW, m.UH); o.add(dim);
    const z = this.add.zone(m.UW / 2, m.UH / 2, m.UW, m.UH).setInteractive(); o.add(z);
    if (this.ovKind !== kind && (kind === 'level' || kind === 'relic' || kind === 'shop')) G.lockUntil = performance.now() + 380;
    this.ov = {}; this.ovKind = kind; this.ovData = data; this.swapSel = -1; G.audio.hold(true, kind);
    this.root.setAlpha(kind === 'over' ? 0 : 0.35);
    ({ level: this.ovChoice, relic: this.ovChoice, shop: this.ovShop, pause: this.ovPause, over: this.ovOver, tut: this.ovTut })[kind].call(this, o, kind, data);
    if (kind !== 'pause' && kind !== 'tut') { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 140 }); }
  }
  closeOverlay() { const w = G.audio.beatIn(); this.audOpt = null; G.audio.hold(false); if (w != null && this.run && this.run.state === 'play') this.run.stepT = w * this.run.stepRate();   // the wheel picks up on the loop's next beat: the pulse never breaks
    if (this.ovRoot) this.ovRoot.destroy(true); this.ovRoot = null; this.ov = null; this.ovKind = null; this.ovData = null; this.root.setAlpha(1); this.hudTick(true);
    for (const p of this.input.manager.pointers) if (p.isDown && !this.joy) this.joy = { id: p.id, ox: p.x, oy: p.y, x: p.x, y: p.y }; }

  // editable wheel used on choice / shop / pause screens
  editWheel(o, y, replaceCb) {
    const m = this.m, run = this.run, size = Math.min(38, (330 - run.size * 4) / run.size);
    const sel = this.add.graphics();
    const w = this.wheelRow(o, m.cx, y, size, i => {
      if (this.ov.replace) { replaceCb(i); return; }
      if (this.swapSel < 0) { this.swapSel = i; G.audio.sfx('ui'); }
      else { if (this.swapSel !== i) { run.swap(this.swapSel, i); G.audio.sfx('pick'); if (this.ovKind === 'shop' && this.ovData) this.checkpoint(this.ovData); } this.swapSel = -1; w.refresh(); shares(); roles(); }
      draw();
    });
    w.c.add(sel);
    // under each spell: its share of the damage dealt this stage (the whole run, before a stage has seen any)
    const sh = run.dmgShare(), lab = w.slots.map(sl => txt(this, sl, 0, size / 2 + 15, '', 8, C.dim, 0.5, 0.5));
    const shares = () => { const cnt = {}; for (let i = 0; i < run.size; i++) { const q = run.wheel[i]; if (q) cnt[q.id] = (cnt[q.id] || 0) + 1; }
      let top = 0; const v = lab.map((t, i) => { const q = run.wheel[i]; return q && RUNES[q.id].type === 'spell' && sh.total > 0 ? (sh.by[q.id] || 0) / cnt[q.id] : -1; }); for (const x of v) if (x > top) top = x;
      lab.forEach((t, i) => t.setText(v[i] < 0 ? '' : Math.round(v[i] * 100) + '%').setColor(v[i] > 0 && v[i] === top ? C.gold : C.dim)); };
    shares();
    // above each slot: the rune's chair in the band, lit while it is the one holding it (dim: someone else has that chair)
    const SHORT = { kit: 'DRUM', bass: 'BASS', comp: 'CHRD', lead: 'LEAD', color: 'COLR' }, role = w.slots.map(sl => txt(this, sl, 0, -size / 2 - 3, '', 7, C.dim, 0.5, 1));
    const roles = () => { const T = this.bandTable(run.mixOf(run.wheel));
      role.forEach((t, i) => { const q = run.wheel[i]; if (!q) { t.setText(''); return; } const R = RUNES[q.id]; if (R.type === 'mod') { t.setText('PERC').setColor(hexs(ELEM.mod.c)); return; }
        if (R.fusion) { const mine = ['kit', 'bass', 'color'].filter(k => T.who[k] === q.id).concat(['comp', 'lead'].filter(k => T.who[k].includes(q.id))); t.setText(mine.map(k => SHORT[k]).join('+')).setColor(hexs(ELEM[R.elem].c)); return; }
        const ch = RUNE_CHAIR[q.id]; if (!ch) { t.setText(''); return; } const k = ch[0], on = k === 'comp' || k === 'lead' ? T.who[k].includes(q.id) : T.who[k] === q.id; t.setText(SHORT[k]).setColor(on ? hexs(ELEM[R.elem].c) : '#5d5878'); }); };
    roles();
    const draw = () => { sel.clear(); if (this.swapSel >= 0) { const x = (this.swapSel - (run.size - 1) / 2) * (size + 4); sel.lineStyle(2, 0xffffff, 1); sel.strokeRect(x - size / 2 - 2, -size / 2 - 2, size + 4, size + 4); } };
    this.ov.hint = txt(this, o, m.cx, y + size / 2 + 29, 'YOUR WHEEL: tap two slots to swap them' + (sh.total > 0 ? '.  % = damage ' + (sh.stage ? 'this stage' : 'this run') : ''), 9, C.dim);
    return w;
  }
  card(o, x, y, w, h, opt, cb, price) {
    const run = this.run, c = this.add.container(x, y); o.add(c);
    let icon, name, tag, desc, col = 0x8a7fd0, tint;
    if (opt.kind === 'rune' || opt.kind === 'up') {
      const R = RUNES[opt.id]; icon = 'rune_' + opt.id; name = R.name; col = ELEM[R.elem].c;
      if (opt.kind === 'rune') { tag = `NEW  ${ELEM[R.elem].name.toUpperCase()}  -  ${this.chairLabel(opt.id)}`; desc = R.desc; }
      else { tag = `UPGRADE  LV ${opt.lvl} > ${opt.lvl + 1}${opt.lvl + 1 >= MAX_RUNE_LVL ? '  (MAX)' : ''}  -  ${this.chairLabel(opt.id)}`; desc = R.up[opt.lvl - 1]; }
      const fp = fusionPartners(opt.id); if (fp.length && h >= 70) desc += '\nSignature fusion with ' + fp.map(id => RUNES[id].name).join(' or ') + ' (both MAX, side by side)';
    } else if (opt.kind === 'fuse') {
      const R = RUNES[opt.id]; icon = 'rune_' + opt.id; name = R.name; col = 0xffcd75; tag = `FUSION  ${RUNES[opt.a].name} + ${RUNES[opt.b].name}`; desc = R.desc + (R.duet ? '' : '\nMerges both runes into one and frees a slot.');
    } else if (opt.kind === 'passive') { const P = PASSIVES[opt.id]; icon = P.icon; name = P.name; tag = `TOME  ${opt.lvl + 1}/${P.max}`; desc = P.desc; tint = 0xa7f070; col = 0xa7f070; }
    else if (opt.kind === 'relic') { const R = RELICS[opt.id]; icon = R.icon; name = R.name; tag = R.pact ? 'PACT  -  free, but read it twice' : 'RELIC'; desc = R.desc; tint = R.pact ? 0xff5c7a : 0xffcd75; col = R.pact ? 0xff5c7a : 0xffcd75; }
    else if (opt.kind === 'gold') { icon = 'i_coin'; name = `${opt.v} Gold`; tag = 'TREASURE'; desc = 'A little pocket money.'; tint = 0xffcd75; col = 0xffcd75; }
    else { icon = 'i_heart'; name = 'Encore Snack'; tag = 'HEAL'; desc = `Restore ${opt.v}% of your HP.`; tint = 0xff5c7a; col = 0xff5c7a; }
    const g = this.add.graphics(); c.add(g);
    g.fillStyle(C.ink, 0.9); g.fillRect(-w / 2 + 3, -h / 2 + 4, w - 2, h);
    box(g, -w / 2, -h / 2, w, h, C.panel, col);
    g.fillStyle(col, 0.12); g.fillRect(-w / 2 + 2, -h / 2 + 2, 56, h - 4);
    const ic = img(this, c, -w / 2 + 30, 0, icon, icon.startsWith('rune_') ? 3 : 4, tint);
    const sm = h < 70;
    const tagT = txt(this, c, -w / 2 + 66, -h / 2 + (sm ? 2 : 8), tag, 9, hexs(col), 0, 0);
    const nameT = txt(this, c, -w / 2 + 66, -h / 2 + (sm ? 12 : 20), name, sm ? 14 : 16, C.text, 0, 0);
    const musical = opt && (opt.kind === 'rune' || opt.kind === 'up' || opt.kind === 'fuse'), sy = musical ? this.mixStyle(opt) : null, note = musical ? this.bandNote(opt) : null, hearable = !!(note || sy) && !opt.sold && !!this.ov;
    txt(this, c, -w / 2 + 66, -h / 2 + (sm ? 29 : 41), desc, sm ? 8 : 10, C.dim, 0, 0, { wrap: w - 76 - (price ? 46 : 0), ls: 0 });
    if (price) c.price = txt(this, c, w / 2 - 10, hearable ? -8 : 0, String(price), 16, C.gold, 1, 0.5, { bold: true });
    if (musical) {
      // right of the name: what the pick does to the band, and the style it would mix to (wrapped into that column)
      const lines = []; if (note) lines.push(note); if (sy) lines.push('MIX > ' + sy.name.toUpperCase() + (sy.isNew ? '   NEW' : ''));
      // (HEAR sits in the top right corner, or under the price: on a low card the lines stop short of it, on a tall one they start below it)
      const side = (price ? 46 : 0) + (hearable && !price && sm ? 40 : 0);
      if (lines.length) txt(this, c, w / 2 - 8 - side, -h / 2 + (sm ? 12 : hearable && !price ? 23 : 20), lines.join('\n'), 8, sy && sy.isNew ? C.gold : C.cyan, 1, 0, { wrap: Math.max(60, w - 80 - side - nameT.width), ls: 1 });
      // HEAR: audition the band with this pick (only where the pick changes what plays)
      if (hearable) {
        const b = this.add.container(x + w / 2 - (price ? 27 : 22), price ? y + h / 2 - 11 : y - h / 2 + 12), bg = this.add.graphics(); o.add(b); box(bg, -17, -8, 34, 16, C.panel2, 0x73eff6); b.add(bg);
        b.label = txt(this, b, 0, -1, 'HEAR', 8, C.cyan, 0.5, 0.5, { bold: true }); tap(this, b, 40, 24, () => { G.audio.sfx('ui'); this.hear(opt, b); }, { instant: true });
        (this.ov.hear = this.ov.hear || []).push(b); c.hearBtn = b; b.setAlpha(0); this.tweens.add({ targets: b, alpha: 1, delay: 220, duration: 160 });
      }
    }
    c.ic = ic; c.gfx = g;
    tap(this, c, w, h, () => cb(opt, c));
    return c;
  }

  ovChoice(o, kind) {
    const m = this.m, run = this.run, x = m.cx, isLvl = kind === 'level';
    const opts = this.ovData || (isLvl ? run.levelChoices() : run.relicChoices()); this.ovData = opts;
    if (!this._sfxed) G.audio.sfx(isLvl ? 'levelup' : 'chest'); this._sfxed = true;
    const n = opts.length, ch = Math.min(84, (m.UH - 300) / n), top = Math.max(96, (m.UH - (n * (ch + 8) + 190)) / 2 + 40);
    const fuse = opts.some(q => q.kind === 'fuse');
    const title = txt(this, o, x, top - 44, fuse ? 'FUSION READY!' : isLvl ? 'LEVEL UP!' : 'RELIC FOUND', 30, fuse ? C.gold : isLvl ? C.cyan : C.gold, 0.5, 0.5, { bold: true, stroke: 6 });
    this.tweens.add({ targets: title, scale: 1.08, duration: 300, yoyo: true, repeat: -1 });
    txt(this, o, x, top - 20, isLvl ? `LEVEL ${run.level}  -  CHOOSE ONE` : 'CHOOSE ONE', 10, C.dim);
    let picked = null;
    const done = (opt, slot) => { run.applyChoice(opt, slot); G.audio.sfx(opt.kind === 'fuse' ? 'fuse' : 'pick'); this._sfxed = false; this.closeOverlay(); };
    const cards = opts.map((opt, i) => this.card(o, x, top + i * (ch + 8) + ch / 2, 336, ch, opt, (op, c) => {
      if (run.needsSlot(op)) { picked = op; this.ov.replace = true; cards.forEach(q => q.setAlpha(q === c ? 1 : 0.4)); this.ov.hint.setText('WHEEL FULL: tap the slot to REPLACE').setColor(C.gold); G.audio.sfx('ui'); }
      else done(op);
    }));
    cards.forEach((c, i) => { c.setScale(0.8); c.setAlpha(0); this.tweens.add({ targets: c, scale: 1, alpha: 1, delay: 60 * i, duration: 160, ease: 'Back.easeOut' }); });
    const wy = top + n * (ch + 8) + 34;
    this.editWheel(o, wy, i => done(picked, i));
    if (isLvl) {
      btn(this, o, x - 86, wy + 76, 150, 34, `REROLL (${run.rerolls})`, () => { run.rerolls--; this._sfxed = true; this.openOverlay(kind); }, { size: 12 }).setDisabled(run.rerolls <= 0);
      btn(this, o, x + 86, wy + 76, 150, 34, `SKIP  +${run.s.skipGold}g`, () => { run.gold += run.s.skipGold; this._sfxed = false; this.closeOverlay(); }, { size: 12 });
    }
  }

  ovShop(o) {
    const m = this.m, run = this.run, x = m.cx;
    const d = this.ovData || (this.ovData = { offers: run.shopOffers(), next: run.nextStageOptions() });
    this.checkpoint(d);
    const top = Math.max(50, (m.UH - 600) / 2 + 50) + m.top;
    txt(this, o, x, top, 'BACKSTAGE', 28, C.pink, 0.5, 0.5, { bold: true, stroke: 6 });
    const gold = txt(this, o, x, top + 24, '', 14, C.gold, 0.5, 0.5, { bold: true });
    const refresh = () => gold.setText(`GOLD ${run.gold}`); refresh();
    const ch = Math.min(60, (m.UH - top - 300) / d.offers.length - 5);
    d.offers.forEach((of, i) => {
      const c = this.card(o, x, top + 46 + i * (ch + 5) + ch / 2, 336, ch, of, (op, cc) => {
        if (op.sold) return;
        if (run.gold < op.price || (op.kind === 'heal' && run.p.hp >= run.s.maxHp)) { G.audio.sfx('deny'); return; }
        run.gold -= op.price; run.applyChoice(op); op.sold = true; G.audio.sfx('buy'); this.openOverlay('shop', d);
      }, of.sold ? 'SOLD' : of.price === 0 ? 'FREE' : of.price);
      if (of.sold) c.setAlpha(0.3); else if (run.gold < of.price) c.price.setColor(C.red);
    });
    const wy = top + 46 + d.offers.length * (ch + 5) + 28;
    this.editWheel(o, wy, () => {});
    // two roads on: each is a place and a twist. Before the finale the places differ.
    const ny = wy + 62, same = d.next[0].biome === d.next[1].biome;
    txt(this, o, x, ny, same ? `NEXT: STAGE ${run.stage.n + 2}  ${d.next[0].biome.name}` : `STAGE ${run.stage.n + 2}: WHERE NEXT?`, 12, same ? hexs(d.next[0].biome.acc) : C.text, 0.5, 0.5, { bold: true });
    d.next.forEach((mu, i) => {
      const nb = mu.biome;
      const b = btn(this, o, x + (i ? 86 : -86), ny + 48, 164, 72, same ? mu.name : nb.name, () => { this.closeOverlay(); run.startStage(run.stage.n + 1, mu.id, nb.id); }, { size: same ? 13 : 12, color: same ? C.text : hexs(nb.acc), fill: 0x2a1640, border: nb.acc, sfx: 'pick' });
      b.label.y = -24; if (!same) txt(this, b, 0, -10, mu.name, 10, C.text); txt(this, b, 0, 5, mu.desc, 9, C.red); txt(this, b, 0, 19, mu.bonus || 'no bonus', 9, C.green);
    });
    if (run.c.cleared >= 5) btn(this, o, x, ny + 108, 220, 30, 'TAKE A BOW  (end run, bank echoes)', () => { run.state = 'won'; this.openOverlay('over'); }, { size: 10, color: C.gold });
  }

  ovPause(o) {
    const m = this.m, run = this.run, x = m.cx, s = run.s; let y = Math.max(70, m.UH / 2 - 230) + m.top;
    txt(this, o, x, y, 'PAUSED', 30, C.text, 0.5, 0.5, { bold: true, stroke: 6 }); y += 28;
    txt(this, o, x, y, `NOW PLAYING: ${G.audio.info()}  -  ${run.meter}  ${run.bpm()} BPM`, 9, C.cyan); y += 13;
    { // the band: who holds each chair (a rune), or the session player's genre
      const T = this.bandTable(run.mixOf(run.wheel)), nm = id => RUNES[id].name, gn = g => GENRES[g].name + ' session', many = k => (T.who[k].length ? T.who[k].map(nm).join(' + ') : gn(Object.keys(k === 'comp' ? T.lvl.comp : { [T.lead[0].g]: 1 })[0]));
      const line = `DRUMS ${T.who.kit ? nm(T.who.kit) : gn(T.own.kit)}  -  BASS ${T.who.bass ? nm(T.who.bass) : gn(T.own.bass)}  -  CHORDS ${many('comp')}  -  LEAD ${many('lead')}  -  COLOUR ${T.who.color ? nm(T.who.color) : 'nobody'}${run.band && run.band.perc > 0 ? '  -  HAND DRUMS' : ''}`;
      const lt = txt(this, o, x, y - 4, line.toUpperCase(), 8, C.dim, 0.5, 0, { wrap: 340, ls: 1 }); y += lt.displayHeight + 32; }   // (room for the chair labels over the slots)
    this.editWheel(o, y, () => {}); y += 60;
    const pas = Object.keys(run.passives).map(id => `${PASSIVES[id].name} ${run.passives[id]}`).join('   ') || 'No tomes yet';
    txt(this, o, x, y, pas, 9, C.green, 0.5, 0, { wrap: 330 }); y += 30;
    txt(this, o, x, y, `DMG x${s.dmg.toFixed(2)}   TEMPO x${s.tempo.toFixed(2)}   CRIT ${Math.round(s.crit * 100)}%   AREA x${s.area.toFixed(2)}\nARMOR ${s.armor}   SPEED ${s.speed.toFixed(1)}   KILLS ${run.kills}   TIME ${fmtTime(run.time)}`, 9, C.dim, 0.5, 0, { ls: 4 }); y += 34;
    { const sh = run.dmgShare(), rest = Object.keys(sh.by).filter(k => k[0] === '_' && sh.by[k] >= 0.005).sort((a, b) => sh.by[b] - sh.by[a]).map(k => `${srcName(k).toUpperCase()} ${Math.round(sh.by[k] * 100)}%`);
      txt(this, o, x, y, `ON BEAT ${run.c.onBeat}/${run.c.dashes} DASHES   GROOVE ${run.groove}/${TUNE.grooveMax}${rest.length ? '\n' + rest.join('   ') : ''}`, 9, C.gold, 0.5, 0, { ls: 4, wrap: 336 }); } y += 30;
    run.relics.slice(0, 8).forEach((id, i) => { const R = RELICS[id]; img(this, o, x - 160, y + i * 17 + 5, R.icon, 2, 0xffcd75); txt(this, o, x - 146, y + i * 17 + 5, `${R.name}: ${R.desc}`, 8, C.dim, 0, 0.5); });
    const by = Math.max(y + 8 * 17 + 30, m.UH - m.bot - 110);
    btn(this, o, x, by, 220, 44, 'RESUME', () => this.closeOverlay(), { size: 20, fill: 0x7a1f6a, border: 0xff5ccd });
    btn(this, o, x, by + 50, 220, 30, this._quit ? 'TAP AGAIN TO END RUN' : 'END RUN', () => { if (this._quit) { run.state = 'dead'; this.openOverlay('over'); } else { this._quit = true; this.openOverlay('pause'); } }, { size: 11, color: C.red });
  }

  ovTut(o) {
    const m = this.m, x = m.cx, y = m.UH / 2;
    panel(this, o, x, y, 330, 330, C.panel, 0xff5ccd);
    txt(this, o, x, y - 135, 'HOW TO PLAY', 24, C.pink, 0.5, 0.5, { bold: true });
    const lines = [[m.touch ? 'DRAG anywhere to move.' : 'WASD / arrows to move.', C.text], ['Your WHEEL casts by itself, one slot per beat.', C.cyan], ['Level up to add RUNES. ORDER matters: mods boost\nthe next spell, the DOWNBEAT (gold bar) hits hardest.', C.text], ['DASH through danger: ON THE BEAT it hits back.\nFill the DROP meter with kills for double tempo.', C.gold], ['Two MAX runes side by side can FUSE.\nMore slots change the time signature.', C.pink], ['Survive the timer, beat the boss, go deeper.', C.text]];
    lines.forEach(([s, c], i) => txt(this, o, x, y - 96 + i * 37, s, 11, c, 0.5, 0.5, { ls: 2 }));
    btn(this, o, x, y + 128, 180, 40, "LET'S GO", () => { save.seenTutorial = true; persist(); this.closeOverlay(); }, { size: 18, fill: 0x7a1f6a, border: 0xff5ccd, sfx: 'pick' });
  }
  openTutorial() { this.openOverlay('tut'); }

  ovOver(o) {
    const m = this.m, run = this.run, x = m.cx;
    if (!this.banked) {
      const sm = run.summary(), st = save.stats;
      save.echoes += sm.echoes; st.echoesTotal += sm.echoes; st.kills += sm.kills; st.runs++; st.time += sm.time; if (sm.won) st.wins++;
      st.bestStage = Math.max(st.bestStage, sm.cleared); st.bestLevel = Math.max(st.bestLevel, sm.level); st.bestCombo = Math.max(st.bestCombo, sm.maxCombo);
      let volUp = false; if (sm.won && run.volume >= save.maxVolume && save.maxVolume < 12) { save.maxVolume++; save.volume = save.maxVolume; volUp = true; }
      for (const id of run.fusedIds) if (!save.fusions.includes(id)) save.fusions.push(id);
      save.beatBias = run.bias; const feats = checkFeats(sm); persist(); clearRun();
      this.banked = { sm, feats, volUp };
    }
    const { sm, feats, volUp } = this.banked, won = sm.won;
    let y = Math.max(60, m.UH / 2 - 250) + m.top;
    txt(this, o, x, y, won ? 'STANDING OVATION' : 'SILENCED', won ? 28 : 36, won ? C.gold : C.red, 0.5, 0.5, { bold: true, stroke: 6 }); y += 30;
    txt(this, o, x, y, `${run.char.name}  -  STAGE ${sm.stage}  ${run.stage.biome.name}`, 10, C.dim); y += 13;
    if (!won && sm.killer) { txt(this, o, x, y, 'SILENCED BY ' + sm.killer, 9, C.red, 0.5, 0.5, { wrap: 336 }); y += 13; }
    if (this.setlist.length) txt(this, o, x, y, 'SETLIST: ' + this.setlist.map(id => this.styleName(id)).join(', ').toUpperCase(), 8, C.cyan, 0.5, 0.5, { wrap: 330 }); y += 13;
    { const sh = run.dmgShare(true), top = Object.keys(sh.by).sort((a, b) => sh.by[b] - sh.by[a]).slice(0, 3).filter(k => sh.by[k] >= 0.01);
      if (top.length) txt(this, o, x, y, 'TOP DAMAGE: ' + top.map(k => `${srcName(k)} ${Math.round(sh.by[k] * 100)}%`).join(',  ').toUpperCase(), 8, C.gold, 0.5, 0.5, { wrap: 336 }); } y += 13;
    panel(this, o, x, y + 71, 300, 143);
    const rows = [['TIME', fmtTime(sm.time)], ['LEVEL', sm.level], ['KILLS', sm.kills], ['BEST COMBO', 'x' + sm.maxCombo], ['STAGES CLEARED', sm.cleared], ['REACTIONS', sm.reactions], ['ON-BEAT DASHES', `${sm.onBeat}/${sm.dashes}`]];
    rows.forEach(([k, v], i) => { txt(this, o, x - 132, y + 14 + i * 19, k, 11, C.dim, 0, 0.5); txt(this, o, x + 132, y + 14 + i * 19, String(v), 12, C.text, 1, 0.5, { bold: true }); });
    y += 165;
    const et = txt(this, o, x, y, '+0 ECHOES', 26, C.pink, 0.5, 0.5, { bold: true, stroke: 5 });
    this.tweens.addCounter({ from: 0, to: sm.echoes, duration: 900, ease: 'Cubic.easeOut', onUpdate: tw => et.setText(`+${Math.round(tw.getValue())} ECHOES`) });
    y += 22; txt(this, o, x, y, `TOTAL ${save.echoes}`, 10, C.dim); y += 20;
    const notes = feats.map(f => `FEAT: ${f.name}  +${f.echo}${f.unlock ? '  (new rune: ' + RUNES[f.unlock].name + ')' : ''}`); if (volUp) notes.unshift(`VOLUME ${save.maxVolume} UNLOCKED - your next run starts there`);
    notes.slice(0, 5).forEach((s, i) => { const t = txt(this, o, x, y + i * 15, s, 10, C.gold, 0.5, 0.5, { bold: true }); t.setAlpha(0); this.tweens.add({ targets: t, alpha: 1, delay: 600 + i * 200, duration: 200 }); });
    const by = Math.max(y + 90, m.UH - m.bot - 120);
    btn(this, o, x, by, 220, 48, 'PLAY AGAIN', () => this.scene.restart(), { size: 22, fill: 0x7a1f6a, border: 0xff5ccd, sfx: 'pick' });
    btn(this, o, x, by + 54, 220, 36, 'SPEND ECHOES', () => this.scene.start('menu'), { size: 14, color: C.gold });
  }
}

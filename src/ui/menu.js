import Phaser from 'phaser';
import { G, C, makeRoot, txt, img, btn, panel, tap, clear, hexs } from './kit.js';
import { ELEM_GENRE, GENRES, RUNE_CHAIR, CHAIR_NAME } from '../music.js';
import { ALL_STYLES, mixForStyle } from '../blend.js';
import { save, persist, resetSave, metaLvl, checkFeats, metaTotals, loadRun, clearRun } from '../save.js';
import { Run } from '../game.js';
import { CHARS, META, metaCost, RUNES, RUNE_IDS, ELEM, FEATS, FUSIONS, DUETS, SKINS, VOLUME_MAX, volumeDesc, TIPS, BIOMES } from '../data.js';

export class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }
  create() {
    this.view = 'home'; this.sel = 0; this.confirm = false;
    this.charIdx = Math.max(0, CHARS.findIndex(c => c.id === save.char));
    G.world.reset(); G.world.biome(BIOMES[(Math.random() * BIOMES.length) | 0]);
    this.charSong(); this.mt = 0.3; this.mb = 0; this.runeTab = 'runes';
    const got = checkFeats(null); if (got.length) persist();
    this.tip = Phaser.Utils.Array.GetRandom(TIPS);
    this.build();
    this.scale.on('resize', this.build, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.build, this));
  }
  // the title tune is composed for the selected character's starting runes
  charSong() { const mix = {}; for (const id of CHARS[this.charIdx].start) { const e = RUNES[id].elem; mix[e] = (mix[e] || 0) + 1; } G.audio.setMix(mix, { now: true }); G.audio.newSong(); this.playing = null; this.mb = 0; this.mB = 4; this.mU = 4; }
  go(view) { this.view = view; this.sel = 0; this.confirm = false; this._newSure = false; this.build(); }
  update(t, dms) {
    if (G.hidden) return;
    const c = CHARS[this.charIdx];
    G.world.renderMenu(Math.min(0.05, dms / 1000), c.id, c.start, this.view === 'looks' ? SKINS[this.sel].id : save.skin);
    // title music: a freshly composed tune in 4/4
    this.mt = Math.max(-0.1, this.mt - dms / 1000);
    // at the style's own tempo
    if (this.mt <= 0) { const B = this.mB || 4, U = this.mU || 4, dur = (U === 8 ? 0.21 : 0.42) / G.audio.tempo(); this.mt += dur; G.audio.step({ beat: this.mb % B, beats: B, unit: U, dur }); this.mb++; }
  }
  header(title) {
    const r = this.root, m = this.m;
    txt(this, r, m.cx, 34 + m.top, title, 26, C.text, 0.5, 0.5, { bold: true });
    btn(this, r, m.cx - 142, 34 + m.top, 56, 30, '< BACK', () => this.go('home'), { size: 11 });
    this.echoTag(m.cx + 172, 34 + m.top);
  }
  echoTag(x, y) { const r = this.root; const t = txt(this, r, x, y, String(save.echoes), 16, C.pink, 1, 0.5, { bold: true }); img(this, r, x - t.width - 12, y, 'i_echo', 2, 0xff5ccd); }

  build() {
    clear(this);
    const r = makeRoot(this), m = this.m;
    const dim = this.add.graphics(); r.add(dim);
    if (this.view !== 'home') { dim.fillStyle(0x0b0714, 0.82); dim.fillRect(0, 0, m.UW, m.UH); }
    if (!SKINS.some(k => k.id === save.skin)) save.skin = 'wizard';
    this[this.view]();
  }

  home() {
    const r = this.root, m = this.m, x = m.cx, ch = CHARS[this.charIdx], owned = save.chars.includes(ch.id);
    const g = this.add.graphics(); r.add(g);
    g.fillGradientStyle(0x0b0714, 0x0b0714, 0x0b0714, 0x0b0714, 0.85, 0.85, 0, 0); g.fillRect(0, 0, m.UW, 190);
    g.fillGradientStyle(0x0b0714, 0x0b0714, 0x0b0714, 0x0b0714, 0, 0, 0.92, 0.92); g.fillRect(0, m.UH - 290, m.UW, 290);
    const logoY = 84 + m.top;
    const sh = txt(this, r, x + 3, logoY + 4, 'HEXBEAT', 62, '#5d275d', 0.5, 0.5, { bold: true, stroke: 0 });
    const logo = txt(this, r, x, logoY, 'HEXBEAT', 62, '#ffffff', 0.5, 0.5, { bold: true, stroke: 8 });
    logo.setTint(0xff5ccd, 0xff5ccd, 0x73eff6, 0x73eff6);
    this.tweens.add({ targets: [logo, sh], scale: 1.04, duration: 375, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    txt(this, r, x, logoY + 40, 'BUILD THE WHEEL. SURVIVE THE BEAT.', 11, C.dim);
    this.echoTag(m.UW - 12 - m.right, 20 + m.top);

    const by = m.UH - m.bot;
    // character picker
    txt(this, r, x, by - 262, ch.name, 24, owned ? C.text : C.dim, 0.5, 0.5, { bold: true });
    txt(this, r, x, by - 240, ch.desc + '  ' + ch.perk, 11, C.gold);
    const sx = x - (ch.start.length - 1) * 16;
    ch.start.forEach((id, i) => img(this, r, sx + i * 32, by - 214, 'rune_' + id, 2));
    btn(this, r, x - 130, by - 250, 40, 40, '<', () => { this.charIdx = (this.charIdx + CHARS.length - 1) % CHARS.length; this.pickChar(); }, { size: 20 });
    btn(this, r, x + 130, by - 250, 40, 40, '>', () => { this.charIdx = (this.charIdx + 1) % CHARS.length; this.pickChar(); }, { size: 20 });
    // volume
    const vy = by - 174;
    txt(this, r, x, vy, 'VOLUME ' + save.volume, 16, save.volume ? C.pink : C.text, 0.5, 0.5, { bold: true });
    txt(this, r, x, vy + 17, save.maxVolume === 0 && save.volume === 0 ? 'Beat The Conductor to unlock higher Volume.' : volumeDesc(save.volume), 9, C.dim, 0.5, 0.5, { wrap: 300 });
    btn(this, r, x - 80, vy, 30, 26, '-', () => { save.volume = Math.max(0, save.volume - 1); persist(); this.build(); }, { size: 16 }).setDisabled(save.volume <= 0);
    btn(this, r, x + 80, vy, 30, 26, '+', () => { save.volume = Math.min(save.maxVolume, save.volume + 1); persist(); this.build(); }, { size: 16 }).setDisabled(save.volume >= save.maxVolume);
    // play / unlock
    const sv = loadRun(), kept = sv && Run.valid(sv.run) && save.chars.includes(sv.run.char) ? sv.run : null;
    if (kept && owned) {
      // a run was left at a shop: pick it up, or (two taps) give it up for a new one
      const b = btn(this, r, x - 40, by - 116, 150, 52, 'CONTINUE', () => { G.resume = true; G.audio.unlock(); this.scene.start('run'); }, { size: 20, fill: 0x7a1f6a, border: 0xff5ccd, sfx: 'pick' });
      b.label.y = -9; txt(this, b, 0, 12, `${(CHARS.find(c => c.id === kept.char) || ch).name}  STAGE ${kept.n + 2}  LV ${kept.level}`, 9, C.gold);
      this.tweens.add({ targets: b, scale: 1.04, duration: 375, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const nb = btn(this, r, x + 78, by - 116, 70, 52, this._newSure ? 'SURE?' : 'NEW\nRUN', () => { if (this._newSure) { this._newSure = false; clearRun(); save.char = ch.id; persist(); G.audio.unlock(); this.scene.start('run'); } else { this._newSure = true; this.build(); } }, { size: 12, color: this._newSure ? C.red : C.text });
      nb.label.setAlign('center');
    } else if (owned) {
      const b = btn(this, r, x, by - 116, 220, 52, 'PLAY', () => { save.char = ch.id; persist(); G.audio.unlock(); this.scene.start('run'); }, { size: 28, fill: 0x7a1f6a, border: 0xff5ccd, sfx: 'pick' });
      this.tweens.add({ targets: b, scale: 1.05, duration: 375, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } else {
      btn(this, r, x, by - 116, 220, 52, 'UNLOCK  ' + ch.cost, () => { save.echoes -= ch.cost; save.chars.push(ch.id); save.char = ch.id; checkFeats(null); persist(); G.audio.sfx('chest'); this.build(); }, { size: 20, fill: 0x3a2a10, border: 0xffcd75, color: C.gold, sfx: 'buy' }).setDisabled(save.echoes < ch.cost);
    }
    txt(this, r, x, by - 76, this.tip, 9, C.dim, 0.5, 0.5, { wrap: 320 });
    const T = metaTotals(), nav = [['UPGRADES', 'upgrades', `${T.have}/${T.all}`], ['RUNES', 'runes', `${T.runes}/${T.runesAll}`], ['LOOKS', 'looks', `${save.skins.length}/${SKINS.length}`], ['FEATS', 'feats', `${T.feats}/${T.featsAll}`], ['OPTIONS', 'options', '']];
    nav.forEach(([label, view, sub], i) => { const bx = x - 140 + i * 70, b = btn(this, r, bx, by - 34, 66, 40, label, () => this.go(view), { size: 10 }); if (sub) { b.label.y = -7; txt(this, b, 0, 9, sub, 9, C.dim); } });
    // affordable upgrade hint
    if (META.some(u => metaLvl(u.id) < u.max && metaCost(u, metaLvl(u.id)) <= save.echoes)) { const dot = txt(this, r, x - 140 + 26, by - 52, '!', 14, C.gold, 0.5, 0.5, { bold: true }); this.tweens.add({ targets: dot, y: by - 56, duration: 300, yoyo: true, repeat: -1 }); }
  }
  pickChar() { this._newSure = false; this.charSong(); const c = CHARS[this.charIdx]; if (save.chars.includes(c.id)) { save.char = c.id; persist(); } this.build(); }

  // generic grid + detail layout
  grid(title, items, detail, pad = 0) {
    const big = items.length > 30, r = this.root, m = this.m, x = m.cx, cols = big ? 7 : 5, cell = big ? 46 : 62, half = big ? 21 : 28, y0 = (big ? 90 : 96) + m.top + pad;
    this.header(title);
    items.forEach((it, i) => {
      const cx = x - (cols - 1) * cell / 2 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell, c = this.add.container(cx, cy); r.add(c);
      const g = this.add.graphics(); c.add(g);
      const sel = i === this.sel;
      g.fillStyle(sel ? 0xffffff : C.line, 1); g.fillRect(-half, -half, half * 2, half * 2); g.fillStyle(sel ? C.panel2 : C.panel, 1); g.fillRect(-half + 2, -half + 2, half * 2 - 4, half * 2 - 4);
      const ic = img(this, c, 0, big ? -4 : -6, it.icon, big ? 2 : it.scale || 3, it.tint); if (it.dim) ic.setAlpha(0.35);
      if (it.lock) img(this, c, half - 10, -half + 10, 'i_lock', big ? 1 : 1.5, 0x9a94b8);
      if (it.icon2) { const i2 = img(this, c, half - 9, -half + 9, it.icon2, 1); if (it.dim) i2.setAlpha(0.35); }   // a hybrid shows both classes
      txt(this, c, 0, big ? 14 : 18, it.sub || '', big ? 8 : 9, it.subColor || C.dim);
      tap(this, c, half * 2, half * 2, () => { this.sel = i; this.confirm = false; G.audio.sfx('ui'); this.build(); });
    });
    const d = detail(items[this.sel], this.sel), py = y0 + Math.ceil(items.length / cols) * cell + 52;
    panel(this, r, x, py, 320, 132);
    txt(this, r, x, py - 46, d.name, 17, d.color || C.text, 0.5, 0.5, { bold: true });
    txt(this, r, x, py - 14, d.desc, 11, C.dim, 0.5, 0.5, { wrap: 290, ls: 2 });
    if (d.button) btn(this, r, x, py + 38, 190, 34, d.button.label, d.button.cb, { size: 14, fill: 0x3a2a10, border: 0xffcd75, color: C.gold, sfx: 'buy' }).setDisabled(!d.button.ok);
    else if (d.note) txt(this, r, x, py + 38, d.note, 12, d.noteColor || C.green, 0.5, 0.5, { bold: true });
  }
  looks() {
    const ch = CHARS[this.charIdx];
    const items = SKINS.map(k => { const own = save.skins.includes(k.id); return { icon: `hero_${ch.id}_${k.id}`, scale: 3, dim: !own, lock: !own, sub: save.skin === k.id ? 'WORN' : own ? '' : String(k.cost), subColor: save.skin === k.id ? C.green : C.gold }; });
    this.grid('LOOKS', items, (it, i) => {
      const k = SKINS[i], own = save.skins.includes(k.id), d = { name: k.name, desc: `${k.desc}\nCosmetic only. Shown in ${ch.name}'s colours.` };
      if (save.skin === k.id) d.note = 'WEARING THIS';
      else if (own) d.button = { label: 'WEAR', ok: true, cb: () => { save.skin = k.id; persist(); this.build(); } };
      else d.button = { label: `UNLOCK   ${k.cost}`, ok: save.echoes >= k.cost, cb: () => { save.echoes -= k.cost; save.skins.push(k.id); save.skin = k.id; persist(); this.build(); } };
      return d;
    });
  }
  upgrades() {
    const items = META.map(u => { const l = metaLvl(u.id); return { icon: u.icon, tint: l >= u.max ? 0xffcd75 : l > 0 ? 0xffffff : 0x8a84a8, sub: l >= u.max ? 'MAX' : `${l}/${u.max}`, subColor: l >= u.max ? C.gold : C.dim }; });
    this.grid('UPGRADES', items, (it, i) => {
      const u = META[i], l = metaLvl(u.id), cost = metaCost(u, l);
      return { name: `${u.name}  ${l}/${u.max}`, desc: u.desc, button: l < u.max ? { label: `BUY   ${cost}`, ok: save.echoes >= cost, cb: () => { save.echoes -= cost; save.meta[u.id] = l + 1; persist(); this.build(); } } : null, note: 'MAXED', noteColor: C.gold };
    });
  }
  runes() {
    const r0 = this.root, m0 = this.m;
    btn(this, r0, m0.cx, 66 + m0.top, 200, 24, this.runeTab === 'runes' ? 'SHOW FUSIONS >' : this.runeTab === 'fusions' ? 'SHOW STYLES >' : '< SHOW RUNES', () => { this.runeTab = this.runeTab === 'runes' ? 'fusions' : this.runeTab === 'fusions' ? 'crate' : 'runes'; this.sel = 0; this.build(); }, { size: 11, color: C.gold });
    if (this.runeTab === 'crate') {
      // the crate: every style the band can play. Found ones can be put on as the menu music.
      const all = typeof location !== 'undefined' && /soundcheck=1/.test(location.search), has = id => all || (save.styles || []).includes(id);
      const iconOf = g => 'rune_' + (RUNE_IDS.find(id => RUNES[id].elem === GENRES[g].elem) || RUNE_IDS[0]);
      const items = ALL_STYLES.map(s => ({ icon: iconOf(s.a), icon2: s.b ? iconOf(s.b) : null, dim: !has(s.id), sub: this.playing === s.id ? 'ON' : has(s.id) ? '' : '?', subColor: this.playing === s.id ? C.green : C.gold }));
      return this.grid(`STYLES  ${ALL_STYLES.filter(s => (save.styles || []).includes(s.id)).length}/${ALL_STYLES.length}`, items, (it, i) => {
        const s = ALL_STYLES[i], got = has(s.id), on = this.playing === s.id;
        const d = { name: got ? s.name : '???', color: got && s.b ? C.gold : C.text, desc: `${s.recipe}\n${s.b ? GENRES[s.a].name + ' x ' + GENRES[s.b].name : 'A single class on the decks'}${on ? '\nNOW PLAYING: ' + G.audio.info() + '  ' + this.mB + '/' + this.mU : ''}` };
        if (got) d.button = { label: on ? (all ? 'NEXT SONG / METER' : 'NEXT SONG') : 'PLAY', ok: true, cb: () => {
          if (on && all) { const k = [[4, 4], [3, 4], [5, 4], [6, 8]], j = (k.findIndex(q => q[0] === this.mB && q[1] === this.mU) + 1) % 4; this.mB = k[j][0]; this.mU = k[j][1]; } this.mb = 0;
          this.playing = s.id; G.audio.setMix(mixForStyle(s.id), { now: true }); G.audio.newSong(); this.build(); } };
        else { d.note = 'Play a run with this mix to find it'; d.noteColor = C.gold; }
        return d;
      }, 24);
    }
    if (this.runeTab === 'fusions') {
      const items = FUSIONS.map(f => { const got = (save.fusions || []).includes(f.id); return { icon: 'rune_' + f.id, dim: !got, sub: got ? 'MADE' : '', subColor: C.green }; });
      const made = (save.fusions || []).filter(id => RUNES[id] && RUNES[id].duet).length;   // every other pair of spells makes a duet: counted, not listed
      txt(this, this.root, this.m.cx, 85 + this.m.top, `SIGNATURE FUSIONS BELOW.  DUETS MADE: ${made}/${DUETS.length} (ANY OTHER TWO MAX SPELLS)`, 8, C.gold);
      return this.grid('FUSIONS', items, (it, i) => { const f = FUSIONS[i], got = (save.fusions || []).includes(f.id); return { name: f.name, color: hexs(ELEM[f.elem].c), desc: `${RUNES[f.a].name} + ${RUNES[f.b].name}  -  plays ${GENRES[ELEM_GENRE[f.elem]].name}\n${f.desc}`, note: got ? 'DISCOVERED' : 'Both MAX level, side by side on the wheel', noteColor: got ? C.green : C.gold }; }, 24);
    }
    const items = RUNE_IDS.map(id => { const R = RUNES[id], own = save.runes.includes(id); return { icon: 'rune_' + id, dim: !own, lock: !own, sub: own ? '' : R.feat ? 'FEAT' : String(R.cost), subColor: C.gold }; });
    this.grid('RUNES', items, (it, i) => {
      const id = RUNE_IDS[i], R = RUNES[id], own = save.runes.includes(id), feat = R.feat && FEATS.find(f => f.id === R.feat);
      const d = { name: R.name, color: hexs(ELEM[R.elem].c), desc: `${ELEM[R.elem].name} ${R.type === 'mod' ? '' : 'spell'}  -  plays ${GENRES[ELEM_GENRE[R.elem]].name} ${R.type === 'mod' ? 'hand percussion' : RUNE_CHAIR[id] ? CHAIR_NAME[RUNE_CHAIR[id][0]].toLowerCase() : ''}\n${R.desc}` };
      if (own) d.note = 'IN YOUR POOL';
      else if (feat) { d.note = `Feat: ${feat.desc}`; d.noteColor = C.gold; }
      else d.button = { label: `UNLOCK   ${R.cost}`, ok: save.echoes >= R.cost, cb: () => { save.echoes -= R.cost; save.runes.push(id); persist(); this.build(); } };
      return d;
    }, 24);
  }
  feats() {
    const items = FEATS.map(f => { const got = save.feats.includes(f.id); return { icon: 'i_star', tint: got ? 0xffcd75 : 0x4a4266, sub: got ? 'DONE' : '+' + f.echo, subColor: got ? C.green : C.pink }; });
    this.grid('FEATS', items, (it, i) => { const f = FEATS[i], got = save.feats.includes(f.id); return { name: f.name, desc: f.desc, note: `${got ? 'EARNED' : 'REWARD'}: ${f.echo} echoes${f.unlock ? ' + ' + RUNES[f.unlock].name : ''}`, noteColor: got ? C.green : C.pink }; });
  }
  options() {
    const r = this.root, m = this.m, x = m.cx, o = save.opts; let y = 92 + m.top;
    this.header('OPTIONS');
    for (const [k, label] of [['music', 'MUSIC'], ['sfx', 'SOUND FX'], ['shake', 'SCREEN SHAKE'], ['bloom', 'BLOOM GLOW'], ['haptics', 'VIBRATION']]) {
      btn(this, r, x, y, 260, 36, `${label}:  ${o[k] ? 'ON' : 'OFF'}`, () => { o[k] = !o[k]; persist(); this.build(); }, { size: 14, color: o[k] ? C.green : C.dim }); y += 44;
    }
    const s = save.stats;
    panel(this, r, x, y + 60, 300, 130);
    txt(this, r, x, y + 60, `RUNS ${s.runs}    WINS ${s.wins}\nKILLS ${s.kills}\nBEST STAGE ${s.bestStage}    BEST LEVEL ${s.bestLevel}\nBEST COMBO ${s.bestCombo}\nMAX VOLUME ${save.maxVolume}    ECHOES EARNED ${s.echoesTotal}`, 11, C.dim, 0.5, 0.5, { ls: 5 });
    btn(this, r, x, y + 156, 220, 32, this.confirm ? 'TAP AGAIN TO ERASE' : 'RESET ALL PROGRESS', () => { if (this.confirm) { resetSave(); Object.assign(G.world.opts, save.opts); G.world.opts = G.audio.opts = save.opts; this.charIdx = 0; this.go('home'); } else { this.confirm = true; this.build(); } }, { size: 12, fill: 0x3a1020, border: 0xff5c7a, color: C.red });
  }
}

// Measures every synth patch in Chromium's OfflineAudioContext, A-weighted, in dB: the loudest 125 ms of one note
// in three roles (a lead note, a bass note, a three-note chord) and the energy of a held lead note. The engine uses the table to keep a band's levels when a
// song swaps one player for another (synth.js LOUD), and new patches are set against the old ones with it.
//   npx vite --port 5391 &   then   node tools/patchcal.mjs [--json]
import { createRequire } from 'module';
const req = createRequire(import.meta.url);
let chromium; try { ({ chromium } = req('playwright')); } catch (e) { ({ chromium } = createRequire('/opt/node-tools/node_modules/')('playwright')); }
const b = await chromium.launch();
const page = await (await b.newContext()).newPage();
await page.goto('http://localhost:5391/game.html');
const out = await page.evaluate(async () => {
  const { Synth, PATCH } = await import('/src/synth.js');
  const SR = 44100, W = 0.45;
  // radix-2 FFT, in place
  const fft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  };
  const A = f => { const f2 = f * f, n = 12194 ** 2 * f2 * f2, d = (f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2); return n / d * 1.2589; };
  // loudness = the loudest 125 ms (hop 25 ms) of the first 0.45 s, A-weighted: how loud the note sounds at its
  // loudest, so a pluck and a held note of the same peak loudness read the same
  const N = 8192, WIN = Math.round(0.125 * SR), AW = new Float64Array(N / 2); for (let k = 1; k < N / 2; k++) AW[k] = A(k * SR / N) ** 2;
  const level = d => {
    const n0 = Math.round(0.05 * SR); let best = -200;
    for (let s = 0; s + WIN <= Math.round(W * SR); s += Math.round(0.025 * SR)) {
      const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < WIN; i++) re[i] = d[n0 + s + i] || 0; fft(re, im);
      let e = 0; for (let k = 1; k < N / 2; k++) e += (re[k] * re[k] + im[k] * im[k]) * AW[k]; best = Math.max(best, 10 * Math.log10(e / WIN / N + 1e-20));
    }
    return best;
  };
  // energy of the whole first 0.45 s: a held note carries far more of it than a plucked one of the same peak
  const energy = d => { const n0 = Math.round(0.05 * SR), n = Math.round(W * SR); let e = 0; const NB = 32768; const re = new Float64Array(NB), im = new Float64Array(NB); for (let i = 0; i < n; i++) re[i] = d[n0 + i] || 0; fft(re, im); const AWB = k => A(k * SR / NB) ** 2; for (let k = 1; k < NB / 2; k++) e += (re[k] * re[k] + im[k] * im[k]) * AWB(k); return 10 * Math.log10(e / n / NB + 1e-20); };
  const render = async (name, ev) => {
    const c = new OfflineAudioContext(1, Math.round(SR * 0.6), SR), syn = new Synth(c, { rand: () => 0.5 });
    const ws = c.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 6); ws.curve = curve;
    const dist = c.createGain(), dlp = c.createBiquadFilter(), dg = c.createGain(); dlp.frequency.value = 2600; dg.gain.value = 0.06; dist.connect(ws); ws.connect(dlp); dlp.connect(dg); dg.connect(c.destination);
    syn.note({ out: c.destination, dist }, ev, 0.05, 0.42, 1, name);
    const d = (await c.startRendering()).getChannelData(0);
    return ev.e ? energy(d) : level(d);
  };
  const res = {};
  for (const name of Object.keys(PATCH)) res[name] = {
    hi: +(await render(name, { n: 72, d: 1, v: 0.8 })).toFixed(1),
    lo: +(await render(name, { n: 40, d: 0.9, v: 0.8 })).toFixed(1),
    ch: +(await render(name, { n: 55, ns: [55, 60, 64], d: 1, v: 0.8 })).toFixed(1),
    he: +(await render(name, { n: 72, d: 2, v: 0.8, e: 1 })).toFixed(1),   // a held C5 (two beats), energy over 0.45 s
  };
  return res;
});
await b.close();
if (process.argv.includes('--json')) console.log(JSON.stringify(out));
else for (const k in out) console.log(k.padEnd(10), 'lead', String(out[k].hi).padStart(6), ' bass', String(out[k].lo).padStart(6), ' chord', String(out[k].ch).padStart(6), ' held', String(out[k].he).padStart(6));

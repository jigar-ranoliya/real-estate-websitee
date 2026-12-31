// Scroll > scene state. `t` is section index + progress through that section (0..1 of its full height).
export const IDS = ['hero', 'idea', 'collection', 'curtainA', 'walk', 'curtainB', 'anatomy', 'journey', 'statement', 'portal', 'contact'];
const at = (id, p) => IDS.indexOf(id) + p;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// az/el/dist = orbit camera; tx,ty,tz = look-at; sx,sy = shift the subject across the screen (fraction)
// solid/paint: 0..1 sweep; cut 0..1 section; explode 0..1; time 0 day, 1 dusk, 2 night
const K = [
  [at('hero', 0), { az: 0.42, el: 0.12, dist: 51, tx: 0, ty: 3.6, tz: 0, sx: 0, sy: 0.035, bg: '#e3d2bd', solid: 1, paint: 1, line: 0, cut: 0, explode: 0, time: 0, map: 0 }],
  [at('hero', 0.12), { bg: '#e3d2bd', solid: 1, paint: 1, line: 0, az: 0.42, sx: 0 }],
  [at('hero', 0.2), { line: 1 }],
  [at('hero', 0.3), { bg: '#2c3328' }],
  [at('hero', 0.62), { solid: 0, paint: 0, az: 0.2, sx: 0.2, el: 0.12, dist: 60, ty: 3.4, sy: 0.02 }],
  [at('idea', 0.12), { solid: 0, az: 0.12, el: 0.12 }],
  [at('idea', 0.34), { solid: 1, paint: 0 }],
  [at('idea', 0.42), { paint: 0, line: 1, el: 0.2, az: 0.44 }],
  [at('idea', 0.6), { paint: 1, line: 0, az: 0.58, el: 0.27, dist: 63, sx: 0.2, sy: 0.02, ty: 3.2 }],
  [at('idea', 0.8), { az: 0.72, el: 0.4, sx: 0.14, map: 0, dist: 66 }],
  [at('collection', 0), { az: 0.8, el: 0.8, dist: 90, sx: 0, tx: 0, tz: 0, ty: 0, map: 1 }],
  [at('collection', 0.1), { az: 0.6, el: 1.12, dist: 345, tx: 6, tz: 16, ty: 0, sx: 0, sy: 0 }],
  [at('collection', 0.14), { az: 0.6, el: 1.1, dist: 345, tx: 6, tz: 16, ty: 0, sx: 0 }],
  // stops are inserted here from STOPS
];
export const STOPS = [
  { key: 'villa', from: 0.21, to: 0.32, pos: [0, 0] },
  { key: 'tower', from: 0.39, to: 0.5, pos: [78, -62] },
  { key: 'courtyard', from: 0.56, to: 0.67, pos: [66, 58] },
  { key: 'terraces', from: 0.73, to: 0.88, pos: [-72, 52] },
];
const VIEW = { villa: [0.5, 0.36, 74, 2], tower: [0.72, 0.2, 128, 20], courtyard: [0.6, 0.56, 106, 1], terraces: [0.62, 0.3, 112, 7] };
STOPS.forEach((s, i) => {
  const [az, el, dist, ty] = VIEW[s.key];
  if (i) { const a = STOPS[i - 1], m = (a.to + s.from) / 2; K.push([at('collection', m), { dist: 190, el: 0.85 }]); }
  K.push([at('collection', s.from), { az: az - 0.12, el, dist, tx: s.pos[0], tz: s.pos[1], ty, sx: -0.19, sy: 0 }], [at('collection', s.to), { az: az + 0.16, el: el + 0.03, dist: dist * 0.96, tx: s.pos[0], tz: s.pos[1], ty, sx: -0.19 }]);
});
K.push(
  [at('collection', 1), { bg: '#2c3328', time: 0, map: 1 }],
  // walkthrough uses its own camera path below
  [at('curtainB', 0.3), { bg: '#171b17', map: 0, time: 0.12 }],
  [at('curtainB', 0.4), { az: 0.35, el: 0.24, dist: 60, tx: 0, ty: 4, tz: 0, sx: 0, sy: 0, explode: 0 }],
  [at('anatomy', 0.02), { az: 0.42, el: 0.22, explode: 0, dist: 62, ty: 4 }],
  [at('anatomy', 0.24), { explode: 1, az: 0.62, el: 0.26, dist: 94, ty: 10.3, sx: -0.045 }],
  [at('anatomy', 0.74), { explode: 1, az: 1.05, el: 0.3, dist: 94, ty: 10.3, sx: -0.045, bg: '#171b17', time: 0.12 }],
  [at('anatomy', 0.98), { explode: 0, az: 0.5, el: 0.8, dist: 66, ty: 2, sx: 0.08 }],
  [at('journey', 0), { bg: '#e3d2bd', time: 0, cut: 0, el: 0.95, az: 0.3 }],
  [at('journey', 0.08), { cut: 0 }],
  [at('journey', 0.24), { cut: 1, el: 1.4, az: 0, dist: 66, ty: 0, tz: 0.4, sx: 0.15, sy: -0.035 }],
  [at('journey', 1), { cut: 1, el: 1.46, az: 0, dist: 62, ty: 0, tz: 0.4, sx: 0.15, sy: -0.035 }],
  [at('statement', 0.3), { cut: 1, bg: '#e3d2bd', time: 0, el: 1.46, dist: 62, sx: 0.15, az: 0 }],
  [at('statement', 0.36), { cut: 0, bg: '#171b17', time: 2, az: 0.3, el: 0.045, dist: 40, tx: -0.5, ty: 4, tz: 0, sx: 0, sy: 0.02 }],
  [at('portal', 0.7), { az: 0.42, el: 0.05, dist: 35, tx: 0, ty: 3.9 }],
  [at('contact', 1), { az: 0.62, el: 0.07, dist: 37, tx: 0, ty: 4.6 }],
);
const tracks = {};
K.sort((a, b) => a[0] - b[0]).forEach(([t, o]) => { for (const k in o) (tracks[k] ??= []).push([t, k === 'bg' ? hex(o[k]) : o[k]]); });

const LINEAR = new Set(['solid', 'paint']);
function sample(tr, t, lin) {
  if (t <= tr[0][0]) return tr[0][1];
  for (let i = 1; i < tr.length; i++) if (t < tr[i][0]) {
    const [a, va] = tr[i - 1], [b, vb] = tr[i]; let u = (t - a) / (b - a); if (!lin) u = u * u * (3 - 2 * u);
    return Array.isArray(va) ? va.map((v, j) => v + (vb[j] - v) * u) : va + (vb - va) * u;
  }
  return tr[tr.length - 1][1];
}
export function state(t) { const s = {}; for (const k in tracks) s[k] = sample(tracks[k], t, LINEAR.has(k)); return s; }

// Walkthrough: progress, camera position, look-at, time of day
const W = [
  [0, [0, 2.3, 17], [0, 2.7, 0], 0], [0.08, [0, 2.2, 13], [0, 2.6, 0], 0], [0.17, [0, 1.8, 1.5], [0, 2.1, -10], 0.1],
  [0.26, [-0.5, 1.75, -5], [0.9, 2.1, -14], 0.15], [0.36, [0.2, 1.75, -15], [0, 2.1, -28], 0.4], [0.44, [0, 1.8, -25], [0, 2.1, -40], 0.9],
  [0.5, [0, 1.8, -30.6], [0, 2.4, -50], 1.25], [0.6, [-0.8, 1.7, -38], [0, 2.5, -56], 1.4], [0.68, [0, 1.95, -52], [0, 2, -70], 1], [0.76, [0, 1.95, -62], [0, 1.5, -78], 0.45], [0.9, [0.9, 2.05, -67.2], [0, 1.3, -79], 0.2], [1, [1.2, 2.1, -68.4], [0, 1.2, -79], 0.2],
];
export function walkState(p) {
  const pick = (j) => { const tr = W.map((w) => [w[0], w[j]]); if (p <= 0) return tr[0][1]; let i = 1; while (i < tr.length - 1 && p >= tr[i][0]) i++; // Hermite for a steady walking pace
    const get = (n, c) => { const v = tr[Math.max(0, Math.min(tr.length - 1, n))][1]; return Array.isArray(v) ? v[c] : v; }, T = (n) => tr[Math.max(0, Math.min(tr.length - 1, n))][0];
    const h = T(i) - T(i - 1), u = Math.min(1, (p - T(i - 1)) / h), slope = (n, c) => { const l = (get(n, c) - get(n - 1, c)) / (T(n) - T(n - 1) || 1), r = (get(n + 1, c) - get(n, c)) / (T(n + 1) - T(n) || 1); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
    const f = (c) => { const a = get(i - 1, c), b = get(i, c), m0 = slope(i - 1, c) * h, m1 = slope(i, c) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b + (u3 - u2) * m1; };
    return Array.isArray(tr[0][1]) ? [f(0), f(1), f(2)] : f(0); };
  return { pos: pick(1), look: pick(2), time: pick(3) };
}
// Giant words behind the model: [text, enter, hold, leave, gone, size (vw), y (fraction of height)]
export const GHOSTS = [
  { text: 'Beyond', in: -1, a: -0.5, b: 0.02, out: 0.42, size: 39, y: 0.4, color: '#20241d', op: 1, rise: 1 },
  { text: 'Imagine', in: at('idea', 0), a: at('idea', 0.08), b: at('idea', 0.2), out: at('idea', 0.27), size: 27, y: 0.78, color: '#f0e3d2', op: 0.09 },
  { text: 'Design', in: at('idea', 0.25), a: at('idea', 0.33), b: at('idea', 0.43), out: at('idea', 0.5), size: 27, y: 0.78, color: '#f0e3d2', op: 0.09 },
  { text: 'Realise', in: at('idea', 0.48), a: at('idea', 0.56), b: at('idea', 0.7), out: at('idea', 0.8), size: 27, y: 0.78, color: '#f0e3d2', op: 0.09 },
  { text: 'Anatomy', in: at('anatomy', 0.02), a: at('anatomy', 0.16), b: at('anatomy', 0.72), out: at('anatomy', 0.86), size: 33, y: 0.5, color: '#f0e3d2', op: 0.13 },
];

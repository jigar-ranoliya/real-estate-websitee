// The four developments. Each returns { group, layers, gap, top, size }.
// "layers" are the storeys the exploded view lifts apart.
import * as THREE from 'three';
import { LOW } from './tier.js';
import { Kit, archWall } from './kit.js';

function assemble(kits, bases, extra) {
  const group = new THREE.Group();
  const layers = kits.map((k, i) => { const g = k.build(); g.position.y = bases[i]; g.userData.base = bases[i]; group.add(g); return g; });
  return { group, layers, ...extra };
}
const bed = (k, x, y, z, ry = 0) => {
  const g = (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];
  const put = (m, dx, dy, dz, w, h, d) => { const [a, b] = g(dx, dz); k.box(m, a, y + dy, b, w, h, d, ry); };
  put('timber', 0, 0, 0, 2.1, 0.25, 2.3); put('cloth', 0, 0.25, 0.05, 1.9, 0.25, 2.1); put('accent', 0, 0.5, 0.65, 1.92, 0.05, 0.8);
  put('timber', 0, 0, -1.2, 2.6, 1.1, 0.12); put('white', -0.5, 0.5, -0.75, 0.7, 0.14, 0.42); put('white', 0.5, 0.5, -0.75, 0.7, 0.14, 0.42);
};

export function villa() {
  const s = new Kit(), g = new Kit(), f = new Kit(), r = new Kit();
  /* site */
  s.box('earth', 0, -1.1, 0, 30, 0.9, 21).box('grass', 0, -0.2, 0, 29.7, 0.2, 20.7);
  s.box('white', 0, 0, -10.2, 29.7, 1.2, 0.25).box('white', -14.75, 0, -1, 0.25, 1.2, 18.6).box('white', 14.75, 0, -4.5, 0.25, 1.2, 11.6);
  s.box('tile', 0.6, 0, 4.4, 18, 0.12, 4.2).box('white', 6.2, 0, 8.1, 13.4, 0.18, 3.7).box('water', 6.2, 0.18, 8.1, 12.6, 0.02, 2.9);
  for (let i = 0; i < 6; i++) s.box('tile', -4.7, 0, 7.1 + i * 0.62, 2.6, 0.1, 0.46);
  s.hedge(0, 0, -9.6, 27, 1.3, 0.7, 3).hedge(-14.2, 0, -1, 0.7, 1, 16, 4).hedge(-9.4, 0, 9.6, 6.6, 0.6, 0.6, 5).hedge(14.2, 0, -4, 0.6, 1.2, 9, 6);
  [[-12, -6, 6.6, 1], [-12.4, 0.6, 5.4, 2], [-11.4, 6.6, 6.2, 3], [-5, -8.9, 5.2, 4], [4.4, -8.9, 5.6, 5], [12.3, -7, 7, 6], [12.6, 0.6, 5.8, 7], [-8.4, 8.2, 3.4, 8]].forEach((t) => s.tree(t[0], 0, t[1], t[2], t[3]));
  [[-10, 3.4, 0.7], [-9.9, -2, 0.8], [10.4, 2.6, 0.7], [11.2, 4.2, 0.6], [-1.6, 6.9, 0.45], [-7.4, 6.8, 0.5], [13.6, 5.2, 0.7]].forEach((b, i) => s.bush(b[0], 0, b[1], b[2], 20 + i));
  [[-9.6, 4.8, 1], [10.6, 5.2, 0.9], [13.8, 9.4, 0.9], [-13.4, 9.2, 1.1]].forEach((b, i) => s.frond(b[0], 0, b[1], b[2], 40 + i));
  [3.4, 5.6, 7.8].forEach((x) => s.box('timber', x, 0.12, 5.4, 0.8, 0.28, 1.8).box('cloth', x, 0.4, 5.4, 0.7, 0.1, 1.7).add('cloth', new THREE.BoxGeometry(0.7, 0.1, 0.8), x, 0.65, 4.55, 0, 0.7));
  [-12.8, -8, 0.6, 13.4].forEach((x) => s.box('lamp', x, 0, 9.9, 0.14, 0.55, 0.14));

  s.lawn(-14.5, -10, 14.6, 10.2, [[-8.9, -7.2, 9, 6.6], [-0.6, 6.2, 13, 10], [-6.1, 6.6, -3.3, 10.4]], LOW ? 9000 : 22000, 88);

  /* ground floor, 3.4 m */
  g.box('tile', 0, 0, -2.2, 17.6, 0.22, 9.6);
  g.box('inner', 0, 0.22, -6.9, 17.4, 3.18, 0.28).box('white', -8.6, 0.22, -2.3, 0.28, 3.18, 9.1).box('white', 8.6, 0.22, -5, 0.28, 3.18, 3.8);
  g.add('white', archWall(8, 3.18, 0.4, [{ x: -2.55, w: 1.9, h: 1.75 }, { x: 0, w: 1.9, h: 1.75 }, { x: 2.55, w: 1.9, h: 1.75 }]), -4.6, 0.22, 2.25);
  g.box('glass', -4.7, 0.22, 0.4, 7.5, 3.1, 0.05).box('glass', 5.2, 0.22, 1.6, 6.6, 3.1, 0.05).box('glass', 8.55, 0.22, -0.8, 0.05, 3.1, 4.6);
  for (let x = 2; x <= 8.6; x += 1.32) g.box('dark', x, 0.22, 1.6, 0.07, 3.15, 0.1);
  for (let x = -8.4; x <= -1; x += 1.48) g.box('dark', x, 0.22, 0.4, 0.06, 3.15, 0.08);
  g.box('rock', 0.4, 0, 2.3, 1.7, 3.4, 1.5);
  g.box('inner', -2.6, 0.22, -4.7, 0.2, 3.1, 4.3).box('inner', -6.9, 0.22, -2.6, 3.2, 3.1, 0.2).box('inner', 3.2, 0.22, -5.3, 0.2, 3.1, 3.1).box('inner', -3.3, 0.22, -2.6, 1.5, 3.1, 0.2);
  g.box('timber', 5.6, 0.22, 2.9, 0.22, 3.18, 0.22).box('timber', 8.5, 0.22, 2.9, 0.22, 3.18, 0.22);
  bed(g, -5.9, 0.22, -5.2);
  g.box('accent', 5.6, 0.22, -0.4, 4.2, 0.03, 2.9).box('cloth', 5.6, 0.22, -1.6, 3.6, 0.42, 0.95).box('cloth', 5.6, 0.62, -2, 3.6, 0.42, 0.24).box('cloth', 7.7, 0.22, -0.3, 0.95, 0.42, 1.8).box('timber', 5.5, 0.22, -0.1, 1.5, 0.35, 0.8);
  g.box('timber', -5, 0.9, -1.1, 3, 0.1, 1.1).box('dark', -5, 0.22, -1.1, 0.5, 0.7, 0.4);
  [-6, -5, -4].forEach((x) => g.box('cloth', x, 0.22, -0.2, 0.5, 0.5, 0.5).box('cloth', x, 0.22, -2, 0.5, 0.5, 0.5));
  g.box('white', 6, 0.22, -4.6, 2.8, 0.92, 0.95).box('timber', 5.9, 0.22, -6.4, 4.6, 0.92, 0.65).box('timber', 5.9, 1.9, -6.5, 4.6, 0.8, 0.45);
  for (let i = 0; i < 13; i++) g.box('timber', -1.5 + i * 0.3, 0.22, -5.9, 0.3, 0.24 * (i + 1), 1.4);
  [[5.5, -0.4], [-5, -1.1], [6, -4.6]].forEach((p) => g.cyl('lamp', p[0], 2.3, p[1], 0.18, 0.4, 0.3).box('dark', p[0], 2.6, p[1], 0.03, 0.8, 0.03));

  /* first floor */
  f.box('white', 0.2, 0, -2, 18.8, 0.36, 11.2).box('plank', -0.1, 0.36, -2.2, 17.2, 0.02, 9.4);
  f.box('inner', 0, 0.36, -6.9, 17.4, 2.9, 0.28).box('white', -8.7, 0.36, -2, 0.28, 2.9, 10.6).box('white', 8.7, 0.36, -3.4, 0.28, 2.9, 7.2);
  f.box('white', -0.72, 0.36, 2.6, 0.26, 2.9, 1.6);
  f.slats('timber', -8.45, -0.95, 0.36, 3.2, 2.9, 0.09, 0.16, 0.16).box('inner', -4.7, 0.36, 2.2, 7.6, 2.9, 0.08);
  f.box('glass', 5, 0.36, 1.5, 7.2, 2.8, 0.05); for (let x = 1.5; x <= 8.6; x += 1.42) f.box('dark', x, 0.36, 1.5, 0.07, 2.9, 0.1);
  f.box('glass', 5.3, 0.36, 3.45, 8, 1, 0.04).box('dark', 5.3, 1.36, 3.45, 8, 0.05, 0.06).box('timber', 9.2, 0.36, 3.3, 0.2, 2.9, 0.2);
  f.box('rock', 0.4, 0, 2.3, 1.7, 3.26, 1.5);
  f.box('inner', -0.7, 0.36, -4, 0.2, 2.8, 5.6).box('inner', 4.2, 0.36, -4.6, 0.2, 2.8, 4.4).box('inner', -4.8, 0.36, -4.9, 0.2, 2.8, 3.8);
  bed(f, 6.4, 0.38, -4.4); bed(f, -2.7, 0.38, -4.8); bed(f, -6.8, 0.38, -4.8);
  f.box('cloth', 6.4, 0.38, 0, 2.4, 0.4, 0.8).box('accent', 6.4, 0.38, -1.2, 3, 0.02, 1.6).box('timber', 1.9, 0.38, -6.4, 2.8, 2, 0.5);
  f.box('timber', 6.6, 0.38, 2.6, 1.6, 0.3, 0.7).frond(3, 0.38, 2.8, 0.7, 61).frond(8.2, 0.38, 2.9, 0.6, 62);
  [[6.4, -1.4], [-4, 0.4]].forEach((p) => f.cyl('lamp', p[0], 2.2, p[1], 0.16, 0.36, 0.28).box('dark', p[0], 2.5, p[1], 0.03, 0.7, 0.03));

  /* roof */
  r.box('white', 0.3, 0, -1.7, 19.8, 0.34, 12.4).box('timber', 0.3, -0.05, 3.8, 19.2, 0.05, 1.2);
  r.box('white', 0.3, 0.34, 4.35, 19.8, 0.2, 0.25).box('white', 0.3, 0.34, -7.75, 19.8, 0.2, 0.25).box('white', -9.45, 0.34, -1.7, 0.25, 0.2, 11.9).box('white', 10.05, 0.34, -1.7, 0.25, 0.2, 11.9);
  r.box('rock', 0.4, 0, 2.3, 1.7, 1.15, 1.5);
  [[-5.4, 0.4], [5.6, 0.4]].forEach(([x, z]) => { r.box('timber', x, 0.34, z, 3.4, 0.3, 1.7).box('glass', x, 0.62, z, 3, 0.05, 1.3); });
  for (let i = 0; i < 4; i++) r.add('solar', new THREE.BoxGeometry(1.7, 0.06, 1.2), 2.8 + i * 1.8, 0.62, -5.3, 0, 0.3);
  r.hedge(-5.4, 0.34, -5, 6, 0.4, 2.6, 71);
  return assemble([s, g, f, r], [0, 0, 3.4, 6.66], { gap: 4.6, top: 8.2, size: 30, view: { az: 0.5, el: 0.3, dist: 52, ty: 2.6 } });
}

export function tower() {
  const kits = [], bases = [], s = new Kit();
  s.box('earth', 0, -1.1, 0, 26, 0.9, 24).box('grass', 0, -0.2, 0, 25.7, 0.2, 23.7).box('tile', 0, 0, 0, 17, 0.14, 17);
  s.box('white', 0, 0, 9.9, 9.4, 0.2, 2.6).box('water', 0, 0.2, 9.9, 8.8, 0.02, 2);
  [[-10.5, -9, 7, 1], [10.6, -8.6, 7.6, 6], [-10.6, 8, 6.4, 3], [10.4, 8.4, 6.8, 7], [-10.8, 0, 6, 2]].forEach((t) => s.tree(t[0], 0, t[1], t[2], t[3]));
  s.hedge(0, 0, -11, 22, 1, 0.8, 12).hedge(-7.4, 0, 10.6, 3, 0.7, 0.8, 13).hedge(7.4, 0, 10.6, 3, 0.7, 0.8, 14);
  kits.push(s); bases.push(0);
  const n = 13, H = 3.1;
  for (let i = 0; i < n; i++) {
    const k = new Kit(), lobby = i === 0, y = 0.14 + i * H + (i ? 1 : 0), h = lobby ? H + 1 : H, sway = Math.sin(i * 0.9) * 1.1, w = 12.4;
    k.box('white', sway, 0, 0, w + 2.4, 0.3, w + 2.4).box('glass', 0, 0.3, 0, w - 1, h - 0.3, w - 1).box('inner', 0, 0.3, 0, 5.4, h - 0.3, 5.4);
    for (let a = -5.6; a <= 5.7; a += 2.8) for (const z of [-5.7, 5.7]) k.box('dark', a, 0.3, z, 0.1, h - 0.3, 0.12).box('dark', z, 0.3, a, 0.12, h - 0.3, 0.1);
    if (!lobby) {
      const side = i % 2 ? 1 : -1;
      k.slats('timber', side > 0 ? 0.8 : -6.4, side > 0 ? 6.4 : -0.8, 0.3, 6.5, h - 0.3, 0.1, 0.32, 0.14);
      k.slats('timber', side > 0 ? -6 : 0.8, side > 0 ? -0.8 : 6, 0.3, 6.5, h - 0.3, 0.1, 0.32, 0.14, 'z');
      k.hedge(sway - side * 3.4, 0.3, 7.1, 5.6, 0.55, 0.6, 100 + i).hedge(sway + 7.1, 0.3, -side * 3.4, 0.6, 0.55, 5.6, 130 + i);
      k.box('glass', sway, 0.3, 7.5, w + 2.2, 0.95, 0.04).box('glass', sway + 7.5, 0.3, 0, 0.04, 0.95, w + 2.2);
      if (i % 3 === 1) k.tree(sway - side * 5.4, 0.3, 6.9, 2.7, 8 + (i % 4));
    }
    kits.push(k); bases.push(y);
  }
  const r = new Kit();
  r.box('white', 0, 0, 0, 14.6, 0.4, 14.6).box('white', 0, 0.4, 0, 6, 2.4, 6).box('timber', 0, 0.4, 5, 11, 0.1, 3).hedge(0, 0.4, -5.6, 12, 0.7, 1.6, 90).tree(-5, 0.4, 5, 3.4, 9).tree(5, 0.4, 4.6, 3, 10);
  r.slats('timber', -5.4, 5.4, 2.8, 4.6, 0.14, 0.12, 0.5, 4.2);
  [-5.4, 5.4].forEach((x) => r.box('timber', x, 0.4, 6.4, 0.2, 2.4, 0.2));
  kits.push(r); bases.push(0.14 + n * H + 1);
  return assemble(kits, bases, { gap: 1.9, top: 45, size: 26, view: { az: 0.7, el: 0.2, dist: 118, ty: 20 } });
}

export function courtyard() {
  const s = new Kit(), w = new Kit(), r = new Kit();
  s.box('earth', 0, -1.1, 0, 38, 0.9, 38).box('grass', 0, -0.2, 0, 37.7, 0.2, 37.7).box('tile', 0, 0, 0, 13, 0.12, 13).box('tile', 0, 0, 14.5, 3.6, 0.1, 9);
  s.box('white', 0, 0.12, 0, 8, 0.3, 8).box('white', 0, 0.42, 0, 6.8, 0.25, 6.8).box('water', 0, 0.67, 0, 6, 0.03, 6).box('white', 0, 0.12, 0, 2, 0.9, 2);
  s.tree(0, 1, 0, 4.6, 5);
  [[-8, 8.4], [8, 8.4], [-8.4, -8], [8.2, -8.2], [-17, 17], [17, 17], [-17, -17], [17, -17], [-17.3, 0], [17.3, 0]].forEach((p, i) => s.tree(p[0], 0, p[1], 4.6 + (i % 3) * 0.8, 1 + (i % 8)));
  s.hedge(-10, 0, 18, 15, 0.8, 0.7, 31).hedge(10, 0, 18, 15, 0.8, 0.7, 32).hedge(0, 0, -18.2, 34, 1, 0.7, 33);
  const roof = (len, wd, h) => { const sh = new THREE.Shape([new THREE.Vector2(-wd / 2 - 0.5, 0), new THREE.Vector2(wd / 2 + 0.5, 0), new THREE.Vector2(0, h)]); return new THREE.ExtrudeGeometry(sh, { depth: len + 1, bevelEnabled: false }).translate(0, 0, -(len + 1) / 2); };
  const homes = [[-12.4, -12.4], [0, -12.8], [12.4, -12.4], [-12.8, 0], [12.8, 0], [-12.4, 12.4], [12.4, 12.4], [-6.2, 13], [6.2, 13]];
  homes.forEach(([x, z], i) => {
    const small = i > 6, turn = Math.abs(x) > Math.abs(z) ? 1 : 0, W = small ? 4 : 7, D = small ? 6 : 7, H = i % 2 ? 3.2 : 5.9;
    const face = turn ? -Math.sign(x) : 0, fz = turn ? 0 : -Math.sign(z);
    w.box(i % 3 === 2 ? 'plaster' : 'white', x, 0, z, W, H, D);
    const wall = archWall(W - 1, 2.6, 0.16, small ? [{ x: 0, w: 1.6, h: 1.4 }] : [{ x: -1.7, w: 1.4, h: 1.4 }, { x: 0.3, w: 1.4, h: 1.4 }, { x: 2.1, w: 1, h: 1.4 }]);
    w.add('rock', wall, x + face * (W / 2 + 0.6), 0, z + fz * (D / 2 + 0.6), turn ? Math.PI / 2 : 0);
    turn ? w.box('timber', x + face * (W / 2 + 0.3), 2.6, z, 0.9, 0.12, D - 0.8).box('lamp', x + face * (W / 2 + 0.03), 0.6, z, 0.06, 1.6, 4) : w.box('timber', x, 2.6, z + fz * (D / 2 + 0.3), W - 0.8, 0.12, 0.9).box('lamp', x, 0.6, z + fz * (D / 2 + 0.03), W * 0.55, 1.6, 0.06);
    if (H > 4) for (const o of [-2, 0, 2]) turn ? w.box('timber', x + face * (W / 2 + 0.04), 3.5, z + o, 0.12, 1.5, 1.1) : w.box('timber', x + o, 3.5, z + fz * (D / 2 + 0.04), 1.1, 1.5, 0.12);
    i % 3 === 1 ? r.box('white', x, H, z, W + 0.8, 0.3, D + 0.8).hedge(x, H + 0.3, z, W - 1, 0.4, D - 1, 50 + i) : r.add('terracotta', roof(D, W, 1.9), x, H, z, turn ? Math.PI / 2 : 0);
  });
  return assemble([s, w, r], [0, 0, 0], { gap: 5.5, top: 8.2, size: 38, view: { az: 0.6, el: 0.5, dist: 76, ty: 1 } });
}

export function terraces() {
  const kits = [], bases = [], s = new Kit();
  s.box('earth', 0, -1.1, 0, 40, 0.9, 32).box('grass', 0, -0.2, 0, 39.7, 0.2, 31.7).box('white', 0, 0, 12.6, 22, 0.2, 4).box('water', 0, 0.2, 12.6, 21, 0.02, 3.2);
  [[-17, 12, 6, 1], [17, 12, 6.4, 3], [-18, -4, 7, 6], [18, -4, 7.4, 7], [-17.6, 4, 5.4, 2], [17.8, 4, 5.8, 5]].forEach((t) => s.tree(t[0], 0, t[1], t[2], t[3]));
  s.hedge(-15, 0, 15, 8, 0.7, 0.8, 41).hedge(15, 0, 15, 8, 0.7, 0.8, 42);
  kits.push(s); bases.push(0);
  const H = 3.3;
  for (let i = 0; i < 6; i++) {
    const k = new Kit(), W = 32 - i * 3.6, back = -14, front = 9 - i * 3.4, D = front - back, z = (front + back) / 2, n = Math.floor(W / 3.4);
    k.box('inner', 0, 0, z - 0.8, W - 0.6, H - 0.3, D - 2.2).box('white', 0, H - 0.3, z, W, 0.3, D);
    k.add(i % 2 ? 'white' : 'plaster', archWall(W, H - 0.3, 0.4, Array.from({ length: n }, (_, j) => ({ x: (j - (n - 1) / 2) * 3.4, w: 2.4, h: 1.45 }))), 0, 0, front - 0.25);
    k.box('glass', 0, 0, front - 1.6, W - 1, H - 0.3, 0.05);
    k.hedge(0, H, front - 0.4, W - 1, 0.5, 0.7, 150 + i);
    for (const x of [-W / 2 + 1.4, W / 2 - 1.4]) i < 5 && k.tree(x, H, front - 1.9, 3, 8 + i % 3).frond(x * 0.55, H, front - 1.6, 0.9, 170 + i);
    if (i < 5) for (const x of [-4, 4]) k.box('timber', x, H, front - 1.8, 2.2, 0.35, 0.8).box('cloth', x, H + 0.35, front - 1.8, 2, 0.12, 0.7);
    if (i === 5) k.box('timber', 0, H + 2.4, z, W - 3, 0.14, D - 2).box('timber', -W / 2 + 2, H, front - 1.4, 0.2, 2.4, 0.2).box('timber', W / 2 - 2, H, front - 1.4, 0.2, 2.4, 0.2).box('rock', 0, H, back + 2, 4, 2.4, 2);
    kits.push(k); bases.push(i * H);
  }
  return assemble(kits, bases, { gap: 3.6, top: 23, size: 40, view: { az: -0.5, el: 0.28, dist: 90, ty: 7 } });
}

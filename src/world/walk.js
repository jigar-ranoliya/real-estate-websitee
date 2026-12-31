// First-person walkthrough: arched wall > timber passage > slatted portal > pool court > pavilion > garden bridge.
// The visitor travels along -z.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { LOW } from './tier.js';
import { Kit, archWall, jaali, rock, rng, U } from './kit.js';

export function mirror(w, d, tint = 0x16474a) {
  const m = new Reflector(new THREE.PlaneGeometry(w, d), {
    textureWidth: LOW ? 384 : 1024, textureHeight: LOW ? 384 : 1024, multisample: LOW ? 0 : 4, clipBias: 0.002, color: tint,
    shader: {
      name: 'PoolMirror',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 } },
      vertexShader: 'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform vec3 color;uniform sampler2D tDiffuse;uniform float uTime;varying vec4 vUv;varying vec3 vW;
      void main(){vec2 r=vec2(sin(vW.z*3.+uTime*1.2+sin(vW.x*1.7+uTime*.5))+sin(vW.x*2.1-uTime*.8),cos(vW.z*4.2-uTime)+sin(vW.x*3.3+uTime))*.003;
      vec4 c=texture2D(tDiffuse,vUv.xy/vUv.w+r);vec3 v=normalize(cameraPosition-vW);float f=.32+.62*pow(1.-max(v.y,0.),2.2);
      gl_FragColor=vec4(mix(color,c.rgb,f),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    },
  });
  m.material.uniforms.uTime = U.uTime;
  m.rotation.x = -Math.PI / 2;
  if (LOW) { const draw = m.onBeforeRender; let n = 0; m.onBeforeRender = (...args) => { if (n++ % 3 === 0) draw.apply(m, args); }; } // reflections refresh every third frame
  return m;
}

export function walk() {
  const k = new Kit({ lines: false }), r = rng(5);
  /* arrival wall */
  k.add('plaster', archWall(70, 26, 0.9, [{ x: 0, w: 3, h: 3.1 }]), 0, 0, 0);
  k.box('earth', 0, -0.3, 12, 70, 0.3, 26).box('white', 0, 0, 0.62, 70, 0.22, 0.4);
  k.tree(12.2, 0, 5.2, 12, 6).tree(10.4, 0, 8.6, 16, 3).tree(-12, 0, 6, 12, 1);
  /* passage z 0 to -18 */
  k.box('tile', 0, -0.3, -9, 9, 0.3, 19).box('plank', 0, 4.9, -9.2, 5.2, 0.16, 18).box('white', 0, 5.06, -9.2, 6, 0.3, 18.2);
  for (let z = -2; z > -18; z -= 2.6) k.box('timber', 0, 4.62, z, 5, 0.28, 0.2);
  k.box('plaster', -2.75, 0, -3.4, 0.4, 4.9, 6).box('plaster', -2.75, 0, -15.6, 0.4, 4.9, 4.8);
  for (let z = -6.6; z > -13.2; z -= 1.3) k.box('timber', -2.7, 0, z, 0.24, 4.9, 0.12);
  k.box('glass', -2.75, 0, -9.8, 0.04, 4.9, 6.6);
  for (const z of [-4.4, -9.4, -14.4]) k.add('plaster', jaali(4.2, 4.1, 0.16, 0.6), 2.7, 0.4, z, Math.PI / 2);
  for (const z of [-0.9, -6.9, -11.9, -17.2]) k.box('plaster', 2.7, 0, z, 0.5, 4.9, z === -0.9 ? 1.8 : 0.8);
  k.box('plaster', 2.7, 0, -9, 0.5, 0.4, 18).box('plaster', 2.7, 4.5, -9, 0.5, 0.45, 18);
  k.box('timber', -2.05, 0, -4, 0.7, 0.72, 2.8).box('timber', -2.05, 0.72, -4, 0.85, 0.08, 3);
  const vase = (x, y, z, s) => k.add('terracotta', new THREE.LatheGeometry([[0.01, 0], [0.18, 0], [0.32, 0.2], [0.34, 0.36], [0.2, 0.56], [0.12, 0.66], [0.17, 0.74]].map((p) => new THREE.Vector2(p[0] * s, p[1] * s)), 28), x, y, z);
  vase(-2.05, 0.8, -3.3, 1); vase(-2.05, 0.8, -4.6, 0.7); vase(-1.9, 0, -14, 1.6); vase(1.95, 0, -12, 1.4);
  k.frond(-2.05, 1.4, -3.3, 0.75, 1).frond(-1.9, 1.1, -14, 1, 2).frond(1.95, 0.95, -12, 0.8, 3);
  for (let i = 0; i < 14; i++) k.frond(4 + r() * 2.4, 0, -1.5 - i * 1.25, 1.3 + r() * 1.3, 10 + i).bush(-4.6 - r() * 2.5, 0, -3 - i * 1.1, 0.8 + r() * 0.7, 30 + i);
  k.tree(8, 0, -6, 8, 1).tree(9, 0, -14, 9, 7).tree(-8, 0, -10, 9, 6);
  /* entry court and slatted screen at z -28 */
  k.box('tile', 0, -0.32, -24, 34, 0.3, 12).box('grass', 0, -0.5, -40, 90, 0.3, 90);
  k.slats('timber', -16, -2, 0, -28, 5.6, 0.16, 0.36, 0.3).slats('timber', 2, 16, 0, -28, 5.6, 0.16, 0.36, 0.3);
  k.box('timber', -1.95, 0, -28, 0.4, 4.3, 0.9).box('timber', 1.95, 0, -28, 0.4, 4.3, 0.9).box('timber', 0, 4.1, -28, 4.3, 0.4, 0.9).box('timber', 0, 5.6, -28, 33, 0.2, 0.5).slats('timber', -1.9, 1.9, 4.5, -28, 1.1, 0.16, 0.36, 0.3);
  [[-3.4, -20.5], [3.6, -21], [-5.4, -23], [5.6, -24], [-3.6, -26], [3.8, -26.4]].forEach((p, i) => k.frond(p[0], 0, p[1], 1.4 + (i % 3) * 0.3, 60 + i));
  k.tree(-8.5, 0, -22, 7, 2).tree(8.5, 0, -22.6, 7.6, 5);
  /* pool court */
  k.box('tile', 0, -0.2, -41, 22, 0.2, 25).box('white', 0, -0.05, -41, 12.8, 0.1, 17).box('dark', 0, 0.04, -41, 12, 0.02, 16.2);
  [-7.9, 7.9].forEach((x) => [-36, -39.2, -44].forEach((z) => k.box('timber', x, 0, z, 1.9, 0.3, 0.8).box('cloth', x, 0.3, z, 1.8, 0.12, 0.74).add('cloth', new THREE.BoxGeometry(0.8, 0.12, 0.74), x + Math.sign(x) * 0.75, 0.62, z, 0, 0, Math.sign(x) * 0.75)));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.frond(s * (10.2 + r() * 1.6), 0, -31 - i * 2.4, 1.4 + r(), 80 + i * 2 + s).bush(s * (12.6 + r() * 2), 0, -31 - i * 2.4, 1 + r() * 0.7, 100 + i * 2 + s);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.tree(s * (15 + r() * 3), 0, -31 - i * 5.5, 8 + r() * 3, 1 + ((i * 2 + (s + 1) / 2) % 8));
  for (const s of [-1, 1]) for (let z = -33; z > -50; z -= 4) k.box('lamp', s * 6.8, 0, z, 0.12, 0.45, 0.12);
  /* pavilion z -52 to -62 */
  k.box('tile', 0, 0, -57, 24, 0.25, 11).box('white', 0, 4.5, -57, 27, 0.45, 14).box('plank', 0, 4.42, -57, 26, 0.08, 13.4);
  for (const x of [-11.6, -7.4, -3.2, 3.2, 7.4, 11.6]) for (const z of [-51.9, -62]) k.box('timber', x, 0.25, z, 0.3, 4.2, 0.3);
  k.box('rock', -11.6, 0.25, -57, 0.5, 4.2, 8).box('inner', 11.6, 0.25, -57, 0.4, 4.2, 9.6);
  for (const x of [-9.4, -5.3, 5.3, 9.4]) k.box('glass', x, 0.25, -61.8, 4, 4.2, 0.04);
  k.box('accent', -7, 0.25, -56.6, 6, 0.03, 4.4).box('cloth', -7.2, 0.25, -58.8, 5, 0.45, 1.1).box('cloth', -7.2, 0.7, -59.3, 5, 0.5, 0.25).box('cloth', -10, 0.25, -56.6, 1.1, 0.45, 3).box('timber', -7, 0.25, -56.4, 1.8, 0.38, 1);
  k.box('timber', 7.2, 0.98, -57, 4.6, 0.1, 1.4).box('dark', 7.2, 0.25, -57, 0.8, 0.75, 0.6);
  for (const x of [5.4, 6.6, 7.8, 9]) for (const z of [-58.2, -55.8]) k.box('timber', x, 0.25, z, 0.55, 0.5, 0.55);
  k.box('timber', 11.2, 0.6, -57, 0.3, 0.1, 6).box('timber', 11.2, 1.6, -57, 0.3, 0.1, 6);
  for (const [x, y, z, s] of [[-7, 3, -56.6, 0.55], [6.2, 2.9, -57, 0.34], [8.2, 2.9, -57, 0.34], [-1.4, 3.5, -57, 0.3], [1.4, 3.5, -57, 0.3]]) k.add('lamp', new THREE.SphereGeometry(s, 20, 14), x, y, z).box('dark', x, y + s, z, 0.03, 4.4 - y - s, 0.03);
  /* garden: stream and arched bridge */
  k.box('tile', 0, 0, -63.6, 6, 0.14, 2.6);
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = -17 + i * 0.76, z = -78 + s * (3.7 + r() * 0.9) + Math.sin(x * 0.25) * 1.2; Math.abs(x) > 1.7 && k.add('boulder', rock(i, 0.45 + r() * 0.6), x, -0.05, z, r() * 6); }
  const N = 26, L = 11, arc = (t) => 1.35 * Math.sin(Math.PI * t) + 0.05;
  for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, a = Math.atan((1.35 * Math.PI * Math.cos(Math.PI * t)) / L); k.add('timber', new THREE.BoxGeometry(L / N - 0.03, 0.09, 2.2), -L / 2 + t * L, arc(t), -78.6, 0.0, 0, a); for (const s of [-1, 1]) k.add('timber', new THREE.BoxGeometry(L / N + 0.03, 0.09, 0.1), -L / 2 + t * L, arc(t) + 1, -78.6 + s * 1.05, 0, 0, a).add('timber', new THREE.BoxGeometry(L / N + 0.03, 0.06, 0.06), -L / 2 + t * L, arc(t) + 0.55, -78.6 + s * 1.05, 0, 0, a); if (i % 3 === 0 || i === N - 1) for (const s of [-1, 1]) k.box('timber', -L / 2 + t * L, arc(t), -78.6 + s * 1.05, 0.12, 1.08, 0.12); }
  const red = [0.62, 0.13, 0.05], gold = [0.6, 0.42, 0.06];
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * (3.4 + r() * 13), z = i % 3 ? -65 - r() * 7.4 : -84 - r() * 6; i % 4 < 2 ? k.frond(x, 0, z, 0.9 + r() * 1.1, 200 + i, i % 5 === 0 ? red : i % 7 === 0 ? gold : null) : k.bush(x, 0, z, 0.6 + r() * 0.8, 200 + i, i % 6 === 2 ? red : null); }
  [[-9, -71, 10, 1], [10, -72, 11, 6], [-6.5, -87, 11, 3], [6, -88, 12, 7], [-14, -84, 12, 2], [14, -85, 12, 5], [0.6, -95, 13, 6], [-10, -96, 13, 4], [11, -96, 13, 8], [-18, -74, 11, 7], [19, -76, 11, 3], [-20, -94, 14, 6], [21, -95, 14, 1]].forEach((t) => k.tree(t[0], 0, t[1], t[2], t[3]));
  const group = k.build();
  const pool = mirror(12, 16.2); pool.position.set(0, 0.07, -41);
  const stream = mirror(60, 7, 0x24504a); stream.position.set(0, 0.0, -78);
  group.add(pool, stream);
  const bed = new Kit({ lines: false }); // grass was at -0.2: raise banks either side of the stream
  bed.box('grass', 0, -0.2, -68.4, 60, 0.18, 12).box('grass', 0, -0.2, -95, 90, 0.18, 27);
  group.add(bed.build());
  return { group, pool, stream };
}

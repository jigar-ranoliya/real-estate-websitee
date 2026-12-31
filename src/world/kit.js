// Shared materials, geometry builder and foliage. Every surface is procedural:
// no image files, so the whole world loads with the script.
import * as THREE from 'three';
import { LOW } from './tier.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Uniforms shared by every material, so one number restyles the whole world.
export const U = {
  uSolid: { value: 500 }, // surfaces exist where x < uSolid, drawing lines elsewhere
  uPaint: { value: 500 }, // real materials where x < uPaint, white clay elsewhere
  uCut: { value: 500 },   // horizontal section cut height
  uLine: { value: 1 },
  uTime: { value: 0 },
  uSkyTop: { value: new THREE.Color(0x4f8fc4) }, // what glass and water reflect
  uSkyLow: { value: new THREE.Color(0xcfe3ec) },
};

const GLSL_NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

const SURFACE = {
  none: '',
  plaster: `float g=n3(vLP*1.4)*.6+n3(vLP*9.)*.4; diffuseColor.rgb*=.94+.09*g;`,
  wood: `vec3 q=vLP*vec3(5.,.7,5.); float g=n3(q*vec3(3.,1.,3.))*.6+n3(q*vec3(14.,2.,14.))*.4; diffuseColor.rgb*=.72+.5*g;`,
  plank: `float id=floor(vLP.x/.32); float g=n3(vec3(vLP.x*16.,id*3.,vLP.z*.9)); float e=smoothstep(0.,.05,abs(fract(vLP.x/.32)-.5)-.0); e=smoothstep(.5,.46,abs(fract(vLP.x/.32)-.5)); diffuseColor.rgb*=(.68+.35*g+.22*h3(vec3(id)))*mix(.45,1.,e);`,
  grass: `float g=n3(vLP*1.3)*.34+n3(vLP*vec3(26.,8.,26.))*.42; diffuseColor.rgb*=.62+g;`,
  bark: `diffuseColor.rgb*=.6+.7*n3(vLP*vec3(22.,3.5,22.));`,
  tile: `vec2 c=vLP.xz/1.2; vec2 f=abs(fract(c)-.5); float e=smoothstep(.5,.487,max(f.x,f.y)); float g=h3(vec3(floor(c),1.)); diffuseColor.rgb*=(.88+.1*g+.07*n3(vLP*5.))*mix(.72,1.,e);`,
  rock: `float row=floor(vLP.y/.28); float s=h3(vec3(row,2.,7.)); float u=(vLP.x+vLP.z)/.9+s*3.; float id=floor(u); float e=smoothstep(.0,.05,min(fract(vLP.y/.28),1.-fract(vLP.y/.28)))*smoothstep(0.,.02,min(fract(u),1.-fract(u))); diffuseColor.rgb*=(.72+.36*h3(vec3(id,row,3.))+.12*n3(vLP*8.))*mix(.55,1.,e);`,
};

if (LOW) Object.assign(SURFACE, { // one noise lookup instead of two or three
  plaster: 'diffuseColor.rgb*=.95+.07*n3(vLP*2.);',
  wood: 'diffuseColor.rgb*=.74+.46*n3(vLP*vec3(17.,1.2,17.));',
  plank: 'float id=floor(vLP.x/.32); float e=smoothstep(.5,.46,abs(fract(vLP.x/.32)-.5)); diffuseColor.rgb*=(.84+.26*h3(vec3(id)))*mix(.45,1.,e);',
  grass: 'diffuseColor.rgb*=.79+.09*sin(vLP.x*1.1+sin(vLP.z*.9))+.42*n3(vLP*vec3(26.,8.,26.));',
  tile: 'vec2 c=vLP.xz/1.2; vec2 f=abs(fract(c)-.5); float e=smoothstep(.5,.487,max(f.x,f.y)); diffuseColor.rgb*=(.9+.1*h3(vec3(floor(c),1.)))*mix(.72,1.,e);',
});
function patch(mat, { surface = 'none', poche = false, noCut = false, water = false, foliage = false, mirror = 0 } = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vLP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLP=transformed;vWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP;varying vec3 vLP;uniform float uSolid,uPaint,uCut,uTime;uniform vec3 uSkyTop,uSkyLow;${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float painted=1.;float jag=0.;
        if(uSolid<400.||uPaint<400.){jag=(sin(vWP.y*2.1+vWP.z*1.3)+sin(vWP.y*.9-vWP.z*2.7))*.55;if(vWP.x+jag>uSolid) discard;painted=smoothstep(-.6,.6,uPaint-vWP.x-jag);}
        ${noCut ? '' : 'if(vWP.y>uCut) discard;'}
        ${SURFACE[surface]}
        diffuseColor.rgb=mix(vec3(.80,.77,.73),diffuseColor.rgb,painted);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=painted;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${foliage ? 'normal=normalize(vNormal);' : ''}
        ${water ? `vec2 w=vWP.xz; float a=sin(w.x*5.3+w.y*1.7+uTime*1.1)+sin(w.y*7.9-uTime*.9+w.x*2.3),b=cos(w.y*6.1-w.x*1.9+uTime*1.3)+cos(w.x*8.7+w.y*2.9+uTime*.7);
        normal=normalize(normal+(viewMatrix*vec4(a*.02,0.,b*.02,0.)).xyz);` : ''}`)
      .replace('#include <tonemapping_fragment>', `${mirror ? `
        vec3 vd=normalize(vWP-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix),rd=reflect(vd,wn);
        float fr=${mirror.toFixed(2)}+(1.-${mirror.toFixed(2)})*pow(1.-abs(dot(vd,wn)),4.);
        float az=atan(rd.x,rd.z),ridge=.15+.035*sin(az*9.)+.025*sin(az*23.+1.)+.012*sin(az*61.);
        vec3 rf=mix(uSkyLow,uSkyTop,smoothstep(.05,.75,abs(rd.y)));
        rf=mix(uSkyLow*vec3(.22,.27,.18),rf,smoothstep(ridge-.03,ridge+.03,abs(rd.y)));
        fr*=painted;gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,fr);gl_FragColor.a=max(gl_FragColor.a,fr);` : ''}
        ${poche ? 'if(!gl_FrontFacing) gl_FragColor=vec4(.016,.020,.013,1.);' : ''}
        #include <tonemapping_fragment>`);
  };
  mat.customProgramCacheKey = () => [surface, poche, noCut, water, foliage, mirror].join();
  return mat;
}

// Light path: diffuse-only shading. Full path: physically based.
function make(o, shiny) {
  if (!LOW) return new THREE.MeshStandardMaterial(o);
  const { roughness, metalness, ...rest } = o;
  return shiny ? new THREE.MeshPhongMaterial({ ...rest, shininess: 90, specular: 0x9fb4b8 }) : new THREE.MeshLambertMaterial(rest);
}
const std = (color, rough, opts = {}, p = {}) =>
  patch(make({ color, roughness: rough, side: THREE.DoubleSide, ...opts }), { poche: true, ...p });

// A sprig of small leaves painted once to a texture; every foliage card shows this sprig.
function leafCard() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), rand = rng(77);
  x.fillStyle = 'rgba(190,200,150,0)'; x.fillRect(0, 0, n, n);
  const one = (px, py, a, l, tone) => {
    x.save(); x.translate(px, py); x.rotate(a); const g = x.createLinearGradient(0, -l * 0.3, 0, l * 0.3), v = (k) => `rgb(${tone * k},${tone * k * 1.0},${tone * k * 0.86})`;
    g.addColorStop(0, v(1.08)); g.addColorStop(0.49, v(0.94)); g.addColorStop(0.51, v(0.76)); g.addColorStop(1, v(0.86)); x.fillStyle = g;
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * 0.25, -l * 0.34, l * 0.7, -l * 0.3, l, 0); x.bezierCurveTo(l * 0.7, l * 0.3, l * 0.25, l * 0.34, 0, 0); x.fill(); x.restore();
  };
  for (let i = 0; i < 74; i++) { const a = rand() * 6.283, d = Math.sqrt(rand()) * n * 0.36; one(n / 2 + Math.cos(a) * d, n / 2 + Math.sin(a) * d, a + (rand() - 0.5) * 1.7, n * (0.1 + rand() * 0.055), 150 + (i / 74) * 90); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const M = {
  white: std(0xf1e9dd, 0.82, {}, { surface: 'plaster' }),
  plaster: std(0xe6d5c0, 0.9, {}, { surface: 'plaster' }),
  inner: std(0xe9d8c2, 0.9, { emissive: 0xffa04a, emissiveIntensity: 0 }, { surface: 'plaster' }),
  timber: std(0x8d6446, 0.62, {}, { surface: 'wood' }),
  plank: std(0x966745, 0.6, { emissive: 0xff8a3a, emissiveIntensity: 0 }, { surface: 'plank' }),
  tile: std(0xd8c7b0, 0.55, {}, { surface: 'tile' }),
  rock: std(0xc3ab8d, 0.95, {}, { surface: 'rock' }),
  boulder: std(0x8f8776, 0.95, {}, { surface: 'plaster' }),
  earth: std(0xb9a083, 1, {}, { surface: 'plaster' }),
  grass: std(0x66763f, 1, {}, { surface: 'grass' }),
  terracotta: std(0xa95f42, 0.75, {}, { surface: 'plaster' }),
  dark: std(0x2a2723, 0.5, { metalness: 0.3 }),
  cloth: std(0xd9cdbb, 1, {}, { surface: 'plaster' }),
  accent: std(0x7a3f28, 1, {}, { surface: 'plaster' }),
  solar: std(0x1b2733, 0.25, { metalness: 0.4 }),
  lamp: std(0xffe2b0, 0.6, { emissive: 0xffb45e, emissiveIntensity: 0.4 }, { poche: false }),
  glass: patch(make({ color: 0xa9c0bf, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }, true), { mirror: 0.16 }),
  water: patch(make({ color: 0x35878a, roughness: 0.07, metalness: 0.15 }, true), { water: true, mirror: 0.07 }),
  bark: patch(make({ color: 0x7a6654, roughness: 1 }), { noCut: true, surface: 'bark' }),
  leaf: patch(make({ color: 0xffffff, map: leafCard(), alphaTest: 0.42, vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), { noCut: true, foliage: true }),
  blade: patch(make({ color: 0xffffff, vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), { noCut: true, foliage: true }),
};
const GHOST = new Set(['glass', 'water']);

const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
patchDepth(depthMat, true);
const depthLeaf = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, map: M.leaf.map, alphaTest: 0.42 });
const depthPlain = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
patchDepth(depthPlain, false);
patchDepth(depthLeaf, false);
function patchDepth(m, cut) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform float uSolid,uCut;')
      .replace('void main() {', `void main() {\nif(vWP.x>uSolid${cut ? '||vWP.y>uCut' : ''}) discard;`);
  };
  m.customProgramCacheKey = () => 'depth' + cut;
}

export const lineMat = new THREE.ShaderMaterial({
  uniforms: { ...U, uColor: { value: new THREE.Color(0xe2b48c) } },
  transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vWP;void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `varying vec3 vWP;uniform float uSolid,uLine;uniform vec3 uColor;${GLSL_NOISE}
  void main(){float j=(sin(vWP.y*2.1+vWP.z*1.3)+sin(vWP.y*.9-vWP.z*2.7))*.55;float a=smoothstep(-.3,.5,vWP.x+j-uSolid)*uLine;if(a<.01)discard;gl_FragColor=vec4(uColor,a);
  #include <colorspace_fragment>
  }`,
});

/* ---------- random ---------- */
export function rng(seed) {
  let a = seed * 7919 + 13;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- builder: collects shapes per material, merges to a few draw calls ---------- */
export class Kit {
  constructor({ lines = true } = {}) { this.b = {}; this.lines = lines; this.edge = []; }
  add(mat, geo, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (mat !== 'leaf') g.deleteAttribute('uv');
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    g.applyMatrix4(m);
    if (this.lines) this.edges(mat, g);
    (this.b[mat] ??= []).push(g);
    return this;
  }
  edges(mat, g) {
    if (mat === 'leaf') {
      const p = g.attributes.position.array, out = [];
      for (let i = 0; i + 18 <= p.length; i += 18) { // a few small leaf outlines per card
        const q = (a, b, c2) => { for (let d = 0; d < 3; d++) out.push(p[i + d] * a + p[i + 3 + d] * b + p[i + 6 + d] * c2); };
        q(0.5, 0.1, 0.4); q(0.35, 0.5, 0.15); q(0.35, 0.5, 0.15); q(0.1, 0.45, 0.45); q(0.7, 0.2, 0.1); q(0.5, 0.1, 0.4);
      }
      this.edge.push(new Float32Array(out));
    } else this.edge.push(new THREE.EdgesGeometry(g, 30).attributes.position.array);
  }
  // x,z = centre, y = base
  box(mat, x, y, z, w, h, d, ry = 0) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry); }
  cyl(mat, x, y, z, r1, r2, h, seg = 20) { return this.add(mat, new THREE.CylinderGeometry(r1, r2, h, seg), x, y + h / 2, z); }
  slats(mat, x0, x1, y, z, h, w = 0.08, gap = 0.17, d = 0.14, axis = 'x') {
    for (let v = x0; v <= x1; v += gap) axis === 'x' ? this.box(mat, v, y, z, w, h, d) : this.box(mat, z, y, v, d, h, w);
    return this;
  }
  tree(x, y, z, h, seed) { const t = tree(seed, h); this.add('bark', t.wood, x, y, z); this.add('leaf', t.leaf, x, y, z); return this; }
  bush(x, y, z, r, seed, tint) { return this.add('leaf', blob(rng(seed), [[0, r * 0.55, 0, r]], Math.round(40 + r * 90), 0.3 + r * 0.22, tint), x, y, z); }
  hedge(x, y, z, w, h, d, seed) { return this.add('leaf', hedge(rng(seed), w, h, d), x, y, z); }
  frond(x, y, z, s, seed, tint) { return this.add('blade', frond(rng(seed), s, tint), x, y, z); }
  // short grass over a rectangle, skipping the rectangles in `gaps` [x0, z0, x1, z1]
  lawn(x0, z0, x1, z1, gaps, count, seed) {
    const r = rng(seed), o = { p: [], n: [], c: [] };
    for (let i = 0; i < count; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (gaps.some((g) => x > g[0] && x < g[2] && z > g[1] && z < g[3])) continue;
      const a = r() * 6.283, h = 0.09 + r() * 0.13, w = 0.035, c = Math.cos(a) * w, d = Math.sin(a) * w, k = 0.75 + r() * 0.5;
      o.p.push(x - c, 0, z - d, x + c, 0, z + d, x + (r() - 0.5) * 0.12, h, z + (r() - 0.5) * 0.12);
      for (let j = 0; j < 3; j++) { const t = j === 2 ? 1.35 : 0.75; o.n.push(0, 1, 0); o.c.push(0.16 * k * t, 0.205 * k * t, 0.075 * k * t); }
    }
    const l = this.lines; this.lines = false; this.add('blade', leafGeo(o.p, o.n, o.c)); this.lines = l; return this;
  }
  build() {
    const g = new THREE.Group();
    for (const k in this.b) {
      const mesh = new THREE.Mesh(mergeGeometries(this.b[k]), M[k]);
      mesh.castShadow = !GHOST.has(k) && k !== 'lamp' && k !== 'blade' || k === 'blade' && !LOW;
      mesh.receiveShadow = k !== 'glass';
      mesh.customDepthMaterial = k === 'leaf' ? depthLeaf : k === 'bark' || k === 'blade' ? depthPlain : depthMat;
      mesh.name = k;
      if (k === 'glass') mesh.renderOrder = 3;
      g.add(mesh);
    }
    if (this.lines) {
      const n = this.edge.reduce((s, a) => s + a.length, 0), all = new Float32Array(n);
      let o = 0; for (const a of this.edge) { all.set(a, o); o += a.length; }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(all, 3));
      const l = new THREE.LineSegments(lg, lineMat); l.name = 'lines'; l.renderOrder = 5; g.add(l);
    }
    this.b = {}; this.edge = [];
    return g;
  }
}

/* ---------- foliage ---------- */
const GREENS = [[0.2, 0.27, 0.1], [0.27, 0.34, 0.13], [0.33, 0.39, 0.17], [0.16, 0.225, 0.095]];
function leafGeo(pos, nor, col, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
const QUV = [[0, 0], [1, 0], [1, 1], [0, 1]];
function leaf(r, out, p, n, size, shade, tint) { // one card carrying a sprig of leaves
  A.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); B.set(r() - 0.5, r() - 0.5, r() - 0.5).addScaledVector(n, 0.5).cross(A).normalize(); A.cross(B).normalize();
  A.multiplyScalar(size / 2); B.multiplyScalar(size / 2);
  const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.x + A.x * a + B.x * b, p.y + A.y * a + B.y * b, p.z + A.z * a + B.z * b]);
  const c = tint && r() < 0.5 ? tint : GREENS[(r() * 4) | 0], k = shade * (0.9 + r() * 0.25) * 1.45;
  for (const i of [0, 1, 2, 0, 2, 3]) { out.p.push(...v[i]); out.n.push(n.x, n.y, n.z); out.c.push(c[0] * k, c[1] * k, c[2] * k); out.u.push(...QUV[i]); }
}
function blob(r, balls, count, size, tint) {
  const o = { p: [], n: [], c: [], u: [] }; let mx = 0, my = 0, mz = 0, lo = 1e9, hi = -1e9;
  for (const b of balls) { mx += b[0] / balls.length; my += b[1] / balls.length; mz += b[2] / balls.length; lo = Math.min(lo, b[1] - b[3]); hi = Math.max(hi, b[1] + b[3]); }
  for (const [x, y, z, rad] of balls) for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - u * u), d = rad * Math.cbrt(0.25 + 0.75 * r());
    N.set(q * Math.cos(a), u * 0.85, q * Math.sin(a)); C.set(x + N.x * d, y + N.y * d, z + N.z * d);
    const deep = d / rad, up = (C.y - lo) / (hi - lo); // darker inside and underneath
    N.multiplyScalar(0.55).add(A.set(C.x - mx, (C.y - my) * 1.1, C.z - mz).normalize().multiplyScalar(0.75)); N.y += 0.3; N.normalize();
    leaf(r, o, C, N, size * (0.8 + r() * 0.45), (0.5 + 0.5 * deep) * (0.62 + 0.5 * up), tint);
  }
  return leafGeo(o.p, o.n, o.c, o.u);
}
function hedge(r, w, h, d) {
  const o = { p: [], n: [], c: [], u: [] }, count = Math.min(1500, Math.round((w * h * 2 + d * h * 2 + w * d) * 17)), size = 0.42;
  for (let i = 0; i < count; i++) {
    N.set(0, 1, 0); C.set((r() - 0.5) * w, h * (0.86 + r() * 0.14), (r() - 0.5) * d);
    if (r() < 0.6) { const s = r() < 0.5 ? -1 : 1; if (r() < w / (w + d)) { N.set(0, 0.45, s); C.set((r() - 0.5) * w, r() * h, (s * d) / 2); } else { N.set(s, 0.45, 0); C.set((s * w) / 2, r() * h, (r() - 0.5) * d); } N.normalize(); }
    leaf(r, o, C, N, size, 0.5 + (0.5 * C.y) / h);
  }
  return leafGeo(o.p, o.n, o.c, o.u);
}
function frond(r, s, tint) {
  const o = { p: [], n: [], c: [] };
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + r() * 0.5, len = s * (0.7 + r() * 0.5), lift = 0.7 + r() * 0.9, w = s * 0.11, c = tint && r() < 0.25 ? tint : GREENS[(r() * 4) | 0];
    const pt = (t) => [Math.cos(a) * len * t, s * lift * (t * 1.5 - t * t * 1.25), Math.sin(a) * len * t];
    const sx = -Math.sin(a), sz = Math.cos(a), wd = (t) => w * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08));
    for (let k = 0; k < 6; k++) {
      const t0 = k / 6, t1 = (k + 1) / 6, p = pt(t0), q = pt(t1), a0 = wd(t0), a1 = wd(t1), sh = 0.7 + t1 * 0.6;
      const v = [[p[0] - sx * a0, p[1], p[2] - sz * a0], [p[0] + sx * a0, p[1], p[2] + sz * a0], [q[0] + sx * a1, q[1], q[2] + sz * a1], [q[0] - sx * a1, q[1], q[2] - sz * a1]];
      for (const j of [0, 1, 2, 0, 2, 3]) { o.p.push(...v[j]); o.n.push(Math.cos(a) * 0.35, 0.85, Math.sin(a) * 0.35); o.c.push(c[0] * sh, c[1] * sh, c[2] * sh); }
    }
  }
  return leafGeo(o.p, o.n, o.c);
}
const cache = {};
function limb(a, b, r0, r1) {
  const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 10, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = a.clone().addScaledVector(d, 0.5); return g.translate(m.x, m.y, m.z).toNonIndexed();
}
function tree(seed, h) {
  const key = seed + '_' + h; if (cache[key]) return cache[key];
  const r = rng(seed), parts = [], balls = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lean = V((r() - 0.5) * 0.09 * h, 0, (r() - 0.5) * 0.09 * h), mid = V(lean.x * 0.7, h * 0.2, lean.z * 0.7), fork = V(lean.x, h * 0.38, lean.z);
  parts.push(limb(V(0, -0.05, 0), mid, h * 0.034, h * 0.024), limb(mid, fork, h * 0.024, h * 0.02));
  const n = 5 + ((r() * 2) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.7, sp = h * (0.13 + r() * 0.08), knee = V(fork.x + Math.cos(a) * sp * 0.55, h * (0.5 + r() * 0.06), fork.z + Math.sin(a) * sp * 0.55);
    parts.push(limb(fork, knee, h * 0.013, h * 0.009));
    for (let j = 0; j < 2; j++) {
      const b = a + (j - 0.5) * 1.1 + (r() - 0.5) * 0.4, q = sp * (0.8 + r() * 0.5), e = V(fork.x + Math.cos(b) * q, h * (0.6 + j * 0.13 + r() * 0.1), fork.z + Math.sin(b) * q);
      parts.push(limb(knee, e, h * 0.008, h * 0.003)); balls.push([e.x, e.y, e.z, h * (0.11 + r() * 0.045)]);
    }
  }
  balls.push([fork.x, h * 0.84, fork.z, h * 0.14]);
  return (cache[key] = { wood: mergeGeometries(parts), leaf: blob(r, balls, LOW ? 46 : 80, h * (LOW ? 0.115 : 0.095)) });
}

/* ---------- shapes ---------- */
// Wall in the XY plane, centred on x, base at 0, with arched or square openings.
export function archWall(w, h, depth, holes) {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p)));
  for (const o of holes) {
    const p = new THREE.Path(), r = o.w / 2, y = o.y ?? 0.001;
    p.moveTo(o.x - r, y); p.lineTo(o.x + r, y); p.lineTo(o.x + r, o.h);
    o.square ? p.lineTo(o.x - r, o.h) : p.absarc(o.x, o.h, r, 0, Math.PI, false);
    p.lineTo(o.x - r, y); s.holes.push(p);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -depth / 2);
}
// Pierced stone screen (jaali).
export function jaali(w, h, depth, cell = 0.5) {
  const s = new THREE.Shape([[0, 0], [w, 0], [w, h], [0, h]].map((p) => new THREE.Vector2(...p)));
  for (let i = 0; i < Math.floor(w / cell); i++) for (let j = 0; j < Math.floor(h / cell); j++) {
    const cx = (i + 0.5) * (w / Math.floor(w / cell)), cy = (j + 0.5) * (h / Math.floor(h / cell)), R = cell * 0.43, p = new THREE.Path();
    for (let k = 0; k <= 8; k++) { const a = (k / 8) * 6.2832, q = k % 2 ? R * 0.62 : R; p[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    s.holes.push(p);
  }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(-w / 2, 0, -depth / 2);
}
export function rock(seed, s) {
  let g = new THREE.IcosahedronGeometry(s, 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.82 + 0.3 * Math.abs(Math.sin(x * 5.1 / s + seed) * Math.cos(z * 4.3 / s + y * 3 / s + seed)); p.setXYZ(i, x * k, y * k * 0.65, z * k); }
  g.computeVertexNormals(); return g;
}

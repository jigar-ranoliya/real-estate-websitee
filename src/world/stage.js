// Renderer, lights, sky and the shared world. main.js tells it what to show.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LOW } from './tier.js';
import { U, M, Kit, lineMat, rng } from './kit.js';
import { villa, tower, courtyard, terraces } from './buildings.js';
import { walk as makeWalk, mirror } from './walk.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { STOPS } from '../timeline.js';

const small = Math.min(innerWidth, innerHeight) < 700;
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.3, 900);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();

  const sun = new THREE.DirectionalLight(0xfff0dc, 3); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(LOW ? 1536 : small ? 1536 : 3072); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  const hemi = new THREE.HemisphereLight(0xdfeaf2, 0xa88f6c, 0.8);
  scene.add(sun, sun.target, hemi);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, stars: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,low,glow;uniform float stars;varying vec3 d;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.62,y),.7));c=mix(c,glow,exp(-y*9.)*.75);
    vec3 g=floor(n*230.);c+=stars*step(.9985,h(g))*smoothstep(.12,.5,y)*.7;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  }));
  sky.renderOrder = -10; scene.add(sky);

  /* buildings on one shared site */
  const buildings = { villa: villa(), tower: tower(), courtyard: courtyard(), terraces: terraces() };
  STOPS.forEach((s) => { const g = buildings[s.key].group; g.position.set(s.pos[0], 0, s.pos[1]); scene.add(g); });

  /* site map lines */
  const pts = [], line = (a) => { for (let i = 1; i < a.length; i++) pts.push(a[i - 1].x, -1.15, a[i - 1].z, a[i].x, -1.15, a[i].z); };
  const road = (ps, w) => { const c = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(p[0], 0, p[1]))), n = 90, P = c.getPoints(n); for (const s of w ? [-w, w] : [0]) line(P.map((p, i) => { const tg = c.getTangent(i / n); return new THREE.Vector3(p.x - tg.z * s, 0, p.z + tg.x * s); })); };
  road([[-220, 40], [-120, 12], [-40, 22], [30, 20], [110, 4], [230, 26]], 3.4); road([[36, -220], [40, -110], [30, -30], [32, 20], [24, 90], [44, 220]], 3); road([[-200, -120], [-90, -70], [-26, -50], [36, -96]], 2.4); road([[-180, 160], [-60, 92], [26, 96], [120, 100], [220, 150]], 2.4); road([[-36, 22], [-40, -10], [-30, -50]], 1.8);
  for (let k = 0; k < 9; k++) road(Array.from({ length: 9 }, (_, i) => [-230 + i * 58, -130 - k * 11 + Math.sin(i * 1.1 + k * 0.25) * 16]), 0);
  const r = rng(9);
  for (let i = 0; i < 150; i++) { const x = (r() - 0.5) * 420, z = (r() - 0.5) * 330; if (STOPS.some((s) => Math.hypot(s.pos[0] - x, s.pos[1] - z) < 34)) continue; const w = 5 + r() * 8, d = 5 + r() * 8; line([[x, z], [x + w, z], [x + w, z + d], [x, z + d], [x, z]].map((p) => new THREE.Vector3(p[0], 0, p[1]))); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const map = new THREE.LineSegments(mg, new THREE.LineBasicMaterial({ color: 0xd8b48e, transparent: true, opacity: 0 })); scene.add(map);

  /* night garden round the villa */
  const nk = new Kit({ lines: false });
  nk.box('grass', 0, -0.62, 0, 260, 0.3, 260).box('tile', -4.7, -0.32, 20, 3.4, 0.1, 19);
  [[-19, 3, 11, 6], [-22, -9, 12, 3], [20, -10, 12, 7], [24, 2, 11, 1], [-15, -19, 13, 2], [0, -20, 12, 5], [14, -20, 13, 6], [-30, -22, 14, 7], [31, -20, 14, 3], [-17, 17, 9, 4], [30, 13, 10, 2]].forEach((t) => nk.tree(t[0], -0.4, t[1], t[2], t[3]));
  for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283, x = Math.cos(a) * (19 + r() * 4), z = Math.sin(a) * (14 + r() * 3); if (Math.abs(x + 4.7) < 3 && z > 0) continue; i % 2 ? nk.frond(x, -0.4, z, 1.2 + r(), 300 + i) : nk.bush(x, -0.4, z, 0.9 + r() * 0.5, 300 + i); }
  for (const x of [-7, -2.4]) for (const z of [13, 17, 21]) nk.box('lamp', x, -0.4, z, 0.12, 0.5, 0.12);
  const night = nk.build(); const pool = mirror(12.6, 2.9); pool.position.set(6.2, 0.215, 8.1); night.add(pool); scene.add(night);
  // three warm lamps, shared: they move to whichever interior is on screen
  const lights = (LOW ? [] : [0, 1, 2]).map(() => { const l = new THREE.PointLight(0xffa04e, 0, 17, 1.5); scene.add(l); return l; });
  const LAMPS = { model: [[5.4, 2.4, -0.4], [-5, 2.4, -1], [3, 5.9, -0.6]], walk: [[-7, 3, -56], [7, 3, -56], [0, 3.4, -54]] };

  // soft contact shadow under the model, straight onto the page colour
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.ShadowMaterial({ color: 0x2a1c0e, opacity: 0, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.12; ground.receiveShadow = true; scene.add(ground);

  /* Output. The scene is drawn to a linear buffer. Once the view is still, many slightly
     different frames are averaged: sub-pixel shifts smooth the edges, and light from many
     points of the sun and sky gives soft shadows and natural shading in corners. */
  const target = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
  const main = target({ samples: LOW ? 0 : 4 }), base = target({ depthBuffer: false }), acc = [0, 1].map(() => target({ type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }));
  const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const pass = (u, f, screen) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: f, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: !!screen }));
  const show = pass({ a: { value: null }, b: { value: null }, k: { value: 0 }, uv0: { value: new THREE.Vector2(1, 1) } }, `uniform sampler2D a,b;uniform float k;uniform vec2 uv0;varying vec2 vUv;void main(){vec2 q=min(vUv*uv0,uv0-.0008);vec4 c=texture2D(a,q);if(k>0.)c=mix(c,texture2D(b,q),k);float al=clamp(c.a,0.,1.);gl_FragColor=vec4(c.rgb/max(al,.0001),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor=vec4(gl_FragColor.rgb*al,al);}`, true);
  const mean = pass({ a: { value: null }, b: { value: null }, k: { value: 1 } }, 'uniform sampler2D a,b;uniform float k;varying vec2 vUv;void main(){vec4 n=clamp(texture2D(b,vUv),0.,24.);gl_FragColor=k>=1.?n:mix(texture2D(a,vUv),n,k);}');
  const put = (q, to) => { renderer.setRenderTarget(to); q.render(renderer); };
  const draw = (q = 1) => { main.viewport.set(0, 0, Math.max(2, Math.floor(main.width * q)), Math.max(2, Math.floor(main.height * q))); renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera); };
  const base0 = { sun: 1, hemi: 1, env: 1, color: new THREE.Color(), sky: new THREE.Color(), dir: new THREE.Vector3() }, jit = [0, 0], shiftNow = [0, 0];

  const wk = makeWalk(); scene.add(wk.group);

  /* time of day */
  const C = (h) => new THREE.Color(h), mix3 = (arr, t) => { const i = Math.min(1, Math.floor(t)), u = t - i; return arr[i].clone().lerp(arr[i + 1], u); }, mix1 = (arr, t) => { const i = Math.min(1, Math.floor(t)); return arr[i] + (arr[i + 1] - arr[i]) * (t - i); };
  const D = { sun: [C(0xfff1de), C(0xffab66), C(0x8ea6dd)], hs: [C(0xe4edf4), C(0xc3a8b4), C(0x4d6390)], hg: [C(0xb39a76), C(0x7d5b45), C(0x25281f)], top: [C(0x4f8fc4), C(0x35538c), C(0x0b1735)], low: [C(0xcfe3ec), C(0xe8a583), C(0x35528c)], glow: [C(0xf3efe2), C(0xffb070), C(0xd98a63)] };
  let shadowKey = '', width = 1, height = 1, dpr = 1;
  const S = new THREE.Vector3(), tgt = new THREE.Vector3(), sp = new THREE.Spherical();

  const api = {
    renderer, camera, buildings, sun,
    resize() { width = innerWidth; height = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio, LOW ? 1.25 : 1.75); renderer.setPixelRatio(dpr); renderer.setSize(width, height, false); camera.aspect = width / height; const w = Math.max(2, Math.floor(width * dpr)), h = Math.max(2, Math.floor(height * dpr)); [main, base, ...acc].forEach((t) => t.setSize(w, h)); },
    quality: 1,
    setQuality(q) { api.quality = q; },
    setTime(t, open) {
      sun.color.copy(mix3(D.sun, t)); sun.intensity = mix1([3.1, 2.3, 0.55], t);
      hemi.color.copy(mix3(D.hs, t)); hemi.groundColor.copy(mix3(D.hg, t)); hemi.intensity = mix1(LOW ? [1.45, 1.15, 1.05] : [0.75, 0.75, 0.9], t);
      scene.environmentIntensity = mix1([0.42, 0.24, 0.1], t);
      const g = mix1([0, 0.75, 1], t);
      M.inner.emissiveIntensity = g * (LOW ? 0.5 : 0.36); M.plank.emissiveIntensity = g * (LOW ? 0.17 : 0.1); M.lamp.emissiveIntensity = 0.35 + g * 3.2;
      const u = sky.material.uniforms; u.top.value.copy(mix3(D.top, t)); u.low.value.copy(mix3(D.low, t)); u.glow.value.copy(mix3(D.glow, t)); u.stars.value = Math.max(0, t - 1.4);
      U.uSkyTop.value.copy(u.top.value); U.uSkyLow.value.copy(u.low.value);
      base0.sun = sun.intensity; base0.hemi = hemi.intensity; base0.env = scene.environmentIntensity; base0.color.copy(sun.color); base0.sky.copy(hemi.color);
      lights.forEach((l, i) => { l.intensity = g * (open === 'walk' ? 42 : 28); l.position.set(...LAMPS[open][i]); });
    },
    shadowOnPage(o) { ground.material.opacity = o; },
    show(mode, only) { // mode: model | walk | night | map
      ground.visible = mode === 'model'; wk.group.visible = mode === 'walk'; night.visible = mode === 'night'; sky.visible = mode === 'walk' || mode === 'night'; map.visible = mode === 'map';
      for (const k in buildings) buildings[k].group.visible = mode === 'walk' ? false : mode === 'map' ? true : k === (only || 'villa');
    },
    sweep(solid, paint, line) {
      const m = (v) => (v >= 1 ? 500 : v <= 0 ? -500 : -17.5 + 35 * v);
      U.uSolid.value = m(solid); U.uPaint.value = m(paint); U.uLine.value = line; const on = line > 0.01 && solid < 1;
      for (const k in buildings) buildings[k].layers.forEach((l) => l.children.forEach((c) => { if (c.name === 'lines') c.visible = on; }));
    },
    explode(key, e) { const b = buildings[key]; b.layers.forEach((l, i) => { l.position.y = l.userData.base + i * b.gap * e; }); },
    cut(y) { U.uCut.value = y; },
    mapOpacity(o) { map.material.opacity = o * 0.42; },
    light(x, y, z, size, dir, sig = '') { // shadows are redrawn only when the light or the model changed
      const key = [x, y, z, size, ...dir].map((v) => v.toFixed(2)).join() + sig + Object.keys(buildings).map((k) => +buildings[k].group.visible).join('') + wk.group.visible + night.visible;
      if (key === shadowKey) return; shadowKey = key; renderer.shadowMap.needsUpdate = true;
      sun.target.position.set(x, y, z); S.set(...dir).normalize(); base0.dir.copy(S); S.multiplyScalar(140); sun.position.set(x, y, z).add(S); const c = sun.shadow.camera; if (c.right !== size) { c.left = c.bottom = -size; c.right = c.top = size; c.near = 20; c.far = 300; c.updateProjectionMatrix(); } },
    orbit(s) {
      const portrait = Math.max(1, 1.72 / camera.aspect); camera.fov = 26;
      sp.set(s.dist * Math.min(portrait, 2.3), Math.PI / 2 - s.el, s.az); tgt.set(s.tx, s.ty, s.tz); camera.position.setFromSpherical(sp).add(tgt); camera.lookAt(tgt); api.shift(s.sx, s.sy);
    },
    shift(x, y) { shiftNow[0] = x; shiftNow[1] = y; camera.setViewOffset(width, height, -x * width + jit[0], y * height + jit[1], width, height); },
    render(time) { U.uTime.value = time; draw(api.quality); const u = show.material.uniforms; u.uv0.value.set(main.viewport.z / main.width, main.viewport.w / main.height); u.a.value = u.b.value = main.texture; u.k.value = 0; put(show, null); },
    SAMPLES: 48,
    // n = 0 keeps the plain frame, 1..SAMPLES refine it. `sky` = share of ambient light that casts shadows
    refine(n, sky) {
      show.material.uniforms.uv0.value.set(1, 1);
      if (n === 0) { draw(); mean.material.uniforms.b.value = main.texture; mean.material.uniforms.k.value = 1; put(mean, base); const u = show.material.uniforms; u.a.value = u.b.value = base.texture; u.k.value = 0; put(show, null); return; }
      const i = n - 1, h1 = (i * 0.7548777 + 0.5) % 1, h2 = (i * 0.5698403 + 0.5) % 1, at = sun.target.position;
      jit[0] = (h1 - 0.5) / dpr; jit[1] = (h2 - 0.5) / dpr; api.shift(...shiftNow); camera.updateProjectionMatrix();
      hemi.intensity = base0.hemi * (1 - sky); scene.environmentIntensity = base0.env * (1 - sky * 0.4);
      if (i % 3 === 0) { // a point on the sun
        const a = h1 * 6.283, q = Math.sqrt(h2) * 0.045; S.copy(base0.dir).add(new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q * 0.6, Math.sin(a) * q)).normalize();
        sun.color.copy(base0.color); sun.intensity = base0.sun * 3;
      } else { // a point on the sky
        const j = i - Math.floor(i / 3) - 1, y = 0.1 + 0.9 * ((j + 0.5) / 32), a = j * 2.39996, q = Math.sqrt(1 - y * y); S.set(Math.cos(a) * q, y, Math.sin(a) * q);
        sun.color.copy(base0.sky); sun.intensity = base0.hemi * sky * 3;
      }
      sun.position.copy(at).addScaledVector(S, 140); renderer.shadowMap.needsUpdate = true; draw();
      const m = mean.material.uniforms; m.a.value = acc[i & 1].texture; m.b.value = main.texture; m.k.value = 1 / n; put(mean, acc[1 - (i & 1)]);
      const u = show.material.uniforms, f = Math.min(1, n / 40); u.a.value = base.texture; u.b.value = acc[1 - (i & 1)].texture; u.k.value = f * f * (3 - 2 * f); put(show, null);
      jit[0] = jit[1] = 0; shadowKey = ''; api.shift(...shiftNow);
    },
    pools(a, b) { wk.pool.visible = a; wk.stream.visible = b; },
    // compile every shader and upload every mesh behind the loader, so scrolling never stalls
    warm() {
      renderer.setPixelRatio(1); renderer.setSize(64, 36, false); [main, base, ...acc].forEach((t) => t.setSize(64, 36)); const all = []; scene.traverse((o) => { if (o.isMesh || o.isLineSegments) { all.push([o, o.frustumCulled]); o.frustumCulled = false; } });
      for (const m of ['walk', 'night', 'map', 'model']) { api.show(m); renderer.shadowMap.needsUpdate = true; draw(); }
      all.forEach(([o, f]) => (o.frustumCulled = f)); shadowKey = '';
    },
    project(v) { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * width, (-p.y * 0.5 + 0.5) * height]; },
  };
  return api;
}

import '@fontsource-variable/sofia-sans-extra-condensed/wght.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource-variable/figtree/wght.css';
import './style.css';
import Lenis from 'lenis';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BRAND, PROJECTS, LAYERS, ROOMS, STEPS } from './data.js';
import { IDS, STOPS, GHOSTS, state, walkState } from './timeline.js';
import { createStage } from './world/stage.js';
import { LOW } from './world/tier.js';
import { M } from './world/kit.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

/* ---------- content from data.js ---------- */
$('#projects').innerHTML = PROJECTS.map((p, i) => { const s = STOPS[i]; return `<article class="proj show" data-r="${s.from - 0.025},${s.to + 0.005}"><h2>${p.name}</h2><p class="ty">${p.type}</p><p>${p.line}</p><dl>${p.facts.map((f) => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><button class="btn" data-explore="${p.key}">Explore this home in 3D</button></article>`; }).join('');
const LAYER_P = [0.24, 0.37, 0.5, 0.63], STEP_P = [0.2, 0.36, 0.5, 0.64];
$('#layers').innerHTML = LAYERS.map((l, i) => `<button data-go="anatomy,${LAYER_P[i] + 0.04}" data-r="${i ? LAYER_P[i] : 0},${LAYER_P[i + 1] ?? 1}"><b>${l.name}</b><span><i>${l.text}</i></span></button>`).reverse().join('');
$('#steps').innerHTML = STEPS.map((l, i) => `<button data-go="journey,${STEP_P[i] + 0.04}" data-r="${i ? STEP_P[i] : 0},${STEP_P[i + 1] ?? 1}"><u>${i + 1}</u><b>${l.name}</b><span><i>${l.text}</i></span></button>`).join('');
$('#spots').innerHTML = ROOMS.map((r, i) => `<button data-room="${i}" aria-label="${r.name}"></button>`).join('');
$('#projSel').innerHTML = PROJECTS.map((p) => `<option>${p.name}</option>`).join('') + '<option>Not sure yet</option>';
$('#reach').innerHTML = `<li><a href="mailto:${BRAND.email}">${BRAND.email}</a></li><li><a href="tel:${BRAND.phone.replace(/\s/g, '')}">${BRAND.phone}</a></li><li>${BRAND.address}</li>`;
$('#yr').textContent = new Date().getFullYear();
$('#ghosts').innerHTML = GHOSTS.map((g) => `<span style="font-size:${g.size}vw;color:${g.color}">${g.text}</span>`).join('');
const ghostEls = $$('#ghosts span');

/* ---------- scroll ---------- */
const lenis = new Lenis({ lerp: calm ? 1 : 0.085, wheelMultiplier: 0.9 });
let secs = [];
const measure = () => { secs = IDS.map((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return { id, e, top: r.top + scrollY, h: r.height, name: e.dataset.name, rs: $$('[data-r]', e).map((n) => [n, ...n.dataset.r.split(',').map(Number)]) }; }); };
const goTo = (id, p = 0) => { const s = secs.find((x) => x.id === id); lenis.scrollTo(s.top + s.h * p + (p ? 0 : 1), { duration: calm ? 0 : 2.2 }); };
const START = { idea: 0.1, collection: 0.25, walk: 0.02, anatomy: 0.3, journey: 0.28 };
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'), g = e.target.closest('[data-go]'), x = e.target.closest('[data-explore]'), r = e.target.closest('[data-room]');
  if (a) { e.preventDefault(); menu(false); const id = a.hash.slice(1); goTo(id, START[id] ?? 0); if (a.classList.contains('skip')) $('#form input').focus({ preventScroll: true }); }
  if (g) { const [id, p] = g.dataset.go.split(','); goTo(id, +p); }
  if (x) openExplorer(x.dataset.explore);
  if (r) pickRoom(+r.dataset.room);
});
const menu = (open) => { $('#nav').classList.toggle('open', open); document.body.classList.toggle('menu', open); $('#menuBtn').setAttribute('aria-expanded', open); $('#menuBtn').textContent = open ? 'Close' : 'Menu'; };
$('#menuBtn').onclick = () => menu(!$('#nav').classList.contains('open'));

let room = -1;
const pickRoom = (i) => { room = i === room ? -1 : i; $$('#spots button').forEach((b, j) => b.classList.toggle('sel', j === room)); const c = $('#roomCard'); if (room >= 0) { const r = ROOMS[room]; c.innerHTML = `<b>${r.name}</b><small>${r.size}</small><p>${r.text}</p>`; } c.classList.toggle('on', room >= 0); };

/* ---------- world ---------- */
let stage;
try { stage = createStage($('#gl')); } catch (err) { console.error(err); document.body.classList.add('nogl'); }
const orbit = stage && new OrbitControls(stage.camera, $('#gl'));
if (orbit) Object.assign(orbit, { enabled: false, enableDamping: true, enablePan: false, maxPolarAngle: 1.52, autoRotateSpeed: 0.7 });

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !LOW) { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; } });

const DAY = [-0.55, 0.95, 0.75], bgEl = $('#bg'), top = $('#top');
const roomV = ROOMS.map((r) => new THREE.Vector3(...r.at));
let lastTone = '', lastName = '';
function page(y) {
  let i = 0; while (i < secs.length - 1 && y >= secs[i + 1].top) i++;
  const s = secs[i], p = clamp((y - s.top) / s.h), t = i + p, vh = innerHeight;
  secs.forEach((q, j) => { const v = j === i ? p : j < i ? 1.01 : (y - q.top) / q.h; for (const [n, a, b] of q.rs) n.classList.toggle('on', v >= (a === 0 ? -0.06 : a) && v < b); });
  GHOSTS.forEach((g, j) => {
    const e = ghostEls[j], a = ramp(g.in, g.a, t), b = ramp(g.b, g.out, t), o = g.rise ? 1 : a * (1 - b);
    e.style.visibility = o < 0.01 || t > g.out ? 'hidden' : 'visible'; if (o < 0.01) return;
    const sizeY = innerWidth < 820 ? 0.3 : g.y;
    e.style.opacity = g.op * o; e.style.transform = `translate(-50%,-50%) translate(0,${((g.rise ? sizeY : g.y) * vh + (g.rise ? -b * vh * 1.1 : (1 - a) * vh * 0.25 - b * vh * 0.2)).toFixed(1)}px)`;
  });
  const max = document.documentElement.scrollHeight - vh, f = clamp(y / max);
  $('#pct').textContent = Math.round(f * 100) + '%'; $('#bar').style.transform = `scaleX(${f})`;
  if (s.name !== lastName) { $('#chapName').textContent = lastName = s.name; $$('#nav a').forEach((a) => a.classList.toggle('here', a.hash === '#' + s.id)); }
  const light = (t > 0.22 && t < 3) || (s.id === 'walk' && p > 0.13) || (t > 4.985 && t < 6.96) || (s.id === 'portal' && p > 0.45) || s.id === 'contact', tone = light ? '#f3e7d7' : '#20241d';
  if (tone !== lastTone) top.style.color = lastTone = tone;
  if (s.id === 'statement' || i === 7) { const q = clamp((y - secs[8].top + vh * 0.5) / secs[8].h), W = innerWidth; const [a, b] = $$('.run'); a.style.transform = `translateX(${W * 0.62 - q * (a.offsetWidth * 0.75)}px)`; b.style.transform = `translateX(${W * 0.12 - q * Math.max(0, b.offsetWidth - W * 0.7)}px)`; }
  if (s.id === 'portal' || s.id === 'statement') { const q = s.id === 'portal' ? ramp(0.06, 0.52, p) : 0, fr = $('.frame'), n = innerWidth < 820; fr.style.setProperty('--w', (n ? 46 : 23) + q * (n ? 90 : 105) + 'vw'); fr.style.setProperty('--hh', 58 + q * 72 + 'vh'); const d = (n ? 36 : 20) + q * 62; $('.sconce.l').style.setProperty('--sx', -d + 'vw'); $('.sconce.r').style.setProperty('--sx', d + 'vw'); }
  return { i, p, t, id: s.id };
}

const sigOf = (...v) => v.map((n) => Math.round(n * (LOW ? 7 : 400))).join('_');
function scrollScene({ t, p, id }) {
  const s = state(t), mx = mouse.sx, my = mouse.sy, narrow = innerWidth < 820;
  bgEl.style.background = `rgb(${s.bg.map(Math.round)})`;
  const walking = (id === 'curtainA' && p > 0.17) || id === 'walk' || (id === 'curtainB' && p <= 0.17);
  if (walking) {
    const w = walkState(id === 'curtainA' ? 0 : id === 'walk' ? p : 1), cam = stage.camera;
    stage.show('walk'); stage.cut(500); stage.sweep(1, 1, 0); stage.setTime(w.time, 'walk');
    cam.fov = narrow ? 62 : 46; cam.position.set(w.pos[0] + mx * 0.5, w.pos[1] - my * 0.2, w.pos[2]); cam.lookAt(w.look[0] + mx * 1.2, w.look[1] - my * 0.5, w.look[2]); stage.shift(0, 0);
    const st = LOW ? 5 : 40, Q = (v) => Math.round(v * st) / st, z = Math.round((w.pos[2] - 9) / 5) * 5, warm = ramp(0.36, 0.5, p) * (1 - ramp(0.68, 0.78, p));
    const wp = id === 'curtainA' ? 0 : id === 'walk' ? p : 1, front = Q(1 - ramp(0.08, 0.2, wp)), dusk = Q(warm);
    stage.light(0, 0, z, 26, [0.62 - dusk * 1.1 - front * 0.12, 0.95 - dusk * 0.5 - front * 0.35, 0.42 - dusk * 0.75 + front * 0.33]);
    stage.pools(wp > 0.2 && wp < 0.72, wp > 0.6);
    return;
  }
  const night = t > 8.33, mapOn = s.map > 0.01 && t > 1.7 && t < 4;
  stage.show(night ? 'night' : mapOn ? 'map' : 'model');
  stage.mapOpacity(s.map); stage.sweep(s.solid, s.paint, s.line); stage.explode('villa', s.explode);
  stage.shadowOnPage(0.3 * s.solid * (t < 1 ? 1 - ramp(0.12, 0.3, t) : id === 'journey' ? ramp(0, 0.1, p) : 0));
  stage.cut(s.cut > 0.001 ? 9.5 - s.cut * 7.05 : 500); stage.setTime(s.time, 'model');
  if (narrow) { // stack: model in one half, words in the other
    s.sx = 0; if (id === 'hero') s.sy = 0.1; if (id === 'idea') s.sy = -0.14; if (id === 'collection' && p > 0.15) s.sy = 0.24; if (id === 'anatomy') s.sy = 0.08; if (id === 'journey') s.sy = 0.06; if (id === 'idea') s.dist *= 0.86; if (night) s.dist *= 0.62;
  }
  s.az += mx * 0.09; s.el = clamp(s.el + my * 0.035, 0.03, 1.5); stage.orbit(s);
  const far = id === 'collection' ? 72 : s.explode > 0.02 ? 34 : night ? 34 : 23;
  const near = [s.tx, s.tz].map((v) => (id === 'collection' ? Math.round(v / 14) * 14 : v));
  stage.light(near[0], 2, near[1], far, night ? [-0.5, 0.8, 0.6] : DAY, sigOf(s.solid, s.explode, s.cut));
  const spots = id === 'journey' && p > 0.24 && p < 0.84; $('#spots').classList.toggle('on', spots);
  if (spots) $$('#spots button').forEach((b, i) => { stage.camera.updateMatrixWorld(); const [x, y] = stage.project(roomV[i]); b.style.transform = `translate(${x}px,${y}px)`; });
  else if (room >= 0) pickRoom(room);
}

/* ---------- 3D explorer ---------- */
const ex = { on: false, key: 'villa', mode: 'real', time: 0, exp: 0, cut: 0, solid: 1, paint: 1, eExp: 0, eCut: 0, eTime: 0 };
let opener;
const WOODS = [['Teak', 0x8d6446], ['Pale oak', 0xc79a68], ['Walnut', 0x5c3822], ['Charred', 0x2b2725]];
$('#exTabs').innerHTML = PROJECTS.map((p) => `<button role="tab" data-k="${p.key}">${p.name}</button>`).join('');
$('#exSw').innerHTML = WOODS.map((w, i) => `<button data-w="${i}" class="${i ? '' : 'on'}" aria-label="${w[0]}" title="${w[0]}" style="background:#${w[1].toString(16).padStart(6, '0')}"></button>`).join('');
function focusHome(key) {
  ex.key = key; const p = PROJECTS.find((x) => x.key === key), b = stage.buildings[key], pos = b.group.position, v = b.view, k = innerWidth < 820 ? 1.75 : 1.08;
  $('#exName').textContent = p.name; $('#exType').textContent = p.type; $$('#exTabs button').forEach((n) => { n.classList.toggle('on', n.dataset.k === key); n.setAttribute('aria-selected', n.dataset.k === key); });
  orbit.target.set(pos.x, v.ty, pos.z); stage.camera.position.setFromSpherical(new THREE.Spherical(v.dist * k, Math.PI / 2 - v.el, v.az)).add(orbit.target);
  orbit.minDistance = v.dist * 0.3; orbit.maxDistance = v.dist * 4;
  if (ex.eExp) frameLift(b, 0, ex.eExp); orbit.update();
}
function openExplorer(key) {
  if (!stage) return; opener = document.activeElement; ex.on = true; lenis.stop(); document.body.classList.add('exploring', 'locked'); $('#explorer').hidden = false; menu(false);
  orbit.enabled = true; stage.camera.fov = 26; focusHome(key); $('#exClose').focus({ preventScroll: true });
}
function closeExplorer() {
  ex.on = false; orbit.enabled = false; $('#explorer').hidden = true; document.body.classList.remove('exploring', 'locked'); lenis.start();
  for (const k in stage.buildings) stage.explode(k, 0); opener?.focus?.({ preventScroll: true });
}
$('#exClose').onclick = closeExplorer; addEventListener('keydown', (e) => { if (e.key === 'Escape') ex.on ? closeExplorer() : menu(false); });
$('#explorer').addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const f = $$('button,input', $('#explorer')), a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } });
$('#exTabs').onclick = (e) => { const k = e.target.dataset.k; if (k) focusHome(k); };
$('#exMode').onclick = (e) => { const m = e.target.dataset.m; if (m) { ex.mode = m; $$('#exMode button').forEach((b) => b.classList.toggle('on', b === e.target)); } };
$('#exSw').onclick = (e) => { const w = e.target.dataset.w; if (w) { M.timber.color.set(WOODS[w][1]); M.plank.color.set(WOODS[w][1]); $$('#exSw button').forEach((b) => b.classList.toggle('on', b === e.target)); } };
$('#rTime').oninput = (e) => { ex.time = +e.target.value; $('#oTime').textContent = ['Midday', 'Afternoon', 'Sunset', 'Dusk', 'Night'][Math.round(ex.time * 2)]; };
$('#rExp').oninput = (e) => { ex.exp = +e.target.value; $('#oExp').textContent = Math.round(ex.exp * 100) + '%'; };
$('#rCut').oninput = (e) => { ex.cut = +e.target.value; const b = stage.buildings[ex.key]; $('#oCut').textContent = ex.cut ? (b.top * (1 - ex.cut) + 0.6).toFixed(1) + ' m' : 'Full height'; };
function frameLift(b, from, to) {
  const extra = b.gap * (b.layers.length - 1), cam = stage.camera.position, off = cam.clone().sub(orbit.target);
  off.multiplyScalar((b.size + b.top + extra * to) / (b.size + b.top + extra * from));
  orbit.target.y += (to - from) * extra * 0.5; cam.copy(orbit.target).add(off);
}
function exploreScene(dt) {
  const k = calm ? 1 : 1 - Math.exp(-dt * 7), b = stage.buildings[ex.key];
  const before = ex.eExp; ex.eExp += (ex.exp - ex.eExp) * k; if (Math.abs(ex.exp - ex.eExp) < 0.0005) ex.eExp = ex.exp;
  if (before !== ex.eExp) frameLift(b, before, ex.eExp); // follow the floors as they rise
  ex.eCut += (ex.cut - ex.eCut) * k; ex.eTime += (ex.time - ex.eTime) * k;
  bgEl.style.background = ex.eTime > 1 ? '#171b17' : '#2c3328';
  stage.show('model', ex.key); stage.setTime(ex.eTime, 'model'); stage.explode(ex.key, ex.eExp);
  stage.sweep(ex.mode === 'draw' ? 0 : 1, ex.mode === 'real' ? 1 : 0, 1);
  stage.shadowOnPage(0);
  const full = b.top + b.gap * (b.layers.length - 1) * ex.eExp; stage.cut(ex.eCut > 0.004 ? full * (1 - ex.eCut) + 0.6 : 500);
  const g = b.group.position; stage.light(g.x, b.top * 0.4, g.z, b.size * (0.85 + ex.eExp * 0.6) + b.top * 0.4, DAY, sigOf(ex.eExp, ex.eCut) + ex.mode);
  orbit.autoRotate = $('#exSpin').checked && !calm; orbit.update(dt); const n = innerWidth < 820; stage.shift(n ? 0 : -0.09, n ? 0.2 : 0); stage.camera.updateProjectionMatrix();
}

/* ---------- enquiry form ---------- */
$('#form').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, msg = $('#formMsg'), d = Object.fromEntries(new FormData(f)); let bad;
  for (const n of ['name', 'phone', 'email']) { const el = f.elements[n], ok = n === 'email' ? /^\S+@\S+\.\S+$/.test(d[n].trim()) : n === 'phone' ? d[n].replace(/\D/g, '').length >= 8 : d[n].trim(); el.setAttribute('aria-invalid', !ok); if (!ok) bad ??= el; }
  msg.className = bad ? 'bad' : '';
  if (bad) { msg.textContent = { name: 'Please add your name.', phone: 'Please add a phone number with at least 8 digits.', email: 'Please check the email address.' }[bad.name]; bad.focus(); return; }
  if (!BRAND.enquiryEndpoint) {
    location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent('Visit request: ' + d.project)}&body=${encodeURIComponent(`Name: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nHome: ${d.project}\n\n${d.message}`)}`;
    msg.textContent = 'Your email app should open with the request filled in. Press send there to finish.'; return;
  }
  const b = $('button', f); b.disabled = true; msg.textContent = 'Sending…';
  try { const r = await fetch(BRAND.enquiryEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; f.reset(); msg.textContent = 'Request received. We will call you to fix a time.'; }
  catch { msg.className = 'bad'; msg.textContent = `That did not send. Try again, or write to ${BRAND.email}.`; }
  b.disabled = false;
});

/* ---------- loop ---------- */
// Frames are drawn only when something changed. On light hardware, motion runs at a
// reduced resolution that adapts to the frame rate, and a sharp frame follows once it settles.
let prev = 0, frames = 0, spent = 0, lastSig = '', stillAt = 0, refined = 0, motionQ = LOW ? 0.7 : 1;
function setQ(q) { if (Math.abs(stage.quality - q) > 0.01) { stage.setQuality(q); } }
function resize() { stage?.resize(); measure(); lastSig = ''; }
function frame(ms) {
  const raw = ms - prev, dt = Math.min(0.05, raw / 1000); prev = ms;
  lenis.raf(ms); const k = 1 - Math.exp(-dt * 4); mouse.sx += (mouse.x - mouse.sx) * k; mouse.sy += (mouse.y - mouse.sy) * k;
  const s = page(scrollY); if (!stage) return;
  if (!ex.on && s.id === 'statement' && s.p > 0.01 && s.p < 0.6) { lastSig = ''; return; }
  if (ex.on) exploreScene(dt); else scrollScene(s);
  const sig = [s.t.toFixed(5), mouse.sx.toFixed(3), mouse.sy.toFixed(3), ex.on, ex.on && [ex.key, ex.mode, ex.eExp.toFixed(3), ex.eCut.toFixed(3), ex.eTime.toFixed(3), M.timber.color.getHex(), ...stage.camera.position.toArray().map((v) => v.toFixed(2))]].join();
  if (sig !== lastSig) {
    if (stillAt === 0) { frames++; spent += Math.min(raw, 90); } // measure only continuous motion
    lastSig = sig; stillAt = 0; refined = 0;
    if (frames >= 6 && spent / frames > 55) { motionQ = Math.max(0.5, motionQ - 0.2); frames = spent = 0; }
    if (frames >= 24) { const avg = spent / frames; if (avg > 36) motionQ = Math.max(0.5, motionQ - 0.1); else if (avg < 19) motionQ = Math.min(1, motionQ + 0.05); frames = spent = 0; }
    setQ(motionQ);
  } else {
    stillAt ||= ms;
    const mirrors = !ex.on && (s.id === 'walk' || s.t > 8.3);
    if (LOW || !mirrors) { // still: refine this view, then rest
      if (refined > stage.SAMPLES || (LOW && ms - stillAt < 120)) return;
      if (LOW) setQ(1); stage.camera.updateProjectionMatrix(); stage.refine(refined++, mirrors ? 0.4 : 0.7); return;
    }
  }
  stage.camera.updateProjectionMatrix(); stage.render(ms / 1000);
}
addEventListener('resize', resize); new ResizeObserver(measure).observe($('main'));
if (LOW) $('#exSpin').checked = false;
resize();
document.fonts.ready.then(() => setTimeout(() => {
  try { stage?.warm(); } catch (err) { console.error(err); }
  resize();
  requestAnimationFrame((t) => { prev = t; frame(t); $('#loader').classList.add('done'); (function loop() { requestAnimationFrame((n) => { frame(n); loop(); }); })(); });
}, 30));
if (import.meta.env.DEV) window.__dbg = { goTo, secs: () => secs, lenis, stage, ex, LOW, refined: () => refined, q: () => [motionQ, stage.quality] };

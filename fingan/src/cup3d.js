// The 3D glass: drag to spin it, choose a drink to pour it, press Stir to blend it.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const host = document.querySelector('#pour'), tags = document.querySelector('#tags'), stirBtn = document.querySelector('#stir'), now = document.querySelector('#now');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.createElement('canvas');
canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', '3D glass showing the layers in the chosen drink. Drag to spin it.');
let renderer; try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch {}
if (renderer) init();

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 0.1, 50), spin = new T.Group(); scene.add(spin);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.6; pm.dispose();
  scene.add(new T.HemisphereLight('#fff6e8', '#ffb45e', 0.7));
  const sun = new T.DirectionalLight('#fff', 1.55); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.02; sun.shadow.radius = 6; Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); scene.add(sun);
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0, p = spin) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  /* Glass and coaster */
  const H = 2.15, BASE = 0.13, R = y => 0.6 + 0.2 * (y / H);
  const v = (x, y) => new T.Vector2(x, y);
  const glass = new T.Mesh(new T.LatheGeometry([v(0, 0), v(0.6, 0), v(0.65, 0.04), v(R(H) + 0.06, H + 0.02), v(R(H) + 0.035, H + 0.045), v(R(H) + 0.005, H + 0.02), v(R(BASE) + 0.005, BASE), v(0, BASE)], 72),
    new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: 0.09, roughness: 0.04, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }));
  glass.renderOrder = 5; spin.add(glass);
  const rim = mesh(new T.TorusGeometry(R(H) + 0.032, 0.022, 10, 72), new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.75, roughness: 0.1 }), 0, H + 0.03, 0); rim.rotation.x = Math.PI / 2; rim.castShadow = false; rim.renderOrder = 6;
  mesh(new T.CylinderGeometry(1.2, 1.14, 0.11, 72), M('#7a2413', { roughness: 0.7 }), 0, -0.06, 0); mesh(new T.CylinderGeometry(1.02, 1.02, 0.02, 72), M('#c8391a', { roughness: 0.8 }), 0, 0, 0);
  const floor = new T.Mesh(new T.CircleGeometry(5, 48), new T.ShadowMaterial({ color: '#8a3a08', opacity: 0.28 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.115; floor.receiveShadow = true; scene.add(floor);

  /* Beans and sugar: tap one to make it hop */
  const half = new T.SphereGeometry(0.13, 20, 14); { const p = half.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); x *= 1.35; y *= 0.72; if (y > 0) y -= 0.05 * Math.exp(-(z * z) / 0.0006); p.setXYZ(i, x, y, z); } half.computeVertexNormals(); }
  const bean = [M('#4a1a10', { roughness: 0.38 }), M('#5d2415', { roughness: 0.38 })], toys = [];
  [[1.5, .3], [1.68, .75], [1.42, 1.1], [1.75, 2.0], [1.5, 2.35], [1.55, 3.3], [1.8, 3.6], [1.45, 3.95], [1.7, 4.7], [1.48, 5.2], [1.78, 5.65], [1.6, 2.75]].forEach(([r, a], i) => { const o = mesh(half, bean[i % 2], Math.cos(a) * r, -0.03, Math.sin(a) * r); o.rotation.set(0, a * 2.3, (i % 3 - 1) * 0.25); toys.push({ o, y: -0.03, v: 0, w: 0 }); });
  [[1.62, 1.55, .3], [1.5, 1.75, 1.1]].forEach(([r, a, t]) => { const o = mesh(new RoundedBoxGeometry(0.24, 0.2, 0.24, 3, 0.035), M('#fffaf0', { roughness: 0.95 }), Math.cos(a) * r, -0.01, Math.sin(a) * r); o.rotation.y = t; toys.push({ o, y: -0.01, v: 0, w: 0 }); });

  /* Liquid: up to four stacked slices that follow the taper of the glass */
  const layers = Array.from({ length: 4 }, () => {
    const g = new T.CylinderGeometry(1, 1, 1, 64, 1), p = g.attributes.position, b = Float32Array.from(p.array), m = M('#fff', { roughness: 0.32 }), o = mesh(g, m); o.castShadow = false;
    return { o, m, p, b, h: 0, to: 0, c: new T.Color(), mix: new T.Color(), set(y0, y1) { o.visible = y1 - y0 > 0.004; for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1] > 0 ? y1 : y0, r = R(y) - 0.012; p.setXYZ(i, b[i * 3] * r, y, b[i * 3 + 2] * r); } p.needsUpdate = true; g.boundingSphere = null; } };
  });
  const stream = mesh(new T.CylinderGeometry(0.045, 0.035, 1, 14), M('#fff', { roughness: 0.3 })); stream.castShadow = false; stream.visible = false;
  const cream = new T.Group(); spin.add(cream); [[0.4, 0.13, 0.08], [0.25, 0.12, 0.24], [0.1, 0.1, 0.38]].forEach(([r, t, y]) => { const o = mesh(new T.TorusGeometry(r, t, 14, 36), M('#fff6e6', { roughness: 0.8 }), 0, y, 0, cream); o.rotation.x = Math.PI / 2; }); mesh(new T.ConeGeometry(0.1, 0.2, 18), M('#fff6e6', { roughness: 0.8 }), 0, 0.53, 0, cream);
  const cubes = [[-0.22, 0.12, 0.4], [0.26, -0.06, 1.2], [-0.02, -0.3, 2.2], [0.08, 0.3, 0.1]].map(([x, z, r]) => { const o = mesh(new RoundedBoxGeometry(0.38, 0.38, 0.38, 3, 0.06), new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: 0.62, roughness: 0.12, envMapIntensity: 1.8 }), x, 0, z); o.castShadow = false; o.renderOrder = 2; return { o, x, z, r, s: 0 }; });
  const spoon = new T.Group(), metal = M('#e9e4dc', { metalness: 0.85, roughness: 0.22 }); mesh(new T.CylinderGeometry(0.03, 0.024, 2.7, 12), metal, 0, 1.5, 0, spoon); mesh(new T.SphereGeometry(0.16, 20, 14), metal, 0, 0.12, 0, spoon).scale.set(0.85, 1.25, 0.32); spoon.visible = false; spin.add(spoon);
  const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return Array.from({ length: 7 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 8; scene.add(s); return { s, k: i / 7 }; }); })();

  /* Drinks */
  let drink = null, queue = [], phase = 'rest', at = 0, blend = 0, stirT = -1, hot = 0;
  function choose(d, heights, colors) {
    drink = d; blend = 0; stirT = -1; spoon.visible = false; stirBtn.disabled = true; stirBtn.textContent = 'Stir it';
    const full = H - BASE - 0.1; queue = d.parts.map(([n, ml], i) => ({ h: heights[i] / 100 * full, c: new T.Color(colors[n]), ml }));
    const sum = queue.reduce((a, q) => a + q.ml * (q.c.r < 0.25 ? 2.4 : 1), 0), mix = new T.Color(0, 0, 0); queue.forEach(q => { const w = q.ml / sum * (q.c.r < 0.25 ? 2.4 : 1); mix.r += q.c.r * w; mix.g += q.c.g * w; mix.b += q.c.b * w; }); choose.mix = mix;
    phase = 'drain'; at = 0; if (calm) { layers.forEach(l => { l.h = 0; }); load(); layers.forEach((l, i) => { l.h = queue[i]?.h || 0; }); finish(); }
  }
  const load = () => { layers.forEach((l, i) => { const q = queue[i]; l.to = q ? q.h : 0; if (q) { l.c.copy(q.c); l.m.color.copy(q.c); } }); phase = 'pour'; at = 0; };
  const finish = () => { phase = 'rest'; stream.visible = false; stirBtn.disabled = drink.parts.length < 2; };
  stirBtn.onclick = () => { if (phase !== 'rest' || stirT >= 0) return; stirBtn.disabled = true; stirBtn.textContent = 'Stirred'; now.textContent += ', stirred'; if (calm) blend = 1; else { stirT = 0; spoon.visible = true; } };

  /* Spin with a drag, hop with a tap */
  let vel = 0, down = null, hint = 0; const ray = new T.Raycaster(), pt = new T.Vector2();
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, sx: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; down.x = e.clientX; spin.rotation.y += dx * 0.011; vel = dx * 0.6; hint = 9; });
  const upd = e => { if (down && e.type === 'pointerup' && Math.abs(e.clientX - down.sx) < 5) { const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); const h = ray.intersectObjects(toys.map(t => t.o))[0]; if (h) { const t = toys.find(t => t.o === h.object); t.v = 3.4; t.w = 9; } } down = null; };
  canvas.addEventListener('pointerup', upd); canvas.addEventListener('pointercancel', upd);

  /* Layout */
  let W = 0, HH = 0; const p3 = new T.Vector3();
  const size = () => { W = host.clientWidth; HH = host.clientHeight; if (!W) return; renderer.setSize(W, HH, false); cam.aspect = W / HH; const need = Math.max(3.3, 4.6 * HH / W), dist = need / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 0.95 + dist * 0.27, dist); cam.lookAt(0, 1.2, 0); cam.setViewOffset(W, HH, W * 0.11, 0, W, HH); cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(host); size();

  let last = 0, seen = true;
  function step(dt, t) {
    at += dt;
    if (phase === 'drain') { let any = 0; layers.forEach(l => { l.h = Math.max(0, l.h - dt * 5); any += l.h; }); if (any === 0) load(); }
    else if (phase === 'pour') { const i = layers.findIndex((l, i) => i < queue.length && l.h < l.to - 0.001); if (i < 0) finish(); else { const l = layers[i]; l.h = Math.min(l.to, l.h + dt * 1.15); stream.visible = true; stream.material.color.copy(l.c); } }
    if (stirT >= 0) { stirT += dt; const k = stirT, r = 0.3, a = k * 7; spoon.position.set(Math.cos(a) * r, BASE + 0.03 + Math.max(0, 1 - k * 2.5) * 2 + Math.max(0, k - 2.4) * 4, Math.sin(a) * r); spoon.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12 - 0.05); blend = Math.min(1, Math.max(0, (k - 0.4) / 1.9)); if (k > 3) { stirT = -1; spoon.visible = false; } }
    let y = BASE + 0.004; layers.forEach((l, i) => { l.set(y, y + l.h); y += l.h; if (i < queue.length && phase !== 'drain') l.m.color.copy(l.c).lerp(choose.mix || l.c, blend); });
    if (stream.visible) { const topY = 4.4; stream.position.set(0, (y + topY) / 2, 0); stream.scale.y = topY - y; }
    const done = phase === 'rest' && drink, creamOn = done && drink.parts.some(q => q[0] === 'Cream') && blend < 0.4; const cs = T.MathUtils.lerp(cream.scale.x, creamOn ? 1 : 0.001, 1 - Math.exp(-dt * 9)); cream.scale.setScalar(cs); cream.position.y = y - 0.03; cream.visible = cs > 0.02;
    cubes.forEach((c, i) => { c.s = T.MathUtils.lerp(c.s, done && drink.ice ? 1 : 0, 1 - Math.exp(-dt * (8 - i))); c.o.visible = c.s > 0.02; const a = blend * stirAngle(); c.o.position.set(c.x * Math.cos(a) - c.z * Math.sin(a), y + 0.02 + (i > 2 ? 0.16 : -0.06) + (1 - c.s) * 1.4 + (calm ? 0 : Math.sin(t * 1.4 + i * 2) * 0.018), c.x * Math.sin(a) + c.z * Math.cos(a)); c.o.rotation.set(c.r * 0.35, c.r + a, c.r * 0.2); });
    hot = T.MathUtils.lerp(hot, done && !drink.ice && !calm ? 1 : 0, 1 - Math.exp(-dt * 2)); puff.forEach(p => { p.k = (p.k + dt * 0.17) % 1; p.s.position.set(Math.sin(p.k * 6 + p.s.id) * 0.16, y + 0.25 + p.k * 1.25, 0); p.s.scale.setScalar(0.35 + p.k * 0.75); p.s.material.opacity = Math.sin(p.k * Math.PI) * 0.34 * hot; });
    toys.forEach(q => { if (!q.v && q.o.position.y === q.y) return; q.v -= 11 * dt; q.o.position.y += q.v * dt; q.o.rotation.x += q.w * dt; if (q.o.position.y <= q.y) { q.o.position.y = q.y; q.v = 0; q.w = 0; q.o.rotation.x = 0; } });
    hint += dt; if (!down) { vel *= Math.exp(-dt * 2.6); spin.rotation.y += vel * dt + (calm ? 0 : dt * 0.16); }
    return y;
  }
  const stirAngle = () => (stirT > 0 ? stirT * 5 : 12);
  function labels() {
    let y = BASE; const gap = 44, pos = []; let lastY = (1 - p3.set(R(0.6), 0.6, 0).project(cam).y) / 2 * HH + gap;
    layers.forEach((l, i) => { const s = tags.children[i]; if (!s) return; const m = y + (phase === 'drain' ? 0 : l.h) / 2; y += l.h; p3.set(R(m) + 0.07, m, 0).project(cam); pos.push([s, (p3.x + 1) / 2 * W, (1 - p3.y) / 2 * HH, l.h > 0.02 && phase !== 'drain']); });
    pos.forEach(q => { const yy = Math.min(q[2], lastY - gap); lastY = yy; q[0].style.transform = `translate(${q[1]}px,${yy}px) translateY(-50%)`; q[0].style.opacity = q[3] ? 1 - blend * 0.65 : 0; });
  }
  const frame = ms => { if (!seen) return; const dt = Math.min(0.04, (ms - last) / 1000 || 0.016); last = ms; step(dt, ms / 1000); labels(); renderer.render(scene, cam); requestAnimationFrame(frame); };
  host.prepend(canvas); host.classList.add('is3d'); document.querySelector('#stirRow').hidden = false;
  window.cup3d = { choose, state: () => ({ phase, blend, rot: spin.rotation.y, h: layers.map(l => +l.h.toFixed(2)) }), run: s => { for (let i = 0; i < s * 60; i++) step(1 / 60, i / 60); labels(); renderer.render(scene, cam); }, spin, toys };
  dispatchEvent(new Event('cup3d'));
  new IntersectionObserver(([e]) => { const w = seen; seen = e.isIntersecting; if (seen && !w) { last = performance.now(); requestAnimationFrame(frame); } }).observe(host);
  requestAnimationFrame(frame);
}

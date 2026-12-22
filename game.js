/* Kinsppl Puzzle demo. One city (three.js), three puzzles, two players.
   step: 0 walk, 1 signs, 2 walk, 3 lights, 4 walk, 5 clock, 6 finished. Both phones keep the highest step they hear. */
{
const $ = id => document.getElementById(id), show = (id, on = true) => ($(id).hidden = !on);
const YOU = 0xff5a36, MATE = 0x2b6bff, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STOPS = ['Berczy Park', 'The Flatiron Building', 'St. Lawrence Market'];
const SIGNS = ['moon', 'star', 'sun', 'wave', 'heart'];

/* ---------- the game's state ---------- */
const G = { on: false, step: 0, role: 0, solo: true, code: [0, 1, 2], hourT: 4, minT: 10, hand: 12, mateHand: 12, hold: false, mateHold: false, charge: 0, dials: [3, 4, 3], seen: new Set(), busy: false, t0: 0, view: 'city' };
let puzzle = null;               // the AR things in the scene right now
function seed(str) {             // the same answers on both phones, from the team code
  let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const r = n => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 1 | 0; return (h >>> 0) % n };
  const pool = [0, 1, 2, 3, 4]; G.code = [0, 1, 2].map(() => pool.splice(r(pool.length), 1)[0]);
  G.hourT = 1 + r(5); G.minT = 7 + r(4); G.dials = G.code.map(c => (c + 1 + r(3)) % 5);
}

/* ---------- renderer, sky and light ---------- */
const canvas = $('gl'); let R;
try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }) }
catch (e) { // no 3D here: say so, instead of leaving buttons that do nothing
  document.querySelector('#home p').textContent = "This browser can't show 3D. Try Safari or Chrome."; $('solo').disabled = $('duo').disabled = true; throw e;
}
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(65, 1, .1, 260); C.position.set(0, 1.65, 0);
const city = new THREE.Group(), ar = new THREE.Group(); S.add(city, ar);
const hemi = new THREE.HemisphereLight(0xffffff, 0xa9b2c8, .74); S.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3e2, .4); sun.position.set(-30, 46, 22); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, far: 150 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; S.add(sun);
const FOG = new THREE.Fog(0xdfe5f0, 26, 120);
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t }
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa9d6'); g.addColorStop(.36, '#c3d1ea'); g.addColorStop(.5, '#eef0f4'); g.addColorStop(1, '#dfe5f0'); x.fillStyle = g; x.fillRect(0, 0, w, h) }) }));

/* ---------- the grey city ---------- */
const M = c => new THREE.MeshLambertMaterial({ color: c });
const stone = [0xe9e9ee, 0xd9dce5, 0xccd1dd, 0xe2dfdf, 0xd3d3da];
const winTex = [0, 1, 2].map(k => { const t = tex(128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#9aa5bb';
  if (k == 0) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillRect(12 + i * 64, 14 + j * 64, 40, 40); x.fillStyle = '#b8c2d4'; x.fillRect(12 + i * 64, 14 + j * 64, 40, 12); x.fillStyle = '#9aa5bb' }
  if (k == 1) for (let i = 0; i < 4; i++) x.fillRect(6 + i * 32, 10, 18, 108);
  if (k == 2) for (let j = 0; j < 2; j++) x.fillRect(0, 16 + j * 64, 128, 30); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t });
let rnd = 1; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
function add(geo, mat, x, y, z, ry = 0, g = city) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
function tower(x, z, w, h, d, ry) {
  const c = stone[rand() * 5 | 0], k = rand() * 3 | 0, mk = u => { const t = winTex[k].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(u / 4)), Math.max(1, Math.round((h - 3) / 5))); return new THREE.MeshLambertMaterial({ color: c, map: t }) };
  const side = mk(d), front = mk(w), top = M(0xe4e7ee);
  add(box(w, h - 3, d), [side, side, top, top, front, front], x, 3 + (h - 3) / 2, z, ry);
  add(box(w - .5, 3, d - .5), M(0xaab2c3), x, 1.5, z, ry); add(box(w + .4, .35, d + .4), M(0xf0f0f4), x, 3.1, z, ry); add(box(w + .3, .5, d + .3), M(0xf0f0f4), x, h, z, ry);
  if (rand() > .5) add(box(w * .35, 2, d * .35), M(0xc4cad6), x, h + 1, z, ry);
}
const blob = new THREE.IcosahedronGeometry(1, 1);
function tree(x, z, s = 1) { add(cyl(.1, .15, 2.4 * s, 8), M(0x9a9caa), x, 1.2 * s, z); for (const [a, b, c, r] of [[0, 3, 0, 1.15], [.6, 2.5, .3, .8], [-.6, 2.6, -.2, .85]]) add(blob, new THREE.MeshLambertMaterial({ color: 0xb9c7bd, flatShading: true }), x + a * s, b * s, z + c * s).scale.setScalar(r * s) }
function lamp(x, z) { add(cyl(.05, .08, 4.2, 8), M(0x5c6474), x, 2.1, z); add(new THREE.SphereGeometry(.24, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff6e4 }), x, 4.3, z) }
function person(x, z, c) { const g = new THREE.Group(); add(cyl(.17, .25, .95, 14), M(c), 0, 1.02, 0, 0, g); add(new THREE.SphereGeometry(.17, 16, 12), M(0xe8cdbb), 0, 1.68, 0, 0, g); for (const s of [-.1, .1]) add(cyl(.08, .07, .6, 8), M(0x4a5160), s, .3, 0, 0, g); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); city.add(g); return g }
function free(g) { g.traverse(o => { o.geometry && o.geometry !== blob && o.geometry.dispose(); [].concat(o.material || []).forEach(m => { m.map && !winTex.includes(m.map) && !m.keep && m.map.dispose(); m.dispose() }) }); g.clear() }
let built = -1, mate3d = null;
function build(n) {
  if (built == n) return; built = n; city.remove(sky); free(city); city.add(sky); rnd = 77 + n * 1311;
  const gr = add(new THREE.CircleGeometry(190, 48), M(0xc2c7d2), 0, 0, 0); gr.rotation.x = -Math.PI / 2;
  const plaza = add(new THREE.CircleGeometry(12, 48), new THREE.MeshLambertMaterial({ map: tex(512, 512, (x) => { x.fillStyle = '#e3e5ea'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#cfd3dc'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 512); x.moveTo(0, i * 32); x.lineTo(512, i * 32); x.stroke() } }) }), 0, .03, 0); plaza.rotation.x = -Math.PI / 2;
  // two streets crossing behind the square, with lane lines
  for (let i = 0; i < 26; i++) { add(box(.22, .02, 2), M(0xf1f2f5), 0, .03, 22 + i * 5); if (n != 1) add(box(.22, .02, 2), M(0xf1f2f5), 0, .03, -(24 + i * 5)) }
  // the ring of buildings, leaving the landmark side open
  for (let ring = 0; ring < 3; ring++) { const rad = 25 + ring * 19, count = 13 + ring * 5;
    for (let i = 0; i < count; i++) { const a = (i + .5 * (ring % 2)) / count * Math.PI * 2, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      const gap = ring == 0 ? (n == 0 ? .5 : .72) : .1; if (off < gap || off > Math.PI - .14) continue;
      const x = Math.sin(a) * rad, z = -Math.cos(a) * rad; tower(x, z, 8 + rand() * 3.5, 9 + rand() * 11 + ring * 11, 8 + rand() * 3, -a) } }
  if (n == 0) { // a fountain with dogs around it
    const z = -12.5; add(cyl(4.3, 4.5, .7, 40), M(0xf0f0f3), 0, .35, z); add(cyl(3.9, 3.9, .06, 40), M(0xa9c3e6), 0, .71, z);
    add(cyl(.5, .8, 2.2), M(0xe6e7ec), 0, 1.6, z); add(cyl(2, .7, .5, 32), M(0xf0f0f3), 0, 2.8, z); add(cyl(.3, .45, 1.6), M(0xe6e7ec), 0, 3.8, z); add(cyl(1, .35, .35, 24), M(0xf0f0f3), 0, 4.7, z);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, g = new THREE.Group(), m = M(stone[(i * 2) % 5]); add(box(.3, .45, .7), m, 0, .45, 0, 0, g).rotation.x = .5; add(box(.28, .28, .34), m, 0, .86, -.3, 0, g); add(box(.14, .12, .2), M(0x7d8596), 0, .82, -.54, 0, g); for (const s of [-.12, .12]) add(box(.07, .2, .08), M(0x9aa1b0), s, 1.02, -.24, 0, g); g.position.set(Math.sin(a) * 5.4, 0, z + Math.cos(a) * 5.4); g.rotation.y = a; city.add(g) }
    for (const [x, zz] of [[-7, -9], [7.5, -10], [-9, -18], [9, -19], [-10, 3], [10, 5], [-6, 10]]) tree(x, zz, 1 + rand() * .3);
  } else if (n == 1) { // the wedge building
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(7.5, 22); sh.lineTo(-7.5, 22); sh.closePath();
    const brick = M(0xdac3bb), wedge = (h, y, s, m) => { const e = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const o = add(e, m, 0, y, -17.5 + (s - 1) * 9); o.scale.set(s, 1, s); return o };
    wedge(13.5, 0, 1, brick); for (const y of [3, 6, 9, 12]) wedge(.25, y, 1.02, M(0xf0ebe8)); wedge(.8, 13.5, 1.04, M(0xf0ebe8));
    for (let f = 0; f < 4; f++) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const t = (i + 1.4) / 9.4; add(box(.12, 1.5, .95), M(0x8f9ab0), s * 7.5 * t, .9 + f * 3 + .75, -17.5 - 22 * t, -s * Math.atan(7.5 / 22)) }
    add(cyl(1.35, 1.35, 14.5, 20), brick, 0, 7.25, -18.4); for (let f = 0; f < 4; f++) for (const a of [-.7, 0, .7]) add(box(.5, 1.5, .1), M(0x8f9ab0), Math.sin(a) * 1.34, 1.65 + f * 3, -18.4 + Math.cos(a) * 1.34, a); add(cyl(.02, 1.75, 3.6, 20), M(0xa9bdb4), 0, 16.2, -18.4);
    for (const [x, z] of [[-6, -7], [6.5, -8], [-10, 4], [9, 7]]) tree(x, z, 1.05);
  } else { // the market hall
    const z = -23, w = 25; add(box(w, 8, 14), M(0xdcc9c1), 0, 4, z); const sh = new THREE.Shape(); sh.moveTo(-w / 2 - .7, 0); sh.lineTo(0, 6); sh.lineTo(w / 2 + .7, 0); const e = new THREE.ExtrudeGeometry(sh, { depth: 15, bevelEnabled: false }); add(e, M(0xbfc6d3), 0, 8, z - 7.6);
    for (let i = -3; i <= 3; i++) { const x = i * 3.4, big = i == 0; add(box(2, 4.2, .2), M(0x8f9ab0), x, 2.5, z + 7.05); const c = add(cyl(1, 1, .2, 24), M(0x8f9ab0), x, 4.6, z + 7.05); c.rotation.x = Math.PI / 2; const o = add(new THREE.TorusGeometry(1.12, .16, 8, 20, Math.PI), M(0xf0ebe8), x, 4.6, z + 7.15) }
    const cl = add(cyl(1.5, 1.5, .2, 32), M(0xf6f4f2), 0, 10.4, z + 7.55); cl.rotation.x = Math.PI / 2; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = s * (5 + k * 3.4), a = add(cyl(1.6, 1.7, .12, 4), M([0xe9d7c7, 0xcfd9e8][k]), x, 2.6, -9.5 - k * 1.5, Math.PI / 4); a.scale.y = 4; add(cyl(.05, .05, 2.4, 6), M(0x7d8596), x, 1.2, -9.5 - k * 1.5); add(box(1.8, .9, .9), M(0xe8e4e0), x, .45, -9.5 - k * 1.5) }
    for (const [x, zz] of [[-10, 2], [10, 4], [-7, 9]]) tree(x, zz, 1.1);
  }
  for (const [x, z] of [[-4.6, -6.5], [4.8, -6.5], [-8, 6], [8, 9]]) lamp(x, z);
  for (const [x, z, c] of [[-9, -14, 0xc6b3ae], [12, -13, 0xaab6cc], [-13, 6, 0xbfc4cf], [6, 14, 0xc9bfae], [7, 14.5, 0xa9b2c4]]) person(x, z, c);
  mate3d = person(-2.4, -3.1, MATE); R.shadowMap.needsUpdate = true;
}
R.shadowMap.autoUpdate = false;

/* ---------- AR parts ---------- */
function sign(x, name, cx, cy, r, col) {
  x.save(); x.translate(cx, cy); x.scale(r, r); x.fillStyle = x.strokeStyle = col; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (name == 'moon') { x.arc(0, 0, .8, .9, 5.38, false); x.bezierCurveTo(-.15, -.55, -.15, .55, .5, .63); x.fill() }
  if (name == 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .4 : .92; x.lineTo(Math.cos(a) * q, Math.sin(a) * q) } x.closePath(); x.fill() }
  if (name == 'sun') { x.arc(0, 0, .42, 0, 7); x.fill(); x.lineWidth = .17; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * .64, Math.sin(a) * .64); x.lineTo(Math.cos(a) * .88, Math.sin(a) * .88); x.stroke() } }
  if (name == 'wave') { x.lineWidth = .2; for (const y of [-.42, 0, .42]) { x.beginPath(); x.moveTo(-.8, y); x.bezierCurveTo(-.5, y - .4, -.25, y + .4, 0, y); x.bezierCurveTo(.25, y - .4, .5, y + .4, .8, y); x.stroke() } }
  if (name == 'heart') { x.moveTo(0, .78); x.bezierCurveTo(-1.35, -.1, -.65, -1.1, 0, -.42); x.bezierCurveTo(.65, -1.1, 1.35, -.1, 0, .78); x.fill() }
  x.restore();
}
const glowT = tex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128) });
function glow(col, s, o = .55) { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: o, depthWrite: false }); m.keep = true; const p = new THREE.Sprite(m); p.scale.set(s, s, 1); return p }
const P = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .32, metalness: .15 }, o));
const lit = (c, k = .55) => P(c, { emissive: c, emissiveIntensity: k });
function mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m }
const faceT = {}; const signT = (i, col) => faceT[i + col] ||= tex(256, 256, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); sign(x, SIGNS[i], 128, 128, 82, col) });
function slab(w, h, r, d) { const s = new THREE.Shape(), a = -w / 2, b = -h / 2; s.moveTo(a + r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.49); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 4, curveSegments: 16 }); g.translate(0, 0, -d / 2); return g }
const at = (yaw, pitch, d) => { const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(p) * d, 1.65 + Math.sin(p) * d, -Math.cos(a) * Math.cos(p) * d) };

function vault() { // puzzle 1: three dials; only one player can turn them, only the other sees the signs
  const g = new THREE.Group(); g.position.set(0, 1.8, -5.6); const mine = G.role == 0;
  g.add(mesh(slab(2.95, 1.5, .5, .22), P(0x171a22, { metalness: .4 })), mesh(slab(3.1, 1.65, .57, .08), lit(YOU, .5), 0, 0, -.12));
  const back = glow(YOU, 6, .5); back.position.z = -.8; g.add(back); const dials = [];
  for (let i = 0; i < 3; i++) { const d = new THREE.Group(); d.position.set((i - 1) * .93, 0, .2); const rim = mesh(new THREE.TorusGeometry(.385, .045, 12, 40), lit(YOU, .5)); const body = mesh(cyl(.38, .38, .16, 40), P(0xffffff)); body.rotation.x = Math.PI / 2;
    const face = mesh(new THREE.CircleGeometry(.37, 40), new THREE.MeshBasicMaterial({ map: signT(G.dials[i], '#15181f') }), 0, 0, .085); face.material.keep = true; d.add(body, rim, face); d.userData = { i, face, spin: 0 }; const hit = mesh(new THREE.CircleGeometry(.46, 16), new THREE.MeshBasicMaterial({ visible: false }), 0, 0, .2); hit.userData.dial = d; d.add(hit); dials.push(d); g.add(d) }
  ar.add(g); const tokens = [];
  if (!mine) [[-62, 9], [58, 14], [152, 7]].forEach(([y, p], i) => { const t = new THREE.Group(); t.position.copy(at(y, p, 5.2)); const f = mesh(new THREE.CircleGeometry(.62, 48), new THREE.MeshBasicMaterial({ map: signT(G.code[i], '#2B6BFF') }), 0, 0, .07); f.material.keep = true; const b = mesh(cyl(.62, .62, .12, 48), P(0xffffff)); b.rotation.x = Math.PI / 2; const gl = glow(MATE, 3.4, .6); gl.position.z = -.4;
    t.add(gl, b, f, mesh(new THREE.TorusGeometry(.63, .06, 12, 48), lit(MATE))); for (let k = 0; k <= i; k++) t.add(mesh(new THREE.SphereGeometry(.1, 16, 12), lit(MATE), (k - i / 2) * .32, -.92, 0)); t.lookAt(0, 1.65, 0); ar.add(t); tokens.push(t) });
  const spin = (d) => { if (G.busy) return; const u = d.userData; G.dials[u.i] = (G.dials[u.i] + 1) % 5; u.spin = 1; blip(420 + u.i * 90); if (G.dials.every((v, i) => v == G.code[i])) setTimeout(() => finish(2), 420); tidy() };
  return { g, dials, target: () => { const t = tokens.find((_, i) => !G.seen.has(i)); return mine ? g.position : t ? t.position : null },
    tap: ray => { if (!mine) return; const h = ray.intersectObjects(dials.map(d => d.children[3])); h[0] && spin(h[0].object.userData.dial) },
    tick: (dt, t) => { g.position.y = 1.8 + Math.sin(t * 1.4) * .05; for (const d of dials) { const u = d.userData; if (u.spin > 0) { const was = u.spin; u.spin = Math.max(0, u.spin - dt * 3.6); d.rotation.y = (1 - u.spin) * Math.PI * 2; if (was > .75 && u.spin <= .75) { u.face.material.map = signT(G.dials[u.i], '#15181f') } if (!u.spin) { d.rotation.y = 0; u.face.material.map = signT(G.dials[u.i], '#15181f') } } }
      tokens.forEach((k, i) => { k.position.y += Math.sin(t * 1.6 + i) * .0012; if (!G.seen.has(i) && angle(k.position) < 13) { G.seen.add(i); blip(620); tidy() } }) } };
}
function lights() { // puzzle 2: each player holds their own light, at the same moment
  const orb = new THREE.Group(), core = mesh(new THREE.IcosahedronGeometry(.34, 0), lit(YOU, .75)), cage = mesh(new THREE.IcosahedronGeometry(.55, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })), gl = glow(YOU, 3.6, .75); orb.add(gl, core, cage); ar.add(orb);
  const mk = c => { const m = mesh(cyl(.035, .1, 1, 12), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85 })); m.geometry.translate(0, .5, 0); m.geometry.rotateX(Math.PI / 2); ar.add(m); return m }, a = mk(YOU), b = mk(MATE);
  const y0 = G.role ? -118 : 112, sky2 = new THREE.Vector3(), from = new THREE.Vector3(); let since = 0, called = 0;
  const beam = (m, p, q, on) => { m.visible = on; if (on) { m.position.copy(p); m.lookAt(q); m.scale.z = p.distanceTo(q) } };
  return { target: () => orb.position, tick: (dt, t) => {
    since += dt; const k = calm ? 0 : 1; orb.position.copy(at(y0 + Math.sin(t * .45) * 9 * k, 13 + Math.sin(t * .7) * 3 * k, 6.5)); core.rotation.y = t; cage.rotation.set(t * .5, -t * .7, 0);
    const h = angle(orb.position) < 7.5 && !G.busy; if (h != G.hold) { G.hold = h; h && blip(520); send(); tidy() }
    if (G.solo && !G.mateHold && since > 3) { G.mateHold = true; tidy() }
    G.charge = Math.max(0, Math.min(1, G.charge + dt * (G.hold && G.mateHold ? .34 : -.5)));
    C.getWorldDirection(sky2); from.set(0, 1.1, 0).addScaledVector(sky2, .6); beam(a, from, orb.position, G.hold); from.set(-1.6, 1.2, -1.4); beam(b, from, sky2.set(orb.position.x * .97 - .15, orb.position.y + .1, orb.position.z * .97), G.mateHold && G.hold);
    gl.scale.setScalar(3.6 + G.charge * 4); $('aim').classList.toggle('on', G.hold); document.querySelector('#aim .p').setAttribute('stroke-dasharray', G.charge * 100 + ' 100'); if (G.charge >= 1 && !called) { called = 1; finish(4) } } };
}
function clock() { // puzzle 3: each player turns one hand, and only the other knows where it goes
  const g = new THREE.Group(); g.position.set(0, 2.05, -5.5); const face = tex(512, 512, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#15181f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 50px -apple-system,Inter,sans-serif'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; x.fillText(i, 256 + Math.sin(a) * 200, 258 - Math.cos(a) * 200) } });
  const b = mesh(cyl(1.3, 1.3, .16, 64), P(0x171a22)); b.rotation.x = Math.PI / 2; const gl = glow(G.role ? MATE : YOU, 5.6, .55); gl.position.z = -.7;
  g.add(gl, b, mesh(new THREE.TorusGeometry(1.3, .09, 16, 72), P(0x171a22, { metalness: .5 })), mesh(new THREE.CircleGeometry(1.24, 64), new THREE.MeshBasicMaterial({ map: face }), 0, 0, .09));
  const hand = (len, w, c, z) => { const h = new THREE.Group(), m = mesh(slab(w, len, w * .48, .05), lit(c, .4), 0, len / 2 - .08, 0); h.add(m); h.position.z = z; g.add(h); return h }, hour = hand(.72, .17, YOU, .17), min = hand(1.0, .11, MATE, .27); g.add(mesh(new THREE.SphereGeometry(.12, 20, 16), P(0x171a22), 0, 0, .3));
  ar.add(g); const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 5.4), q = new THREE.Vector3(); let ang = [0, 0], done = 0;
  const ease = (o, v, i, dt) => { let to = -v * Math.PI / 6, d = ((to - ang[i] + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; ang[i] += d * Math.min(1, dt * 14); o.rotation.z = ang[i] };
  return { g, target: () => g.position, grab: ray => { if (G.busy || !ray.ray.intersectPlane(plane, q)) return false; q.sub(g.position); const r = Math.hypot(q.x, q.y); if (r > 1.6) return false; if (r > .15) { const v = (Math.round(Math.atan2(q.x, q.y) / (Math.PI / 6)) + 11) % 12 + 1; if (v != G.hand) { G.hand = v; blip(360 + v * 18); send(); tidy() } } return true },
    tick: (dt) => { const h = G.role ? G.mateHand : G.hand, m = G.role ? G.hand : G.mateHand; ease(hour, h, 0, dt); ease(min, m, 1, dt); const ok = h == G.hourT && m == G.minT; if (ok && !dragging) { done += dt; if (done > .5 && !G.busy) finish(6) } else done = 0 } };
}

/* sparks when something opens */
let sparks = [];
function burst(p, n = 70) { if (calm) return; const geo = new THREE.TetrahedronGeometry(.07); for (let i = 0; i < n; i++) { const m = mesh(geo, new THREE.MeshBasicMaterial({ color: [YOU, MATE, 0xffffff, 0xffc23d][i % 4] })); m.position.copy(p); m.userData.v = new THREE.Vector3(Math.random() - .5, Math.random() * .8 - .1, Math.random() - .5).normalize().multiplyScalar(2 + Math.random() * 4); m.userData.l = 1.6; S.add(m); sparks.push(m) } }

/* ---------- looking around: drag, or the phone's own movement ---------- */
let yaw = 0, pitch = 4, ty = 0, tp = 4, dragging = false, last = null, moved = 0, tilt = null, tilt0 = null;
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
const cast = e => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, C); return ray };
const angle = p => { C.getWorldDirection(fwd); return tmp.copy(p).sub(C.position).normalize().angleTo(fwd) * 180 / Math.PI };
canvas.addEventListener('pointerdown', e => { if (!G.on) return; canvas.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; moved = 0; dragging = !!(puzzle && puzzle.grab && puzzle.grab(cast(e))) });
canvas.addEventListener('pointermove', e => { if (!last) return; const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); if (dragging) return void puzzle.grab(cast(e)); const k = C.fov / innerHeight * 1.5; ty -= dx * k; if (!tilt) tp = Math.max(-35, Math.min(60, tp + dy * k)) });
const up = e => { if (last && moved < 9 && !dragging && puzzle && puzzle.tap) puzzle.tap(cast(e)); last = null; dragging = false }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { last = null; dragging = false });
addEventListener('keydown', e => { if (!G.on || /INPUT/.test(e.target.tagName)) return; const k = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { ty += k[0]; tp += k[1] } });
const eu = new THREE.Euler(), qa = new THREE.Quaternion(), flat = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), zed = new THREE.Vector3(0, 0, 1), upv = new THREE.Vector3(0, 1, 0), rad = Math.PI / 180;
function onTilt(e) { if (e.alpha == null) return; const o = (screen.orientation && screen.orientation.angle) || window.orientation || 0; eu.set(e.beta * rad, e.alpha * rad, -e.gamma * rad, 'YXZ'); qa.setFromEuler(eu).multiply(flat).multiply(new THREE.Quaternion().setFromAxisAngle(zed, -o * rad)); if (!tilt) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(qa); tilt0 = Math.atan2(f.x, -f.z) * 180 / Math.PI + 0; ty = yaw = 0; tilt = new THREE.Quaternion() } tilt.copy(qa) }

/* ---------- frame loop ---------- */
function size() { R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.fov = C.aspect > 1.2 ? 52 : 66; C.updateProjectionMatrix() } addEventListener('resize', size); size();
let prev = performance.now(), lastSec = '';
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000), t = now / 1000; prev = now;
  if (!document.hidden) {
    if (!G.on) { ty = calm ? 0 : Math.sin(t * .22) * 4 + (innerHeight > 480 ? 0 : 20); tp = innerHeight > 480 ? -13 : 2 }
    const k = Math.min(1, dt * 12); yaw += (ty - yaw) * k; pitch += (tp - pitch) * k;
    if (tilt && G.on) C.quaternion.setFromAxisAngle(upv, (tilt0 - yaw) * rad).multiply(tilt); else { C.rotation.order = 'YXZ'; C.rotation.set(pitch * rad, -yaw * rad, 0) }
    C.updateMatrixWorld(); if (puzzle) puzzle.tick(dt, t);
    if (G.view == 'photo') { C.getWorldDirection(fwd); const y = Math.sin(Math.atan2(fwd.x, -fwd.z)), p = fwd.y; $('photo').style.transform = `translate(${-y * 10}%,${p * 9}%)` }
    sparks = sparks.filter(m => { m.userData.l -= dt; m.userData.v.y -= dt * 4; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += dt * 7; m.scale.setScalar(Math.max(.01, m.userData.l)); if (m.userData.l > 0) return 1; S.remove(m); m.material.dispose() });
    if (G.on) { arrow(); const s = Math.max(0, 3600 - (Date.now() - G.t0) / 1000 | 0), x = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (x != lastSec && G.step < 6) $('time').textContent = lastSec = x }
    if ($('walk').hidden) R.render(S, C);
  }
  requestAnimationFrame(frame);
}
function arrow() { const p = puzzle && !G.busy && puzzle.target(), a = $('arrow'); if (!p) return void (a.hidden = true); const h = Math.atan(Math.tan(C.fov / 2 * rad) * C.aspect) / rad, ang = angle(p); if (ang < Math.min(h, C.fov / 2) * .95) return void (a.hidden = true);
  tmp.copy(p).applyMatrix4(C.matrixWorldInverse); let x = tmp.x, y = tmp.y; if (tmp.z > 0) y *= .2; const l = Math.hypot(x, y) || 1; x /= l; y /= l; const mx = innerWidth / 2 - 44, my = innerHeight / 2 - 150 > 40 ? innerHeight / 2 - 150 : innerHeight / 2 - 60, s = Math.min(mx / Math.max(.001, Math.abs(x)), my / Math.max(.001, Math.abs(y))); a.hidden = false; a.style.transform = `translate(${innerWidth / 2 + x * s}px,${innerHeight / 2 - y * s}px) rotate(${-Math.atan2(y, x)}rad)` }

/* ---------- sound ---------- */
let AC; function blip(f, d = .12) { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.08, AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d) } catch {} try { navigator.vibrate && navigator.vibrate(8) } catch {} }
const chord = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, .5), i * 110));

/* ---------- words on the screen ---------- */
function say(t) { show('say', !!t); $('sayT').textContent = t || '' }
function tidy() {
  if (!G.on) return; const s = G.step, solo = G.solo, r = G.role; let task = '', talk = '', tell = '';
  if (s == 1) { if (r == 0) { task = 'Tap the dials to set the signs'; talk = solo ? `I see ${SIGNS[G.code[0]]}, ${SIGNS[G.code[1]]}, then ${SIGNS[G.code[2]]}.` : '' ; if (!solo) task = 'Ask your teammate for the signs' } else task = G.seen.size < 3 ? `Find the signs: ${G.seen.size} of 3` : `Say: ${G.code.map(c => SIGNS[c]).join(', ')}` }
  if (s == 3) { task = G.hold ? (G.mateHold ? 'Both lit. Hold it there' : 'Hold it. Your teammate is looking') : 'Find your light and aim at it'; talk = solo ? (G.mateHold ? "I'm holding mine. Aim at yours!" : "I'm looking for my light.") : '' ; if (solo && G.hold && G.mateHold) talk = '' }
  if (s == 5) { const mineT = r ? G.minT : G.hourT, theirT = r ? G.hourT : G.minT; if (solo) { const right = G.hand == mineT, told = G.mateHand == theirT; task = right && !told ? 'Now help Maya with hers' : 'Drag your orange hand'; talk = told ? (right ? '' : `Thanks! Yours goes to ${mineT}.`) : `Yours goes to ${mineT}. Where does mine go?`; tell = told ? '' : `Tell Maya ${theirT}` } else task = `Say: "Your hand goes to ${theirT}"` }
  if (G.busy) task = ['', 'The signs match', '', 'The power is back', '', 'The clock is running'][s] || '', talk = tell = '';
  if (!solo && !G.busy && !mateHere()) task = 'Waiting for your teammate';
  $('taskT').textContent = task; show('task', !!task); say(talk); show('tell', !!tell); $('tell').textContent = tell;
  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i <= (s >> 1)));
}
function map(n) {
  const pts = [[70, 214], [176, 176], [300, 250]], pin = ([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="${i == n ? 21 : 15}" fill="${i < n ? '#8e8e93' : i == n ? '#FF5A36' : '#0d0d0d'}"/><text class="n" text-anchor="middle" y="5" style="fill:#fff">${i + 1}</text></g>`;
  $('map').innerHTML = `<svg viewBox="0 0 370 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sample route map"><rect x="-300" y="-300" width="1000" height="1000" fill="#e4e7ee"/><g fill="#d6dbe5">${[[-60, -40, 110, 150], [66, -40, 110, 130], [196, -40, 80, 150], [294, -40, 180, 172], [-60, 300, 96, 180], [54, 290, 130, 190], [204, 300, 70, 180], [330, 320, 160, 180]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>`).join('')}<path d="M196 190l70 26v44l-70-32z"/><path d="M286 190h110v110H286z"/></g><path d="M20 176L166 144v76L20 262z" fill="#c9d8cc"/><g stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"><path d="M-80 292L186 238 460 316M-80 176L186 128 460 166M186 -60V500M282 -60V500"/></g><text x="84" y="304" transform="rotate(-11 84 304)">Front Street</text><text x="70" y="132" transform="rotate(-14 70 132)">Wellington Street</text><path d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="#0d0d0d" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round"/>${pts.map(pin).join('')}<text x="185" y="396" text-anchor="middle">Sample route in Toronto</text></svg>`;
}

/* ---------- moving through the game ---------- */
function clear() { ar.children.slice().forEach(o => { ar.remove(o); o.traverse(c => c.geometry && c.geometry.dispose()) }); puzzle = null; show('aim', false); show('arrow', false) }
function go(step) {
  clear(); G.step = step; G.busy = false; G.hold = G.mateHold = false; G.charge = 0; const n = step >> 1, walk = step % 2 == 0 && step < 6; send();
  document.body.classList.toggle('lightbg', walk); show('hud', step < 6); show('walk', walk); show('end', step == 6);
  if (step < 6) build(n); look();
  if (walk) { $('wName').textContent = STOPS[n]; map(n); show('task', false); say(''); show('tell', false); [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i <= n)) }
  else if (step < 6) { ty = yaw = 0; tp = innerHeight > 480 ? 4 : 0; puzzle = [vault, lights, clock][n](); show('aim', step == 3); tidy() }
  else { const s = Math.min(3600, (Date.now() - G.t0) / 1000 | 0); $('endT').textContent = `You and ${G.solo ? 'Maya' : 'your teammate'} did it in ${s / 60 | 0} min ${s % 60} sec.`; puzzle = clock(); G.busy = true }
}
function finish(next) { if (G.busy || next <= G.step) return; G.busy = true; G.step == next - 1 && send(next); tidy(); chord(); const p = puzzle && puzzle.target(); burst(p || at(0, 5, 5.5), next == 6 ? 160 : 70); setTimeout(() => G.on && go(next), 1900) }
function start() { G.on = true; G.hand = G.role ? 12 : 6; G.mateHand = G.role ? 6 : 12; G.seen.clear(); G.t0 = Date.now(); show('home', false); show('logo', false); closeSheets(); if (G.solo) seed(String(Math.random())); go(0) }
function home() { G.on = false; G.busy = false; leaveTeam(); stopCam(); setView('city'); clear(); document.body.classList.remove('lightbg'); for (const i of ['hud', 'walk', 'end']) show(i, false); show('home'); show('logo'); build(2); G.role = 0; G.hand = 4; G.mateHand = 10; G.hourT = 1; puzzle = clock(); puzzle.g.position.set(0, 1.9, -7.6); tilt = null; removeEventListener('deviceorientation', onTilt) }
const closeSheets = () => ['team', 'street', 'dim'].forEach(i => show(i, false)), sheet = id => { closeSheets(); show('home', false); show('dim'); show(id) };

/* ---------- the street behind the puzzle ---------- */
let stream = null;
const stopCam = () => { stream && stream.getTracks().forEach(t => t.stop()); stream = null };
function setView(v) { G.view = v; show('cam', v == 'cam'); show('photo', v == 'photo'); look() }
function look() { const c = G.view == 'city'; city.visible = c; S.fog = c ? FOG : null; if (mate3d) mate3d.visible = c && G.solo; R.shadowMap.needsUpdate = true }
const picked = () => { if (G.on) closeSheets(); else start() };
$('useCity').onclick = () => { stopCam(); setView('city'); picked() };
$('usePhoto').onclick = () => $('file').click();
$('file').onchange = e => { const f = e.target.files[0]; if (!f) return; stopCam(); $('photo').style.backgroundImage = `url(${URL.createObjectURL(f)})`; setView('photo'); e.target.value = ''; picked() };
$('useCam').onclick = async () => {
  const D = window.DeviceOrientationEvent, ask = D && D.requestPermission ? D.requestPermission().catch(() => 0) : Promise.resolve('granted');
  $('camMsg').textContent = 'Opening your camera'; 
  try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); stopCam(); stream = s; $('cam').srcObject = s; setView('cam'); if (await ask == 'granted') addEventListener('deviceorientation', onTilt); $('camMsg').textContent = 'Uses your live camera'; picked() }
  catch (e) { $('camMsg').textContent = e && e.name == 'NotAllowedError' ? 'Allow the camera, then tap again' : 'Open this page in Safari or Chrome' } 
};

/* ---------- two phones ---------- */
let team = null, off = null, mate = null, want = 0;
const mateHere = () => !!mate;
const num = (v, a, b, d) => Number.isInteger(v) && v >= a && v <= b ? v : d;
function send(step = G.step) { if (team) team.presence({ r: G.role, s: step, on: G.on, hold: G.hold, hand: G.hand }).catch(() => {}) }
function leaveTeam() { want++; off && off(); team && team.leave().catch(() => {}); team = off = mate = null }
async function enter(code, role) {
  leaveTeam(); const me = want; G.role = role; G.solo = false; seed(code);
  $('teamMsg').textContent = role ? 'Looking for that team' : 'Waiting for your teammate';
  try { const t = await window.linkTeam(code, role); if (me != want) return t.leave(); team = t; send();
    off = t.onPeers(({ peers }) => { const was = mate; mate = peers.find(p => !p.sameTab && p.kind == 'viewer' && p.presence && p.presence.r === 1 - G.role) || null;
      if (mate) { const m = mate.presence; if (!G.on && !was) { $('teamMsg').textContent = 'Connected'; chord(); sheet('street') } G.mateHold = m.hold === true; G.mateHand = num(m.hand, 1, 12, 12); const s = num(m.s, 0, 6, 0);
        if (G.on && !G.busy && s > G.step) { if (G.step % 2) finish(s); else go(s) } }
      if (G.on && G.step % 2) tidy() }, why => { if (!G.on) $('teamMsg').textContent = why == 'missing' ? 'No team has that code yet' : why == 'failed' ? 'This browser can\'t link phones' : 'Connecting. Check your internet' });
  } catch { if (me == want) $('teamMsg').textContent = 'Could not connect. Check your internet' }
}
$('duo').onclick = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ'; const c = Array.from({ length: 4 }, () => A[Math.random() * A.length | 0]); $('code').innerHTML = c.map(x => `<b>${x}</b>`).join(''); sheet('team'); enter(c.join(''), 0) };
$('join').onsubmit = e => { e.preventDefault(); const c = $('codeIn').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length == 4) { $('codeIn').blur(); enter(c, 1) } else $('teamMsg').textContent = 'The code has 4 letters' };
$('solo').onclick = () => { leaveTeam(); G.solo = true; G.role = 0; sheet('street') };
$('here').onclick = () => go(G.step + 1); $('leave').onclick = $('again').onclick = home; $('view').onclick = () => sheet('street');
$('tell').onclick = () => { G.mateHand = G.role ? G.hourT : G.minT; blip(700); tidy() };
$('dim').onclick = () => document.querySelector('.sheet:not([hidden]) [data-x]').click();
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { closeSheets(); if (!G.on) { leaveTeam(); show('home') } });

home(); requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { if (!document.hidden && stream) $('cam').play().catch(() => {}) });
window.__kp = { G, go, at, set: (y, p) => { ty = yaw = y; tp = pitch = p }, get puzzle() { return puzzle } };
}

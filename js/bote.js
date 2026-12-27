// O bote: o rosto cola na sua cara, abre a boca, morde e agarra.
import * as THREE from 'three';
import { V, Builder, clamp, rng, smooth } from './kit.js';
import { mats, grid, limb, hand, head } from './nurse.js';
import { rosto, wrapped } from './cast.js';
const C = .1, A = 1.55; // boca fechada e escancarada
const FACES = {
  enfermeira: { f: (b, o) => head(b, { open: o, eyes: true }), s: 1.5, snd: 'b_enf', sk: [.86, .84, .8] },
  cego: { f: (b, o) => head(b, { open: o * .95, bald: true, seed: 8 }), s: 1.55, snd: 'b_cego', sk: [.82, .72, .66] },
  porteiro: { f: (b, o) => wrapped(b, o), s: 1.5, snd: 'b_port', sk: [.7, .62, .56] },
  saltador: { f: (b, o) => head(b, { open: o * 1.12, eyes: true, bald: true, seed: 13 }), s: 1.45, snd: 'b_salt', sk: [.9, .76, .69] },
  doutor: { f: (b, o) => rosto.doutor(b, o), s: 1.45, snd: 'b_doc', sk: [.3, .05, .04] },
  velha: { f: (b, o) => rosto.velha(b, o), s: 1.45, snd: 'b_velha', sk: [.84, .82, .76] },
};
function morph(f) { // junta a mesma cabeça de boca fechada e aberta numa malha que anima
  const a = new Builder(), b = new Builder(); f(a, C); f(b, A); const G = new THREE.Group(), B = new Map(b.geos());
  for (const [m, g] of a.geos()) { const h = B.get(m); if (h && h.attributes.position.count === g.attributes.position.count) { g.morphAttributes.position = [h.attributes.position]; if (h.attributes.normal) g.morphAttributes.normal = [h.attributes.normal]; } const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 990; G.add(q); }
  return G;
}
function claws(sk) { return [-1, 1].map(s => { const b = new Builder(), w = V(0, -.075, -.05); b.add(mats.skin, limb([V(s * .2, -.42, -.34), V(s * .07, -.24, -.13), w], [.042, .034, .021], 9, v => { const k = .8 + .2 * v; return sk.map(c => c * k); }, 16)); hand(b, w, V(-s * .42, 1, .12), -s, .5, .3); const g = b.build(false); g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.renderOrder = 991; } }); g.s = s; return g; }); }
export class Bote {
  constructor(cam) {
    this.on = false; this.k = null; this.cam = cam; this.root = new THREE.Group(); this.root.visible = false; cam.add(this.root);
    // some com o quarto: só existe o rosto. Grava profundidade no fundo para nenhuma parede ficar na frente.
    this.back = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0x050000, side: THREE.BackSide, fog: false, depthFunc: THREE.AlwaysDepth })); this.back.renderOrder = 980; this.back.frustumCulled = false; this.root.add(this.back);
    this.f = {}; for (const k in FACES) { const g = new THREE.Group(), h = morph(FACES[k].f); g.add(h); g.h = h; g.c = claws(FACES[k].sk); g.c.forEach(c => this.root.add(c)); g.visible = false; g.c.forEach(c => { c.visible = false; }); this.root.add(g); this.f[k] = g; }
    this.j = { x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, r: 0, rt: 0 };
  }
  start(k, { from = 'frente', dur = .85, end } = {}) { this.stop(); const f = this.f[k]; this.k = k; this.cur = f; this.o = FACES[k]; f.visible = true; f.c.forEach(c => { c.visible = true; }); this.root.visible = true; this.on = true; this.t = 0; this.jt = 0; this.from = from; this.dur = dur; this.end = end; this.inv = from === 'invertido'; this.update(0); }
  stop() { if (this.cur) { this.cur.visible = false; this.cur.c.forEach(c => { c.visible = false; }); } this.root.visible = false; this.on = false; this.cur = null; }
  update(dt, soft) {
    if (!this.on) return 0; const t = this.t += dt, f = this.cur, j = this.j, R = Math.random, w = (a) => (R() - .5) * 2 * a;
    const S = { frente: [0, -.05, -2.2, 0], baixo: [.05, -1.25, -.5, .2], cima: [0, 1.15, -.5, -.3], invertido: [0, 1.15, -.45, 0], lado: [-1.2, .05, -.35, .5], direita: [1.2, .05, -.35, -.5] }[this.from] || [0, 0, -2, 0];
    const k = clamp(t / .1, 0, 1), e = 1 - (1 - k) ** 3, hold = t - .1, fim = clamp((t - this.dur) / .13, 0, 1);
    if ((this.jt -= dt) <= 0) { this.jt = .018; const q = soft ? .5 : 1; j.x = w(.012 * q); j.y = w(.012 * q); j.z = w(.012); j.a = w(.07 * q); j.b = w(.09 * q); j.c = w(.05 * q); } if ((j.rt -= dt) <= 0) { j.rt = .07 + R() * .12; j.r = w(.42); j.ry = w(.3); } j.v = (j.v || 0) + (j.r - (j.v || 0)) * Math.min(1, dt * 26); j.w = (j.w || 0) + ((j.ry || 0) - (j.w || 0)) * Math.min(1, dt * 22);
    const bite = hold > .12 ? Math.max(0, Math.sin((hold - .12) * 27)) ** 2 : 0, m = clamp((t - .03) / .11, 0, 1) * (1 - bite * .72 * (1 - fim)), z = -.4 + bite * .085 + fim * .27;
    f.position.set(S[0] * (1 - e) + j.x * k, (S[1] * (1 - e)) + (this.inv ? -.085 : .035) + j.y * k, S[2] * (1 - e) + z * e + j.z * k); f.rotation.set(-.12 + S[1] * .5 * (1 - e) + j.a * k - bite * .22, (S[3] * 2) * (1 - e) + j.b * k + j.w * k, (this.inv ? Math.PI : 0) + S[3] * (1 - e) + (j.c + j.v) * k); f.scale.setScalar(this.o.s * (1 + fim * .5));
    for (const q of f.h.children) if (q.morphTargetInfluences) q.morphTargetInfluences[0] = m;
    const g = clamp((t - .1) / .12, 0, 1), ge = 1 - (1 - g) ** 3; for (const c of f.c) { c.position.set(c.s * (.75 - .56 * ge) + w(.005), -.05 + (1 - ge) * -.35 + w(.005) + (c.s > 0 ? .025 : -.02), -.27 + bite * .04 + fim * .05); c.rotation.set(-.25 + w(.03), c.s * -.25, c.s * (-.1 - .5 * (1 - ge) + bite * .12)); c.scale.setScalar(1.25); }
    this.light = (soft ? .8 : R() < .22 ? .28 : .75 + R() * .5) * k * (1 - fim); this.done = fim >= 1; return m;
  }
}

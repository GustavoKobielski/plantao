// O bote: o corpo inteiro cola na sua cara, abre a boca, morde e agarra a sua cabeça.
import * as THREE from 'three';
import { V, Builder, clamp } from './kit.js';
import { mats } from './nurse.js';
import { Corpo } from './corpo.js';
import { lupas } from './elenco.js';
const BICHO = {
  enfermeira: { m: 'odete', s: 1.02, snd: 'b_enf' }, cego: { m: 'leito', s: 1.06, snd: 'b_cego' }, porteiro: { m: 'porteiro', s: .95, snd: 'b_port' },
  saltador: { m: 'cobaia', s: 1.04, snd: 'b_salt', torto: .3 }, doutor: { m: 'olavo', s: .98, snd: 'b_doc', boca: .7 }, velha: { m: 'velha', s: 1.06, snd: 'b_velha' }, sorriso: { s: 1.55, snd: 'b_sorriso' },
};
// o Sorriso: uma cabeça de escuro com dentes de gente
const luz = new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false }), osso = new THREE.MeshPhongMaterial({ color: 0xd8c78c, shininess: 90, specular: 0x555544, fog: false }), osso2 = new THREE.MeshPhongMaterial({ color: 0x8f7a45, shininess: 60, specular: 0x333322, fog: false }), breu = new THREE.MeshPhongMaterial({ color: 0x060607, shininess: 60, specular: 0x222226, fog: false });
function grin(b, o) {
  const g = new THREE.SphereGeometry(.1, 40, 30); g.scale(.92, 1.3, .95); b.add(breu, g); const g2 = new THREE.SphereGeometry(1, 24, 14); g2.scale(.066, .014 + .034 * o, .02); g2.translate(0, -.045 - .012 * o, .088); b.add(mats.hole, g2);
  for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.0135, 16, 12); e.translate(s * .036, .036, .088); b.add(luz, e); const p = new THREE.SphereGeometry(.0042, 8, 6); p.translate(s * .036, .036, .1); b.add(mats.hole, p); }
  for (const up of [1, -1]) for (let i = 0; i < 14; i++) { const a = (i / 13 - .5) * 1.75, k = Math.cos(a * .98), t = new THREE.CylinderGeometry(up > 0 ? .0049 : .0036, up > 0 ? .0036 : .0049, .021 + .008 * k + (i * 7 % 5) * .0012, 8); t.scale(1, 1, .75); t.rotateZ(((i * 5) % 7 - 3) * .03); t.rotateY(a * .8); t.translate(Math.sin(a) * .073, -.045 - .012 * o + up * (.011 + .026 * o * k) + Math.abs(a) ** 2 * .028, .062 + Math.cos(a) * .042); b.add((i * 3 + (up > 0 ? 1 : 0)) % 7 === 2 ? osso2 : osso, t); }
}
function morph(f) { const a = new Builder(), b = new Builder(); f(a, .1); f(b, 1.55); const G = new THREE.Group(), B = new Map(b.geos()); for (const [m, g] of a.geos()) { const h = B.get(m); if (h && h.attributes.position.count === g.attributes.position.count) { g.morphAttributes.position = [h.attributes.position]; if (h.attributes.normal) g.morphAttributes.normal = [h.attributes.normal]; } const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 990; G.add(q); } return G; }
const T = V(), P = V(), O = V(), A = V(), fim = new THREE.Quaternion(), eu = new THREE.Euler();
export class Bote {
  constructor(cam) {
    this.on = false; this.k = null; this.cam = cam; this.root = new THREE.Group(); this.root.visible = false; cam.add(this.root);
    // some com o quarto: só existe ele. Grava profundidade no fundo para nenhuma parede ficar na frente.
    this.back = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0x030000, side: THREE.BackSide, fog: false, depthFunc: THREE.AlwaysDepth })); this.back.renderOrder = 980; this.back.frustumCulled = false; this.root.add(this.back);
    this.f = {}; for (const k in BICHO) { const o = BICHO[k], g = new THREE.Group(); g.visible = false; if (o.m) { const c = g.c = new Corpo(o.m, { s: o.s }); if (c.ok) { if (k === 'doutor') lupas(c); c.root.visible = true; c.root.traverse(m => { if (m.isMesh) { m.renderOrder = 990; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; } }); } g.add(c.root); } else { g.h = morph(grin); g.add(g.h); } this.root.add(g); this.f[k] = g; }
    this.j = { x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, r: 0, rt: 0 };
  }
  start(k, { from = 'frente', dur = .85, end } = {}) { this.stop(); const f = this.f[k]; this.k = k; this.cur = f; this.o = BICHO[k]; f.visible = true; this.root.visible = true; this.on = true; this.t = 0; this.jt = 0; this.from = from; this.dur = dur; this.end = end; this.inv = from === 'invertido'; this.update(0); }
  stop() { if (this.cur) this.cur.visible = false; this.root.visible = false; this.on = false; this.cur = null; }
  corpo(c, m, ge, bite, fimk, t) { // boca, pescoço e mãos
    const b = c.b, j = this.j, k = (this.o.boca || 1); c.zero(); b.root.rotation.x = .42; b.spine03.rotation.x = .16; b.spine01.rotation.x = .12 + bite * .1; b.neck01.rotation.x = -.3; b.neck02.rotation.set(-.2 - bite * .12, 0, j.v * .4); b.neck03.rotation.set(-.1, j.w * .4, j.v * .4); b.head.rotation.set(-.02 - bite * .1 + j.a, j.w + j.b, j.v * .7 + (this.o.torto || 0)); b.jaw.rotation.x = .06 + .95 * m * k; b.jaw.position.y -= .014 * m * k;
    c.root.position.set(0, 0, 0); c.root.updateWorldMatrix(true, true); O.setFromMatrixPosition(b.eye_L.matrixWorld).add(A.setFromMatrixPosition(b.eye_R.matrixWorld)).multiplyScalar(.5); c.root.parent.worldToLocal(O); O.y -= .038; c.root.position.copy(O).negate(); c.root.updateMatrixWorld(true);
    for (const [s, q] of [['L', 1], ['R', -1]]) { P.set(q * (.42 - .245 * ge + .004 * Math.sin(t * 71 + q)), -.5 + .47 * ge + (q > 0 ? .03 : -.03) + bite * .02, .02 + .2 * ge + fimk * .05); T.copy(P).sub(c.root.position).divideScalar(c.s); c.mao(s, T, A.set(q * .8, -.75, -.25), fim.setFromEuler(eu.set(-1.15, q * -.35, q * (.35 - bite * .2)))); c.dedos(s, .28 + .4 * ge * (1 - bite * .3), .16); }
  }
  update(dt, soft) {
    if (!this.on) return 0; const t = this.t += dt, f = this.cur, j = this.j, R = Math.random, w = (a) => (R() - .5) * 2 * a;
    const S = { frente: [0, -.05, -2.2, 0], baixo: [.05, -1.25, -.5, .2], cima: [0, 1.15, -.5, -.3], invertido: [0, 1.15, -.45, 0], lado: [-1.2, .05, -.35, .5], direita: [1.2, .05, -.35, -.5] }[this.from] || [0, 0, -2, 0];
    const k = clamp(t / .1, 0, 1), e = 1 - (1 - k) ** 3, hold = t - .1, fimk = clamp((t - this.dur) / .13, 0, 1);
    if ((this.jt -= dt) <= 0) { this.jt = .018; const q = soft ? .5 : 1; j.x = w(.01 * q); j.y = w(.01 * q); j.z = w(.01); j.a = w(.06 * q); j.b = w(.07 * q); j.c = w(.04 * q); } if ((j.rt -= dt) <= 0) { j.rt = .07 + R() * .12; j.r = w(.4); j.ry = w(.28); } j.v = (j.v || 0) + (j.r - (j.v || 0)) * Math.min(1, dt * 26); j.w = (j.w || 0) + ((j.ry || 0) - (j.w || 0)) * Math.min(1, dt * 22);
    const bite = hold > .12 ? Math.max(0, Math.sin((hold - .12) * 27)) ** 2 : 0, m = clamp((t - .03) / .11, 0, 1) * (1 - bite * .72 * (1 - fimk)), c = f.c, z = (c ? -.33 : -.4) + bite * .07 + fimk * (c ? .2 : .27);
    f.position.set(S[0] * (1 - e) + j.x * k, S[1] * (1 - e) + (this.inv ? -.05 : .02) + j.y * k, S[2] * (1 - e) + z * e + j.z * k); f.rotation.set(-.06 + S[1] * .5 * (1 - e) - bite * .12, S[3] * 2 * (1 - e), (this.inv ? Math.PI : 0) + S[3] * (1 - e) + j.c * k);
    if (c?.ok) { const g = clamp((t - .07) / .12, 0, 1); this.corpo(c, m, 1 - (1 - g) ** 3, bite, fimk, t); }
    else if (f.h) { f.scale.setScalar(this.o.s * (1 + fimk * .5)); f.rotation.x += j.a - bite * .1; f.rotation.y += j.b + j.w; f.rotation.z += j.v; for (const q of f.h.children) if (q.morphTargetInfluences) q.morphTargetInfluences[0] = m; }
    this.light = (soft ? .8 : R() < .22 ? .28 : .75 + R() * .5) * k * (1 - fimk); this.done = fimk >= 1; return m;
  }
}

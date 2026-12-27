// Elenco: corpos humanos com esqueleto. Andam, correm, rastejam e agarram com as mãos e os pés de verdade.
import * as THREE from 'three';
import { V, Builder } from './kit.js';
import { Corpo } from './corpo.js';
import { M } from './world.js';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), HP = Math.PI / 2, L = ['L', 'R'], S = { L: 1, R: -1 };
const t1 = V(), t2 = V();
const espelha = (s, v) => V(v[0] * S[s], v[1], v[2]);
// mão com a palma para o corpo, dedos apontando para d
const palmaQ = (s, d, giro = 0) => new THREE.Quaternion().setFromAxisAngle(d.clone().normalize(), giro * S[s]);
export const POSES = { // odete: a cada vez que você deixa de olhar, ela está em outra posição
  0: c => { c.set({ head: [.22, .1, .34], neck02: [.1, 0, .12], spine01: [.12, 0, .02], jaw: [.06, 0, 0] }); for (const s of L) { c.pe(s, V(.1 * S[s], .085, s === 'L' ? .04 : -.05), V(.1 * S[s], 0, 1)); c.mao(s, espelha(s, [.25, .86, .08]), espelha(s, [.4, 0, -1])); c.dedos(s, .28, .05); } },
  1: c => { c.set({ head: [-.05, -.2, -.95], neck02: [0, 0, -.35], neck01: [0, 0, -.2], spine02: [.1, .12, .08], jaw: [.3, 0, 0] }); for (const s of L) c.pe(s, V(.12 * S[s], .085, s === 'L' ? .16 : -.12), V(.1 * S[s], 0, 1)); c.mao('L', V(.3, 1.02, .3), V(.8, -.2, -.6)); c.mao('R', V(-.3, .8, .02), V(-.4, 0, -1)); c.dedos('L', .7, .12); c.dedos('R', .2, .1); },
  2: c => { c.set({ root: [.1, 0, 0], spine04: [.16, 0, 0], spine02: [.2, 0, 0], neck02: [-.2, 0, .1], head: [-.3, 0, .25], jaw: [.62, 0, 0] }); for (const s of L) { c.pe(s, V(.12 * S[s], .085, s === 'L' ? .3 : -.22), V(.1 * S[s], 0, 1)); c.mao(s, espelha(s, s === 'L' ? [.2, 1.42, .74] : [.26, 1.26, .62]), espelha(s, [.9, -.6, 0]), Q(-1.1, 0, 0)); c.dedos(s, .62, .16); } },
  3: c => { c.set({ spine02: [-.06, 0, 0], neck02: [.05, 0, 0], head: [.08, 0, -.16], jaw: [.98, 0, 0] }); for (const s of L) { c.pe(s, V(.1 * S[s], .085, 0), V(.1 * S[s], 0, 1)); c.mao(s, espelha(s, [.27, 1.52, .5]), espelha(s, [.9, -.5, -.2]), Q(-1.3, 0, .2 * S[s])); c.dedos(s, .8, .2); } },
  4: c => { c.b.root.position.y -= .12; c.set({ root: [.5, 0, 0], spine04: [.3, 0, 0], spine02: [.35, .1, 0], neck02: [-.35, 0, 0], neck03: [-.3, 0, 0], head: [-.45, .1, .5], jaw: [.4, 0, 0] }); for (const s of L) { c.pe(s, V(.16 * S[s], .085, s === 'L' ? .1 : -.12), V(.2 * S[s], 0, 1)); c.mao(s, espelha(s, [.3, .42, .72]), espelha(s, [.6, .2, -.8])); c.dedos(s, .35, .1); } },
};
const pronto = c => { c.root.updateMatrixWorld(true); };
export class Figura { // enfermeira
  constructor(scene, s = .94) { this.c = new Corpo('odete', { s }); this.g = this.c.root; scene.add(this.g); this.pose(0); }
  pose(i) { this.p = i; if (!this.c.ok) return; const v = this.g.visible, p = this.g.position.clone(), r = this.g.rotation.clone(), sx = this.g.scale.x; this.g.position.set(0, 0, 0); this.g.rotation.set(0, 0, 0); this.g.scale.setScalar(this.c.s); this.g.updateMatrixWorld(true); this.c.zero(); POSES[i](this.c); this.g.position.copy(p); this.g.rotation.copy(r); this.g.scale.x = Math.sign(sx) * this.c.s; this.g.visible = v; this.h0 = this.c.b.head.rotation.z; }
  put(x, z, tx, tz) { this.g.position.set(x, 0, z); this.g.rotation.y = Math.atan2(tx - x, tz - z); this.g.visible = true; }
  treme(t, k = 1) { const b = this.c.b; if (!b.head) return; const q = Math.sin(t * 1.3) > .93 ? 1 : 0; b.head.rotation.z = this.h0 + (Math.sin(t * 41) * .05 * q + Math.sin(t * .8) * .03) * k; }
  get pos() { return this.g.position; }
}
const anda = (o, dt, giro = 9) => { // segue o caminho; devolve quanto andou
  const p = o.root.position, q = o.path[o.i + 1], d = t1.copy(q).sub(p), l = d.length(), st = o.speed * dt; if (l <= st) { p.copy(q); if (++o.i >= o.path.length - 1) { const f = o.done; o.path = null; f?.(); } } else { p.addScaledVector(d, st / l); const a = Math.atan2(d.x, d.z), r = o.root.rotation; r.y += Math.atan2(Math.sin(a - r.y), Math.cos(a - r.y)) * Math.min(1, dt * giro); } return st;
};
export class Rastejante { // o paciente do leito 4: de quatro, no chão e no teto
  constructor(scene) { this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root); this.b = new THREE.Group(); this.root.add(this.b); this.c = new Corpo('leito', { s: 1.04 }); this.c.root.visible = true; this.b.add(this.c.root); this.head = this.c.b.head || new THREE.Group(); this.path = null; this.t = 0; this.ff = ['L', 'R'].flatMap(s => [{ s, f: 1 }, { s, f: -1 }]).map((l, i) => ({ ...l, ph: ((l.s === 'L') === (l.f > 0)) ? 0 : .5, p: V(), a: V(), z: V() })); this.novo = true; }
  run(pts, speed, done) { this.path = pts; this.i = 0; this.speed = speed; this.done = done; this.root.visible = true; this.root.position.copy(pts[0]); const d = t1.copy(pts[1]).sub(pts[0]); this.root.rotation.y = Math.atan2(d.x, d.z); this.novo = true; }
  stop() { this.path = null; this.root.visible = false; }
  update(dt) {
    if (!this.root.visible) return; let st = 0; if (this.path) { const roof = this.path[this.i + 1].y > 1; this.b.rotation.z = roof ? Math.PI : 0; this.b.position.y = 0; st = anda(this, dt, 12); } this.t += dt; if (!this.c.ok) return;
    const c = this.c, g = st ? 1 : 0; this.w = (this.w || 0) + (st ? st * 1.5 : 0); const w = this.w, sway = Math.sin(w * 6.283) * g; c.zero(); const b = c.b; b.root.position.set(sway * .03, .44 + Math.abs(Math.sin(w * 6.283)) * .03 * g + Math.sin(this.t * 1.6) * .008, -.28); b.root.rotation.set(1.42, 0, sway * .1); b.spine03.rotation.set(-.12, 0, sway * .12); b.spine01.rotation.set(-.1, sway * .12, 0);
    const q = Math.sin(this.t * 2.1) > .86 ? Math.sin(this.t * 47) * .14 : 0; b.neck01.rotation.x = -.5; b.neck02.rotation.x = -.45; b.neck03.rotation.x = -.3; b.head.rotation.set(-.42 + Math.sin(this.t * 1.1) * .1, Math.sin(this.t * .7) * .35, .35 * Math.sin(this.t * .5) + q); b.jaw.rotation.x = .5 + .16 * Math.sin(this.t * 3.1) + Math.abs(q);
    for (const l of this.ff) { const u = (w + l.ph) % 1, sw = u < .4 ? u / .4 : 0, ph = u < .4 ? -.5 + sw : .5 - (u - .4) / .6, reach = .3 * g, up = u < .4 ? Math.sin(sw * Math.PI) * .13 * g : 0, k = S[l.s]; if (l.f > 0) { c.mao(l.s, V(k * .36, .05 + up, .44 + ph * reach * 1.5), V(k * .9, .75, -.25), Q(-1.15, k * .35, 0)); c.dedos(l.s, .16, .2); } else c.pe(l.s, V(k * .4, .06 + up, -.36 + ph * reach * 1.5), V(k * 1, .85, .3)); }
  }
}
export class Porteiro { // anda pesado, corre inclinado
  constructor(scene) { this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root); this.c = new Corpo('porteiro', { s: .9 }); this.b = this.c.root; this.b.visible = true; this.root.add(this.b); this.path = null; this.t = 0; this.w = 0;
    if (this.c.ok) { const k = new Builder(), r = new THREE.TorusGeometry(.05, .005, 6, 22); k.add(M.steel, r); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; k.rod(M.steel, V(Math.sin(a) * .05, -Math.cos(a) * .05, 0), V(Math.sin(a) * .06, -Math.cos(a) * .05 - .075 - (i % 3) * .012, (i % 2) * .008), .0045, .0035, 6); } this.k = k.build(false); this.k.position.set(.27, -.04, .06); this.k.rotation.y = 1.2; this.c.b.root.add(this.k); } }
  run(pts, speed, done) { this.path = pts; this.i = 0; this.speed = speed; this.done = done; this.root.visible = true; this.root.position.copy(pts[0]); }
  stop() { this.path = null; this.root.visible = false; }
  face(x, z) { const p = this.root.position; this.root.rotation.y = Math.atan2(x - p.x, z - p.z); }
  update(dt) {
    if (!this.root.visible) return; const st = this.path ? anda(this, dt) : 0; this.t += dt; if (!this.c.ok) return; const c = this.c, b = c.b, corre = st && this.speed > 2 ? 1 : 0, g = st ? 1 : 0, amp = corre ? .62 : .34, w = (this.w += st / (corre ? 2.1 : 1.25)); c.zero(); const s1 = Math.sin(w * 6.283), abs = Math.abs(s1);
    b.root.position.y -= corre ? .13 - abs * .07 : g ? .05 - abs * .025 : .02; b.root.rotation.set(corre ? .3 : .06, s1 * .1 * g, s1 * .05 * g); b.spine03.rotation.set(corre ? .16 : .08, -s1 * .12 * g, 0); b.spine01.rotation.x = .12 + Math.sin(this.t * (corre ? 7 : 1.7)) * .03; b.neck02.rotation.x = corre ? -.3 : .1; b.head.rotation.set(corre ? -.25 : .12, Math.sin(this.t * .6) * .25 * (1 - corre), .16 + Math.sin(this.t * .9) * .08); b.jaw.rotation.x = corre ? .7 : .2 + Math.sin(this.t * 1.7) * .1;
    for (const s of L) { const k = S[s], u = (w + (s === 'L' ? 0 : .5)) % 1, sw = u < .45 ? u / .45 : 0, ph = g ? (u < .45 ? -.5 + sw : .5 - (u - .45) / .55) : 0; c.pe(s, V(k * .16, .1 + (u < .45 ? Math.sin(sw * Math.PI) * (corre ? .3 : .13) * g : 0), ph * amp * 1.7 + (g ? 0 : k * .04)), V(k * .15, 0, 1), Q(u < .45 && g ? .5 * Math.cos(sw * Math.PI) : 0, k * .15, 0));
      if (corre) { c.mao(s, V(k * (.3 + .06 * Math.sin(this.t * 9 + k)), 1.35 + .1 * Math.sin(w * 6.283 + (k > 0 ? 0 : Math.PI)), .78), V(k * .9, -.6, -.2), Q(-1.1, 0, 0)); c.dedos(s, .5, .16); } else { c.mao(s, V(k * .42, .92, .1 - ph * .5 * g), V(k * .5, 0, -1)); c.dedos(s, .5, .04); } }
  }
}
// figuras de um instante só: bote, espiada e anomalias
const FIG = {
  cobaia(c) { c.b.root.position.y -= .07; c.set({ root: [.12, 0, 0], spine04: [.1, 0, .05], spine02: [.2, .1, .06], neck01: [-.1, 0, 0], neck03: [-.1, 0, .1], head: [-.08, 0, .32], jaw: [.5, 0, 0] }); for (const s of L) { const k = S[s]; c.pe(s, V(k * .13, .08, k * .06), V(k * .2, 0, 1)); } c.mao('L', V(.4, 1.0, .22), V(.6, 0, -1)); c.mao('R', V(-.24, 1.16, .42), V(-.8, -.6, -.2), Q(-.6, 0, 0)); c.dedos('L', .3, .2); c.dedos('R', .7, .12); },
  leito(c) { c.b.root.position.y -= .1; c.set({ root: [.7, 0, 0], spine03: [.2, 0, 0], neck01: [-.4, 0, 0], neck03: [-.4, 0, 0], head: [-.35, 0, .3], jaw: [.95, 0, 0] }); for (const s of L) { const k = S[s]; c.mao(s, V(k * .34, 1.2, 1.0), V(k * .9, .2, -.4), Q(-1.2, 0, 0)); c.dedos(s, .5, .3); c.pe(s, V(k * .32, .3, -.5), V(k, .5, .4)); } },
  olavo(c) { c.set({ spine02: [.18, 0, 0], neck02: [.2, 0, 0], head: [-.1, 0, -.2], jaw: [.1, 0, 0] }); for (const s of L) { c.pe(s, V(.14 * S[s], .1, s === 'L' ? .1 : -.08), V(.1 * S[s], 0, 1)); } c.mao('R', V(-.12, 1.55, .5), V(-.8, -.7, -.1), Q(-.5, 0, 0)); c.mao('L', V(.22, 1.2, .42), V(.8, -.5, -.3), Q(-.3, 0, 0)); c.dedos('R', .8); c.dedos('L', .45, .1); },
  velha(c) { c.b.root.position.y -= .05; c.set({ root: [.25, 0, 0], spine04: [.3, 0, 0], spine02: [.35, 0, 0], neck01: [-.2, 0, 0], neck03: [-.25, 0, 0], head: [-.35, 0, .3], jaw: [.3, 0, 0] }); for (const s of L) { const k = S[s]; c.pe(s, V(k * .1, .08, 0), V(k * .1, 0, 1)); c.mao(s, V(k * .1, .86, .46), V(k * .9, -.3, -.3), Q(-.8, 0, 0)); c.dedos(s, .75, .06); } },
};
export class Palco {
  constructor(scene) { const N = { saltador: ['cobaia', 1.02], doutor: ['olavo', .84], velha: ['velha', 1.08] }; this.g = {}; for (const k in N) { const c = new Corpo(N[k][0], { s: N[k][1] }); if (c.ok) { c.root.updateMatrixWorld(true); FIG[N[k][0]](c); if (k === 'doutor') lupas(c); } this.g[k] = c.root; c.root.visible = false; scene.add(c.root); } this.eye = { saltador: 1.45, doutor: 1.86, velha: 1.25 }; }
  hide() { for (const k in this.g) this.g[k].visible = false; }
}
const glow = new THREE.MeshBasicMaterial({ color: 0xffdf9a });
export function lupas(c) { const e = c.b.eye_L.h, h = c.b.head.h, b = new Builder(), z = e.z - h.z, y = e.y - h.y; for (const s of [-1, 1]) { b.rod(M.black, V(s * e.x, y, z + .022), V(s * e.x * .95, y - .004, z + .085), .0165, .021, 16); const l = new THREE.CircleGeometry(.0165, 18); l.translate(s * e.x * .95, y - .004, z + .0862); b.add(glow, l); b.rod(M.black, V(s * .02, y + .012, z + .02), V(s * .088, y + .012, z - .06), .004); } b.rod(M.black, V(-.03, y + .012, z + .03), V(.03, y + .012, z + .03), .005); const G = b.build(false); c.b.head.add(G); return G; }
// multidão: a pose vira malha parada
export function assa(c) { const G = []; c.root.updateMatrixWorld(true); const inv = c.root.matrixWorld.clone().invert(), v = V(); for (const m of c.meshes) { const g = m.geometry, p = g.attributes.position, o = new Float32Array(p.count * 3); m.skeleton.update(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); m.applyBoneTransform(i, v); v.toArray(o, i * 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(o, 3)); q.setAttribute('uv', g.attributes.uv); q.setAttribute('color', g.attributes.color); q.setIndex(g.index); q.computeVertexNormals(); G.push([m.material, q]); } return G; }
// recorta um pedaço do corpo na pose atual (a mão que pousa no seu ombro)
export function pedaco(c, re) { c.root.updateMatrixWorld(true); const nomes = c.meshes[0].skeleton.bones.map(b => re.test(b.name)), G = new THREE.Group(); for (const m of c.meshes) { const g = m.geometry, si = g.attributes.skinIndex, ix = g.index, q = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); if (nomes[si.getX(a)]) q.push(a, ix.getX(i + 1), ix.getX(i + 2)); } if (!q.length) continue; const p = g.attributes.position, o = new Float32Array(p.count * 3), v = V(), inv = c.root.matrixWorld.clone().invert(); m.skeleton.update(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); m.applyBoneTransform(i, v); v.toArray(o, i * 3); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(o, 3)); h.setAttribute('uv', g.attributes.uv); h.setAttribute('color', g.attributes.color); h.setIndex(q); h.computeVertexNormals(); G.add(new THREE.Mesh(h, m.material)); } return G; }

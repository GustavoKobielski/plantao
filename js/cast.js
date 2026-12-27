// O resto do elenco: Saltador, Doutor, Velha e Porteiro.
import * as THREE from 'three';
import { Builder, V, smooth, rng, Mat } from './kit.js';
import { mats, grid, limb, hand, head } from './nurse.js';

const glow = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), steel = new Mat({ color: 0x9aa09c, roughness: .25, metalness: .5 }), black = new Mat({ color: 0x0b0b0c, roughness: .5 });
const ball = (b, mat, x, y, z, r, c) => { const g = new THREE.SphereGeometry(r, 14, 10); g.translate(x, y, z); b.add(mat, g, c); };
const SK = (r, g, b) => v => { const k = .95 - .3 * v; return [r * k, g * k, b * k]; };
// roupa: perfil [altura, largura, fundo] com dobras
function gown(b, prof, col, { folds = .1, n = 9, lean = 0, hem = .04, seg = 44, rows = 34, stain } = {}) {
  const y0 = prof[0][0], y1 = prof[prof.length - 1][0], R = rng(31), rag = Array.from({ length: seg + 1 }, () => R(-hem, hem)); rag[seg] = rag[0];
  const at = y => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1][0]) i++; const a = prof[i], c = prof[i + 1], t = smooth(y, a[0], c[0]); return [a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
  b.add(mats.cloth, grid(seg, rows, (u, v) => { const a = u * Math.PI * 2 + Math.PI, y = y0 + v * (y1 - y0) + (v < .02 ? rag[Math.round(u * seg)] : 0), [rx, rz] = at(y), f = 1 - v, w = 1 + folds * f * Math.sin(a * n + y * 2) + folds * .5 * f * Math.sin(a * 5 - y * 3); let k = [col[0], col[1], col[2]]; const dk = .55 + .45 * smooth(v, 0, .5); if (stain) { const s = stain(a, y); k = [k[0] * (1 - s * .55), k[1] * (1 - s * .93), k[2] * (1 - s * .93)]; } return [Math.sin(a) * rx * w, y, Math.cos(a) * rz * w + lean * v * v, u * 2, y * 1.1, k.map(c => c * dk)]; }));
}
function at(b, x, y, z, rx, ry, rz, s, fn) { const m = b.m.clone(); b.m = b.m.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, s, s))); fn(); b.m = m; }
const arm = (b, pts, r, c, s, dir, curl, sp) => { b.add(mats.skin, limb(pts, r, 9, c, 20)); hand(b, pts[pts.length - 1], dir, s, curl, sp); };

const MODELS = {
  // pelado, encolhido, só boca e olho: feito para vir voando
  saltador(b) {
    const c = SK(.9, .76, .69);
    b.add(mats.skin, limb([V(0, .62, -.34), V(0, .86, -.3), V(0, 1.12, -.16), V(0, 1.34, .02), V(0, 1.42, .1)], [.1, .13, .1, .16, .17, .07], 16, v => { const r = .95 - .35 * Math.max(0, Math.sin(v * 60)) * smooth(v, .4, .6); return [r * .92, r * .77, r * .7]; }, 60));
    for (let i = 0; i < 12; i++) { const t = i / 11, g = new THREE.SphereGeometry(.02, 7, 5); g.translate(0, .7 + t * .62, -.42 + t * t * .3); b.add(mats.skin, g, [.66, .5, .44]); }
    for (const s of [-1, 1]) { ball(b, mats.skin, s * .17, 1.33, .02, .055, [.82, .68, .62]); ball(b, mats.skin, s * .1, .66, -.32, .085, [.8, .66, .6]); arm(b, [V(s * .17, 1.33, .02), V(s * .34, 1.36, .2), V(s * .38, 1.34, .42), V(s * .3, 1.42, .66), V(s * .24, 1.46, .8)], [.05, .042, .036, .03, .02], c, s, V(-s * .15, .1, 1), .28, .34); b.add(mats.skin, limb([V(s * .1, .66, -.32), V(s * .24, .74, -.05), V(s * .26, .7, .08), V(s * .22, .42, -.12), V(s * .2, .14, -.34)], [.075, .06, .048, .042, .026], 10, c, 22)); b.add(mats.skin, limb([V(s * .2, .14, -.34), V(s * .21, .05, -.28), V(s * .22, .03, -.14)], [.028, .034, .018], 8, c, 8)); }
    at(b, 0, 1.5, .24, -.1, 0, .12, 1.18, () => head(b, { open: 1.35, eyes: true, bald: true, seed: 13 }));
  },
  // cirurgião com lupas acesas e tesoura
  doutor(b) {
    gown(b, [[.16, .3, .27], [.7, .25, .22], [1.12, .19, .15], [1.42, .23, .14], [1.62, .22, .12], [1.7, .08, .07]], [.2, .36, .33], { folds: .12, n: 8, stain: (a, y) => Math.min(1, 1.3 * Math.exp(-(((y - 1.2) / .28) ** 2) - (a * a) / .5) + .8 * Math.exp(-(((y - .8) / .2) ** 2) - ((a - .3) ** 2) / .2)) });
    const gl = () => [.3, .05, .04];
    for (const s of [-1, 1]) { b.add(mats.skin, limb([V(s * .08, .3, 0), V(s * .08, .05, .0)], [.05, .035], 8, [.2, .2, .2], 4)); b.add(mats.skin, limb([V(s * .08, .045, -.06), V(s * .09, .045, .1), V(s * .09, .03, .2)], [.04, .045, .03], 8, [.12, .1, .1], 6)); ball(b, mats.cloth, s * .165, 1.6, 0, .085, [.19, .34, .31]); b.add(mats.cloth, limb([V(s * .15, 1.61, 0), V(s * .27, 1.5, .02), V(s * .33, 1.28, .08), V(s * .3, 1.16, .26)], [.075, .08, .07, .06], 14, [.2, .36, .33], 18)); arm(b, [V(s * .32, 1.24, .12), V(s * .3, 1.16, .28), V(s * .2, 1.22, .48)], [.034, .03, .022], gl, s, V(-s * .2, .25, 1), s > 0 ? .75 : .4, .14); }
    for (const q of [-1, 1]) at(b, .15, 1.3, .62, -.25, .1, q * .13 + .1, 1, () => { b.rod(steel, V(0, -.06, 0), V(0, .24, 0), .009, .002, 6); const r = new THREE.TorusGeometry(.028, .006, 6, 16); r.translate(q * .02, -.09, 0); b.add(steel, r); });
    at(b, 0, 1.82, .05, .06, 0, -.08, 1.06, () => {
      head(b, { open: .1, bald: true, seed: 21 });
      b.add(mats.cloth, grid(30, 10, (u, v) => { const a = (u - .5) * 2.7, y = -.018 - v * .105, k = 1 - .35 * smooth(v, .55, 1); return [Math.sin(a) * .084 * k, y, Math.cos(a) * (.1 + .012 * Math.sin(v * 3)) * k + .008, u * .5, v * .2, [.62, .68, .6].map(c => c * (1 - .7 * Math.exp(-(a * a) / .12 - ((v - .55) / .22) ** 2)))]; }));
      b.add(mats.cloth, grid(30, 10, (u, v) => { const a = u * Math.PI * 2, th = v * 1.35; return [Math.sin(a) * Math.sin(th) * .089, .034 + Math.cos(th) * .1, Math.cos(a) * Math.sin(th) * .106 - .004, u, v * .4, [.2, .36, .33]]; }));
      for (const s of [-1, 1]) { b.rod(black, V(s * .031, .016, .07), V(s * .028, .012, .145), .021, .024, 18); const l = new THREE.CircleGeometry(.02, 20); l.translate(s * .028, .012, .1462); b.add(glow, l); } b.rod(black, V(-.085, .02, .03), V(.085, .02, .03), .008);
      const m = new THREE.CylinderGeometry(.034, .034, .008, 24); m.rotateX(Math.PI / 2 - .3); m.translate(0, .078, .1); b.add(steel, m);
    });
  },
  // camisola e cabelo até o chão: não dá para saber qual é o lado da frente
  velha(b) {
    gown(b, [[.02, .34, .32], [.5, .25, .24], [.95, .18, .17], [1.2, .2, .15], [1.36, .18, .12], [1.43, .06, .06]], [.92, .88, .76], { folds: .14, n: 11, hem: .07, stain: (a, y) => .5 * Math.exp(-(((y - .25) / .25) ** 2)) });
    for (const s of [-1, 1]) ball(b, mats.skin, s * .17, 1.325, 0, .04, [.8, .78, .72]), arm(b, [V(s * .17, 1.33, 0), V(s * .24, 1.05, .1), V(s * .2, .86, .22), V(s * .13, .98, .4), V(s * .1, 1.08, .52)], [.036, .028, .026, .022, .014], SK(.86, .84, .78), s, V(-s * .1, .5, 1), .8, .1);
    at(b, 0, 1.55, .1, .22, 0, .16, 1.04, () => head(b, { open: .9, eyes: true, bald: true, seed: 34 }));
    const R = rng(55); for (let i = 0; i < 250; i++) { const a = R(-Math.PI, Math.PI), fr = Math.abs(a) < .8, L = R(.55, 1.25), w = R(.004, .012), y0 = 1.63 + R(-.03, .05), gap = a > -.42 && a < .52 && R() < .86; if (gap) continue; b.add(mats.dark, grid(1, 9, (u, v) => { const k = Math.sin(Math.min(1, v * 4) * 1.57), out = .085 + .035 * k + v * (fr ? .05 : .09), t = 1 - v * v * .8; return [Math.sin(a) * out + Math.sin(v * 8 + i) * .008 + (u - .5) * w * t * Math.cos(a), y0 + .06 * (1 - k) - v * L, Math.cos(a) * out * 1.05 + .1 - (u - .5) * w * t * Math.sin(a), u, v]; })); }
    b.add(mats.dark, grid(28, 10, (u, v) => { const a = u * Math.PI * 2, th = v * 1.6; return [Math.sin(a) * Math.sin(th) * .1, 1.6 + Math.cos(th) * .12, Math.cos(a) * Math.sin(th) * .115 + .08, u, v]; }));
  },
};
// só a cabeça, para o bote
export const rosto = {
  doutor(b, o) {
    head(b, { open: o, bald: true, seed: 21 });
    b.add(mats.cloth, grid(30, 10, (u, v) => { const a = u * Math.PI * 2, th = v * 1.35; return [Math.sin(a) * Math.sin(th) * .089, .034 + Math.cos(th) * .1, Math.cos(a) * Math.sin(th) * .106 - .004, u, v * .4, [.2, .36, .33]]; }));
    b.add(mats.cloth, grid(24, 8, (u, v) => { const a = (u - .5) * 2.2, y = -.125 - .045 * o - v * .05; return [Math.sin(a) * .07 * (1 - .2 * v), y, Math.cos(a) * .09 * (1 - .2 * v) + .01, u * .5, v * .2, [.5 - .3 * v, .2, .17]]; }));
    for (const s of [-1, 1]) { b.rod(black, V(s * .031, .016, .07), V(s * .028, .012, .135), .021, .024, 18); const l = new THREE.CircleGeometry(.02, 20); l.translate(s * .028, .012, .1362); b.add(glow, l); } b.rod(black, V(-.085, .02, .03), V(.085, .02, .03), .008);
  },
  velha(b, o) {
    head(b, { open: o, eyes: true, bald: true, seed: 34 });
    const R = rng(55); for (let i = 0; i < 130; i++) { const a = R(-Math.PI, Math.PI), fr = Math.abs(a) < .8, L = R(.3, .55), w = R(.003, .008), y0 = .09 + R(-.03, .03), gap = a > -.5 && a < .6 && R() < .9; if (gap) continue; b.add(mats.dark, grid(1, 7, (u, v) => { const k = Math.sin(Math.min(1, v * 4) * 1.57), out = .082 + .02 * k + v * (fr ? .02 : .05), t = 1 - v * v * .8; return [Math.sin(a) * out + Math.sin(v * 8 + i) * .006 + (u - .5) * w * t * Math.cos(a), y0 + .04 * (1 - k) - v * L, Math.cos(a) * out * 1.08 - (u - .5) * w * t * Math.sin(a), u, v]; })); }
    b.add(mats.dark, grid(28, 10, (u, v) => { const a = u * Math.PI * 2, th = v * 1.35; return [Math.sin(a) * Math.sin(th) * .087, .02 + Math.cos(th) * .115, Math.cos(a) * Math.sin(th) * .1 - .012, u, v]; }));
  },
};
const cache = {};
export class Stage { // figuras que aparecem num instante
  constructor(scene) { this.g = {}; for (const k in MODELS) { const b = new Builder(); MODELS[k](b); const g = b.build(); g.visible = false; g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); scene.add(g); this.g[k] = g; } this.eye = { saltador: 1.52, doutor: 1.84, velha: 1.56 }; }
  hide() { for (const k in this.g) this.g[k].visible = false; }
}

// ===== Porteiro: grande, de uniforme, cabeça toda enfaixada. Este corre de verdade.
const part = fn => { const b = new Builder(); fn(b); return b.build(); }, NAVY = [.17, .2, .3];
export function wrapped(b, open = 1) { head(b, { open, bald: true, seed: 44 }); const bands = [[.085, .25, .02], [.06, -.2, .02], [.035, .15, .019], [.012, -.12, .019], [-.012, .1, .017]]; for (const [y0, tilt, w] of bands) b.add(mats.cloth, grid(44, 4, (u, v) => { const a = u * Math.PI * 2 + Math.PI, x = Math.sin(a), z = Math.cos(a), y = y0 + (v - .5) * w * 2 + x * tilt * .06, q = Math.sqrt(Math.max(.05, 1 - (y / .135) ** 2)), bl = .004 + Math.sin(v * Math.PI) * .003, s = Math.exp(-(((x - .4) / .2) ** 2) - ((y - .015) / .02) ** 2) * (z > 0 ? 1 : 0); return [x * (.082 + bl) * q, y, z * (.1 + bl) * q + .001, u * 1.2, v * .1, [1.02 - .8 * s, .98 - .92 * s, .86 - .82 * s]]; })); }
export class Porter {
  constructor(scene) {
    this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root); const B = this.b = new THREE.Group(); B.position.y = .98; this.root.add(B);
    B.add(part(b => {
      b.add(mats.cloth, limb([V(0, -.05, 0), V(0, .12, .02), V(0, .38, .03), V(0, .6, 0), V(0, .72, -.02)], [.2, .25, .28, .27, .12], 26, v => { const k = .75 + .25 * v; return NAVY.map(c => c * k); }, 24));
      for (let i = 0; i < 5; i++) { const g = new THREE.SphereGeometry(.014, 8, 6); g.translate(0, .1 + i * .11, .29 - i * .008); b.add(steel, g); } b.add(black, new THREE.TorusGeometry(.235, .028, 8, 30).rotateX(Math.PI / 2).translate(0, .0, .01)); for (let i = 0; i < 6; i++) b.rod(steel, V(.24, -.02, .08 + i * .012), V(.25 + i * .006, -.16, .06 + i * .02), .005);
    }));
    const h = this.head = part(b => wrapped(b, 1.05)); h.position.set(0, .84, .05); h.scale.setScalar(1.22); B.add(h);
    const seg = (r0, r1, L, col, mat = mats.cloth) => part(b => (ball(b, mat, 0, 0, 0, r0 * 1.02, col), b.add(mat, limb([V(0, 0, 0), V(0, -L / 2, .01), V(0, -L, 0)], [r0, (r0 + r1) / 2 * 1.05, r1], 12, col, 12))));
    this.L = [-1, 1].map(s => { const hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(s * .13, -.04, 0); hip.add(seg(.125, .09, .46, NAVY)); knee.position.y = -.45; knee.add(seg(.09, .07, .42, NAVY)); knee.add(part(b => { b.box(black, 0, -.44, .06, .13, .11, .32); })); hip.add(knee); B.add(hip); return { hip, knee, s }; });
    this.A = [-1, 1].map(s => { const sh = new THREE.Group(), el = new THREE.Group(); sh.position.set(s * .31, .6, 0); sh.add(seg(.1, .075, .36, NAVY)); el.position.y = -.35; el.add(seg(.07, .045, .32, [.8, .74, .66], mats.skin)); el.add(part(b => { at(b, 0, -.33, .0, 0, 0, 0, 1.35, () => hand(b, V(0, 0, 0), V(0, -1, .1), s, .4, .16)); })); sh.add(el); B.add(sh); return { sh, el, s }; });
    this.t = 0; this.path = null;
  }
  run(pts, speed, done) { this.path = pts; this.i = 0; this.speed = speed; this.done = done; this.root.visible = true; this.root.position.copy(pts[0]); }
  stop() { this.path = null; this.root.visible = false; }
  face(x, z) { const p = this.root.position; this.root.rotation.y = Math.atan2(x - p.x, z - p.z); }
  update(dt) {
    if (!this.root.visible) return; let g = 0;
    if (this.path) { g = 1; const p = this.root.position, q = this.path[this.i + 1], d = q.clone().sub(p), L = d.length(), st = this.speed * dt; if (L <= st) { p.copy(q); if (++this.i >= this.path.length - 1) { const f = this.done; this.path = null; f?.(); } } else { p.addScaledVector(d, st / L); const a = Math.atan2(d.x, d.z), r = this.root.rotation; r.y += Math.atan2(Math.sin(a - r.y), Math.cos(a - r.y)) * Math.min(1, dt * 9); } }
    this.t += dt * (g ? this.speed * 3.1 : 1.6); const w = this.t;
    for (const { hip, knee, s } of this.L) { const a = w + (s > 0 ? 0 : Math.PI); hip.rotation.x = g ? -Math.sin(a) * .85 - .1 : 0; knee.rotation.x = g ? Math.max(.1, Math.cos(a) * 1.15 + .35) : .04; }
    for (const { sh, el, s } of this.A) { const a = w + (s > 0 ? Math.PI : 0); sh.rotation.x = g ? -1.15 - Math.sin(a) * .35 : -.12 + Math.sin(w) * .04; sh.rotation.z = s * (g ? .22 : .14); el.rotation.x = g ? -.55 - Math.cos(a) * .2 : -.25; }
    this.b.position.y = .98 + (g ? Math.abs(Math.sin(w)) * .07 - .06 : Math.sin(w) * .012); this.b.rotation.x = g ? .3 : .06; this.b.rotation.z = g ? Math.sin(w) * .06 : 0; this.head.rotation.set(g ? -.25 : 0, 0, .14 + Math.sin(w * .5) * .1);
  }
}
export function porterFace() { const b = new Builder(); wrapped(b, 1.25); const G = b.build(false); G.visible = false; return G; }

// A enfermeira. Ela nunca é vista em movimento, então cada pose é uma escultura pronta.
import * as THREE from 'three';
import { Builder, V, std, smooth, rng, canvasTex } from './kit.js';

export const mats = {
  skin: std('skin', { vertexColors: true, roughness: .5, ns: .55 }),
  cloth: std('cloth', { vertexColors: true, roughness: .95, ns: .75, side: THREE.DoubleSide }),
  dark: new THREE.MeshStandardMaterial({ color: 0x120e0c, roughness: .82, side: THREE.DoubleSide }),
  wet: new THREE.MeshStandardMaterial({ color: 0x120404, roughness: .25 }),
  hole: new THREE.MeshBasicMaterial({ color: 0x050101 }),
  bone: new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: .4 }),
};

const sq = v => v * v;
export function grid(nu, nv, f) { // superfície paramétrica com cor
  const p = [], u = [], c = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const r = f(i / nu, j / nv); p.push(r[0], r[1], r[2]); u.push(r[3], r[4]); c.push(...(r[5] || [1, 1, 1])); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function limb(pts, rad, seg, col, nv = 18) {
  const cv = new THREE.CatmullRomCurve3(pts), fr = cv.computeFrenetFrames(nv), q = V();
  return grid(seg, nv, (u, v) => {
    const k = Math.round(v * nv), a = u * Math.PI * 2, x = v * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)), r = rad[i] + (rad[i + 1] - rad[i]) * smooth(x - i, 0, 1);
    cv.getPointAt(v, q); const N = fr.normals[k], B = fr.binormals[k], c = -Math.cos(a) * r, s = Math.sin(a) * r;
    return [q.x + N.x * c + B.x * s, q.y + N.y * c + B.y * s, q.z + N.z * c + B.z * s, u * .5, v * 1.2, typeof col === 'function' ? col(v) : col];
  });
}
const SK = [.86, .84, .8];

export function head(b, { open = .5, eyes = false, bald = false, cap = !eyes, seed = 5 } = {}) {
  const g3 = (x, y, z, cx, cy, cz, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (s * s));
  const pt = (x, y, z) => {
    const lo = smooth(-y, .1, 1), W = .078 * (1 - .36 * lo) * (1 + .05 * smooth(y, 0, .7)), jaw = open * .05 * smooth(-y, .42, .75);
    let r = 1, sh = 1;
    const nose = Math.exp(-sq(x / .13) - sq((y + .1) / .24)) * smooth(z, .5, .9); r += .2 * nose;
    const so = g3(x, y, z, .37, .13, .9, .3) + g3(x, y, z, -.37, .13, .9, .3); r -= .24 * so; sh -= .93 * Math.min(1, so * 1.25);
    r += .07 * (g3(x, y, z, .35, .4, .85, .2) + g3(x, y, z, -.35, .4, .85, .2)) + .09 * (g3(x, y, z, .62, -.08, .75, .2) + g3(x, y, z, -.62, -.08, .75, .2));
    const ch = g3(x, y, z, .55, -.42, .7, .3) + g3(x, y, z, -.55, -.42, .7, .3); r -= .13 * ch; sh -= .45 * ch;
    const my = -.58, mo = Math.exp(-sq(sq(x / (.27 + .05 * open)) + sq((y - my) / (.05 + .2 * open)))) * (z > 0 ? 1 : 0);
    r -= .42 * mo; sh *= 1 - .985 * Math.min(1, mo * 2.4);
    const crack = Math.exp(-sq(sq(x / (.44 + .05 * open)) + sq((y - my) / (.1 + .24 * open)))) * (z > 0 ? 1 : 0); sh *= 1 - .45 * crack;
    sh *= 1 - .25 * smooth(y, .5, .9);
    return [x * W * r, y * .118 * r - jaw, z * .096 * r + .006 * lo, sh];
  };
  b.add(mats.skin, grid(80, 64, (u, v) => {
    const th = v * Math.PI, ph = u * Math.PI * 2 + Math.PI, y = Math.cos(th), s = Math.sin(th), q = pt(Math.sin(ph) * s, y, Math.cos(ph) * s), k = Math.max(.02, q[3]);
    return [q[0], q[1], q[2], u * 1.3, v * .9, [SK[0] * k, SK[1] * k * (.94 + .06 * k), SK[2] * k * (.9 + .1 * k)]];
  }));
  { const t = new THREE.SphereGeometry(1, 14, 12); t.scale(.0165 + .004 * open, .012 + .036 * open, .01); t.translate(0, -.058 - .034 * open, .063); b.add(mats.hole, t); }
  // dentes
  const R = rng(seed);
  for (const [n, y, up] of [[11, -.035 - .012 * (1 - open), -1], [10, -.076 - .05 * open, 1]]) for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - .5) * 1.5, h = R(.007, .014), t = new THREE.ConeGeometry(.0034, h, 5, 1); if (up < 0) t.rotateX(Math.PI);
    t.rotateZ(R(-.25, .25)); t.translate(Math.sin(a) * .024, y + up * h * .3, .058 + Math.cos(a) * .017); b.add(mats.bone, t);
  }
  if (eyes) for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.0172, 20, 16); e.rotateX(Math.PI / 2); e.translate(s * .0285, .015, .0635); b.add(mats.eye, e); }
  else if (!bald) { // faixa sobre os olhos, com sangue onde eles estariam
    for (const [y0, tilt, w] of [[.016, .1, .017], [.004, -.12, .013], [.027, -.05, .012]]) b.add(mats.cloth, grid(56, 5, (u, v) => {
      const a = u * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), y = y0 + (v - .5) * w * 2 + x * tilt * .03 + Math.sin(a * 5 + y0 * 90) * .0012, bul = Math.sin(v * Math.PI) * .003;
      const d = Math.exp(-(((Math.abs(x) - .36) / .2) ** 2) - ((y - .008) / .016) ** 2) * (z > 0 ? 1 : 0), dr = Math.exp(-(((Math.abs(x) - .4) / .1) ** 2)) * (z > 0 && y < .012 ? .8 : 0), k = Math.max(d, dr);
      return [x * (.0815 + bul), y, z * (.0965 + bul) + .001, u * 1.2, v * .08, [1.15 * (1 - k * .82), 1.12 * (1 - k * .97), 1.02 * (1 - k * .97)]];
    }));
  }
  if (bald) return;
  // cabelo
  b.add(mats.dark, grid(36, 18, (u, v) => { const th = v * 2.05, a = u * Math.PI * 2, y = Math.cos(th), s = Math.sin(th), z = -Math.cos(a) * s, x = Math.sin(a) * s, f = z > .2 && y < .62 + .1 * Math.sin(x * 9) ? .8 : 1.1; return [x * .078 * f, y * .118 * f + .002, z * .096 * f - .002, u, v]; }));
  for (let i = 0; i < 112; i++) {
    const a = i < 12 ? R(-.75, .75) : R(-2.2, 2.2) + Math.PI, x = Math.sin(a), z = Math.cos(a), front = z > -.1, L = i < 12 ? R(.1, .3) : R(.22, .5) * (front ? .85 : 1), w = i < 12 ? R(.0012, .003) : R(.003, .009), out = R(.95, 1.12), dx = R(-.02, .02), dz = R(-.015, .03), y0 = i < 12 ? R(.06, .08) : R(.02, .085);
    b.add(mats.dark, grid(1, 7, (u, v) => { const k = Math.sin(Math.min(1, v * 3) * 1.57), t = 1 - v * v * .85; return [x * .079 * out * (.75 + .25 * k) + dx * v * 2 + Math.sin(v * 9 + i) * .003 + (u - .5) * w * t * z, y0 - v * L, z * .096 * out * (.75 + .25 * k) + dz * v * 2 - (u - .5) * w * t * x + .004, u, v]; }));
  }
  if (cap) // touca
  b.add(mats.cloth, grid(26, 5, (u, v) => { const a = (u - .5) * 3.5, h = v * (.03 + .008 * Math.cos(a * 2)), f = 1 + v * .16; return [Math.sin(a) * .082 * f, .078 + h - .012 * Math.cos(a), Math.cos(a) * .082 * f - .008, u * .5, v * .1, [1.15, 1.13, 1.05]]; }));
}

export function hand(b, w, dir, side, curl, spread) {
  const D = dir.clone().normalize(), S = V(side, 0, 0).addScaledVector(D, -D.x * side).normalize(), P = V().crossVectors(D, S).multiplyScalar(side), o = (l, s, p) => w.clone().addScaledVector(D, l).addScaledVector(S, s).addScaledVector(P, p);
  b.add(mats.skin, limb([o(-.02, 0, 0), o(.03, 0, 0), o(.085, 0, .003)], [.017, .03, .031], 8, SK, 6));
  for (let i = 0; i < 5; i++) {
    const th = i === 4, s = th ? -.03 : (i - 1.5) * .0155, L = th ? .1 : [.135, .155, .15, .12][i], a = th ? -.7 : (i - 1.5) * spread, c = curl * (1 + i * .08), l0 = th ? .02 : .08, p = [o(l0, s, 0)];
    let ang = 0, l = l0, h = 0, sd = s; for (let j = 0; j < 3; j++) { ang += c * (.45 + j * .3); l += Math.cos(ang) * L / 3; h += Math.sin(ang) * L / 3; sd += a * L / 3; p.push(o(l, sd, h)); }
    b.add(mats.skin, limb(p, [.0085, .0085, .0072, .0066, .0022], 6, v => { const k = v > .86 ? .12 : .9 - .4 * v; return [SK[0] * k, SK[1] * k, SK[2] * k]; }, 9));
  }
}

const spineAt = (P, y) => { const t = smooth(y, .8, 1.62); return [P.lean[0] * t, P.lean[1] * t * t]; };
function body(P) {
  const b = new Builder(), R = rng(11), rag = Array.from({ length: 41 }, () => R(-.05, .05)); rag[40] = rag[0];
  const prof = [[.4, .26, .24], [.75, .215, .19], [1.0, .145, .115], [1.1, .125, .098], [1.3, .158, .118], [1.44, .178, .1], [1.53, .15, .08], [1.58, .06, .058]];
  const rad = y => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1][0]) i++; const a = prof[i], c = prof[i + 1], t = smooth(y, a[0], c[0]); return [a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
  const surf = (a, y, k) => { const [rx, rz] = rad(y), f = smooth(1.05 - y, 0, .5), w = 1 + f * (.085 * Math.sin(a * 9 + y * 2) + .05 * Math.sin(a * 5 - y * 3 + 1)) + .02 * Math.sin(a * 3 + y * 16) * smooth(y, .9, 1.2), [ox, oz] = spineAt(P, y); return [Math.sin(a) * rx * w * k + ox, y - (P.drop || 0) * smooth(y, .6, 1.6), Math.cos(a) * rz * w * k + oz]; };
  b.add(mats.cloth, grid(40, 34, (u, v) => { const a = u * Math.PI * 2 + Math.PI, y = v < .03 ? .42 + rag[Math.round(u * 40)] : .42 + v * 1.16, s = surf(a, y, 1), k = .42 + .3 * smooth(y, .4, 1.3); return [...s, u * 1.6, y, [k * .72, k * .86, k * .88]]; }));
  b.add(mats.cloth, grid(22, 24, (u, v) => { const y = .55 + v * .5, a = (u - .5) * 2.1 * (1 - .18 * v), s = surf(a, y, 1.05), st = Math.exp(-(((a - .2) / .5) ** 2) - ((y - .8) / .16) ** 2); return [...s, u * .7, y, [1 - .78 * st, .97 - .92 * st, .9 - .86 * st]]; }));
  b.add(mats.cloth, grid(12, 14, (u, v) => { const y = 1.05 + v * .36, a = (u - .5) * 1.5, s = surf(a, y, 1.06), st = Math.exp(-sq((y - 1.24 - .05 * Math.sin(a * 5)) / .1) - sq((a + .15) / .42)) * .9 + .35 * Math.exp(-sq((y - 1.38) / .04) - sq((a - .4) / .12)); return [...s, u * .4, y, [1 - .74 * st, .97 - .88 * st, .9 - .83 * st]]; }));
  b.add(mats.cloth, grid(36, 3, (u, v) => { const y = 1.03 + v * .055, s = surf(u * Math.PI * 2 + Math.PI, y, 1.09); return [...s, u, y, [.9, .88, .8]]; }));
  for (const s of [-1, 1]) b.add(mats.cloth, grid(2, 10, (u, v) => { const y = 1.4 + v * .15, q = surf(s * (.62 + (u - .5) * .22), y, 1.07 + v * .05); return [...q, u * .1, v * .2, [.88, .85, .78]]; }));
  for (const s of [-1, 1]) {
    b.add(mats.skin, limb([V(s * .085, .62, 0), V(s * .08, .3, .015), V(s * .075, .06, -.01)], [.05, .042, .027], 9, SK));
    b.add(mats.skin, limb([V(s * .075, .035, -.05), V(s * .08, .035, .03), V(s * .088, .016, .15)], [.026, .034, .02], 9, v => { const k = .75 - .45 * v; return [k, k * .93, k * .85]; }, 8));
    const A = s < 0 ? P.L : P.R, [ox, oz] = spineAt(P, 1.5), sh = V(s * .165 + ox, 1.475 - (P.drop || 0) + (s < 0 ? P.tilt || 0 : -(P.tilt || 0)), oz), el = sh.clone().add(V(A[0] * s, A[1], A[2])), wr = el.clone().add(V(A[3] * s, A[4], A[5]));
    b.add(mats.skin, limb([sh, sh.clone().lerp(el, .5), el, el.clone().lerp(wr, .5), wr], [.044, .036, .034, .031, .019], 9, v => { const k = .95 - .25 * v; return [SK[0] * k, SK[1] * k, SK[2] * k]; }, 20));
    b.add(mats.cloth, limb([sh.clone().add(V(-s * .04, .02, 0)), sh, sh.clone().lerp(el, .28), sh.clone().lerp(el, .5)], [.05, .068, .066, .062], 14, [.45, .53, .55], 10));
    hand(b, wr, A[6] ? V(A[6][0] * s, A[6][1], A[6][2]) : wr.clone().sub(el), s, A[7] ?? .35, A[8] ?? .16);
  }
  const [nx, nz] = spineAt(P, 1.6), n0 = V(nx, 1.53 - (P.drop || 0), nz), n1 = n0.clone().add(V(P.h[2] * -.06, .13, .03 + P.h[0] * .06));
  b.add(mats.skin, limb([n0.clone().add(V(0, -.04, -.01)), n0.clone().lerp(n1, .5), n1], [.052, .036, .037], 10, [.74, .71, .66], 8));
  const keep = b.m.clone(); b.m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(P.h[0], P.h[1], P.h[2])).setPosition(n1.x, n1.y, n1.z).multiply(new THREE.Matrix4().makeTranslation(0, .085, .022));
  head(b, { open: P.open }); b.m = keep;
  return b.geos();
}

// braço: cotovelo (x,y,z), punho (x,y,z), direção da mão, curvatura e abertura dos dedos
const POSES = [
  { lean: [0, .03], h: [.32, 0, .1], open: .25, L: [.05, -.33, .01, .0, -.33, .07], R: [.05, -.33, .01, .01, -.33, .06] },
  { lean: [.03, .02], tilt: .03, h: [.1, .1, .85], open: .55, L: [.06, -.32, -.03, .03, -.33, .05], R: [.09, -.3, .05, -.02, -.2, .26, [0, -.8, .5], .7] },
  { lean: [-.02, .1], h: [-.05, 0, -.35], open: .8, L: [.05, -.32, .02, .02, -.32, .08], R: [.02, -.14, .3, -.03, .03, .34, [0, .05, 1], .22, .26] },
  { lean: [0, .3], drop: .1, h: [-.28, 0, .12], open: 1, L: [.12, -.08, .3, -.05, .08, .33, [-.1, .1, 1], .3, .3], R: [.12, -.1, .29, -.04, .1, .33, [-.1, .2, 1], .3, .3] },
  { lean: [0, .06], h: [.3, 0, 0], open: .4, L: [.14, -.2, .22, -.2, .26, .02, [-.35, .9, -.1], .25, .1], R: [.14, -.2, .22, -.2, .26, .02, [-.35, .9, -.1], .25, .1] },
];
let cache;
export function poses() { return cache ||= POSES.map(body); }
export class Figure {
  constructor(scene) { this.g = new THREE.Group(); this.meshes = poses()[0].map(([mat, geo]) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; this.g.add(m); return m; }); this.g.visible = false; scene.add(this.g); this.pose(0); }
  pose(i) { this.p = i; poses()[i].forEach(([, geo], k) => { this.meshes[k].geometry = geo; }); }
  put(x, z, tx, tz) { this.g.position.set(x, 0, z); this.g.rotation.y = Math.atan2(tx - x, tz - z); this.g.visible = true; }
  get pos() { return this.g.position; }
}
// rosto do susto: os olhos, abertos
export function face(bald) {
  if (bald) { const b = new Builder(); head(b, { open: 1.22, bald: true, seed: 8 }); const G = b.build(false); G.visible = false; return G; }
  mats.eye = new THREE.MeshStandardMaterial({ roughness: .12, map: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8c1c12'; const R = rng(9);
    for (let i = 0; i < 46; i++) { let x = R(0, w), y = R(70, h); g.lineWidth = R(.6, 2.2); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += R(-12, 12); y -= R(2, 12); g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = '#7d8a86'; g.fillRect(0, 0, w, 30); g.fillStyle = '#20302e'; g.fillRect(0, 27, w, 5); g.fillStyle = '#000'; g.fillRect(0, 0, w, 11);
  }) });
  const b = new Builder(); head(b, { open: 1.25, eyes: true }); const G = b.build(false); G.visible = false; return G;
}

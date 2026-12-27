// Mãos do jogador: a direita segura a lanterna, a esquerda abre e fecha.
import * as THREE from 'three';
import { V, Builder, Mat } from './kit.js';
import { limb, grid } from './nurse.js';
import { M } from './world.js';
const skin = new Mat({ color: 0xc08f74, roughness: .62, vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a1710, emissiveIntensity: .5 });
const scrub = new Mat({ color: 0x3f6f6c, roughness: .95, side: THREE.DoubleSide, vertexColors: true, emissive: 0x0a1514, emissiveIntensity: .6 });
const nail = new Mat({ color: 0xd8a48e, roughness: .45, emissive: 0x2a1710, emissiveIntensity: .5 });
const shade = (v, p = 0) => { const j = Math.exp(-(((v - .36) / .05) ** 2)) + Math.exp(-(((v - .68) / .05) ** 2)), k = 1 - .1 * j - .12 * p; return [k + .06 * v, k * (1 - .1 * v), k * (1 - .12 * v)]; };
const FR = [.0094, .0096, .0088, .0091, .008, .0082, .0074, .0062, .0012];
function finger(b, pts, k = 1) {
  b.add(skin, limb(pts, FR.map(r => r * k), 10, v => shade(v), 26)); const n = pts.length, e = pts[n - 1], d = e.clone().sub(pts[n - 2]).normalize(), m = pts[n - 2].clone().sub(pts[n - 3]).normalize();
  const up = m.clone().sub(d).normalize().negate(); if (up.lengthSq() < .5) up.set(0, 1, 0); up.addScaledVector(d, -up.dot(d)).normalize(); const out = pts[n - 2].clone().sub(pts[0]).cross(d).lengthSq() > 0 ? up.negate() : up;
  const g = new THREE.SphereGeometry(1, 10, 8); g.scale(.0047 * k, .0012, .0058 * k); g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(out, d).normalize(), out, d).setPosition(e.clone().addScaledVector(d, -.0125 * k).addScaledVector(out, .0056 * k))); b.add(nail, g);
}
function sleeve(b, a, c) { const m = a.clone().lerp(c, .3); b.add(skin, limb([a.clone().lerp(c, -.12), a, m], [.0215, .0235, .029], 14, [.98, .95, .93], 10)); b.add(scrub, limb([a.clone().lerp(c, .2), a.clone().lerp(c, .28), a.clone().lerp(c, .6), c], [.034, .043, .047, .055], 18, v => { const q = v < .12 ? .7 : .82 + .18 * Math.sin(v * 46) * (1 - v); return [q, q, q]; }, 34)); }
// aberta ou fechada, palma para baixo, dedos para a frente
export function openHand(s, curl, spread = .06) {
  const b = new Builder();
  b.add(skin, grid(22, 14, (u, v) => { const a = u * Math.PI * 2, z = .022 - v * .112, t = Math.min(1, v * 1.5), w = (.0245 + .0165 * t) * (v > .93 ? 1 - (v - .93) * 3 : 1), h = (.018 - .005 * v) * (v > .93 ? 1 - (v - .93) * 6 : 1), c = Math.cos(a), q = Math.sin(a), sq = (x, p) => Math.sign(x) * Math.abs(x) ** p; let x = sq(c, .75) * w, y = sq(q, .85) * h; if (q < 0) { const th = Math.exp(-(((x * -s - .02) / .016) ** 2) - (((v - .38) / .26) ** 2)); y -= th * .011; } if (q > 0) y += .0022 * Math.cos(x / .0205 * Math.PI * 2 + Math.PI * .5) * Math.max(0, v - .75) * 4; const k = q < 0 ? .95 : 1; return [x, y, z, u, v, [k, k * .93, k * .89]]; }));
  [.07, .079, .073, .057].forEach((L, i) => { const x0 = -s * (.0305 - i * .0203), sp = -s * (1.5 - i) * spread, y0 = .0015 - (i === 3 ? .002 : 0), z0 = -.082 + Math.abs(i - 1.2) * .003, p = [V(x0, y0, z0 + .016), V(x0, y0, z0)]; let a = 0, x = x0, y = y0, z = z0; [[.44, .75], [.31, 1.1], [.25, .75]].forEach(([l, k]) => { a += curl * k * (1 + i * .06); const q = L * l; x += Math.sin(sp) * q * Math.cos(a); y -= Math.sin(a) * q; z -= Math.cos(a) * q; p.push(V(x, y, z)); }); finger(b, p, i === 3 ? .88 : 1); });
  const g = Math.min(1, curl), T = [V(-s * .016, -.01, .004), V(-s * .033, -.013, -.018), V(-s * (.052 - g * .012), -.018 - g * .012, -.043), V(-s * (.063 - g * .035), -.02 - g * .019, -.066 + g * .002), V(-s * (.069 - g * .058), -.021 - g * .021, -.086 + g * .012)]; finger(b, T, 1.16);
  sleeve(b, V(0, 0, .018), V(0, -.012, .25)); return b.build(false);
}
// punho fechado em volta da lanterna; o tubo passa pelo eixo Z
export function gripHand(s) {
  const b = new Builder(), P = (deg, R, z) => { const a = deg * Math.PI / 180; return V(s * Math.cos(a) * R, Math.sin(a) * R, z); };
  b.add(skin, grid(24, 16, (u, v) => { const a = u * Math.PI * 2, e = v * Math.PI, r = Math.sin(e) ** .7, x = .0335 + Math.cos(a) * r * .0165, y = .006 + Math.sin(a) * r * .036, z = .068 - (1 - Math.cos(e)) / 2 * .128; return [s * (x - (Math.abs(y - .006) / .036) ** 2 * .006), y, z, u, v, [1, .93, .89]]; }));
  for (let i = 0; i < 4; i++) { const z = -.044 + i * .0205, k = i === 3 ? .9 : 1, w = i * .004; finger(b, [P(40, .034, z + .004), P(8, .0355, z), P(-34, .0325, z - .001), P(-84, .0285, z - .001), P(-128, .0275, z + w * .3), P(-172, .0268, z + w * .4), P(-208, .0262, z + w * .5)], k); }
  finger(b, [V(s * .03, .02, .034), V(s * .022, .0335, .012), V(s * .008, .0335, -.014), V(-s * .006, .03, -.036), V(-s * .011, .027, -.056)], 1.14);
  sleeve(b, V(s * .031, .002, .06), V(s * .04, -.055, .29)); return b.build(false);
}
export function flashlight() {
  const b = new Builder(), c = (m, r0, r1, z0, z1, n = 20) => b.rod(m, V(0, 0, z0), V(0, 0, z1), r0, r1, n);
  c(M.black, .0172, .0172, .085, -.075); c(M.black, .0185, .0185, .092, .08); for (let i = 0; i < 6; i++) c(M.steel, .0179, .0179, .062 - i * .004, .0605 - i * .004); c(M.black, .0172, .029, -.075, -.1); c(M.black, .029, .031, -.1, -.128, 26); c(M.steel, .0318, .0318, -.124, -.1295, 26);
  const g = b.build(false), l = new THREE.CircleGeometry(.0275, 26); l.rotateY(Math.PI); l.translate(0, 0, -.1298); const lens = new THREE.Mesh(l, new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(lens); g.lens = lens; return g;
}

// Telefone de disco e mesas para se esconder.
import * as THREE from 'three';
import { V, Builder, Mat, canvasTex } from './kit.js';
const HP = Math.PI / 2, baq = new Mat({ color: 0x17100f, roughness: .16 }), baq2 = new Mat({ color: 0x0b0808, roughness: .5 }), cromo = new Mat({ color: 0xa6aaa6, roughness: .16, metalness: .6 }), creme = new Mat({ color: 0xb8ac8c, roughness: .35 });
const nums = canvasTex(256, 256, (g, w) => { g.fillStyle = '#c4b996'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#1b1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 30px Rokkitt, Georgia, serif'; for (let i = 0; i < 10; i++) { const a = -1.15 - i * .52; g.fillText((i + 1) % 10, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } g.strokeStyle = '#6b5a3c55'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + i % 3; g.beginPath(); g.arc(128 + i * 3, 126, 30 + i * 12, i, i + .7); g.stroke(); } });
const numM = new Mat({ map: nums, roughness: .5 });
const rot = (g, f) => { const m = new THREE.Matrix4(); f(m); return g.applyMatrix4(m); };
function disco(b, x, y, z, rx, ry = 0) { // disco de dez furos, inclinado
  const M4 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z), put = (m, g) => b.add(m, g.applyMatrix4(M4));
  put(cromo, new THREE.TorusGeometry(.049, .003, 8, 40)); put(numM, new THREE.CircleGeometry(.048, 36).translate(0, 0, .001));
  const s = new THREE.Shape(); s.absarc(0, 0, .0455, 0, 7, false); for (let i = 0; i < 10; i++) { const a = 1.15 + i * .52, h = new THREE.Path(); h.absarc(Math.cos(a) * .0345, Math.sin(a) * .0345, .0074, 0, 7, true); s.holes.push(h); } put(baq, new THREE.ExtrudeGeometry(s, { depth: .0022, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0006, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, .0035));
  put(creme, new THREE.CylinderGeometry(.017, .018, .004, 24).rotateX(HP).translate(0, 0, .0075)); put(cromo, new THREE.TorusGeometry(.0178, .0012, 6, 28).translate(0, 0, .0085)); put(cromo, new THREE.BoxGeometry(.004, .017, .006).rotateZ(.9).translate(.036, -.028, .008));
}
const mola = (p0, p1, n, r, fr, cai) => { const c = new (class extends THREE.Curve { getPoint(t, o = V()) { const a = t * n * 6.283, d = Math.min(1, Math.min(t, 1 - t) * 14); return o.copy(p0).lerp(p1, t).add(V(Math.cos(a) * r * d, Math.sin(a) * r * d * .7 - Math.sin(t * Math.PI) * cai, Math.sin(a) * r * d)); } })(); return new THREE.TubeGeometry(c, n * 12, fr, 5); };
export function foneBase(b) { // de mesa; o disco olha para +z
  const p = new THREE.Shape(); [[-.082, .004], [.092, .004], [.1, .012], [.098, .026], [.062, .058], [.034, .086], [.014, .094], [-.04, .094], [-.06, .084], [-.08, .03]].forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(p, { depth: .17, bevelEnabled: true, bevelSize: .007, bevelThickness: .009, bevelSegments: 4 }); g.translate(0, 0, -.085); g.rotateY(-HP); b.add(baq, g);
  disco(b, 0, .055, .078, -.86);
  for (const s of [-1, 1]) { b.rod(baq, V(s * .058, .092, -.014), V(s * .058, .106, -.014), .017, .014, 14); for (const q of [-1, 1]) b.rod(cromo, V(s * .058, .1, -.014 + q * .02), V(s * .058, .128, -.014 + q * .027), .0042, .0032, 8); for (const q of [-1, 1]) b.rod(baq2, V(s * .07, -.002, q * .06), V(s * .07, .006, q * .06), .009, .009, 10); }
  b.add(baq2, mola(V(.075, .012, -.07), V(.33, -.02, .05), 30, .0072, .0021, .035));
}
export function foneParede(b) { // olha para +x
  b.at(0, 0, 0, HP, () => { const s = new THREE.Shape(), w = .085, h = .125, r = .022; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); b.add(baq, new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 4 }).translate(0, 0, -.05)); disco(b, 0, -.035, .008, 0); for (const q of [-1, 1]) b.rod(cromo, V(q * .03, .085, 0), V(q * .03, .085, .045), .0045, .0045, 8); b.box(creme, 0, .05, .006, .06, .018, .003); b.add(baq2, mola(V(-.05, -.13, -.02), V(-.02, -.42, .04), 26, .0075, .0021, -.02)); });
}
export function monofone(b) { // eixo x, bocal para baixo
  const c = new THREE.CatmullRomCurve3([V(-.092, .008, 0), V(-.072, .03, 0), V(-.035, .042, 0), V(.035, .042, 0), V(.072, .03, 0), V(.092, .008, 0)]), g = new THREE.TubeGeometry(c, 40, .0135, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) * 1.25); g.computeVertexNormals(); b.add(baq, g);
  for (const s of [-1, 1]) { b.add(baq, rot(new THREE.CylinderGeometry(.0215, .0305, .024, 26), m => m.makeRotationZ(s * .2).setPosition(s * .096, .002, 0))); b.add(baq, rot(new THREE.CylinderGeometry(.0305, .029, .008, 26), m => m.makeRotationZ(s * .2).setPosition(s * .099, -.0135, 0))); b.add(baq2, rot(new THREE.CircleGeometry(.024, 22).rotateX(HP), m => m.makeRotationZ(s * .2).setPosition(s * .1, -.018, 0))); }
}
// mesa com toalha curta: dá para ver os pés de quem chega
export function mesa(b, M, grid, { x, z, ry = 0, w = 1.35, d = .72 }) {
  b.at(x, 0, z, ry, () => { b.box(M.metal, 0, .78, 0, w, .035, d, .8); for (const s of [-1, 1]) for (const q of [-1, 1]) b.rod(M.metal, V(s * (w / 2 - .05), 0, q * (d / 2 - .05)), V(s * (w / 2 - .05), .77, q * (d / 2 - .05)), .02); b.box(M.cloth, 0, .802, 0, w + .02, .012, d + .02, .8);
    const saia = (ax, az, bx, bz, h, k) => b.add(M.cloth, grid(26, 5, (u, v) => { const n = Math.sin(u * 23 + k) * .014 * v, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); return [ax + dx * u - dz / L * n, .806 - v * h * (1 + .16 * Math.sin(u * 9 + k * 3)), az + dz * u + dx / L * n, u * L, v * h]; }));
    const a = w / 2 + .012, c = d / 2 + .012; saia(-a, c, a, c, .2, 1); saia(a, -c, -a, -c, .6, 2); saia(a, c, a, -c, .46, 3); saia(-a, -c, -a, c, .5, 4); });
}

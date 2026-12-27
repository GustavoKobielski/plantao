// Corpos com esqueleto. Malha humana base: MakeHuman (CC0), esculpida em build/bichos.py
import * as THREE from 'three';
import { V, Mat, QUEST, tex, canvasTex, rng } from './kit.js';
import { get } from './load.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
export const BICHOS = ['odete', 'leito', 'porteiro', 'olavo', 'velha', 'cobaia'];
const poros = canvasTex(256, 256, (g, w, h) => { const R = rng(5), im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const k = 128 + R(-26, 26); im.data.set([k, 128 + R(-26, 26), 236, 255], i * 4); } g.putImageData(im, 0, 0); g.globalAlpha = .5; for (let i = 0; i < 500; i++) { const x = R(0, w), y = R(0, h), r = R(1, 3); g.fillStyle = R() < .5 ? '#7070ff' : '#9090ff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); poros.wrapS = poros.wrapT = THREE.RepeatWrapping; poros.repeat.set(26, 26);
const manchas = canvasTex(512, 512, (g, w, h) => { const R = rng(21); g.fillStyle = '#e6dcd2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = R(0, w), y = R(0, h), r = R(6, 46), q = g.createRadialGradient(x, y, 0, x, y, r), c = R() < .5 ? '150,104,92' : R() < .5 ? '120,118,130' : '196,176,150'; q.addColorStop(0, `rgba(${c},${R(.08, .3)})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(70,40,34,${R(.05, .32)})`; g.beginPath(); g.arc(R(0, w), R(0, h), R(.4, 1.5), 0, 7); g.fill(); } for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(86,60,80,${R(.12, .35)})`; g.lineWidth = R(.5, 1.6); let x = R(0, w), y = R(0, h), a = R(0, 7); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += R(-.7, .7); x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); } g.stroke(); } }); manchas.wrapS = manchas.wrapT = THREE.RepeatWrapping; manchas.repeat.set(3, 3);
const trama = canvasTex(128, 128, (g, w, h) => { const im = g.createImageData(w, h), R = rng(8); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.sin(x * Math.PI / 2) * 60 * ((y >> 1) & 1 ? 1 : .4), b = Math.sin(y * Math.PI / 2) * 60 * ((x >> 1) & 1 ? 1 : .4); im.data.set([128 + a + R(-20, 20), 128 + b + R(-20, 20), 220, 255], (y * w + x) * 4); } g.putImageData(im, 0, 0); }); trama.wrapS = trama.wrapT = THREE.RepeatWrapping; trama.repeat.set(88, 88);
const fios = canvasTex(64, 256, (g, w, h) => { const R = rng(12); g.clearRect(0, 0, w, h); for (let i = 0; i < 17; i++) { const x0 = R(2, w - 2), L = R(.6, 1.05) * h, c = Math.round(R(150, 255)); g.strokeStyle = `rgb(${c},${c},${c})`; g.lineWidth = R(1.6, 4); g.beginPath(); g.moveTo(x0, h); g.bezierCurveTo(x0 + R(-7, 7), h * .66, x0 + R(-9, 9), h * .33, x0 + R(-9, 9), h - L); g.stroke(); } g.fillStyle = '#ddd'; g.fillRect(0, h - 5, w, 5); });
const olho = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c9bfa6'; g.fillRect(0, 0, w, h); const R = rng(3); g.strokeStyle = '#7c1b12'; for (let i = 0; i < 70; i++) { let a = R(0, 7), r = R(34, 60); g.lineWidth = R(.4, 1.6); g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); for (let k = 0; k < 5; k++) { a += R(-.14, .14); r += R(5, 14); g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.stroke(); } const q = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 24); q.addColorStop(0, '#000'); q.addColorStop(.24, '#000'); q.addColorStop(.3, '#8d9a8f'); q.addColorStop(.85, '#5d6a62'); q.addColorStop(1, '#2a302c'); g.fillStyle = q; g.beginPath(); g.arc(w / 2, h / 2, 24, 0, 7); g.fill(); });
const MT = {
  pele: () => new Mat({ vertexColors: true, roughness: .5, map: manchas, normalMap: poros, normalScale: new THREE.Vector2(.35, .35) }),
  pano: () => new Mat({ vertexColors: true, roughness: .95, side: THREE.DoubleSide, normalMap: trama, normalScale: new THREE.Vector2(.3, .3) }),
  faixa: () => new Mat({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, normalMap: trama, normalScale: new THREE.Vector2(.6, .6) }),
  couro: () => new Mat({ vertexColors: true, roughness: .45 }), breu: () => new THREE.MeshBasicMaterial({ color: 0x020000 }),
  cabelo: () => new Mat({ vertexColors: true, roughness: .55, side: THREE.DoubleSide, map: fios, alphaTest: .42 }), dente: () => new Mat({ vertexColors: true, roughness: .25, side: THREE.DoubleSide }), raiz: () => new Mat({ vertexColors: true, roughness: .8 }), olho: () => new Mat({ map: olho, roughness: .1 }),
};
const mats = {}; const mat = k => mats[k] ||= MT[k]();
export const corpos = {}, geo = {};
async function gun(b) { const u = new Uint8Array(b); if (u[0] !== 0x1f) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
export const corposOk = Promise.all(BICHOS.map(async k => { const z = await get(`mod/${k}.bin`); if (z) corpos[k] = await gun(z); }));
const E = new THREE.Euler();
const junta = (P, f) => { const L = {}; P.forEach(p => (L[p.m] ||= []).push(f(p))); return Object.entries(L).map(([k, g]) => [k, g.length > 1 ? mergeGeometries(g) : g[0]]); }; // um desenho por material
export class Corpo { // um bicho montado: ossos com rotação zero na pose de repouso, em eixos do modelo
  constructor(nome, { s = 1, tint } = {}) {
    this.root = new THREE.Group(); this.b = {}; this.p = {}; this.nome = nome; this.s = s; const buf = corpos[nome]; if (!buf) return; const n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o0 = 4 + n;
    const L = M.bones.map(([k, p, h]) => { const b = new THREE.Bone(); b.name = k; b.h = V(...h); this.b[k] = b; return b; }); M.bones.forEach(([, p], i) => { const b = L[i]; if (p < 0) { b.position.copy(b.h); this.root.add(b); } else { b.position.copy(b.h).sub(L[p].h); L[p].add(b); } b.p0 = b.position.clone(); });
    this.root.updateMatrixWorld(true); const sk = new THREE.Skeleton(L); const GG = geo[nome] ||= junta(M.parts, p => {
      const g = new THREE.BufferGeometry(), at = (T, o, k, c) => new T(buf, o0 + o, k * c), q = at(Uint16Array, p.o[0], p.n, 4), pos = new Float32Array(p.n * 3), uq = at(Uint16Array, p.o[2], p.n, 2), uv = new Float32Array(p.n * 2);
      for (let i = 0; i < p.n; i++) { for (let c = 0; c < 3; c++) pos[i * 3 + c] = p.lo[c] + q[i * 4 + c] / 65535 * (p.hi[c] - p.lo[c]); for (let c = 0; c < 2; c++) uv[i * 2 + c] = p.u0[c] + uq[i * 2 + c] / 65535 * (p.u1[c] - p.u0[c]); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(at(Int8Array, p.o[1], p.n, 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(at(Uint8Array, p.o[3], p.n, 4), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(at(Uint8Array, p.o[4], p.n, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(at(Uint8Array, p.o[5], p.n, 4), 4, true)); g.setIndex(new THREE.BufferAttribute(at(Uint16Array, p.o[6], p.i, 1), 1));
      return g;
    });
    this.meshes = GG.map(([k, g]) => { const m = new THREE.SkinnedMesh(g, mat(k)); m.castShadow = /pele|pano|couro|faixa|raiz/.test(k); m.receiveShadow = k === 'pano' || k === 'pele'; m.frustumCulled = false; m.bind(sk, new THREE.Matrix4()); this.root.add(m); return m; });
    this.root.scale.setScalar(s); this.root.visible = false; this.ok = true;
  }
  zero() { for (const k in this.b) { this.b[k].rotation.set(0, 0, 0); this.b[k].position.copy(this.b[k].p0); } }
  // pose: { osso: [x, y, z] } em radianos; .L espelha para .R com o sufixo '*'
  set(P, k = 1) { for (const n in P) { const r = P[n]; if (n.endsWith('*')) { const a = n.slice(0, -1); this.r(a + '_L', r[0], r[1], r[2], k); this.r(a + '_R', r[0], -r[1], -r[2], k); } else this.r(n, r[0], r[1], r[2], k); } }
  r(n, x, y, z, k = 1) { const b = this.b[n]; if (!b) return; if (k >= 1) b.rotation.set(x, y, z); else { b.rotation.x += (x - b.rotation.x) * k; b.rotation.y += (y - b.rotation.y) * k; b.rotation.z += (z - b.rotation.z) * k; } }
  add(n, x, y, z, k = 0) { const b = this.b[n]; if (b) { b.rotation.x += x; b.rotation.y += y; b.rotation.z += z; } }
  // leva a ponta (mão ou pé) até um ponto do espaço do bicho; 'polo' diz para onde dobra o cotovelo ou o joelho
  ik(a, b, c, T, polo, fim) {
    const A = this.b[a], B2 = this.b[b], C = this.b[c], inv = m1.copy(this.root.matrixWorld).invert(), P = A.parent; P.updateWorldMatrix(true, false); m2.multiplyMatrices(inv, P.matrixWorld); m2.decompose(v0, qP, v1); const pa = v2.copy(A.position).applyMatrix4(m2), r1 = v3.copy(B2.p0), r2 = v4.copy(C.p0), l1 = r1.length(), l2 = r2.length(), D = v5.copy(T).sub(pa); let d = D.length(); d = Math.min(l1 + l2 - .002, Math.max(Math.abs(l1 - l2) + .01, d)); D.normalize();
    const pl = v6.copy(polo).addScaledVector(D, -v6.dot(D)).normalize(), ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), h = l1 * Math.sqrt(Math.max(0, 1 - ca * ca)), e = v7.copy(D).multiplyScalar(l1 * ca).addScaledVector(pl, h), d2 = v8.copy(D).multiplyScalar(d).sub(e).normalize(); e.normalize();
    qa.setFromUnitVectors(r1.normalize(), e); qb.setFromUnitVectors(r2.normalize(), d2); A.quaternion.copy(qP).invert().multiply(qa); B2.quaternion.copy(qa).invert().multiply(qb); if (fim) C.quaternion.copy(qb).invert().multiply(fim); else C.quaternion.identity();
  }
  mao(s, T, polo, fim) { this.ik('upperarm01_' + s, 'lowerarm01_' + s, 'wrist_' + s, T, polo, fim); }
  pe(s, T, polo, fim) { this.ik('upperleg01_' + s, 'lowerleg01_' + s, 'foot_' + s, T, polo, fim); }
  dedos(s, k, ab = 0) { const q = s === 'L' ? 1 : -1; for (let f = 1; f < 6; f++) for (let i = 1; i < 4; i++) { const b = this.b[`finger${f}-${i}_${s}`]; if (b) f === 1 ? b.rotation.set(k * .25, -q * k * .35, 0) : b.rotation.set(0, i === 1 ? q * (f - 3.5) * ab : 0, -q * k * (i === 1 ? .8 : 1.05)); } }
}
const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), v7 = V(), v8 = V(), qP = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();

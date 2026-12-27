// Ferramentas de geometria: tudo é criado em metros e juntado por material.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
import { image } from './load.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; }

// Quest: materiais e luzes mais leves para a câmera não engasgar
export const QUEST = /OculusBrowser|Quest/i.test(navigator.userAgent) || new URLSearchParams(location.search).has('quest');
export class Mat extends (QUEST ? THREE.MeshPhongMaterial : THREE.MeshStandardMaterial) {
  constructor(o = {}) { if (QUEST) { const { roughness: r = 1, metalness, roughnessMap, ...q } = o, g = roughnessMap ? .55 : r; super({ shininess: Math.min(140, 2 / Math.max(.02, g ** 4) + 2), specular: new THREE.Color().setScalar(.02 + (1 - g) * .22), ...q }); } else super(o); }
}
const blank = (() => { const mk = c => { const k = document.createElement('canvas'); k.width = k.height = 4; const g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 4, 4); return k; }; return { n: mk('#8080ff'), c: mk('#8b8a80') }; })();
export const texs = [];
export function tex(name, srgb, ext = 'jpg') { // começa com uma cor lisa: sem imagem a parede fica cinza, nunca preta
  const t = new THREE.Texture(name.endsWith('_n') ? blank.n : blank.c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = QUEST ? 2 : 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  texs.push(t); t.late = /^(conc|card)/.test(name); t.done = image(`tex/${name}.${ext}`, t.late).then(i => { if (!i) return; t.dispose(); t.image = i; t.needsUpdate = true; t.ok = true; }); return t;
}
export function std(name, { rough = false, ns = 1, ...o } = {}) {
  return new Mat({ map: tex(name, true), normalMap: tex(name + '_n'), normalScale: new THREE.Vector2(ns, ns), ...(rough && !QUEST ? { roughnessMap: tex(name + '_r') } : {}), roughness: rough ? (QUEST ? .5 : 1) : .85, ...o });
}

// UV em metros pela direção da face
export function meterUV(g, S) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ax >= ay && ax >= az) u.setXY(i, p.getZ(i) / S, p.getY(i) / S);
    else if (az >= ay) u.setXY(i, p.getX(i) / S, p.getY(i) / S);
    else u.setXY(i, p.getX(i) / S, p.getZ(i) / S);
  }
  return g;
}

export class Builder {
  constructor() { this.parts = new Map(); this.m = new THREE.Matrix4(); this.stack = []; }
  at(x, y, z, ry, fn) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    fn(); this.m = this.stack.pop();
  }
  add(mat, g, color) {
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    g.applyMatrix4(this.m);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', ...(mat.vertexColors ? ['color'] : [])].includes(k)) g.deleteAttribute(k);
    if (mat.vertexColors && !g.attributes.color) {
      const c = color || [1, 1, 1], a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i++) a[i] = c[i % 3];
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g); return g;
  }
  box(mat, cx, cy, cz, w, h, d, S = 1) { const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, cy, cz); return this.add(mat, meterUV(g, S)); }
  span(mat, x0, x1, y0, y1, z0, z1, S = 3) { return this.box(mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, S); }
  rod(mat, a, b, r, r2 = r, seg = 8) {
    const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return this.add(mat, g);
  }
  pipe(mat, pts, r, seg = 6) { return this.add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .15), pts.length * 5, r, seg)); }
  geos() { return [...this.parts].map(([mat, l]) => [mat, mergeGeometries(l)]); }
  build(shadow = true) {
    const G = new THREE.Group();
    for (const [mat, g] of this.geos()) { const m = new THREE.Mesh(g, mat); m.castShadow = shadow && !mat.transparent; m.receiveShadow = true; G.add(m); }
    return G;
  }
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); t.needsUpdate = true; };
  t.redraw(); return t;
}

// O Hospital de Olhos Santa Odila: planta, objetos e tudo o que se mexe.
import * as THREE from 'three';
import { Builder, V, std, rng, canvasTex, Mat } from './kit.js';
import { grid } from './nurse.js';
import { foneBase, monofone, mesa } from './objetos.js';
import { mapa } from './mapa.js';
import { patio, barricadas } from './patio.js';

export const M = {
  wall: std('wall', { rough: true, ns: 1.1 }), floor: std('floor', { rough: true, ns: .8 }), ceil: std('ceil', { roughness: .95 }),
  door: std('door', { rough: true }), metal: std('metal', { rough: true, metalness: .25 }), wood: std('wood', { rough: true }),
  cloth: std('cloth', { roughness: .95, ns: .8, side: THREE.DoubleSide }), skin: std('skin', { roughness: .6 }),
  black: new Mat({ color: 0x0c0c0d, roughness: .4 }), steel: new Mat({ color: 0x8d9391, roughness: .28, metalness: .55 }),
  white: new Mat({ color: 0x9b9a8c, roughness: .22 }), paper: new Mat({ color: 0xa69f86, roughness: 1 }),
  glass: new Mat({ color: 0x7f9a88, roughness: .06, transparent: true, opacity: .2, depthWrite: false }),
  red: new Mat({ color: 0x5c0f0c, roughness: .3 }), blood: new Mat({ color: 0x240303, roughness: .12, transparent: true, opacity: .93 }),
};
export const FONT = 'Rokkitt, Georgia, serif';

const HP = Math.PI / 2;
const DOORS = { exame: [1.4, -4, 1], cirurgia: [1.4, -14, 1], trancada: [1.4, -24, 1], enfermaria: [-1.4, -6, -1], banheiro: [-1.4, -16, -1], infantil: [-1.4, -24, -1] };

export function buildWorld(scene) {
  const W = { solids: [], walls: [], doors: {}, dyn: {}, tubes: [] };
  const b = new Builder(), bath = new Builder();
  const solid = (x0, x1, z0, z1, extra) => { const s = { x0, x1, z0, z1, ...extra }; W.solids.push(s); return s; };
  const wall = (x0, x1, z0, z1, y0 = 0, y1 = 3, B = b) => { B.span(M.wall, x0, x1, y0, y1, z0, z1, 3); if (y0 < 1.4) { const s = solid(x0, x1, z0, z1); if (y1 > 1.7) W.walls.push(s); } };
  const room = (x0, x1, z0, z1, h = 3, B = b) => {
    const f = new THREE.PlaneGeometry(x1 - x0, z1 - z0); f.rotateX(-HP); f.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const c = new THREE.PlaneGeometry(x1 - x0, z1 - z0); c.rotateX(HP); c.translate((x0 + x1) / 2, h, (z0 + z1) / 2);
    for (const [g, m] of [[f, M.floor], [c, M.ceil]]) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2.4, -p.getZ(i) / 2.4); B.add(m, g); }
  };
  // ---------- planta
  room(-1.4, 1.4, -30.2, 0, 2.7); room(-4.6, 4.6, 0, 7.1); room(1.4, 6.6, -8.1, -1.9); room(1.4, 8.6, -18.1, -10.4); room(1.4, 8.6, -28.6, -20.9); room(-9.6, -1.4, -12.6, -2.9); room(-8.6, -1.4, -28.6, -20.9); room(-6.6, -1.4, -18.6, -13.9, 3, bath); room(-1.1, 1.1, 7.1, 9.3, 2.5);
  const line = (x, from, to, ds) => { let z = from; for (const d of ds) { wall(x - .1, x + .1, d + .5, z); wall(x - .1, x + .1, d - .5, d + .5, 2.1); z = d - .5; } wall(x - .1, x + .1, to, z); };
  line(1.4, 0, -30.2, [-4, -14, -24]); line(-1.4, 0, -13.8, [-6]); line(-1.4, -18.7, -30.2, [-24]);
  { const x = -1.4; wall(x - .1, x + .1, -15.5, -13.8, 0, 3, bath); wall(x - .1, x + .1, -16.5, -15.5, 2.1, 3, bath); wall(x - .1, x + .1, -18.7, -16.5, 0, 3, bath); }
  wall(-4.7, -1.3, -.1, .1); wall(1.3, 4.7, -.1, .1); wall(-1.3, 1.3, -.1, .1, 2.45); wall(-4.8, -4.6, 0, 2.75); wall(-4.8, -4.6, 3.85, 7.2); wall(-4.8, -4.6, 2.75, 3.85, 2.2); wall(4.6, 4.8, 0, 7.2); wall(-4.7, -.72, 7.0, 7.2); wall(.72, 4.7, 7.0, 7.2); wall(-.72, .72, 7, 7.2, 2.15);
  wall(1.4, 6.7, -2, -1.8); wall(6.6, 6.8, -8.2, -1.8);
  wall(8.6, 8.8, -18.2, -10.2);
  wall(1.4, 8.7, -28.7, -28.5); wall(8.6, 8.8, -28.7, -20.7);
  wall(-9.7, -5.95, -2.9, -2.7); wall(-4.95, -1.4, -2.9, -2.7); wall(-5.95, -4.95, -2.9, -2.7, 2.2); wall(-9.8, -9.6, -12.7, -2.7);
  wall(-8.7, -1.4, -28.7, -28.5); wall(-8.8, -8.6, -28.7, -20.7);
  mapa({ b, bath, W, M, solid, wall, room, grid }); patio({ scene, W, M, solid, wall, grid }); barricadas(b, M, solid);
  // parede do espelho: o buraco dá para o banheiro do outro lado
  wall(-6.7, -6.6, -14.9, -13.8); wall(-6.7, -6.6, -18.7, -17.1); wall(-6.7, -6.6, -17.1, -14.9, 0, 1); wall(-6.7, -6.6, -17.1, -14.9, 2.25); solid(-6.75, -6.6, -18.7, -13.8);
  wall(-1.4, 1.4, -30.3, -30.1, 0, .8); wall(-1.4, 1.4, -30.3, -30.1, 2.3, 3); wall(-1.4, -.9, -30.3, -30.1, .8, 2.3); wall(.9, 1.4, -30.3, -30.1, .8, 2.3); solid(-1.4, 1.4, -30.3, -30.1);
  // elevador
  b.span(M.steel, -1.12, -1.06, 0, 2.5, 7.2, 9.3); b.span(M.steel, 1.06, 1.12, 0, 2.5, 7.2, 9.3); solid(-1.3, -1.06, 7.2, 9.4); solid(1.06, 1.3, 7.2, 9.4);
  for (const x of [-.76, .76]) b.box(M.steel, x, 1.08, 6.98, .1, 2.2, .08); b.box(M.steel, 0, 2.19, 6.98, 1.62, .1, .08);
  // batentes e vergas
  for (const [x, z] of Object.values(DOORS)) { for (const s of [-1, 1]) b.box(M.metal, x, 1.05, z + s * .515, .26, 2.14, .07); b.box(M.metal, x, 2.13, z, .26, .07, 1.1); }
  for (const s of [-1, 1]) b.box(M.metal, s * 1.3, 1.24, 0, .08, 2.48, .28);
  for (const s of [-1, 1]) for (const [a, c] of s > 0 ? [[-3.4, 0], [-13.4, -4.6], [-23.4, -14.6], [-30.1, -24.6]] : [[-5.4, 0], [-15.4, -6.6], [-23.4, -16.6], [-30.1, -24.6]]) { b.box(M.wood, s * 1.265, .92, (a + c) / 2, .05, .13, Math.abs(c - a) - .15, .5); }

  // ---------- portas
  for (const [k, [x, z, s]] of Object.entries(DOORS)) {
    const g = new THREE.Group(), leaf = new THREE.Mesh(new THREE.BoxGeometry(.96, 2.08, .045).translate(.48, 1.05, 0), M.door); leaf.castShadow = leaf.receiveShadow = true; g.add(leaf);
    const kn = new Builder(); for (const q of [-1, 1]) kn.rod(M.steel, V(.86, 1.02, 0), V(.86, 1.02, q * .07), .014), kn.rod(M.steel, V(.86, 1.02, q * .07), V(.74, 1.02, q * .07), .011); g.add(kn.build(false));
    g.position.set(x, 0, z - .48); scene.add(g);
    const d = { k, g, x, z, s, a: 0, to: 0, locked: k === 'trancada' || k === 'cirurgia', open: false }; d.solid = solid(x - .05, x + .05, z - .5, z + .5, { on: () => d.a < .5 });
    d.set = () => { g.rotation.y = -HP + d.a * d.s; }; d.set(); W.doors[k] = d;
  }

  // ---------- objetos
  const bed = (x, z, ry, sheet = true) => { b.at(x, 0, z, ry, () => {
    for (const [zz, h] of [[-1, 1.05], [1, .8]]) { b.pipe(M.metal, [V(-.45, 0, zz), V(-.45, h - .1, zz), V(-.38, h, zz), V(.38, h, zz), V(.45, h - .1, zz), V(.45, 0, zz)], .018); for (let i = -2; i <= 2; i++) b.rod(M.metal, V(i * .15, .45, zz), V(i * .15, h, zz), .008, .008, 5); }
    for (const s of [-1, 1]) b.rod(M.metal, V(s * .44, .45, -1), V(s * .44, .45, 1), .018); b.box(M.cloth, 0, .55, 0, .86, .16, 1.94, .9); if (sheet) b.box(M.cloth, 0, .66, -.76, .5, .1, .32, .5);
  }); const c = Math.abs(Math.cos(ry)) > .5; solid(x - (c ? .5 : 1.05), x + (c ? .5 : 1.05), z - (c ? 1.05 : .5), z + (c ? 1.05 : .5)); };
  const curtain = (x0, z0, x1, z1, y1 = 2.2) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); b.rod(M.steel, V(x0, y1, z0), V(x1, y1, z1), .012); const R = rng(Math.round((x0 * 7 + z0 * 13) * 10) + 999), p = R(0, 6);
    b.add(M.cloth, grid(50, 6, (u, v) => { const w = Math.sin(u * L * 26 + p) * .045 * (1 - v * .4) + Math.sin(u * 9 + p) * .03; return [x0 + dx * u - dz / L * w, y1 - v * (y1 - .28 - .1 * Math.sin(u * 7 + p)), z0 + dz * u + dx / L * w, u * L, v * 1.9]; })); };
  const cabinet = (x, z, ry, h = 1.9) => { b.at(x, 0, z, ry, () => { b.box(M.metal, 0, h / 2, 0, .8, h, .4, .9); for (const s of [-1, 1]) { b.box(M.metal, s * .2, h / 2, .205, .38, h - .08, .015, .7); b.box(M.steel, s * .04, h * .55, .225, .015, .16, .02); } }); const c = Math.abs(Math.cos(ry)) > .5; solid(x - (c ? .42 : .24), x + (c ? .42 : .24), z - (c ? .24 : .42), z + (c ? .24 : .42)); };
  const desk = (x, z, ry, w = 1.3) => { b.at(x, 0, z, ry, () => { b.box(M.wood, 0, .75, 0, w, .05, .65, .8); b.box(M.wood, w / 2 - .22, .38, 0, .42, .7, .58, .8); for (const q of [-.28, .28]) b.box(M.wood, -w / 2 + .05, .37, q, .06, .74, .06); for (let i = 0; i < 3; i++) { b.box(M.wood, w / 2 - .22, .6 - i * .22, .3, .38, .19, .02, .5); b.box(M.steel, w / 2 - .22, .6 - i * .22, .32, .1, .015, .02); } }); const c = Math.abs(Math.cos(ry)) > .5; solid(x - (c ? w / 2 : .34), x + (c ? w / 2 : .34), z - (c ? .34 : w / 2), z + (c ? .34 : w / 2)); };
  const chair = (x, z, ry, lie) => b.at(x, lie ? .22 : 0, z, ry, () => { const m = b.m.clone(); if (lie) b.m.multiply(new THREE.Matrix4().makeRotationX(-HP)); for (const s of [-1, 1]) { b.pipe(M.metal, [V(s * .2, 0, .2), V(s * .2, .45, .2), V(s * .2, .45, -.2), V(s * .2, .9, -.26)], .013); b.rod(M.metal, V(s * .2, 0, -.24), V(s * .2, .45, -.2), .013); } b.box(M.wood, 0, .46, 0, .42, .03, .42, .6); b.box(M.wood, 0, .8, -.25, .42, .22, .025, .6); b.m = m; });
  const papers = (x, y, z, n, r, s = 1) => { const R = rng(n * 31 + 7 + s); for (let i = 0; i < n; i++) b.at(x + R(-r, r), y + .002 + i * .0006, z + R(-r, r), R(0, 6), () => b.box(M.paper, 0, 0, 0, .21, .0012, .29)); };
  const iv = (x, z) => b.at(x, 0, z, x, () => { for (let i = 0; i < 4; i++) b.rod(M.steel, V(0, .06, 0), V(Math.cos(i * HP) * .25, .03, Math.sin(i * HP) * .25), .011); b.rod(M.steel, V(0, .05, 0), V(0, 1.95, 0), .011); b.pipe(M.steel, [V(-.12, 1.9, 0), V(-.1, 1.95, 0), V(.1, 1.95, 0), V(.12, 1.9, 0)], .007); b.box(M.glass, .11, 1.72, 0, .11, .22, .035); b.pipe(M.glass, [V(.11, 1.6, 0), V(.16, 1.1, .1), V(.05, .7, .15), V(.2, .1, .2)], .005); });
  const trolley = (x, z, ry) => { b.at(x, 0, z, ry, () => { for (const y of [.35, .86]) { b.box(M.steel, 0, y, 0, .62, .015, .42); } for (const s of [-1, 1]) for (const q of [-1, 1]) b.rod(M.steel, V(s * .29, .06, q * .19), V(s * .29, .95, q * .19), .01); }); solid(x - .3, x + .3, z - .22, z + .22); };
  const pool = (x, z, r, sd) => { const R = rng(sd), a = R(0, 6), g = grid(40, 1, (u, v) => { const t = u * Math.PI * 2, k = r * (1 + .25 * Math.sin(t * 3 + a) + .14 * Math.sin(t * 7 + a * 2)) * v; return [x + Math.cos(t) * k, .004, z - Math.sin(t) * k, u, v]; }); b.add(M.blood, g); };
  const eyeAt = []; // olhos em vidros
  const jar = (x, y, z, r = .055, n = 2) => { const g = new THREE.CylinderGeometry(r, r, r * 2.6, 14); g.translate(x, y + r * 1.3, z); b.add(M.glass, g); const l = new THREE.CylinderGeometry(r * .92, r * .92, .018, 14); l.translate(x, y + r * 2.6, z); b.add(M.black, l); for (let i = 0; i < n; i++) eyeAt.push(V(x + (i % 2 ? .4 : -.4) * r, y + r * (.55 + i * .75), z + (i % 2 ? .2 : -.15) * r)); };

  // recepção
  b.box(M.wood, 2.9, .55, 3.4, .5, 1.1, 2.6, .9); b.box(M.wood, 2.9, 1.12, 3.4, .72, .05, 2.8, .9); solid(2.54, 3.26, 2, 4.8); chair(3.8, 3.3, -HP); papers(2.9, 1.146, 4.2, 9, .2); papers(1.2, 0, 4.6, 14, 1.5, 3);
  for (let i = 0; i < 3; i++) chair(-4.2, 4.35 + i * .56, HP); chair(-2.2, 5.6, .6, true); cabinet(4.3, 6, -HP); cabinet(4.3, 1, -HP, 1.5); pool(-.6, 2.2, .35, 3);
  b.at(2.9, 1.145, 3.3, -HP - .25, () => foneBase(b));
  // corredor
  iv(-1.02, -9.4); iv(.98, -19.8); papers(.2, 0, -7, 8, .9, 5); papers(-.2, 0, -21, 12, 1, 6); chair(-1.0, -11.2, HP); chair(-1.0, -11.8, HP); chair(.6, -27.4, 2.2, true); pool(.35, -12.6, .5, 8); pool(-.4, -22.6, .7, 12); trolley(1.0, -8.9, HP);
  // marca de arrasto até o fim
  b.add(M.blood, grid(2, 60, (u, v) => { const z = -22.6 - v * 6.6, w = .18 + .06 * Math.sin(v * 30); return [-.4 + .5 * Math.sin(v * 5) * v + (u - .5) * w * 2, .0045, z, u, v]; }));
  // exame de vista
  desk(5.9, -7.3, Math.PI); papers(5.8, .78, -7.3, 6, .2); cabinet(2.2, -7.75, 0);
  b.at(2.6, 0, -5.2, HP, () => { b.rod(M.black, V(0, 0, 0), V(0, .4, 0), .09, .07, 14); const f = new THREE.CylinderGeometry(.3, .33, .05, 20); f.translate(0, .025, 0); b.add(M.black, f); b.box(M.red, 0, .48, 0, .56, .14, .56); b.m.multiply(new THREE.Matrix4().makeRotationX(-.18)); b.box(M.red, 0, .9, -.28, .54, .8, .12); b.box(M.red, 0, 1.38, -.27, .28, .2, .1); for (const s of [-1, 1]) b.box(M.black, s * .32, .68, .02, .07, .05, .46); }); solid(2.25, 2.95, -5.55, -4.85);
  b.at(2.6, 0, -6.1, 0, () => { b.rod(M.steel, V(0, 0, 0), V(0, 1.7, 0), .03); b.rod(M.steel, V(0, 1.62, 0), V(.42, 1.62, .75), .02); b.m.multiply(new THREE.Matrix4().makeRotationY(HP).setPosition(.42, 1.38, .85)); for (const s of [-1, 1]) { const d = new THREE.CylinderGeometry(.11, .11, .05, 24); d.rotateX(HP); d.translate(s * .1, 0, 0); b.add(M.black, d); const l = new THREE.TorusGeometry(.028, .008, 6, 18); l.translate(s * .045, .0, .03); b.add(M.steel, l); for (let i = 0; i < 6; i++) { const q = new THREE.CylinderGeometry(.013, .013, .012, 8); q.rotateX(HP); q.translate(s * .115 + Math.cos(i) * .06, Math.sin(i) * .06, .03); b.add(M.steel, q); } } b.rod(M.steel, V(0, .05, 0), V(0, .25, 0), .012); });
  for (const y of [.9, 1.35]) { b.box(M.wood, 4.2, y, -2.14, 1.7, .03, .24, .8); for (let i = 0; i < 6; i++) jar(3.5 + i * .28, y + .015, -2.14, .05 + (i % 3) * .007, 1 + (i + (y > 1 ? 1 : 0)) % 3); }
  // enfermaria: 6 leitos
  const beds = []; for (let i = 0; i < 3; i++) { const z = -4.3 - i * 3.15; bed(-8.5, z, HP); bed(-3.9 - (i ? 0 : 1.2), z - (i ? 0 : 0), -HP); beds.push([-8.5, z, HP], [-3.9 - (i ? 0 : 1.2), z, -HP]); }
  curtain(-9.5, -5.85, -7.2, -5.85); curtain(-9.5, -9, -7.2, -9); curtain(-5, -9.05, -2.8, -9.05); iv(-7.3, -5.3); iv(-2.9, -11.4); trolley(-6.1, -12.1, 0); papers(-6.2, 0, -7.6, 9, 1.4, 9); pool(-6.3, -10.2, .6, 21);
  // banheiro (também existe do outro lado do espelho)
  { const B = b; for (let i = 0; i < 2; i++) { const z = -15.3 - i * 1.4; const s = new THREE.SphereGeometry(.27, 24, 12, 0, 6.283, HP, HP); s.scale(1, .62, 1.12); s.translate(-6.3, .92, z); bath.add(M.white, s); const r = new THREE.TorusGeometry(.27, .025, 8, 28); r.rotateX(HP); r.scale(1, 1, 1.12); r.translate(-6.3, .92, z); bath.add(M.white, r); bath.rod(M.white, V(-6.42, 0, z), V(-6.42, .76, z), .07, .06, 12); bath.pipe(M.steel, [V(-6.55, .95, z), V(-6.55, 1.1, z), V(-6.46, 1.14, z), V(-6.36, 1.1, z), V(-6.36, 1.05, z)], .012); }
    solid(-6.6, -6.0, -17.1, -14.9);
    for (const z of [-18.5, -17.3]) if (z > -18.4) { bath.box(M.metal, -2.4, 1.15, z, 1.5, 1.9, .04); solid(-3.15, -1.65, z - .04, z + .04); } bath.box(M.metal, -3.15, 1.15, -18.2, .04, 1.9, .5); solid(-3.2, -3.1, -18.5, -17.95);
    const t = new THREE.SphereGeometry(.2, 18, 10, 0, 6.283, HP, HP); t.scale(1.25, 1.6, 1); t.translate(-2.2, .42, -17.95); bath.add(M.white, t); bath.box(M.white, -1.85, .65, -17.95, .2, .5, .4); }
  // cirurgia
  b.at(5.2, 0, -14.4, 0, () => { b.rod(M.metal, V(0, 0, 0), V(0, .7, 0), .14, .11, 14); b.box(M.metal, 0, .05, 0, .5, .1, .9); b.box(M.black, 0, .8, 0, .62, .12, 2.0); }); solid(4.85, 5.55, -15.4, -13.4);
  trolley(4.3, -15.7, 0); trolley(6.4, -13.2, HP); cabinet(8.35, -11.5, -HP); cabinet(8.35, -12.4, -HP); iv(6.1, -15.6); pool(5.3, -13.6, .9, 33); pool(4.4, -14.9, .5, 34);
  for (const y of [1.0, 1.42, 1.84]) { b.box(M.wood, 8.42, y, -15.4, .28, .03, 2.2, .8); for (let i = 0; i < 7; i++) jar(8.42, y + .015, -16.3 + i * .3, .052 + ((i * 7) % 3) * .008, 1 + (i * 5 + Math.round(y * 9)) % 3); }
  // necrotério: parede de gavetas e mesa de autópsia
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if (!(j === 1 && i % 2 === 1)) { const z = -21.6 - i * .98, y = .5 + j * .72; b.box(M.steel, 8.42, y, z, .06, .64, .9); b.box(M.black, 8.38, y, z + .3, .05, .05, .16); }
  b.box(M.metal, 8.5, 1.22, -24.6, .16, 2.3, 7.1, .9); solid(8.38, 8.6, -28.5, -20.9); b.at(4.6, 0, -24.8, 0, () => { b.box(M.steel, 0, .84, 0, .8, .05, 2.1); for (const s of [-1, 1]) b.box(M.steel, s * .39, .89, 0, .03, .07, 2.1); b.box(M.metal, 0, .42, 0, .3, .82, .9, .7); b.box(M.steel, 0, .92, -.8, .3, .08, .12); }); solid(4.2, 5.0, -25.85, -23.75); pool(4.9, -23.3, .7, 51); pool(3.0, -25.2, .45, 52);
  trolley(3.2, -27.9, 0); for (let i = 0; i < 5; i++) b.rod(M.steel, V(3.0 + i * .1, .875, -28), V(3.02 + i * .1, .875, -27.8), .006); cabinet(2.3, -21.1, Math.PI); cabinet(3.2, -21.1, Math.PI); iv(5.6, -21.5); papers(3.4, 0, -23.4, 8, 1, 61);
  b.at(4.6, 2.2, -24.8, 0, () => { b.rod(M.metal, V(0, .8, 0), V(0, .1, 0), .012); const c = new THREE.ConeGeometry(.26, .18, 24, 1, true); b.add(M.white, c); });
  // ala infantil
  const crib = (B, x, z) => { for (const s of [-1, 1]) for (const q of [-1, 1]) B.rod(M.metal, V(x + s * .33, 0, z + q * .55), V(x + s * .33, .95, z + q * .55), .016); for (const s of [-1, 1]) { B.rod(M.metal, V(x + s * .33, .93, z - .55), V(x + s * .33, .93, z + .55), .014); B.rod(M.metal, V(x + s * .33, .45, z - .55), V(x + s * .33, .45, z + .55), .014); for (let i = 0; i < 9; i++) B.rod(M.metal, V(x + s * .33, .45, z - .5 + i * .125), V(x + s * .33, .93, z - .5 + i * .125), .006, .006, 5); } for (const q of [-1, 1]) { B.rod(M.metal, V(x - .33, .93, z + q * .55), V(x + .33, .93, z + q * .55), .014); for (let i = 0; i < 5; i++) B.rod(M.metal, V(x - .24 + i * .12, .45, z + q * .55), V(x - .24 + i * .12, .93, z + q * .55), .006, .006, 5); } B.box(M.cloth, x, .5, z, .62, .1, 1.06, .7); };
  for (const [x, z] of [[-7.9, -22], [-7.9, -24.6], [-3.4, -27.6], [-5.4, -22]]) { crib(b, x, z); solid(x - .36, x + .36, z - .58, z + .58); }
  b.box(M.wood, -2.3, .3, -21.3, 1.3, .6, .5, .8); solid(-3, -1.6, -21.6, -21); papers(-4.4, 0, -25, 10, 1.4, 14);
  { const g = new THREE.CylinderGeometry(1.25, 1.25, .012, 40); g.translate(-5.2, .006, -24.8); b.add(M.red, g); }
  // luminárias
  const tubeZ = [-2.5, -7.5, -12.5, -17.5, -22.5, -27.5];
  for (const z of tubeZ) { b.box(M.metal, 0, 2.665, z, .22, .06, 1.3); const m = new THREE.MeshBasicMaterial({ color: 0x0b0d0c }), t = new THREE.Mesh(new THREE.BoxGeometry(.1, .03, 1.2), m); t.position.set(0, 2.625, z); scene.add(t); W.tubes.push(t); }
  b.pipe(M.metal, [V(-1.05, 2.6, -.2), V(-1.05, 2.6, -15), V(-1.05, 2.6, -30)], .045, 8); b.pipe(M.metal, [V(-.9, 2.63, -.2), V(-.9, 2.63, -15), V(-.9, 2.63, -30)], .025, 7);

  // armários para se esconder: porta com frestas na altura dos olhos
  W.lockers = [[1.02, -11.6, 1, 1], [-1.02, -21.7, -1, 1], [-1.12, 13.2, -1, 2], [1.12, 23.4, 1, 2]].map(([x, z, s, act]) => ({ x, z, s, act }));
  const lk = M.metal.clone(); lk.color.setHex(0x6d7f78);
  W.locker = (b, { x, z, s }) => { const X = (a, c) => [Math.min(x + s * a, x + s * c), Math.max(x + s * a, x + s * c)], bx = (a, c, y0, y1, z0, z1, m = lk) => { const [q, w] = X(a, c); b.span(m, q, w, y0, y1, z0, z1, .8); }; bx(.25, .28, 0, 2, z - .37, z + .37); for (const q of [-1, 1]) bx(-.28, .28, 0, 2, z + q * .37 - .015, z + q * .37 + .015); bx(-.28, .28, 1.97, 2, z - .37, z + .37); bx(-.28, .28, 0, .05, z - .37, z + .37, M.black); bx(-.28, -.262, .05, 1.3, z - .355, z + .355); bx(-.28, -.262, 1.82, 1.97, z - .355, z + .355); for (const q of [-1, 1]) bx(-.28, -.262, 1.3, 1.82, z + q * .33 - .025, z + q * .33 + .025); for (let i = 0; i < 7; i++) bx(-.285, -.257, 1.315 + i * .075, 1.349 + i * .075, z - .31, z + .31); bx(-.31, -.28, 1.0, 1.16, z + .27, z + .29, M.steel); const [q, w] = X(-.3, .3); solid(q, w, z - .39, z + .39); };
  W.lockers.filter(l => l.act === 1).forEach(l => W.locker(b, l));
  // mesas com toalha: dá para entrar embaixo
  W.mesas = [[-3.4, 6.42, Math.PI, 1], [-6.85, -3.36, Math.PI, 1], [2.75, -17.55, 0, 1], [5.9, -28.05, 0, 1], [-1.95, -26.3, -HP, 1], [-8.2, 16, HP, 2], [-2.5, 22.66, 0, 2], [5.6, 14.06, 0, 2], [3.25, 24.98, 0, 2]].map(([x, z, ry, act]) => ({ x, z, ry, act, w: 1.35, d: .72, fx: Math.round(Math.sin(ry)), fz: Math.round(Math.cos(ry)) }));
  W.mesa = (b, m) => { mesa(b, M, grid, m); const a = m.fx ? m.d / 2 : m.w / 2, c = m.fx ? m.w / 2 : m.d / 2; solid(m.x - a, m.x + a, m.z - c, m.z + c, { baixo: 1 }); };
  W.mesas.filter(m => m.act === 1).forEach(m => W.mesa(b, m));
  scene.add(b.build());
  const real = bath.build(); scene.add(real); W.bath = real; const mir = real.clone(); mir.scale.x = -1; mir.position.x = -13.3; scene.add(mir);
  mir.traverse(o => { if (o.isMesh) o.castShadow = false; });

  // ---------- placas
  const sign = (txt, x, y, z, ry, w = .9, h = .2, o = {}) => { const t = canvasTex(Math.round(w * 420), Math.round(h * 420), (g, W2, H2) => { g.fillStyle = o.bg || '#b9b59c'; g.fillRect(0, 0, W2, H2); g.fillStyle = o.fg || '#1c2b26'; let s = H2 * .62; g.font = `800 ${s}px ${FONT}`; while (g.measureText(txt).width > W2 * .9) g.font = `800 ${--s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W2 / 2, H2 * .54); g.fillStyle = 'rgba(40,25,10,.3)'; const R = rng(txt.length * 77); for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(R(0, W2), R(0, H2), R(1, 18), R(1, 9), R(0, 3), 0, 7); g.fill(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new (o.glow ? THREE.MeshBasicMaterial : Mat)({ map: t })); if (o.glow) m.material.color.setScalar(o.glow); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const NAMES = { exame: 'EXAME DE VISTA', cirurgia: 'CIRURGIA', enfermaria: 'ENFERMARIA', banheiro: 'SANITÁRIO', infantil: 'ALA INFANTIL', trancada: 'NECROTÉRIO' };
  W.signs = {}; for (const [k, [x, z, s]] of Object.entries(DOORS)) { const m = W.signs[k] = sign(NAMES[k], x - s * .145, 2.36, z, -s * HP, 1.15, .27); m.material.emissiveMap = m.material.map; m.material.emissive.setHex(0xffb066); m.material.emissiveIntensity = 0; }
  { const m = W.signs.quadro = sign('QUADRO DE FORÇA', -4.575, 2.06, 1.9, HP, 1.0, .19); m.material.emissiveMap = m.material.map; m.material.emissive.setHex(0xffb066); m.material.emissiveIntensity = 0; }
  sign('HOSPITAL DE OLHOS SANTA ODILA', 0, 2.72, .115, 0, 2.6, .26); sign('SAÍDA', 0, 2.42, 6.93, Math.PI, .62, .2, { bg: '#0f7a3f', fg: '#eafff0', glow: .9 });
  

  // ---------- coisas que mudam
  W.kit = { solid, sign, HP };
  const D = W.dyn, add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; }, group = f => { const q = new Builder(); f(q); return q.build(); };
  // portas do elevador e mostrador
  D.el = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.72, 2.14, .04), M.metal); m.castShadow = true; add(m, s * .36, 1.07, 7.08); return m; }); D.elA = 0; D.elSolid = solid(-.75, .75, 7.02, 7.15, { on: () => D.elA < .8 }); W.elLOS = true;
  D.el2 = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(.56, 2.3, .04), M.metal); m.castShadow = true; add(m, s * .28, 1.15, 9.27); return m; }); D.elB = 0; D.elSolid2 = solid(-1.1, 1.1, 9.22, 9.32, { on: () => D.elB < .8 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.54, 2.5, .05), M.metal); add(m, s * .83, 1.25, 9.33); (D.jamb ||= []).push(m); solid(s < 0 ? -1.1 : .56, s < 0 ? -.56 : 1.1, 9.3, 9.42); }
  D.floorT = canvasTex(128, 64, (g, w, h, t = '—') => { g.fillStyle = '#080303'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3a22'; g.font = `800 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 3); });
  add(new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshBasicMaterial({ map: D.floorT })), 0, 2.23, 6.93).rotation.y = Math.PI;
  D.cabin = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5).rotateX(HP), new THREE.MeshBasicMaterial({ color: 0x000000 })), 0, 2.48, 8.2);
  D.btn = add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .02, 18).rotateZ(HP), new THREE.MeshBasicMaterial({ color: 0xffb060 })), -1.04, 1.2, 7.55);
  // quadro de força
  add(group(q => { q.box(M.metal, 0, 0, 0, .14, .8, .95, .7); q.box(M.black, .072, .08, 0, .01, .4, .8); for (let i = 0; i < 5; i++) for (const y of [-.02, .18]) q.box(M.steel, .085, y, -.3 + i * .15, .03, .03, .05); }), -4.53, 1.45, 1.9);
  D.slots = Array.from({ length: 5 }, (_, i) => { const f = add(fuse(), -4.43, 1.53, 1.6 + i * .15); f.visible = false; return f; });
  D.lever = new THREE.Group(); D.lever.add(group(q => { q.rod(M.steel, V(0, 0, 0), V(.22, .0, 0), .014); const s = new THREE.SphereGeometry(.035, 14, 10); s.translate(.24, 0, 0); q.add(M.red, s); })); add(D.lever, -4.46, 1.18, 1.9); D.lever.rotation.z = .9; D.lever.visible = false;
  // telefone
  D.hook = add(group(monofone), 2.9, 1.278, 3.3); D.hook.rotation.y = -HP - .25;
  // quadro de letras
  D.chartT = canvasTex(512, 768, (g, w, h, mode = 'normal') => { g.fillStyle = mode === 'glow' ? '#000' : '#a9a48c'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    const rows = { normal: ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'], aviso: ['ELA', 'ESTÁ', 'ATRÁS', 'DE VOCÊ', 'NÃO SE VIRE'], olha: ['EU', 'VEJO', 'VOCÊ', 'EU VEJO VOCÊ', 'EU VEJO VOCÊ EU VEJO'], glow: [] }[mode], sz = mode === 'aviso' ? [190, 150, 120, 96, 74] : [230, 150, 104, 74, 52]; let y = 40;
    g.fillStyle = mode === 'aviso' ? '#5a0a06' : '#15110d'; rows.forEach((r, i) => { let s = sz[i]; g.font = `800 ${s}px ${FONT}`; while (g.measureText(r).width > w * .9) g.font = `800 ${--s}px ${FONT}`; g.fillText(r, w / 2, y + sz[i] / 2); y += sz[i] * .92 + 16; }); });
  D.chart = add(new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.35), new Mat({ map: D.chartT, roughness: .7 })), 6.58, 1.55, -4.6); D.chart.rotation.y = -HP;
  D.glowT = canvasTex(512, 768, (g, w, h, code = '000') => { g.clearRect(0, 0, w, h); g.fillStyle = '#7dffb0'; g.shadowColor = '#3cff8c'; g.shadowBlur = 40; g.font = `800 330px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...code].forEach((c, i) => g.fillText(c, w * [.3, .68, .4][i], 150 + i * 240)); });
  D.glow = add(new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.35), new THREE.MeshBasicMaterial({ map: D.glowT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })), 6.57, 1.55, -4.6); D.glow.rotation.y = -HP;
  // cofre com três rodas
  D.safe = new THREE.Group(); D.safe.add(group(q => { q.box(M.metal, 0, 0, 0, .5, .42, .012, .6); q.box(M.steel, .19, -.12, .03, .03, .12, .03); })); add(D.safe, 5.65, 1.0, -7.4); add(group(q => { q.box(M.metal, .25, .2, -.2, .54, .02, .4, .6); q.box(M.metal, .25, -.2, -.2, .54, .02, .4, .6); q.box(M.metal, -.01, 0, -.2, .02, .42, .4, .6); q.box(M.metal, .51, 0, -.2, .02, .42, .4, .6); q.box(M.metal, .25, 0, -.39, .5, .42, .02, .6); }), 5.4, 1.0, -7.4 + 0);
  D.dialT = [0, 1, 2].map(() => canvasTex(96, 128, (g, w, h, n = 0) => { g.fillStyle = '#d8d2b4'; g.fillRect(0, 0, w, h); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#000c'); k.addColorStop(.35, '#0000'); k.addColorStop(.65, '#0000'); k.addColorStop(1, '#000c'); g.fillStyle = '#17120c'; g.font = `800 112px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, h / 2 + 6); g.fillStyle = k; g.fillRect(0, 0, w, h); }));
  D.dials = D.dialT.map((t, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.075, .1, .02), new Mat({ map: t, roughness: .5 })); m.position.set(-.14 + i * .1, .06, .018); D.safe.add(m); return m; });
  // corpos sob os lençóis
  const lump = (z, x) => { const g = (a, c, s) => Math.exp(-(((z - a) / s) ** 2)), side = Math.max(0, 1 - Math.abs(x / .3) ** 2.6); return side * (.17 * g(-.74, 0, .13) + .2 * g(-.35, 0, .28) + .16 * g(.15, 0, .4) + .11 * g(.6, 0, .25) + .17 * g(.86, 0, .09) * (Math.abs(x) < .2 ? 1 : .6)) * (z < .97 ? 1 : 0); };
  const sheetGeo = f => grid(22, 46, (u, v) => { const x = (u - .5) * 1.06, z = -.97 + v * 2, over = Math.max(0, Math.abs(x) - .44); return [Math.sign(x) * Math.min(Math.abs(x), .45 + over * .12), .648 + f(z, x) - over * 3.4 + .012 * Math.sin(x * 22 + z * 9) * (1 - over), z, u * 1.05, v * 2]; });
  const lying = sheetGeo(lump), flat = sheetGeo(() => .004);
  const sitting = grid(34, 26, (u, v) => { const a = u * Math.PI * 2, h = v, y = .62 + (1 - h) * .92, prof = h < .22 ? .115 * Math.sqrt(Math.max(.02, 1 - (1 - h / .22) ** 2)) : h < .34 ? .115 + (h - .22) * 1.0 : .235 + (h - .34) * .28, w = 1 + .1 * Math.sin(a * 6 + h * 5) * h; return [Math.sin(a) * prof * w * 1.06, y, Math.cos(a) * prof * w * .8 - .3 + .12 * h, u * 2, h * 1.4]; });
  const sheetMat = M.cloth.clone(); sheetMat.color.setRGB(1.05, 1.03, .98);
  D.beds = [0, 1, 3, 4].map(i => { const [x, z, ry] = beds[i], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const mk = geo => { const m = new THREE.Mesh(geo, sheetMat); m.castShadow = m.receiveShadow = true; g.add(m); return m; }; const o = { x, z, ry, g, lie: mk(lying), sit: mk(sitting), empty: mk(flat) }; o.set = s => { o.lie.visible = s === 'lie'; o.sit.visible = s === 'sit'; o.empty.visible = s !== 'lie'; }; o.set('lie'); scene.add(g); return o; });
  { const [x, z, ry] = beds[2], g = new THREE.Mesh(flat, sheetMat); g.position.set(x, 0, z); g.rotation.y = ry; g.receiveShadow = true; scene.add(g); }
  // paciente da cirurgia
  D.patient = new THREE.Mesh(lying, sheetMat); D.patient.castShadow = D.patient.receiveShadow = true; D.patient.position.set(5.2, .21, -14.4); D.patient.scale.set(.72, 1, .98); scene.add(D.patient);
  D.lamp = add(group(q => { q.rod(M.white, V(0, .95, 0), V(0, .25, 0), .03); q.rod(M.white, V(0, .28, 0), V(0, .06, 0), .05, .16, 20); const d = new THREE.CylinderGeometry(.4, .46, .09, 36); q.add(M.white, d); }), 5.2, 2.05, -14.4);
  D.bulbs = new THREE.MeshBasicMaterial({ color: 0x111111 }); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(i ? .085 : .1, 20).rotateX(HP), D.bulbs); m.position.set(i ? Math.cos(i * 1.2566) * .27 : 0, -.048, i ? Math.sin(i * 1.2566) * .27 : 0); D.lamp.add(m); }
  // água da pia e espelho
  D.water = add(new THREE.Mesh(new THREE.CircleGeometry(.25, 28).rotateX(-HP), new Mat({ color: 0x0c0303, roughness: .04, metalness: .2 })), -6.3, .9, -15.3); D.water.scale.z = 1.12;
  D.mirror = add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), new Mat({ transparent: true, roughness: .12, depthWrite: false, map: canvasTex(512, 300, (g, w, h) => { const R = rng(41); g.fillStyle = 'rgba(60,72,64,.2)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { const x = R(0, 1) < .5 ? R(0, 90) * R(0, 1) : w - R(0, 90) * R(0, 1), y = R(0, h); g.fillStyle = `rgba(${20 + R(0, 40)},${18 + R(0, 20)},12,${R(.1, .55)})`; g.beginPath(); g.ellipse(x, y, R(1, 16), R(1, 16), 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(180,190,180,.12)'; for (let i = 0; i < 30; i++) { g.lineWidth = R(1, 8); g.beginPath(); let x = R(0, w), y = R(0, h); g.moveTo(x, y); g.quadraticCurveTo(x + R(-60, 60), y + R(-30, 30), x + R(-120, 120), y + R(-20, 60)); g.stroke(); } }) })), -6.62, 1.625, -16); D.mirror.rotation.y = HP; D.mirror.renderOrder = 3;
  D.cracks = add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), new Mat({ transparent: true, depthWrite: false, roughness: .4, color: 0xb8c2be, map: canvasTex(1024, 580, (g, w, h) => { const R = rng(17), cx = w * .32, cy = h * .4; g.strokeStyle = '#fff'; for (let i = 0; i < 26; i++) { let a = i / 26 * 6.28 + R(-.1, .1), x = cx, y = cy; g.lineWidth = R(1, 4); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += R(-.25, .25); x += Math.cos(a) * R(20, 90); y += Math.sin(a) * R(20, 90); g.lineTo(x, y); } g.stroke(); } for (let k = 1; k < 5; k++) { g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.28, r = k * 42 + R(-14, 14); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.stroke(); } }) })), -6.6, 1.625, -16); D.cracks.rotation.y = HP; D.cracks.renderOrder = 4; D.cracks.visible = false;
  // berço que balança, bonecas e móbile
  D.crib = add(group(q => crib(q, 0, 0)), -5.2, 0, -24.8); solid(-5.56, -4.84, -25.4, -24.2);
  D.bundle = add(group(q => { const g = new THREE.SphereGeometry(1, 20, 14); g.scale(.15, .1, .27); q.add(M.cloth, g); const c = new THREE.SphereGeometry(1, 14, 10); c.scale(.1, .09, .1); c.translate(0, .03, -.24); q.add(M.cloth, c); }), 0, .62, 0); D.crib.add(D.bundle);
  D.mobile = add(group(q => { q.rod(M.steel, V(0, .6, 0), V(0, 0, 0), .004); for (let i = 0; i < 5; i++) { const a = i * 1.2566, x = Math.cos(a) * .3, z = Math.sin(a) * .3, L = .18 + (i % 2) * .1; q.rod(M.steel, V(0, 0, 0), V(x, 0, z), .004); q.rod(M.black, V(x, 0, z), V(x, -L, z), .0015); const e = new THREE.SphereGeometry(.045, 14, 10); e.translate(x, -L - .04, z); q.add(M.white, e); const p = new THREE.SphereGeometry(.02, 10, 8); p.translate(x * 1.1, -L - .06, z * 1.1); q.add(M.black, p); } }), -5.2, 1.75, -24.8);
  D.dolls = [[-2.7, .6, -21.3], [-2.2, .6, -21.25], [-1.8, .6, -21.32], [-7.9, .56, -24.3], [-3.4, .56, -27.3], [-5.4, .56, -21.8], [-6.7, .012, -27.9]].map(([x, y, z], i) => { const g = add(group(q => { const c = new THREE.ConeGeometry(.1, .2, 14); c.translate(0, .1, 0); q.add(M.cloth, c); for (const s of [-1, 1]) q.rod(M.skin, V(s * .05, .16, 0), V(s * .12, .06, .05), .015); }), x, y, z), h = group(q => { const s = new THREE.SphereGeometry(.075, 20, 16); s.scale(1, 1.08, .95); q.add(M.white, s); const hair = new THREE.SphereGeometry(.08, 16, 10, 0, 6.283, 0, 1.4); hair.rotateX(-.45); q.add(M.black, hair); for (const e of [-1, 1]) { const o = new THREE.SphereGeometry(.0185, 10, 8); o.scale(1, 1.1, .5); o.translate(e * .028, .006, .066); q.add(M.black, o); } const m = new THREE.BoxGeometry(.022, .004, .004); m.translate(0, -.036, .066); q.add(M.red, m); }); h.position.y = .26; g.add(h); g.rotation.y = i * 1.3; return { g, h }; });
  // gavetas que abrem
  D.drawers = [1, 3, 5].map(i => { const z = -21.6 - i * .98, g = new THREE.Group(); add(group(q => q.box(M.black, 0, 0, 0, .01, .6, .84)), 8.412, 1.22, z); g.position.set(8.42, 0, z); g.add(group(q => { q.box(M.steel, 0, 1.22, 0, .06, .64, .9); q.box(M.black, -.04, 1.22, .3, .05, .05, .16); q.box(M.steel, 1.0, .96, 0, 1.95, .03, .72); for (const s of [-1, 1]) q.box(M.steel, 1.0, 1.0, s * .36, 1.95, .07, .02); })); const c = new THREE.Mesh(lying, sheetMat); c.castShadow = c.receiveShadow = true; c.scale.set(.72, .85, .95); c.position.set(1.0, .43, 0); c.rotation.y = HP; g.add(c); scene.add(g); const o = { g, z, c, a: 0, to: 0 }; solid(7.0, 8.6, z - .42, z + .42, { on: () => o.a > .4 && !o.inside }); return o; });
  D.handle = add(group(q => { q.rod(M.steel, V(-.12, 0, 0), V(.12, 0, 0), .014); const s = new THREE.SphereGeometry(.035, 14, 10); s.translate(.14, 0, 0); q.add(M.red, s); })); D.handle.visible = false;
  // cadeira de rodas
  D.wheel = add(group(q => { for (const s of [-1, 1]) { const w = new THREE.TorusGeometry(.29, .016, 8, 32); w.rotateY(HP); w.translate(s * .3, .3, 0); q.add(M.black, w); for (let i = 0; i < 8; i++) q.rod(M.steel, V(s * .3, .3, 0), V(s * .3, .3 + Math.sin(i * .785) * .28, Math.cos(i * .785) * .28), .003, .003, 4); q.pipe(M.steel, [V(s * .25, .5, .28), V(s * .25, .5, -.22), V(s * .25, .95, -.3), V(s * .25, 1, -.42)], .012); q.pipe(M.steel, [V(s * .25, .74, -.2), V(s * .25, .74, .2), V(s * .25, .5, .3), V(s * .2, .12, .5)], .011); q.box(M.black, s * .25, .75, 0, .05, .03, .3); const c = new THREE.TorusGeometry(.07, .014, 6, 16); c.rotateY(HP); c.translate(s * .24, .085, .4); q.add(M.black, c); } q.box(M.black, 0, .49, .02, .48, .03, .46); q.box(M.black, 0, .74, -.27, .48, .42, .025); }), .7, 0, -28.6); D.wheel.rotation.y = 0;
  // janela do fim, com chuva
  D.sky = new THREE.MeshBasicMaterial({ color: 0x0a1218, map: canvasTex(256, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#cfe2f2'); k.addColorStop(1, '#5d7386'); g.fillStyle = k; g.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(20,30,40,${R(.1, .4)})`; g.lineWidth = R(.6, 2.4); g.beginPath(); let x = R(0, w), y = R(0, h); g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo(x += R(-3, 3), y += R(5, 22)); g.stroke(); } }) });
  add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.5), D.sky), 0, 1.55, -30.24); add(group(q => { for (let i = 0; i < 6; i++) q.rod(M.metal, V(-.75 + i * .3, -.75, 0), V(-.75 + i * .3, .75, 0), .014); q.box(M.metal, 0, 0, 0, 1.8, .05, .04); }), 0, 1.55, -30.12);
  // recados na parede e olhos riscados
  const scrawl = (txt, w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new Mat({ transparent: true, roughness: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(1024, Math.round(1024 * h / w), (g, W2, H2) => { const R = rng(txt.length * 13 + 5); g.fillStyle = '#7a0f0a'; g.strokeStyle = '#7a0f0a'; const lines = txt.split('/'); lines.forEach((l, i) => { let s = H2 / lines.length * .8; g.font = `800 ${s}px ${FONT}`; while (g.measureText(l).width > W2 * .86) g.font = `800 ${--s}px ${FONT}`; let px = (W2 - g.measureText(l).width) / 2; for (const c of l) { const q = g.measureText(c).width, y0 = H2 * (i + .55) / lines.length; g.save(); g.translate(px + q / 2, y0 + R(-s * .06, s * .06)); g.rotate(R(-.12, .12)); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < 4; k++) g.fillText(c, R(-3, 3), R(-3, 3)); g.restore(); if (R() < .6) { g.lineWidth = R(3, 8); g.beginPath(); g.moveTo(px + q * R(.2, .8), y0 + s * .2); g.lineTo(px + q * R(.2, .8), y0 + s * R(.4, .9)); g.stroke(); } px += q; } }); }) })); add(m, x, y, z); m.rotation.y = ry; m.visible = false; return m; };
  D.scrawls = [scrawl('ELA NÃO TEM OLHOS/POR ISSO QUER OS SEUS', 2.6, .8, 1.29, 1.5, -10, -HP), scrawl('NÃO PISCA', 2.2, .6, -1.29, 1.55, -20, HP), scrawl('OLHA PRA MIM/OLHA PRA MIM', 2.4, .8, -1.29, 1.5, -2.6, HP), scrawl('ELE ANDA NO TETO', 2.6, .5, 1.29, 1.7, -20.5, -HP)];
  const scratch = canvasTex(256, 256, (g, w, h) => { const R = rng(23); g.strokeStyle = 'rgba(12,4,3,.75)'; for (let k = 0; k < 9; k++) { g.lineWidth = R(1.5, 4); g.beginPath(); g.moveTo(18 + R(-6, 6), h / 2); g.quadraticCurveTo(w / 2 + R(-8, 8), 40 + R(-14, 14), w - 18, h / 2 + R(-5, 5)); g.quadraticCurveTo(w / 2, h - 40 + R(-14, 14), 18, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2 + R(-4, 4), h / 2 + R(-4, 4), 34 + R(-7, 7), R(0, 3), R(4, 7)); g.stroke(); } g.fillStyle = 'rgba(8,2,2,.9)'; g.beginPath(); g.arc(w / 2, h / 2, 17, 0, 7); g.fill(); });
  const N = 150; D.eyesW = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new Mat({ map: scratch, transparent: true, depthWrite: false, roughness: .8, polygonOffset: true, polygonOffsetFactor: -1 }), N); { const R = rng(88), m = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = V(0, 1, 0); let i = 0; while (i < N) { const s = R() < .5 ? -1 : 1, z = R(-29.5, -.4), y = R(.35, 2.35), k = R(.1, .34); if (Object.values(DOORS).some(d => Math.sign(d[0]) === s && Math.abs(d[1] - z) < .75)) continue; q.setFromAxisAngle(ax, -s * HP); m.compose(V(s * 1.294, y, z), q, V(k, k * R(.6, 1), 1)); D.eyesW.setMatrixAt(i++, m); } } D.eyesW.count = 0; D.eyesW.frustumCulled = false; scene.add(D.eyesW);
  // olhos nos vidros
  const iris = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9bfa2'; g.fillRect(0, 0, w, h); g.fillStyle = '#5d6f62'; g.fillRect(0, 0, w, 21); g.fillStyle = '#050505'; g.fillRect(0, 0, w, 9); g.strokeStyle = '#7a2318'; const R = rng(4); for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(R(0, w), h); g.lineTo(R(0, w), R(40, 90)); g.stroke(); } });
  D.eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(.0165, 12, 10).rotateX(HP), new Mat({ map: iris, roughness: .2 }), eyeAt.length); D.eyes.frustumCulled = false; scene.add(D.eyes);
  const dummy = new THREE.Object3D(); W.lookEyes = p => { eyeAt.forEach((e, i) => { dummy.position.copy(e); dummy.lookAt(p); dummy.updateMatrix(); D.eyes.setMatrixAt(i, dummy.matrix); }); D.eyes.instanceMatrix.needsUpdate = true; }; W.lookEyes(V(0, 1.6, 0));
  // fusíveis
  const FP = { exame: [5.65, .87, -7.55], enfermaria: null, banheiro: [-6.3, .93, -15.3], cirurgia: [5.2, 1.08, -14.55], infantil: [-5.2, .68, -24.9] };
  D.fuses = {}; for (const k of Object.keys(FP)) { const f = fuse(); f.visible = false; if (FP[k]) f.position.set(...FP[k]); f.rotation.z = HP; scene.add(f); D.fuses[k] = f; }
  D.key = add(group(q => { q.rod(M.steel, V(-.05, 0, 0), V(.05, 0, 0), .005); const t = new THREE.TorusGeometry(.022, .005, 6, 16); t.rotateX(HP); t.translate(-.07, 0, 0); q.add(M.steel, t); q.box(M.steel, .04, 0, .014, .02, .004, .022); q.box(M.red, -.12, 0, .01, .06, .004, .03); })); D.key.visible = false;
  return W;
}
const fuseGlow = new Mat({ color: 0x7a4a20, emissive: 0xff7a1e, emissiveIntensity: .55, roughness: .15 });
export function fuse() { const q = new Builder(); q.rod(fuseGlow, V(0, -.045, 0), V(0, .045, 0), .02, .02, 14); for (const s of [-1, 1]) q.rod(M.steel, V(0, s * .04, 0), V(0, s * .068, 0), .023, .023, 14); return q.build(); }

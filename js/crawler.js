// O paciente: anda de quatro, pelo chão e pelo teto, com a cabeça virada ao contrário.
import * as THREE from 'three';
import { Builder, V, smooth } from './kit.js';
import { mats, head, hand, limb } from './nurse.js';

const C = v => { const k = .62 - .25 * v; return [k, k * .93, k * .86]; };
function part(fn) { const b = new Builder(); fn(b); return b.build(); }

export class Crawler {
  constructor(scene) {
    this.root = new THREE.Group(); this.root.visible = false; scene.add(this.root);
    this.b = new THREE.Group(); this.root.add(this.b);
    this.b.add(part(b => {
      b.add(mats.skin, limb([V(0, .02, -.42), V(0, .07, -.26), V(0, .12, -.05), V(0, .09, .16), V(0, .02, .33)], [.07, .115, .075, .135, .15, .06], 16, v => { const r = .66 - .35 * Math.max(0, Math.sin(v * 70)) * smooth(v, .45, .6); return [r, r * .92, r * .85]; }, 60));
      for (let i = 0; i < 13; i++) { const t = i / 12, g = new THREE.SphereGeometry(.019, 7, 5); g.scale(.8, 1.3, 1); g.translate(0, .115 + .1 * Math.sin(t * Math.PI), -.4 + t * .7); b.add(mats.skin, g, [.55, .5, .46]); }
    }));
    this.head = new THREE.Group(); this.head.position.set(0, .05, .36); this.b.add(this.head);
    const h = part(b => head(b, { open: 1.35, bald: true })); h.rotation.set(-.5, 0, Math.PI * .88); h.position.set(0, .02, .09); h.scale.setScalar(1.12); this.head.add(h);
    this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
      const up = new THREE.Group(), lo = new THREE.Group(); up.position.set(s * .12, .03, f > 0 ? .22 : -.34);
      up.add(part(b => b.add(mats.skin, limb([V(0, 0, 0), V(s * .2, .17, 0), V(s * .4, .3, 0)], [.05, .034, .028], 9, C))));
      lo.position.set(s * .4, .3, 0); up.add(lo);
      lo.add(part(b => { b.add(mats.skin, limb([V(0, 0, 0), V(s * .06, -.32, 0), V(s * .08, -.62, .02)], [.03, .024, .016], 9, C)); hand(b, V(s * .08, -.63, .02), V(s * .15, -.18, 1), s, .22, .34); }));
      this.b.add(up); return { up, lo, s, f, ph: (s > 0) === (f > 0) ? 0 : Math.PI };
    });
    this.path = null; this.t = 0;
  }
  // corre pelos pontos; y=0 chão, y alto = teto
  run(pts, speed, done) { this.path = pts; this.i = 0; this.speed = speed; this.done = done; this.root.visible = true; this.root.position.copy(pts[0]); this.pause = 0; }
  stop() { this.path = null; this.root.visible = false; }
  update(dt) {
    if (!this.root.visible) return;
    const moving = this.path && this.pause <= 0; if (this.pause > 0) this.pause -= dt;
    if (moving) {
      const p = this.root.position, q = this.path[this.i + 1], d = q.clone().sub(p), L = d.length(), st = this.speed * dt, roof = q.y > 1;
      if (L < st) { p.copy(q); if (++this.i >= this.path.length - 1) { const f = this.done; this.path = null; f?.(); return; } }
      else { p.addScaledVector(d, st / L); this.root.rotation.y = Math.atan2(d.x, d.z) ; }
      this.b.rotation.z = roof ? Math.PI : 0; this.b.position.y = roof ? -.36 : .36;
      this.t += st * 6.2;
    } else this.t += dt * .6;
    const j = Math.floor(this.t * 5) / 5, w = moving ? this.t * .6 + j * .4 : this.t;
    for (const l of this.legs) { const a = w + l.ph, g = moving ? 1 : .12; l.up.rotation.y = -l.s * l.f * .35 + Math.sin(a) * .62 * g * -l.s; l.up.rotation.z = Math.max(0, Math.cos(a)) * .34 * g * l.s; l.lo.rotation.z = Math.max(0, Math.cos(a)) * -.3 * g * l.s; }
    if (this.path) this.b.rotation.x = Math.sin(w * 2) * .05; this.head.rotation.set(Math.sin(this.t * 3.1) * .12, Math.sin(this.t * 2.3) * .3, Math.sin(this.t * 7) * .1);
  }
}

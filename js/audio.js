// Som 3D: cada barulho sai do lugar certo em volta da cabeça.
const NAMES = 'drone rain hum tense step0 step1 step2 step3 bare breath scream shriek farscream growl croak moan gasp skitter crash boom sting slam relay knock rattle creak wheel ring pick phone thunder0 thunder1 music cry heart fuse insert click ding motor eldoor drip zap unlock keys dial water sheet flesh glass w0 w1 w2 w3 w4 w5 w6 w7 phone2 laugh thud snip humm boots bull huff leap oldscream docvoice steam gen beep denied page grind phone3 phone4'.split(' ');
export class Sound {
  constructor() { this.buf = {}; this.live = new Set(); this.raw = {}; }
  load(tick) { return Promise.all(NAMES.map(n => fetch(`snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => { this.raw[n] = b; tick(); }).catch(() => tick()))); }
  async start() { // precisa de um toque da pessoa
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); c.resume();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 9; comp.attack.value = .002; comp.release.value = .2;
    this.out = c.createGain(); this.out.gain.value = 1.15; this.out.connect(comp).connect(c.destination);
    // eco do prédio vazio
    this.bed = c.createGain(); this.bed.connect(this.out);
    const n = c.sampleRate * 2.2, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((Math.random() * 2 - 1) - y) * (.75 - .6 * t); d[i] = y * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1); } }
    const rev = c.createConvolver(); rev.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .5; this.wet.connect(rev).connect(this.out);
    await Promise.all(Object.entries(this.raw).map(([n, b]) => c.decodeAudioData(b.slice(0)).then(x => { this.buf[n] = x; }).catch(() => {})));
  }
  play(n, { at, vol = 1, rate = 1, loop = false, ref = 1.2, roll = 1.3, delay = 0 } = {}) {
    const h = { n, at, stop() {}, vol() {}, move() {}, rate() {}, muf() {} }; if (!this.buf[n] || this.ctx.state === 'closed') return h;
    if (vol > .6 && (/^(scream|shriek|sting|leap|oldscream|docvoice|bull)$/.test(n))) this.onScare?.();
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; s.loop = loop; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    let p, f; if (at) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = this.block?.(at) ? 620 : 20000; p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; g.connect(f).connect(p); p.connect(this.out); p.connect(this.wet); } else g.connect(n === 'drone' ? this.bed : this.out);
    s.start(c.currentTime + delay); this.live.add(h); s.onended = () => this.live.delete(h);
    h.stop = (f = .15) => { g.gain.setTargetAtTime(0, c.currentTime, f / 3); try { s.stop(c.currentTime + f * 2); } catch { } this.live.delete(h); };
    h.vol = v => g.gain.setTargetAtTime(v, c.currentTime, .08); h.muf = b => f?.frequency.setTargetAtTime(b ? 620 : 20000, c.currentTime, .12); h.rate = v => { s.playbackRate.value = v; };
    h.move = q => { if (p) { p.positionX.value = q.x; p.positionY.value = q.y; p.positionZ.value = q.z; } }; return h;
  }
  ear(p, f, u) { const l = this.ctx?.listener; if (!l) return; if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = u.x; l.upY.value = u.y; l.upZ.value = u.z; } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); } }
  // silêncio repentino: o prédio prende a respiração antes do golpe
  duck(t) { const g = this.bed?.gain, n = this.ctx?.currentTime; if (!g) return; g.cancelScheduledValues(n); g.setTargetAtTime(0, n, .12); g.setTargetAtTime(1, n + t, .5); }
  hush() { for (const h of [...this.live]) h.stop(.1); }
}
export const SOUNDS = NAMES.length;

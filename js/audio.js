// Som 3D: cada barulho sai do lugar certo em volta da cabeça.
import { QUEST } from './kit.js';
import { get } from './load.js';
const NAMES = 'drone rain hum tense step0 step1 step2 step3 bare breath scream shriek farscream growl croak moan gasp skitter crash boom sting slam relay knock rattle creak wheel ring pick phone thunder0 thunder1 music cry heart fuse insert click ding motor eldoor drip zap unlock keys dial water sheet flesh glass w0 w1 w2 w3 w4 w5 w6 w7 phone2 laugh thud snip humm boots bull huff leap oldscream docvoice steam gen beep denied page grind phone3 phone4 bgm ten1 ten2 b_enf b_cego b_port b_salt b_doc b_velha suga lub dub voz1 b_sorriso chiado dentes aurora pa1 pa2 pa3 pa4 pa5 pa6 pa7 descalca unhas assobio pisca valsa arrasta presenca macaneta folego radinho corda b_enf2 b_cego2 b_port2 b_salt2 b_velha2 a_cego a_port a_salt a_enf zumbido sobe cluster cluster2 boa ze1 ze2 ze3 ze4 ze5'.split(' ');
const LOOP = { bgm: 64, ten1: 24, ten2: 16, sobe: 24 }; // laços com emenda perfeita
export class Sound {
  constructor() { this.buf = {}; this.live = new Set(); this.want = false; try { this.off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000); } catch { } }
  load() { return Promise.all(NAMES.map(n => get(`snd/${n}.mp3`).then(b => b && (this.off || this.ctx).decodeAudioData(b.slice(0))).then(x => { if (x) this.buf[n] = x; }).catch(() => { }))); }
  // precisa rodar DENTRO do toque no botão, antes de pedir o VR: depois disso o navegador deixa o som mudo
  wake() {
    this.want = true; if (this.ctx) { this.ctx.resume().catch(() => { }); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: QUEST ? 'balanced' : 'interactive' }); c.resume().catch(() => { });
    const z = c.createBufferSource(); z.buffer = c.createBuffer(1, 256, c.sampleRate); z.connect(c.destination); z.start();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 9; comp.attack.value = .002; comp.release.value = .2;
    this.out = c.createGain(); this.out.gain.value = QUEST ? 1.6 : 1.2; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = .4; this.out.connect(this.lp).connect(comp).connect(c.destination);
    // eco do prédio vazio
    this.bed = c.createGain(); this.bed.connect(this.out); this.hot = c.createGain(); this.hot.gain.value = QUEST ? 1.5 : 1.25; this.hot.connect(comp); // o bote passa por cima de tudo
    const n = Math.floor(c.sampleRate * (QUEST ? 1.3 : 2.2)), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((Math.random() * 2 - 1) - y) * (.75 - .6 * t); d[i] = y * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1); } }
    const rev = c.createConvolver(); rev.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .5; this.wet.connect(rev).connect(this.out);
  }
  sleep() { this.want = false; this.ctx?.suspend().catch(() => { }); }
  keep() { if (this.want && this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); } // se o aparelho calar o som, religa
  play(n, { at, vol = 1, rate = 1, loop = false, ref = 1.2, roll = 1.3, delay = 0 } = {}) {
    const h = { n, at, stop() {}, vol() {}, move() {}, rate() {}, muf() {} }; if (!this.buf[n] || !this.ctx || this.ctx.state === 'closed') return h;
    if (this.mute > this.ctx.currentTime && /^(scream|shriek|sting|leap|oldscream|docvoice|gasp|laugh)$/.test(n)) return h;
    if (vol > .6 && (/^(scream|shriek|sting|leap|oldscream|docvoice|bull)$/.test(n))) this.onScare?.();
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; s.loop = loop; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    let p, f; if (at) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = this.block?.(at) ? 620 : 20000; p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; g.connect(f).connect(p); p.connect(this.out); p.connect(this.wet); } else g.connect(n === 'drone' || LOOP[n] ? this.bed : this.out);
    if (LOOP[n]) { s.loop = true; s.loopStart = .25; s.loopEnd = .25 + LOOP[n]; s.start(c.currentTime + delay, .25); } else s.start(c.currentTime + delay); this.live.add(h); s.onended = () => this.live.delete(h);
    h.stop = (f = .15) => { g.gain.setTargetAtTime(0, c.currentTime, f / 3); try { s.stop(c.currentTime + f * 2); } catch { } this.live.delete(h); };
    h.vol = (v, k = .08) => g.gain.setTargetAtTime(v, c.currentTime, k); h.muf = b => f?.frequency.setTargetAtTime(b ? 620 : 20000, c.currentTime, .12); h.rate = v => { s.playbackRate.value = v; };
    h.move = q => { if (p) { p.positionX.value = q.x; p.positionY.value = q.y; p.positionZ.value = q.z; } }; return h;
  }
  ear(p, f, u) { const l = this.ctx?.listener; if (!l) return; if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = u.x; l.upY.value = u.y; l.upZ.value = u.z; } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); } }
  // tudo cala por um instante; depois volta
  hold(t) { const g = this.out?.gain, n = this.ctx?.currentTime; if (!g) return; const v = QUEST ? 1.6 : 1.2; g.cancelScheduledValues(n); g.setTargetAtTime(0, n, .015); g.setTargetAtTime(v, n + t, .25); }
  hit(n, vol = 1, calmo) { const b2 = n + '2'; if (/^b_/.test(n) && this.buf[b2]) { this.vez ||= {}; if (this.vez[n] = !this.vez[n]) n = b2; } if (!this.buf[n] || !this.ctx) return; const c = this.ctx, s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = vol; s.buffer = this.buf[n]; s.connect(g).connect(this.hot); s.start(); if (!calmo) { this.mute = c.currentTime + .9; this.onScare?.(n); } return { stop(f = .05) { g.gain.setTargetAtTime(0, c.currentTime, f / 3); try { s.stop(c.currentTime + f * 2); } catch { } } }; }
  // depois do golpe o mundo fica debaixo d'água e volta aos poucos
  abafa(t) { const f = this.lp?.frequency, n = this.ctx?.currentTime; if (!f) return; f.cancelScheduledValues(n); f.setValueAtTime(260, n); f.exponentialRampToValueAtTime(700, n + t * .55); f.exponentialRampToValueAtTime(20000, n + t); }
  // cada sala ecoa do seu jeito
  sala(v) { if (this.wv === v || !this.wet) return; this.wv = v; this.wet.gain.setTargetAtTime(v, this.ctx.currentTime, .4); }
  // silêncio repentino: o prédio prende a respiração antes do golpe
  duck(t) { const g = this.bed?.gain, n = this.ctx?.currentTime; if (!g) return; g.cancelScheduledValues(n); g.setTargetAtTime(0, n, .12); g.setTargetAtTime(1, n + t, .5); }
  hush() { for (const h of [...this.live]) h.stop(.1); }
}

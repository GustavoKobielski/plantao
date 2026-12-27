// Baixa tudo antes de liberar o jogo: poucas conexões por vez, tenta de novo se travar e guarda no aparelho para a próxima vez.
import { FILES } from './files.js';
const info = new Map(FILES.map(([p, n, v]) => [p, { n, v }])), jobs = new Map();
export const prog = { got: 0, all: 0, fail: [], retry: 0, last: performance.now() };
let store = null; const opened = (async () => { try { store = await caches.open('plantao'); } catch { } })();
async function once(url, onBytes) {
  const ac = new AbortController(); let t; const alive = () => { clearTimeout(t); t = setTimeout(() => ac.abort(), 12000); }; alive();
  try {
    const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(r.status); if (!r.body) return await r.arrayBuffer();
    const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); parts.push(value); n += value.length; onBytes(n); }
    const o = new Uint8Array(n); let k = 0; for (const p of parts) { o.set(p, k); k += p.length; } return o.buffer;
  } finally { clearTimeout(t); }
}
async function bytes(path, late) {
  const f = info.get(path) || { n: 1, v: '0' }, url = `${path}?v=${f.v}`; let mine = 0; const add = n => { if (late) return; const q = Math.min(n, f.n); prog.got += q - mine; mine = q; prog.last = performance.now(); };
  await opened; try { const h = store && await store.match(url); if (h) { const b = await h.arrayBuffer(); if (b.byteLength === f.n) { add(f.n); return b; } } } catch { }
  for (let k = 0; k < 6; k++) { try { const b = await once(url, add); if (info.has(path) && b.byteLength !== f.n) throw new Error('incompleto'); add(f.n); try { store?.put(url, new Response(b.slice(0))).catch(() => { }); } catch { } return b; } catch { add(0); prog.retry++; await new Promise(r => setTimeout(r, 500 + k * 900)); } }
  prog.fail.push(path); add(f.n); return null;
}
const now = [], after = []; let busy = 0; const pump = () => { while (busy < 6 && (now.length || after.length)) { const j = now.shift() || after.shift(); busy++; bytes(j.path, j.late).then(j.ok).finally(() => { busy--; pump(); }); } };
// late = chega depois e não segura o botão de jogar
export function get(path, late = false) { if (jobs.has(path)) return jobs.get(path); const p = new Promise(ok => (late ? after : now).push({ path, ok, late })); if (!late) prog.all += info.get(path)?.n || 1; jobs.set(path, p); setTimeout(pump); return p; }
export async function tidy() { try { await opened; const ok = new Set(FILES.map(([p, , v]) => new URL(`${p}?v=${v}`, location.href).href)); for (const r of await store.keys()) if (!ok.has(r.url)) store.delete(r); } catch { } }
export async function image(path, late) { const b = await get(path, late); if (!b) return null; const u = URL.createObjectURL(new Blob([b], { type: path.endsWith('png') ? 'image/png' : 'image/jpeg' })), i = new Image(); i.src = u; try { await i.decode(); } catch { return null; } return i; }

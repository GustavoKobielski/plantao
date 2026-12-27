// Tela de carregamento: começa antes de tudo e só libera o botão quando o jogo está inteiro na memória.
import { prog, tidy, get } from './load.js';
import { FILES } from './files.js';
const $ = i => document.getElementById(i), mb = n => (n / 1e6).toFixed(1).replace('.', ','), t0 = performance.now(); let livre = false, pronto = false;
for (const [p] of FILES) get(p, /tex\/(conc|card)/.test(p));
export function liberar(ok) { if (ok) pronto = true; if (livre || !pronto) return; livre = true; clearInterval(w); $('go').disabled = $('govr').disabled = $('cont').disabled = false; $('barw').classList.add('done'); $('pct').textContent = prog.fail.length ? 'Alguns arquivos não chegaram. Dá para jogar, mas recarregue se algo estranho aparecer.' : ''; tidy(); }
const w = setInterval(() => { const k = Math.min(1, prog.got / prog.all), parou = performance.now() - prog.last > 7000; $('bar').style.transform = `scaleX(${k})`; if (k > .9 && performance.now() - prog.last > 14000 && window.plantao) return liberar(true); $('pct').textContent = k >= 1 ? 'Preparando…' : `Baixando ${mb(prog.got)} de ${mb(prog.all)} MB (${Math.round(k * 100)}%). ${parou ? 'A internet parou. Tentando de novo…' : performance.now() - t0 > 9000 ? 'Internet lenta. O botão libera sozinho, e na próxima vez abre na hora.' : 'O botão libera sozinho.'}`; }, 250);

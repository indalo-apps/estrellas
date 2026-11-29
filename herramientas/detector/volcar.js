// Vuelca las líneas de construcción de un patrón: por paso y los tramos entre cruces
const path = require('path'), RUTA = f => path.join(__dirname, '../../src/js', f);
global.GEO = require(path.join(__dirname, '../../src/dibujo/geometria.js'));
global.TRAZOS2 = require(RUTA('trazos2.js'));
const L = require(RUTA('losetas.js')), G = GEO;
const id = process.argv[2], pat = L.find(p => p.id === id);
const segsDe = e => e.t === 'l' ? [[e.a, e.b]] : e.t === 'p' ? e.v.slice(0, e.z ? e.v.length : e.v.length - 1).map((p, i) => [p, e.v[(i + 1) % e.v.length]]) : [];
const pasos = pat.pasos.map(p => ({ l: (p.cons || []).flatMap(segsDe).map(([a, b]) => [a.x, a.y, b.x, b.y]), c: (p.cons || []).filter(e => e.t === 'c').map(e => [e.c.x, e.c.y, e.r]), k: (p.cons || []).filter(e => e.t === 'k').map(e => [e.c.x, e.c.y, e.r, e.a1, e.a2]) }));
// tramos entre cruces (solo rectas)
const S = pasos.flatMap(p => p.l), C = pasos.flatMap(p => p.c.concat(p.k.map(k => k.slice(0, 3))));
const tr = [];
for (const s of S) {
  const a = G.P(s[0], s[1]), b = G.P(s[2], s[3]), d = G.sub(b, a), ts = [0, 1];
  for (const r of S) { if (r === s) continue; const c = G.P(r[0], r[1]), e = G.sub(G.P(r[2], r[3]), c), den = G.crs(d, e); if (Math.abs(den) < 1e-12) continue; const w = G.sub(c, a), t = G.crs(w, e) / den, u = G.crs(w, d) / den; if (t > 1e-9 && t < 1 - 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(t); }
  for (const c of C) for (const q of G.XC({ a, b }, { c: G.P(c[0], c[1]), r: c[2] })) { const t = G.dot(G.sub(q, a), d) / G.dot(d, d); if (t > 1e-9 && t < 1 - 1e-9) ts.push(t); }
  ts.sort((x, y) => x - y);
  for (let i = 0; i < ts.length - 1; i++) if (ts[i + 1] - ts[i] > 1e-7) { const p = G.add(a, G.mul(d, ts[i])), q = G.add(a, G.mul(d, ts[i + 1])); tr.push([p.x, p.y, q.x, q.y]); }
}
console.log(JSON.stringify({ pasos, tramos: tr, borde: (pat.borde || []).map(p => [p.x, p.y]) }));

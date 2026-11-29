/* ===== Kit de dibujo · geometría con regla y compás (© 2026 Carlos Moreno Otto) =====
   Todo se calcula con regla y compás: cada punto es el corte de dos líneas o de una línea y una circunferencia,
   como en los libros y los packs que siguen las apps. Coordenadas matemáticas (y hacia arriba), circunferencia de partida de radio 1.
   Sirve en la página y en node (pruebas).                                                                        */
const GEO = (function () {
  const R = Math.PI / 180, EPS = 1e-9;
  const P = (x, y) => ({ x, y });
  const pol = (r, a) => P(r * Math.cos(a * R), r * Math.sin(a * R));
  const cp = a => pol(1, a);                       // punto de la circunferencia de partida
  const sub = (a, b) => P(a.x - b.x, a.y - b.y), add = (a, b) => P(a.x + b.x, a.y + b.y), mul = (a, k) => P(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, crs = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), dist = (a, b) => len(sub(a, b));
  const rotP = (p, a) => { const c = Math.cos(a * R), s = Math.sin(a * R); return P(p.x * c - p.y * s, p.x * s + p.y * c); };
  const espP = (p, a) => { const c = Math.cos(2 * a * R), s = Math.sin(2 * a * R); return P(p.x * c + p.y * s, p.x * s - p.y * c); }; // espejo en la recta por el centro de ángulo a
  // Elementos: segmento {t:'l',a,b}, circunferencia {t:'c',c,r}, poligonal {t:'p',v:[…],z:cerrada}
  const seg = (a, b) => ({ t: 'l', a, b });
  const circ = (c, r) => ({ t: 'c', c, r });
  const poli = (v, z) => ({ t: 'p', v, z: !!z });
  const mapE = (e, f) => e.t === 'l' ? seg(f(e.a), f(e.b)) : e.t === 'c' ? circ(f(e.c), e.r) : poli(e.v.map(f), e.z);
  // Arco de circunferencia {t:'k', c, r, a1, a2}: de a1 a a2 (grados, en sentido contrario a las agujas del reloj)
  const arco = (c, r, a1, a2) => ({ t: 'k', c, r, a1, a2 });
  // Marca corta del compás: arco de centro c y radio r alrededor del punto q (±h grados)
  const marca = (c, r, q, h) => { const a = Math.atan2(q.y - c.y, q.x - c.x) / R; h = h || 14; return arco(c, r, a - h, a + h); };
  // Rótulo (una letra junto a un punto): {t:'x', p, s, d} con d = dirección hacia donde se aparta el texto
  const rotulo = (p, s, d) => ({ t: 'x', p, s, d: d === undefined ? Math.atan2(p.y, p.x) / R : d });
  const rotE = (e, a) => !e.t ? rotP(e, a) : e.t === 'x' ? rotulo(rotP(e.p, a), e.s, e.d + a) : e.t === 'k' ? arco(rotP(e.c, a), e.r, e.a1 + a, e.a2 + a) : mapE(e, p => rotP(p, a));
  const espE = (e, a) => mapE(e, p => espP(p, a));
  const giros = (els, n, paso, desde) => { const o = []; for (let k = desde || 0; k < n; k++) for (const e of [].concat(els)) o.push(rotE(e, k * paso)); return o; };
  // Recta por el punto p con dirección d (grados), a una distancia «off» del centro (normal = d+90)
  const recta = (d, off, L) => { L = L || 1.2; const n = pol(off, d + 90), u = pol(L, d); return seg(add(n, mul(u, -1)), add(n, u)); };
  // Corte de dos rectas (infinitas)
  function X(l1, l2) {
    const r = sub(l1.b, l1.a), s = sub(l2.b, l2.a), d = crs(r, s);
    if (Math.abs(d) < EPS) throw new Error('rectas paralelas');
    const t = crs(sub(l2.a, l1.a), s) / d; return add(l1.a, mul(r, t));
  }
  // Cortes de una recta con una circunferencia
  function XC(l, c) {
    const d = sub(l.b, l.a), f = sub(l.a, c.c), A = dot(d, d), B = 2 * dot(f, d), C = dot(f, f) - c.r * c.r, D = B * B - 4 * A * C;
    if (D < -EPS) return []; const q = Math.sqrt(Math.max(0, D));
    return [(-B - q) / (2 * A), (-B + q) / (2 * A)].map(t => add(l.a, mul(d, t)));
  }
  // Cortes de dos circunferencias
  function CC(c1, c2) {
    const d = dist(c1.c, c2.c), a = (c1.r * c1.r - c2.r * c2.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, c1.r * c1.r - a * a));
    const m = add(c1.c, mul(sub(c2.c, c1.c), a / d)), u = mul(P(-(c2.c.y - c1.c.y), c2.c.x - c1.c.x), h / d);
    return [add(m, u), sub(m, u)];
  }
  const cerca = (pts, q) => pts.reduce((m, p) => dist(p, q) < dist(m, q) ? p : m);
  // Desde p en la dirección u, el primer corte con alguno de los segmentos (t > 0)
  function rayo(p, u, segs) {
    let mejor = null;
    for (const s of segs) {
      const r = sub(s.b, s.a), d = crs(u, r); if (Math.abs(d) < EPS) continue;
      const w = sub(s.a, p), t = crs(w, r) / d, v = crs(w, u) / d;
      if (t > 1e-7 && v > -1e-9 && v < 1 + 1e-9 && (!mejor || t < mejor.t)) mejor = { t, q: add(p, mul(u, t)) };
    }
    return mejor && mejor.q;
  }
  // De todos los cruces entre los segmentos de A y los de B, el más cercano al punto aproximado q
  // (q solo sirve para elegir el cruce que señala el libro; el punto que se devuelve es exacto)
  function cruce(A, B, q) {
    let mejor = null;
    const enS = (s, p) => { const r = sub(s.b, s.a), t = dot(sub(p, s.a), r) / dot(r, r); return t > -1e-7 && t < 1 + 1e-7; };
    for (const a of A) for (const b of B) {
      let p; if (a.t === 'c' && b.t === 'c') { for (const x of CC(a, b)) if (!mejor || dist(x, q) < dist(mejor, q)) mejor = x; continue; }
      if (a.t === 'c' || b.t === 'c') { const c = a.t === 'c' ? a : b, l = a.t === 'c' ? b : a; for (const x of XC(l, c)) if (enS(l, x) && (!mejor || dist(x, q) < dist(mejor, q))) mejor = x; continue; }
      try { p = X(a, b); } catch (e) { continue; }
      if (enS(a, p) && enS(b, p) && (!mejor || dist(p, q) < dist(mejor, q))) mejor = p;
    }
    if (!mejor || dist(mejor, q) > 0.05) throw new Error('No encuentro el cruce cerca de ' + q.x.toFixed(3) + ',' + q.y.toFixed(3));
    return mejor;
  }
  // Diámetros de la división en n partes (con un poco de salida fuera de la circunferencia)
  const diametros = (n, a0) => { const o = []; for (let k = 0; k < n / 2; k++) { const a = a0 + k * 360 / n; o.push(seg(pol(1.1, a), pol(1.1, a + 180))); } return o; };
  const cadena = (pts, z) => { const o = []; for (let i = 0; i < pts.length - (z ? 0 : 1); i++) o.push(seg(pts[i], pts[(i + 1) % pts.length])); return o; };

  return { R, P, pol, cp, sub, add, mul, dot, crs, len, dist, rotP, espP, seg, circ, poli, rotE, espE, mapE, arco, marca, rotulo, giros, recta, X, XC, CC, cerca, rayo, cruce, diametros, cadena };
})();
if (typeof module !== 'undefined') module.exports = GEO;

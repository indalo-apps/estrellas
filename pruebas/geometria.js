// Pruebas del contenido, sin navegador: geometría de las siete estrellas, piezas para colorear y simetrías.
// Uso: node pruebas/geometria.js
global.GEO = require('../src/dibujo/geometria.js'); global.TRAZOS = require('../src/js/trazos.js');
const PAT = require('../src/js/patrones.js'), CARAS = require('../src/js/caras.js'), G = GEO;
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, bien = () => ok++;
const comprobar = (c, m) => c ? bien() : fallo(m);
const segsDe = e => e.t === 'l' ? [[e.a, e.b]] : e.t === 'p' ? e.v.slice(0, e.z ? e.v.length : e.v.length - 1).map((p, i) => [p, e.v[(i + 1) % e.v.length]]) : [];
const enSeg = ([a, b], p, tol = 1e-6) => { const d = G.sub(b, a), L = G.len(d); if (Math.abs(G.crs(d, G.sub(p, a))) / L > tol) return false; const t = G.dot(G.sub(p, a), d) / (L * L); return t > -1e-6 && t < 1 + 1e-6; };
const enRecta = ([a, b], p, tol = 1e-6) => { const d = G.sub(b, a); return Math.abs(G.crs(d, G.sub(p, a))) / G.len(d) < tol; };
const enCirc = (c, p) => Math.abs(G.dist(c.c, p) - c.r) < 1e-6;
comprobar(PAT.length === 7, 'Tienen que ser siete estrellas');
const PASOS_LIBRO = { bagdad: 7, 'cairo-qaytbay': 10, konya: 9, delhi: 7, damasco: 12, 'cairo-hasan': 12, fez: 20 };
for (const pat of PAT) {
  const n = pat.id;
  comprobar(pat.pasos.length === PASOS_LIBRO[n], `${n}: el libro tiene ${PASOS_LIBRO[n]} pasos y la app ${pat.pasos.length}`);
  comprobar(pat.pasos[pat.pasos.length - 1].fin, `${n}: el último paso es «terminado»`);
  comprobar(pat.pasos[0].inicio && pat.pasos[0].cons.filter(e => e.t === 'l').length === pat.div / 2, `${n}: el paso 1 divide la circunferencia en ${pat.div} partes`);
  let lineas = [], circs = [];
  pat.pasos.forEach((p, k) => {
    comprobar(p.txt && p.txt.length > 10, `${n} paso ${k + 1}: falta el texto`);
    const todo = [...(p.cons || []), ...(p.tinta || [])];
    comprobar(p.fin || todo.length > 0, `${n} paso ${k + 1}: no dibuja nada`);
    // Todo cabe en el dibujo (viewBox de ±1,17)
    for (const e of todo) {
      const pts = e.t === 'c' ? [G.add(e.c, G.P(e.r, e.r)), G.sub(e.c, G.P(e.r, e.r))] : e.t === 'l' ? [e.a, e.b] : e.v;
      for (const q of pts) if (!(Math.abs(q.x) <= 1.16 && Math.abs(q.y) <= 1.16) || !isFinite(q.x)) { fallo(`${n} paso ${k + 1}: se sale del dibujo (${q.x.toFixed(3)}, ${q.y.toFixed(3)})`); break; }
    }
    // Cruces marcados y puntos del compás: son cruces de lo ya trazado
    (p.cons || []).forEach(e => { if (e.t === 'c') circs.push(e); else lineas.push(...segsDe(e)); });
    const marcas = [...(p.cuadros || []), ...(p.compas || [])];
    for (const q of marcas) {
      const nl = lineas.filter(s => enSeg(s, q)).length + circs.filter(c => enCirc(c, q)).length + (G.len(q) < 1e-9 ? 2 : 0);
      comprobar(nl >= 2, `${n} paso ${k + 1}: el punto marcado (${q.x.toFixed(3)}, ${q.y.toFixed(3)}) no es un cruce`);
    }
    // Rotulador: cada vértice es un cruce de líneas de construcción y cada tramo va por una línea ya trazada
    for (const e of p.tinta || []) for (const s of segsDe(e)) {
      for (const q of s) {
        const nl = lineas.filter(l => enSeg(l, q)).length + circs.filter(c => enCirc(c, q)).length;
        comprobar(nl >= 2, `${n} paso ${k + 1}: el tramo empieza o acaba fuera de un cruce (${q.x.toFixed(4)}, ${q.y.toFixed(4)})`);
      }
      if (!p.libre && e.t !== 'k') comprobar(lineas.some(l => enRecta(l, s[0]) && enRecta(l, s[1])), `${n} paso ${k + 1}: un tramo de rotulador no va por ninguna línea de lápiz`);
    }
    (p.tinta || []).forEach(e => lineas.push(...segsDe(e)));
  });
  // Simetría del dibujo terminado: girado, cae sobre sí mismo
  const tinta = pat.pasos.flatMap(p => (p.tinta || []).flatMap(segsDe));
  let fuera = 0;
  for (const [a, b] of tinta) for (const t of [0.13, 0.5, 0.87]) { const q = G.rotP(G.add(a, G.mul(G.sub(b, a), t)), pat.giro); if (!tinta.some(s => enSeg(s, q, 1e-5))) fuera++; }
  comprobar(fuera === 0, `${n}: el dibujo no se repite al girarlo ${pat.giro}° (${fuera} puntos fuera)`);
  // Piezas para colorear: cubren justo el círculo (o el hexágono en Fez)
  const { caras, ngrupos } = CARAS.calcular(pat), A = caras.reduce((s, c) => s + c.A, 0);
  const esperada = pat.marco === 'hexagono' ? 3 * Math.sqrt(3) / 2 : 720 / 2 * Math.sin(2 * Math.PI / 720);
  comprobar(Math.abs(A - esperada) < 1e-6, `${n}: las piezas no cubren la figura (${A.toFixed(6)} frente a ${esperada.toFixed(6)})`);
  comprobar(caras.length >= 20 && ngrupos >= 4, `${n}: pocas piezas para colorear (${caras.length}, ${ngrupos} tipos)`);
  // Las piezas del mismo tipo se repiten con el giro: cada grupo tiene un número de piezas múltiplo del orden de giro (salvo la del centro)
  const orden = Math.round(360 / pat.giro);
  const cuenta = {}; caras.forEach(c => cuenta[c.g] = (cuenta[c.g] || 0) + 1);
  for (const [g, k] of Object.entries(cuenta)) { const c = caras.find(x => x.g == g); comprobar(k % orden === 0 || (k === 1 && c.r < 1e-6), `${n}: el tipo de pieza ${g} aparece ${k} veces (no es múltiplo de ${orden})`); }
}
// Cómo dividir la circunferencia: acaba en los mismos diámetros del paso 1, y los puntos marcados en la circunferencia son de la división
for (const pat of PAT) {
  const D = pat.division || [];
  comprobar(D.length >= 5, `${pat.id}: falta cómo dividir la circunferencia`);
  const fin = D[D.length - 1].cons.filter(e => e.t === 'l'), p1 = pat.pasos[0].cons.filter(e => e.t === 'l');
  const iguales = (s, r) => (G.dist(s.a, r.a) < 1e-9 && G.dist(s.b, r.b) < 1e-9) || (G.dist(s.a, r.b) < 1e-9 && G.dist(s.b, r.a) < 1e-9);
  comprobar(fin.length === p1.length && fin.every(s => p1.some(r => iguales(s, r))), `${pat.id}: la división no acaba en los diámetros del paso 1`);
  const angDiv = p1.flatMap(s => [s.a, s.b]).map(q => Math.atan2(q.y, q.x));
  const enDiv = q => angDiv.some(a => Math.abs(Math.atan2(Math.sin(Math.atan2(q.y, q.x) - a), Math.cos(Math.atan2(q.y, q.x) - a))) < 1e-9);
  // Los cuadros de los pasos en que se marcan puntos de la circunferencia con el compás (no A, B, C, D) son puntos de la división
  D.forEach((p, k) => { if (k < 1) return; (p.cuadros || []).filter(q => Math.abs(G.len(q) - 1) < 1e-9 && (p.cons || []).some(e => e.t === 'k' && Math.abs(G.dist(e.c, q) - e.r) < 1e-9 && G.len(e.c) > 0.99)).forEach(q => comprobar(enDiv(q), `${pat.id} división paso ${k + 1}: el punto (${q.x.toFixed(3)}, ${q.y.toFixed(3)}) no es de la división en ${pat.div}`)); });
  // Cada arco marca un punto que está sobre su circunferencia (el arco pasa por el cuadro que señala)
  D.forEach((p, k) => (p.cons || []).filter(e => e.t === 'k').forEach(e => {
    const m = G.add(e.c, G.pol(e.r, (e.a1 + e.a2) / 2));
    comprobar(Math.abs(m.x) < 1.17 && Math.abs(m.y) < 1.17, `${pat.id} división paso ${k + 1}: un arco se sale del dibujo`);
  }));
}
// Medidas conocidas
const P = id => PAT.find(p => p.id === id);
const dam = P('damasco').pasos;
comprobar(Math.abs(dam[5].cons[0].r - 0.5976) < 1e-3, 'Damasco: el radio de la circunferencia del paso 6 debe ser 0,598 del radio de partida');
comprobar(Math.abs(P('cairo-hasan').pasos[3].cons[0].r - Math.SQRT1_2) < 1e-9, 'Sultán Hasán: la circunferencia del paso 4 tiene radio √2/2');

// ===== Segundo libro: patrones en loseta =====
global.TRAZOS2 = require('../src/js/trazos2.js');
const LOS = require('../src/js/losetas.js');
// Pasos del libro; la app junta en uno los dos últimos («terminado en rojo» y «sin las líneas de construcción») cuando el libro los tiene
const PASOS_LIBRO2 = { cordoba: [7, 1], kairuan: [11, 1], 'ibn-tulun': [8, 0], esrefoglu: [11, 1], palatina: [4, 0], 'ak-medrese': [10, 1], 'abd-al-samad': [8, 1], omeyas: [9, 1], herat: [8, 1], chella: [11, 1], alhambra: [8, 1], jarraqan: [11, 1],
  'shah-jahan': [12, 1], 'al-fahidi': [11, 2], mustansiriya: [15, 1], 'ben-yusuf': [16, 1], itimad: [12, 1], alcazar: [14, 1] };   // Al Fahidi: la app junta también los pasos 5 y 6 del libro
// Arcos de rotulador (la Alhambra): en tramos cortos, como en caras.js
const segsT = e => { if (e.t !== 'k') return segsDe(e); const n = 24, q = i => G.add(e.c, G.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)); return [...Array(n)].map((_, i) => [q(i), q(i + 1)]); };
const extremosDe = e => e.t === 'k' ? [[G.add(e.c, G.pol(e.r, e.a1)), G.add(e.c, G.pol(e.r, e.a2))]] : segsDe(e);
comprobar(LOS.length >= 18 && LOS.every(p => p.libro === 2 && p.nivel === (p.n <= 8 ? 1 : p.n <= 12 ? 2 : 3)), 'Segundo libro: ocho patrones del nivel 1, cuatro del nivel 2 y los del nivel 3');
comprobar(LOS.map(p => p.n).join() === LOS.map((_, i) => i + 1).join(), 'Segundo libro: en el orden del libro');
for (const pat of LOS) {
  const n = pat.id, [lib, junta] = PASOS_LIBRO2[n] || [0, 0];
  comprobar(pat.pasos.length === lib - junta, `${n}: el libro tiene ${lib} pasos y la app ${pat.pasos.length}`);
  comprobar(pat.pasos[pat.pasos.length - 1].fin && pat.pasos[0].inicio, `${n}: empieza dividiendo la circunferencia y acaba en «terminado»`);
  // Chella no es loseta: su marco es la circunferencia (un polígono que la rodea para «dentro»)
  const circulo = pat.marco === 'circulo', B = pat.borde || [...Array(360)].map((_, i) => G.pol(1 / Math.cos(Math.PI / 360) + 1e-9, i)), bordes = B.map((q, i) => [q, B[(i + 1) % B.length]]);
  const enBorde = q => circulo ? Math.abs(G.len(q) - 1) < 1e-7 : bordes.some(s => enSeg(s, q));
  let lineas = [], circs = [];
  pat.pasos.forEach((p, k) => {
    comprobar(p.txt && p.txt.length > 10, `${n} paso ${k + 1}: falta el texto`);
    const todo = [...(p.cons || []), ...(p.tinta || [])];
    comprobar(p.fin || todo.length > 0, `${n} paso ${k + 1}: no dibuja nada`);
    for (const e of todo) {
      const pts = e.t === 'c' ? [G.add(e.c, G.P(e.r, e.r)), G.sub(e.c, G.P(e.r, e.r))] : e.t === 'k' ? [G.add(e.c, G.pol(e.r, e.a1)), G.add(e.c, G.pol(e.r, e.a2)), G.add(e.c, G.pol(e.r, (e.a1 + e.a2) / 2))] : e.t === 'l' ? [e.a, e.b] : e.v;
      for (const q of pts) if (!(Math.abs(q.x) <= 1.16 && Math.abs(q.y) <= 1.16) || !isFinite(q.x)) { fallo(`${n} paso ${k + 1}: se sale del dibujo (${q.x.toFixed(3)}, ${q.y.toFixed(3)})`); break; }
    }
    // Lo de rotulador queda dentro de la loseta
    for (const e of p.tinta || []) for (const sg of segsT(e)) for (const q of [...sg, G.mul(G.add(sg[0], sg[1]), .5)]) {
      const dentro = B.every((v, i) => G.crs(G.sub(B[(i + 1) % B.length], v), G.sub(q, v)) > -1e-7);
      if (!dentro) { fallo(`${n} paso ${k + 1}: un tramo de rotulador se sale de la loseta`); break; }
    }
    (p.cons || []).forEach(e => { if (e.t === 'c' || e.t === 'k') circs.push(e); else lineas.push(...segsDe(e)); });
    for (const q of [...(p.cuadros || []), ...(p.compas || [])]) {
      const nl = lineas.filter(s => enSeg(s, q)).length + circs.filter(c => enCirc(c, q)).length + (G.len(q) < 1e-9 ? 2 : 0);
      comprobar(nl >= 2, `${n} paso ${k + 1}: el punto marcado (${q.x.toFixed(3)}, ${q.y.toFixed(3)}) no es un cruce`);
    }
    for (const e of p.tinta || []) for (const sg of extremosDe(e)) {
      for (const q of sg) {
        const nl = lineas.filter(l => enSeg(l, q)).length + circs.filter(c => enCirc(c, q)).length;
        comprobar(nl >= 2, `${n} paso ${k + 1}: el tramo empieza o acaba fuera de un cruce (${q.x.toFixed(4)}, ${q.y.toFixed(4)})`);
      }
      if (!p.libre && e.t !== 'k') comprobar(lineas.some(l => enRecta(l, sg[0]) && enRecta(l, sg[1]) && enSeg(l, G.mul(G.add(sg[0], sg[1]), .5))), `${n} paso ${k + 1}: un tramo de rotulador no va por ninguna línea de lápiz`);
    }
    (p.tinta || []).forEach(e => lineas.push(...segsDe(e)));
  });
  const tinta = pat.pasos.flatMap(p => (p.tinta || []).flatMap(segsT));
  comprobar(tinta.length >= 4, `${n}: no hay rotulador`);
  let fuera = 0;
  for (const [a, b] of tinta) for (const t of [0.13, 0.5, 0.87]) { const q = G.rotP(G.add(a, G.mul(G.sub(b, a), t)), pat.giro); if (!tinta.some(s => enSeg(s, q, 1e-5))) fuera++; }
  comprobar(fuera === 0, `${n}: el dibujo no se repite al girarlo ${pat.giro}° (${fuera} puntos fuera)`);
  // Al repetir la loseta, cada línea que llega al borde sigue en la loseta de al lado
  const red = circulo ? [] : pat.marco === 'cuadrado' ? [G.P(2, 0), G.P(0, 2)] : [G.pol(Math.sqrt(3), pat.hex0 - 30), G.pol(Math.sqrt(3), pat.hex0 + 30)];
  const vecs = circulo ? [] : [red[0], red[1], G.sub(red[1], red[0])].flatMap(v => [v, G.mul(v, -1)]);
  const extremos = tinta.flatMap(s => s).filter(enBorde);
  let sueltos = 0;
  if (!circulo) for (const q of extremos) { const v = vecs.find(w => enBorde(G.add(q, w))); if (!v && !B.some(b => G.dist(b, q) < 1e-7)) { sueltos++; continue; } if (v && !extremos.some(r => G.dist(r, G.add(q, v)) < 1e-6)) sueltos++; }
  comprobar(sueltos === 0, `${n}: ${sueltos} líneas llegan al borde y no siguen en la loseta de al lado`);
  // Dentro de la loseta, ningún tramo de rotulador acaba en el aire (1.9.1: Kairuán tenía ocho «palitos» sueltos)
  let colgando = 0;
  for (const q of tinta.flatMap(s => s).filter(q => !enBorde(q))) {
    const n2 = tinta.filter(s => G.dist(s[0], q) < 1e-6 || G.dist(s[1], q) < 1e-6).length;
    if (n2 < 2 && !tinta.some(s => G.dist(s[0], q) > 1e-6 && G.dist(s[1], q) > 1e-6 && enSeg(s, q))) colgando++;
  }
  comprobar(colgando === 0, `${n}: ${colgando} tramos de rotulador acaban en el aire dentro de la loseta`);
  // Piezas para colorear: cubren justo la loseta
  const { caras, ngrupos } = CARAS.calcular(pat), A = caras.reduce((s, c) => s + c.A, 0);
  const esperada = circulo ? 360 * Math.sin(2 * Math.PI / 720) : pat.marco === 'cuadrado' ? 4 : 3 * Math.sqrt(3) / 2;
  comprobar(Math.abs(A - esperada) < 1e-6, `${n}: las piezas no cubren la loseta (${A.toFixed(6)} frente a ${esperada.toFixed(6)})`);
  comprobar(caras.length >= 5 && ngrupos >= 2, `${n}: pocas piezas para colorear (${caras.length}, ${ngrupos} tipos)`);
  // División de la circunferencia: las hexagonales, como en el primer libro; las cuadradas y Chella, dentro del cuadrado (2.4)
  {
    const D = pat.division || (pat.marco === 'hexagono' ? PAT.division(12, 0) : []);
    comprobar(D.length >= 4, `${n}: falta cómo dividir la circunferencia`);
    const fin = D[D.length - 1].cons.filter(e => e.t === 'l'), p1 = pat.pasos[0].cons.filter(e => e.t === 'l');
    const iguales = (s, r) => (G.dist(s.a, r.a) < 1e-9 && G.dist(s.b, r.b) < 1e-9) || (G.dist(s.a, r.b) < 1e-9 && G.dist(s.b, r.a) < 1e-9);
    comprobar(fin.length === p1.length && fin.every(s => p1.some(r => iguales(s, r))), `${n}: la división no acaba en los diámetros del paso 1`);
  }
}
// Medidas conocidas del segundo libro
const K = LOS.find(p => p.id === 'kairuan').pasos;
comprobar(Math.abs(K[5].cons[0].r - (Math.hypot(1, Math.tan(Math.PI / 8)) - Math.tan(Math.PI / 8))) < 1e-9, 'Kairuán: la circunferencia del paso 6 toca el arco del paso 5');
comprobar(Math.abs(LOS.find(p => p.id === 'ak-medrese').pasos[3].cons[0].r - (Math.SQRT2 - 1)) < 1e-9, 'Ak Medrese: la circunferencia del paso 4 tiene radio √2 − 1');
console.log(`${ok} comprobaciones bien, ${mal} mal`);
process.exit(mal ? 1 : 0);

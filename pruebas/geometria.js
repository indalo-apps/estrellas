// Pruebas del contenido, sin navegador: geometría de las siete estrellas, piezas para colorear y simetrías.
// Uso: node pruebas/geometria.js
global.GEO = require('../src/js/geometria.js'); global.TRAZOS = require('../src/js/trazos.js');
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
      if (!p.libre) comprobar(lineas.some(l => enRecta(l, s[0]) && enRecta(l, s[1])), `${n} paso ${k + 1}: un tramo de rotulador no va por ninguna línea de lápiz`);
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
// Medidas conocidas
const P = id => PAT.find(p => p.id === id);
const dam = P('damasco').pasos;
comprobar(Math.abs(dam[5].cons[0].r - 0.5976) < 1e-3, 'Damasco: el radio de la circunferencia del paso 6 debe ser 0,598 del radio de partida');
comprobar(Math.abs(P('cairo-hasan').pasos[3].cons[0].r - Math.SQRT1_2) < 1e-9, 'Sultán Hasán: la circunferencia del paso 4 tiene radio √2/2');
console.log(`${ok} comprobaciones bien, ${mal} mal`);
process.exit(mal ? 1 : 0);

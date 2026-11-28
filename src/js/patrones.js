/* ===== Las siete estrellas del libro de Eric Broug, paso a paso =====
   Cada paso: txt (qué hacer), cons (líneas de construcción, a lápiz), tinta (líneas del dibujo, a rotulador),
   cuadros (cruces importantes), compas (dónde pinchar el compás). Los textos son propios; la construcción sigue el libro. */
const PATRONES = (function () {
  const G = GEO, { arco, marca, rotulo, P, pol, cp, seg, circ, poli, giros, recta, X, XC, cerca, rayo, cruce, diametros, cadena, rotE, rotP, espP, mapE, dist, add, sub, mul, len } = G;
  const T = typeof TRAZOS !== 'undefined' ? TRAZOS : require('./trazos.js');
  const deLista = A => A.map(a => seg(P(a[0], a[1]), P(a[2], a[3])));
  // Gira n veces y quita los tramos repetidos (los que caen justo en el borde del sector)
  // Une los tramos rectos que siguen uno a otro en la misma línea (los datos de trazos.js vienen partidos en los cruces)
  const unir = segs => {
    const S = segs.map(s => [s.a, s.b]);
    const enLinea = (a, b, q) => Math.abs(G.crs(sub(b, a), sub(q, a))) / dist(a, b) < 1e-5;
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (let i = 0; i < S.length && !cambio; i++) for (let j = i + 1; j < S.length && !cambio; j++) {
        const [a, b] = S[i], [c, d] = S[j];
        if (!enLinea(a, b, c) || !enLinea(a, b, d)) continue;
        const L = dist(a, b), u = mul(sub(b, a), 1 / L), t1 = G.dot(sub(c, a), u), t2 = G.dot(sub(d, a), u);
        const lo = Math.min(t1, t2), hi = Math.max(t1, t2);
        if (hi < -1e-5 || lo > L + 1e-5) continue;          // no se tocan
        const m = Math.min(0, lo), M = Math.max(L, hi);
        S[i] = [m === 0 ? a : (t1 < t2 ? c : d), M === L ? b : (t1 < t2 ? d : c)]; S.splice(j, 1); cambio = true;
      }
    }
    return S.map(([a, b]) => seg(a, b));
  };
  const girosSin = (els, n, paso) => { const o = []; for (const e of giros(els, n, paso)) if (!o.some(x => (dist(x.a, e.a) < 1e-6 && dist(x.b, e.b) < 1e-6) || (dist(x.a, e.b) < 1e-6 && dist(x.b, e.a) < 1e-6))) o.push(e); return o; };
  const inicio = (n, a0, extra) => ({ txt: `Traza una circunferencia y divídela en ${n === 10 ? 'diez' : 'doce'} partes iguales con ${n / 2} diámetros.${extra || ''}`, cons: [circ(P(0, 0), 1), ...diametros(n, a0)], inicio: true });
  const L = [];

  // ---------- Cómo dividir la circunferencia con el compás (antes del paso 1) ----------
  // En 12 partes: el radio cabe seis veces en la circunferencia; la perpendicular sale de dos arcos que se cruzan.
  // En 10 partes: el lado del pentágono (construcción de Ptolomeo) da cinco puntos y los diámetros, los otros cinco.
  function division(n, a0) {
    const O = P(0, 0), A = P(1, 0), B = P(-1, 0), C = P(0, 1), D = P(0, -1), c0 = circ(O, 1);
    const hor = seg(P(-1.1, 0), P(1.1, 0)), k = Math.sqrt(1.5 * 1.5 - 1), V1 = P(0, k), V2 = P(0, -k), ver = seg(P(0, k), P(0, -k));
    const letras = (...l) => l.map(([p, s, d]) => rotulo(p, s, d));
    const AB = letras([A, 'A', -45], [B, 'B', 225]), CD = letras([C, 'C', 45], [D, 'D', -45]);
    const vertical = { txt: 'Ahora la perpendicular por el centro. Abre el compás bastante más que la mitad de AB y, pinchando en A y luego en B, traza dos arcos que se crucen a un lado y a otro. Une los dos cruces con la regla: esa línea pasa por el centro y corta la circunferencia en C y D.', cons: [marca(A, 1.5, V1, 10), marca(A, 1.5, V2, 10), marca(B, 1.5, V1, 10), marca(B, 1.5, V2, 10), ver, ...CD], compas: [A, B], cuadros: [V1, V2] };
    const primero = { txt: 'Pincha el compás en un punto (será el centro) y traza la circunferencia. Con la regla, traza una recta que pase por el centro: un diámetro. Corta la circunferencia en A y B.', cons: [c0, hor, ...AB], compas: [O], cuadros: [A, B] };
    if (n === 12) return [
      primero,
      { txt: 'Sin cambiar la abertura del compás (el radio), pincha en A y marca la circunferencia a los dos lados. Haz lo mismo pinchando en B. El radio cabe justo seis veces en la circunferencia: ya tienes seis puntos.', cons: [marca(A, 1, cp(60)), marca(A, 1, cp(-60)), marca(B, 1, cp(120)), marca(B, 1, cp(240))], compas: [A, B], cuadros: [cp(60), cp(-60), cp(120), cp(240)] },
      vertical,
      { txt: 'Vuelve a abrir el compás con el radio. Pincha en C y marca la circunferencia a los dos lados; haz lo mismo desde D. Ya tienes los doce puntos, todos a la misma distancia.', cons: [marca(C, 1, cp(30)), marca(C, 1, cp(150)), marca(D, 1, cp(-30)), marca(D, 1, cp(210))], compas: [C, D], cuadros: [cp(30), cp(150), cp(-30), cp(210)] },
      { txt: 'Une cada punto con el de enfrente pasando por el centro: son seis diámetros y la circunferencia queda dividida en doce partes iguales. Ya has hecho el paso 1.', cons: diametros(12, 0) }];
    // Diez partes: se construye con el primer punto en C y se gira para que coincida con el paso 1
    const gir = a0 - 90, gP = q => G.rotP(q, gir), gir_ = s => ({ ...s, cons: (s.cons || []).map(e => G.rotE(e, gir)), compas: (s.compas || []).map(gP), cuadros: (s.cuadros || []).map(gP) });
    const M = P(0.5, 0), rMC = Math.hypot(0.5, 1), Nn = P(0.5 - rMC, 0), lado = Math.hypot(Nn.x, 1);
    const p5 = [90, 18, -54, 234, 162].map(cp), aC = Math.atan2(C.y - M.y, C.x - M.x) / G.R;
    return [primero, vertical,
      { txt: 'Busca el punto M, en la mitad entre el centro y A. Con la abertura del radio, pincha en A y traza un arco que corte la circunferencia a los dos lados; une esos dos cortes con la regla: la línea cruza el diámetro AB justo en la mitad, en M.', cons: [arco(A, 1, 105, 255), seg(cp(60), cp(-60)), ...letras([M, 'M', -60])], compas: [A], cuadros: [M] },
      { txt: 'Pincha en M y abre el compás hasta C. Traza un arco hasta cortar el diámetro AB al otro lado del centro: ese corte es N.', cons: [arco(M, rMC, aC - 4, 184), ...letras([Nn, 'N', 240])], compas: [M], cuadros: [C, Nn] },
      { txt: 'La distancia de C a N es el lado del pentágono. Abre el compás de C a N y, desde C, ve marcando la circunferencia a un lado y a otro: salen cinco puntos.', cons: [marca(C, lado, p5[1]), marca(C, lado, p5[4]), marca(p5[1], lado, p5[2]), marca(p5[4], lado, p5[3])], compas: [C, p5[1], p5[4]], cuadros: p5 },
      { txt: 'Une cada uno de los cinco puntos con el centro y prolonga la línea hasta el otro lado: cada diámetro da un punto más. Son diez partes iguales. Ya has hecho el paso 1.', cons: diametros(10, 90) }].map(gir_);
  }


  // ---------- 1 · Madrasa al-Mustansiriyya, Bagdad ----------
  (function () {
    const p = i => cp(90 - 36 * ((i % 10 + 10) % 10)), l = (i, j) => seg(p(i), p(j));
    const A = X(l(0, 7), l(9, 3)), B = X(l(9, 3), l(8, 2)), C = X(l(8, 2), l(1, 4)), D = X(l(0, 3), l(7, 1));
    const pieza = poli([D, p(0), A, B, C]);
    L.push({ id: 'bagdad', n: 1, nombre: 'Estrella de diez de Bagdad', lugar: 'Madrasa al-Mustansiriyya', ciudad: 'Bagdad, Irak', fecha: '1227-1234', div: 10, giro: 36, dificultad: 1,
      intro: 'Una estrella de diez puntas hecha con dos estrellas de cinco y una de diez. Es la más sencilla del libro: todo sale de unir puntos de la circunferencia.',
      pasos: [
        inicio(10, 90, ' Uno de ellos, vertical.'),
        { txt: 'Dibuja una estrella de cinco puntas: empieza en el punto de arriba y une los puntos de la circunferencia de cuatro en cuatro (sáltate tres) hasta volver al principio.', cons: cadena([p(0), p(4), p(8), p(2), p(6)], true) },
        { txt: 'Dibuja la otra estrella de cinco puntas con los cinco puntos que quedan libres. Esta tiene una punta abajo.', cons: cadena([p(1), p(5), p(9), p(3), p(7)], true) },
        { txt: 'Dibuja una estrella de diez puntas de un solo trazo: desde un punto de la circunferencia, sáltate dos y une con el tercero. Repite hasta volver al principio.', cons: cadena([0, 3, 6, 9, 2, 5, 8, 1, 4, 7].map(p), true) },
        { txt: 'Ya están todas las líneas de construcción. Coge el rotulador y repasa los cuatro tramos marcados, fijándote en dónde empieza y acaba cada uno.', tinta: [pieza], cuadros: [A, B, C, D] },
        { txt: 'Repite esos cuatro tramos nueve veces más, uno en cada décima parte. Lo más cómodo es ir girando el papel.', tinta: giros(pieza, 10, -36, 1) },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 2 · Wikala del sultán Qaytbay, El Cairo ----------
  (function () {
    const p = i => cp(90 - 30 * ((i % 12 + 12) % 12)), q = a => pol(1 / Math.sqrt(3), a);
    const tri = (a, b, c) => cadena([p(a), p(b), p(c)], true);
    const pares = [90, 30, 150].flatMap(d => [recta(d, 1 / 6, 0.58), recta(d, -1 / 6, 0.58)]);
    const est = par => { const v = []; for (let i = 0; i < 12; i++) v.push(i % 2 === par ? p(i) : q(90 - 30 * i)); return poli(v, true); };
    // Trébol: aristas de los triángulos grandes del paso 3 y las paralelas del paso 5
    const e = (a, b) => seg(cp(a), cp(b));
    const Aq = q(90), B = X(e(60, 180), recta(90, 1 / 6)), C = X(recta(90, 1 / 6), recta(30, 1 / 6)), D = X(recta(30, 1 / 6), e(120, 240));
    const brazo = [Aq, B, C, D], trebol = poli([0, 120, 240].flatMap(g => brazo.map(v => rotP(v, g))), true);
    L.push({ id: 'cairo-qaytbay', n: 2, nombre: 'Estrellas de seis de Qaytbay', lugar: 'Wikala del sultán Qaytbay', ciudad: 'El Cairo, Egipto', fecha: '1496', div: 12, giro: 60, dificultad: 1,
      intro: 'Dos estrellas de seis puntas, una sobre otra, y dentro dos tréboles entrelazados. Todo sale de triángulos equiláteros.',
      pasos: [
        inicio(12, 90, ' Uno de ellos, vertical.'),
        { txt: 'Dibuja dos triángulos equiláteros dentro de la circunferencia: uno con la punta arriba y otro con la punta abajo. Para cada uno, une los puntos de la circunferencia de cuatro en cuatro (sáltate tres).', cons: [...tri(0, 4, 8), ...tri(6, 10, 2)] },
        { txt: 'Dibuja otros dos triángulos, uniendo también de cuatro en cuatro los puntos que quedan libres: uno con la punta a la derecha y otro a la izquierda.', cons: [...tri(3, 7, 11), ...tri(9, 1, 5)] },
        { txt: 'Dibuja dos triángulos más pequeños que encajan dentro de los dos últimos. Sus vértices son los cruces marcados.', cons: [...cadena([q(90), q(-30), q(210)], true), ...cadena([q(-90), q(30), q(150)], true)], cuadros: [0, 60, 120, 180, 240, 300].map(a => q(a + 30)) },
        { txt: 'Dibuja tres parejas de líneas paralelas por los cruces marcados de los dos triángulos pequeños. Cada línea une dos cruces marcados: traza la recta con la regla y prolóngala un poco por los dos lados.', cons: pares, cuadros: [0, 60, 120, 180, 240, 300].map(a => pol(1 / 3, a)) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa el contorno de la estrella de seis puntas grande, la del paso 2.', tinta: [est(0)] },
        { txt: 'Repasa también el contorno de la otra estrella de seis puntas, la del paso 3.', tinta: [est(1)] },
        { txt: 'Repasa los tramos que forman este trébol de tres brazos.', tinta: [trebol] },
        { txt: 'Repasa el otro trébol, girado: se entrelaza con el primero.', tinta: [rotE(trebol, 60)] },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 3 · Madrasa Karatay, Konya ----------
  (function () {
    const p = i => cp(36 * ((i % 10 + 10) % 10)), l = (i, j) => seg(p(i), p(j));
    const U1 = X(l(4, 6), l(5, 2)), U2 = X(l(9, 1), l(0, 3)), D1 = X(l(4, 6), l(5, 8)), D2 = X(l(9, 1), l(0, 7));
    const par = [seg(U1, U2), seg(D1, D2)];
    const pares = giros(par, 5, 36);
    const r144 = par.map(s => rotE(s, 144)), r36 = par.map(s => rotE(s, 36));
    const A = cerca(r144.map(s => X(l(5, 2), s)), P(-0.39, 0.43));
    const Lsup = r144.reduce((m, s) => Math.abs(X(s, seg(P(0, 0), P(0, 1))).y - 0.15) < Math.abs(X(m, seg(P(0, 0), P(0, 1))).y - 0.15) ? s : m);
    const L36 = r36.reduce((m, s) => Math.abs(X(s, seg(P(0, 0), P(0, 1))).y - 0.15) < Math.abs(X(m, seg(P(0, 0), P(0, 1))).y - 0.15) ? s : m);
    const B = X(Lsup, L36), A2 = P(-A.x, A.y);
    const ocho = poli([p(5), A, B, A2, p(0), P(A2.x, -A2.y), P(B.x, -B.y), P(A.x, -A.y)], true);
    L.push({ id: 'konya', n: 3, nombre: 'Estrella de diez de Konya', lugar: 'Madrasa Karatay', ciudad: 'Konya, Turquía', fecha: '1251-1252', div: 10, giro: 36, dificultad: 2,
      intro: 'Una estrella de diez puntas tejida con cinco figuras en forma de ocho. Las parejas de paralelas son la clave de esta construcción.',
      pasos: [
        inicio(10, 0, ' Uno de ellos, horizontal.'),
        { txt: 'Dibuja una estrella de diez puntas. Cada línea se salta dos puntos de la circunferencia y llega al tercero.', cons: cadena([0, 3, 6, 9, 2, 5, 8, 1, 4, 7].map(p), true) },
        { txt: 'Dibuja un pentágono uniendo los puntos de la circunferencia de dos en dos (sáltate uno). Empieza de modo que un lado quede vertical, a la derecha.', cons: cadena([1, 3, 5, 7, 9].map(p), true) },
        { txt: 'Dibuja otro pentágono con los cinco puntos que quedan libres, también de dos en dos. Este tiene el lado vertical a la izquierda.', cons: cadena([0, 2, 4, 6, 8].map(p), true) },
        { txt: 'Dibuja una pareja de líneas horizontales. Van de un lado vertical de los pentágonos al otro, por los cruces marcados con las líneas de la estrella.', cons: par, cuadros: [U1, U2, D1, D2] },
        { txt: 'Dibuja cuatro parejas más, iguales a la anterior pero giradas una décima parte cada vez. Cada línea va, como antes, de un lado de los pentágonos al otro por los cruces marcados.', cons: giros(par, 5, 36, 1), cuadros: [1, 2, 3, 4].flatMap(k => [U1, U2, D1, D2].map(q => rotP(q, 36 * k))) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa la figura en forma de ocho, fijándote en dónde empieza y acaba cada tramo.', tinta: [ocho], cuadros: [A, B] },
        { txt: 'Dibuja la misma figura cuatro veces más, girada una décima parte cada vez.', tinta: giros(ocho, 5, 36, 1) },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
    void pares;
  })();

  // ---------- 4 · Tumba de Humayun, Delhi ----------
  (function () {
    const p = i => cp(36 * ((i % 10 + 10) % 10)), l = (i, j) => seg(p(i), p(j));
    const cometa = poli([p(3), X(l(3, 0), l(2, 6)), X(l(2, 6), l(0, 4)), X(l(0, 4), l(3, 6))], true);
    L.push({ id: 'delhi', n: 4, nombre: 'Cometas de Delhi', lugar: 'Tumba de Humayun', ciudad: 'Delhi, India', fecha: '1570', div: 10, giro: 36, dificultad: 1,
      intro: 'Diez cometas alrededor del centro forman una estrella. Solo hacen falta tres estrellas como líneas de construcción.',
      pasos: [
        inicio(10, 0, ' Uno de ellos, horizontal.'),
        { txt: 'Dibuja una estrella de diez puntas. Cada línea se salta dos puntos de la circunferencia y llega al tercero.', cons: cadena([0, 3, 6, 9, 2, 5, 8, 1, 4, 7].map(p), true) },
        { txt: 'Dibuja una estrella de cinco puntas uniendo, de cuatro en cuatro, puntos de la circunferencia; una punta queda a la izquierda.', cons: cadena([1, 5, 9, 3, 7].map(p), true) },
        { txt: 'Dibuja otra estrella de cinco puntas con los cinco puntos que quedan libres; esta tiene una punta a la derecha.', cons: cadena([0, 4, 8, 2, 6].map(p), true) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa la cometa marcada.', tinta: [cometa] },
        { txt: 'Dibuja las otras nueve cometas, una en cada décima parte.', tinta: giros(cometa, 10, 36, 1) },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 5 · Mezquita de los Omeyas, Damasco ----------
  (function () {
    const p = i => cp(30 * ((i % 12 + 12) % 12));
    const cuad = k => cadena([0, 3, 6, 9].map(i => p(i + k)), true);
    const lados = [0, 1, 2].flatMap(cuad);
    const radios = [15, 45, 75, 105, 135, 165].map(a => seg(pol(1.12, a), pol(1.12, a + 180)));
    const rC = 1 / Math.SQRT2 / Math.cos(30 * G.R), Cc = pol(rC, 135);
    const T = X(seg(P(0, 0), cp(120)), seg(p(3), p(6))), r5 = dist(Cc, T), c5 = circ(Cc, r5);
    const R6 = rC - r5, S6 = pol(R6, 135), Q = a => pol(R6, a);
    // Parejas de paralelas por los puntos Q, hasta los lados de los cuadrados
    const tramo = (a, b) => { const u = mul(sub(b, a), 1 / dist(a, b)), m = mul(add(a, b), .5); return seg(rayo(m, mul(u, -1), lados), rayo(m, u, lados)); };
    const pareja = d => [tramo(Q(d - 15), Q(d + 195)), tramo(Q(d + 15), Q(d + 165))];
    const pares = [90, 60, 30, 0, 150, 120].flatMap(pareja);
    const s = R6 * Math.sin(15 * G.R), esq = P(-s, s);
    const ele = poli([rayo(esq, P(0, 1), lados), esq, rayo(esq, P(-1, 0), lados)]);
    const eles = giros(ele, 4, 90), todas = giros(eles, 3, 30);
    const finales = todas.flatMap(e => [e.v[0], e.v[2]]);
    const conHueco = k => cuad(k).flatMap(l => {
      const u = mul(sub(l.b, l.a), 1 / dist(l.a, l.b)), ts = finales.filter(f => Math.abs(G.crs(u, sub(f, l.a))) < 1e-7).map(f => G.dot(sub(f, l.a), u)).sort((a, b) => a - b);
      const d = dist(l.a, l.b); if (ts.length < 2) return [l];
      return [seg(l.a, add(l.a, mul(u, ts[0]))), seg(add(l.a, mul(u, ts[ts.length - 1])), l.b)].filter(x => dist(x.a, x.b) > 1e-6 && d);
    });
    L.push({ id: 'damasco', n: 5, nombre: 'Estrella de doce de Damasco', lugar: 'Mezquita de los Omeyas', ciudad: 'Damasco, Siria', fecha: '706-715', div: 12, giro: 30, dificultad: 2,
      intro: 'La más antigua del libro. Tres cuadrados con huecos se entrelazan alrededor de una estrella de doce puntas.',
      pasos: [
        inicio(12, 0, ' Uno vertical y otro horizontal.'),
        { txt: 'Dibuja un cuadrado dentro de la circunferencia, con los vértices arriba, abajo y a los lados: une los puntos de tres en tres (sáltate dos).', cons: cuad(0) },
        { txt: 'Dibuja dos cuadrados más, también uniendo los puntos de tres en tres: uno empezando en el punto siguiente al del primero y otro en el de después.', cons: [...cuad(1), ...cuad(2)] },
        { txt: 'Dibuja seis líneas que pasen por el centro y por los cruces que forman los cuadrados.', cons: radios, cuadros: [15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map(a => pol(rC, a)) },
        { txt: 'Dibuja una circunferencia pequeña: pincha el compás en el cruce del círculo y ábrelo hasta el cruce del cuadradito. Fíjate en que no cabe entre las dos líneas que se separan.', cons: [c5], compas: [Cc], cuadros: [T] },
        { txt: 'Dibuja otra circunferencia: pincha en el centro y ábrela hasta el cruce marcado, donde la pequeña corta la línea.', cons: [circ(P(0, 0), R6)], compas: [P(0, 0)], cuadros: [S6] },
        { txt: 'Dibuja seis parejas de líneas paralelas. Cada línea une dos cruces marcados de esa circunferencia, uno a cada lado del centro, y se prolonga hasta los lados de los cuadrados.', cons: pares, cuadros: [15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map(Q) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa las cuatro esquinas marcadas.', tinta: eles },
        { txt: 'Repasa ocho esquinas más, iguales pero giradas. En el centro aparece una estrella de doce puntas.', tinta: giros(eles, 3, 30, 1) },
        { txt: 'Repasa el primer cuadrado, dejando un hueco en el medio de cada lado.', tinta: conHueco(0) },
        { txt: 'Repasa los otros dos cuadrados, también con un hueco en cada lado.', tinta: [...conHueco(1), ...conHueco(2)] },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 6 · Mezquita del sultán Hasán, El Cairo ----------
  (function () {
    const p = i => cp(90 - 30 * ((i % 12 + 12) % 12));
    const tri = (a, b, c) => cadena([p(a), p(b), p(c)], true);
    const r4 = 0.5 / Math.cos(45 * G.R), M = X(seg(cp(90), cp(-30)), seg(cp(60), cp(180)));
    const dode = poli([...Array(12)].map((_, k) => pol(1 / Math.sqrt(3), 30 * k)), true);
    const estrella = a0 => poli([...Array(12)].map((_, k) => k % 2 ? pol(r4, a0 + 30 * k) : cp(a0 + 30 * k)), true);
    const roja = estrella(90), negra = estrella(0);
    const Q1 = pol(0.5, 240), Q2 = pol(0.5, 300);
    const largo = (a, b) => { const u = mul(sub(b, a), 1 / dist(a, b)); return seg(a, add(a, mul(u, 2.05))); };
    const uve = [largo(cp(90), Q1), largo(cp(90), Q2)];
    const uves = giros(uve, 6, 60);
    L.push({ id: 'cairo-hasan', n: 6, nombre: 'Estrella de doce del sultán Hasán', lugar: 'Mezquita del sultán Hasán', ciudad: 'El Cairo, Egipto', fecha: '1359', div: 12, giro: 60, dificultad: 3,
      intro: 'Un dodecágono y una estrella de seis puntas abrazados por seis figuras en zigzag. Aquí parte del dibujo se repasa antes de acabar la construcción.',
      pasos: [
        inicio(12, 90, ' Uno de ellos, vertical.'),
        { txt: 'Dibuja dos triángulos equiláteros dentro de la circunferencia: uno con la punta arriba y otro con la punta abajo. Para cada uno, une los puntos de la circunferencia de cuatro en cuatro (sáltate tres).', cons: [...tri(0, 4, 8), ...tri(6, 10, 2)] },
        { txt: 'Dibuja otros dos triángulos, uniendo también de cuatro en cuatro los puntos que quedan libres: uno con la punta a la derecha y otro a la izquierda.', cons: [...tri(3, 7, 11), ...tri(9, 1, 5)] },
        { txt: 'Dibuja una circunferencia con el compás en el centro, abierta hasta el cruce marcado.', cons: [circ(P(0, 0), r4)], compas: [P(0, 0)], cuadros: [M] },
        { libre: true, txt: 'Coge ya el rotulador: estas líneas forman parte del dibujo final. Dibuja un dodecágono (polígono de doce lados) uniendo los doce cruces marcados, donde se cortan los lados de los cuatro triángulos.', tinta: [dode], cuadros: dode.v },
        { libre: true, txt: 'Con el rotulador, dibuja una estrella de seis puntas: las puntas, arriba y abajo en la circunferencia grande; los ángulos de dentro, en la circunferencia del paso 4. Fíjate bien en qué cruces usas.', tinta: [roja], cuadros: roja.v.filter((_, k) => k % 2) },
        { txt: 'Vuelve al lápiz y dibuja otra estrella de seis puntas igual, pero con las puntas a la derecha y a la izquierda.', cons: [negra], cuadros: negra.v.filter((_, k) => k % 2) },
        { txt: 'Dibuja una uve: las dos líneas salen de la punta de arriba de la estrella del rotulador y pasan por los cruces marcados.', cons: uve, cuadros: [Q1, Q2] },
        { txt: 'Dibuja cinco uves más, una desde cada punta de la estrella del rotulador. Si puedes, gira el papel en lugar de mover la regla.', cons: giros(uve, 6, 60, 1), cuadros: [1, 2, 3, 4, 5].flatMap(k => [Q1, Q2].map(q => rotP(q, 60 * k))) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados, fijándote en dónde empieza y acaba cada uno.', tinta: unir(deLista(T.hasan10)) },
        { txt: 'Repite el mismo grupo de tramos cinco veces más, girando el papel.', tinta: giros(unir(deLista(T.hasan10)), 6, 60, 1) },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
    void uves;
  })();

  // ---------- 7 · Mezquita Qarawiyyin, Fez ----------
  (function () {
    const hexR = poli([...Array(6)].map((_, k) => cp(90 + 60 * k)), true), hexN = poli([...Array(6)].map((_, k) => cp(60 * k)), true);
    const cuad = (r, a0) => cadena([0, 90, 180, 270].map(a => pol(r, a0 + a)), true);
    const r2 = (1 / Math.SQRT2) / Math.cos(15 * G.R), r3 = r2 / Math.SQRT2 / Math.cos(15 * G.R);
    // Prolongar: de cada esquina hacia fuera, hasta la circunferencia
    const prolongar = l => { const u = mul(sub(l.b, l.a), 1 / dist(l.a, l.b)), c = XC(l, circ(P(0, 0), 1)); return [seg(l.b, cerca(c, add(l.b, u))), seg(l.a, cerca(c, sub(l.a, u)))]; };
    const lados7 = [0, 30, 60].flatMap(a => cuad(r2, 90 + a)), lados8 = [0, 30, 60].flatMap(a => cuad(r3, 90 + a));
    // Parejas de paralelas (pasos 10 y 11): por el cruce K de un lado del paso 7 con una prolongación del paso 9
    const K = cruce(lados7, [...lados7, ...lados8].flatMap(prolongar), P(0.0981, 0.634)), d = K.x;
    const cuerda = l => { const c = XC(l, circ(P(0, 0), 1)); return seg(c[0], c[1]); };
    const pareja = a => [cuerda(recta(a, d)), cuerda(recta(a, -d))];
    const H = a => pol(1 - d, a), F = k => unir(girosSin(deLista(T.fez[k]), 6, 60));
    const marcas = a => [P(-d, K.y), P(d, K.y), P(-d, -K.y), P(d, -K.y)].map(q => rotP(q, a - 90));
    L.push({ id: 'fez', n: 7, nombre: 'Estrella de doce de Fez', lugar: 'Mezquita Qarawiyyin', ciudad: 'Fez, Marruecos', fecha: '857', div: 12, giro: 60, marco: 'hexagono', dificultad: 3,
      intro: 'La más completa del libro: una estrella de doce puntas rodeada de estrellas de seis, dentro de un hexágono. Son veinte pasos; tómatelo con calma.',
      pasos: [
        inicio(12, 90, ' Uno de ellos, vertical.'),
        { libre: true, txt: 'Con el rotulador que usarás para el dibujo final, traza un hexágono uniendo los puntos de la circunferencia de dos en dos, empezando por el de arriba. Será el borde que se verá del dibujo.', tinta: [hexR] },
        { txt: 'Vuelve al lápiz y traza otro hexágono con los seis puntos que quedan libres (también de dos en dos); este tiene un vértice a cada lado.', cons: [hexN] },
        { txt: 'Dibuja un cuadrado con los vértices en los puntos marcados de la circunferencia (de tres en tres).', cons: cuad(1, 60), cuadros: [60, 150, 240, 330].map(cp) },
        { txt: 'Dibuja otro cuadrado, girado una doceava parte.', cons: cuad(1, 30), cuadros: [30, 120, 210, 300].map(cp) },
        { txt: 'Dibuja un tercer cuadrado, con los vértices arriba, abajo y a los lados.', cons: cuad(1, 0), cuadros: [0, 90, 180, 270].map(cp) },
        { txt: 'Dibuja tres cuadrados más pequeños. Sus esquinas están en los cruces marcados.', cons: lados7, cuadros: [...Array(12)].map((_, k) => pol(r2, 30 * k)) },
        { txt: 'Dibuja otros tres cuadrados, más pequeños todavía. Sus esquinas también están marcadas.', cons: lados8, cuadros: [...Array(12)].map((_, k) => pol(r3, 30 * k)) },
        { txt: 'Prolonga los lados de los seis cuadrados de los dos pasos anteriores hasta la circunferencia.', cons: [...lados7, ...lados8].flatMap(prolongar) },
        { txt: 'Dibuja dos parejas de líneas paralelas, una vertical y otra horizontal, que pasen por los cruces marcados. Forman una cruz.', cons: [...pareja(90), ...pareja(0)], cuadros: marcas(90).concat(marcas(0)) },
        { txt: 'Dibuja cuatro parejas más, iguales pero inclinadas: forman dos cruces en diagonal entrelazadas.', cons: [30, 60, 120, 150].flatMap(pareja), cuadros: [30, 60, 120, 150].flatMap(marcas) },
        { txt: 'Dibuja seis circunferencias pequeñas, que quepan justas entre las dos paralelas que llegan a cada vértice del hexágono del rotulador. Para la abertura, pincha el compás en el centro y ábrelo hasta el cruce marcado, donde una de las paralelas verticales corta el diámetro horizontal. Con esa abertura, pincha en cada vértice del hexágono y traza la circunferencia.', cons: [...Array(6)].map((_, k) => circ(cp(90 + 60 * k), d)), compas: [P(0, 0), ...[...Array(6)].map((_, k) => cp(90 + 60 * k))], cuadros: [P(d, 0)] },
        { txt: 'Une los cruces marcados (donde cada circunferencia pequeña corta la línea que va al centro) con seis líneas que lleguen hasta la circunferencia grande. Forman un hexágono algo menor que el del rotulador.', cons: [...Array(6)].map((_, k) => cuerda(seg(H(90 + 60 * k), H(150 + 60 * k)))), cuadros: [...Array(6)].map((_, k) => H(90 + 60 * k)) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador del paso 2, repasa los tramos marcados del hexágono del paso anterior. En este paso y en los siguientes, fíjate bien en dónde empieza y acaba cada tramo.', tinta: F(14) },
        { txt: 'Repasa los tramos marcados: doce esquinas alrededor del hexágono.', tinta: F(15) },
        { txt: 'Repasa los tramos marcados, que unen las esquinas anteriores con el borde.', tinta: F(16) },
        { txt: 'Repasa la cinta en zigzag que da la vuelta alrededor del centro.', tinta: F(17) },
        { txt: 'Repasa los doce pares de tramos en forma de equis.', tinta: F(18) },
        { txt: 'Por último, repasa los tramos marcados para dibujar la estrella de doce puntas del centro.', tinta: F(19) },
        { fin: true, txt: 'El dibujo está terminado.' },
      ]
    });
  })();

  const A0 = { bagdad: 90, 'cairo-qaytbay': 90, konya: 0, delhi: 0, damasco: 0, 'cairo-hasan': 90, fez: 90 };
  L.forEach(p => { p.division = division(p.div, A0[p.id]); });
  L.division = division;
  return L;
})();
if (typeof module !== 'undefined') module.exports = PATRONES;

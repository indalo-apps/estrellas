/* ===== Segundo libro: «Islamic Geometric Patterns» de Eric Broug (Thames & Hudson, edición revisada y ampliada) =====
   Patrones en loseta (cuadrada o hexagonal) que se repite. Cada paso: txt, cons (lápiz), tinta (rotulador), cuadros, compas.
   Las líneas de construcción salen de la geometría del libro; los tramos de rotulador están en trazos2.js, sacados de las
   figuras del libro y comprobados (cada extremo es un cruce exacto de líneas de lápiz). Textos propios.            */
const LOSETAS = (function () {
  const G = GEO, { P, pol, cp, seg, circ, poli, arco, giros, X, XC, dist, add, sub, mul, rotP, rotE, cadena } = G;
  const T2 = typeof TRAZOS2 !== 'undefined' ? TRAZOS2 : require('./trazos2.js');
  const L = [];
  // Bordes de la loseta
  const CUADRADO = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
  const hexBorde = a0 => [...Array(6)].map((_, k) => cp(a0 + 60 * k));
  // La recta que pasa por a y b, recortada por un polígono convexo (el borde de la loseta)
  function recorte(a, b, borde) {
    const d = sub(b, a), ts = [];
    for (let i = 0; i < borde.length; i++) {
      const c = borde[i], e = borde[(i + 1) % borde.length], s = sub(e, c), den = G.crs(d, s);
      if (Math.abs(den) < 1e-12) continue;
      const w = sub(c, a), t = G.crs(w, s) / den, u = G.crs(w, d) / den;
      if (u > -1e-9 && u < 1 + 1e-9) ts.push(t);
    }
    ts.sort((x, y) => x - y);
    return seg(add(a, mul(d, ts[0])), add(a, mul(d, ts[ts.length - 1])));
  }
  const enCuadro = (a, b) => recorte(a, b, CUADRADO);
  const deLista = A => A.map(a => seg(P(a[0], a[1]), P(a[2], a[3])));
  // Une los tramos rectos que siguen uno a otro en la misma línea
  const unir = segs => {
    const S = segs.map(s => [s.a, s.b]);
    const enLinea = (a, b, q) => Math.abs(G.crs(sub(b, a), sub(q, a))) / dist(a, b) < 1e-6;
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (let i = 0; i < S.length && !cambio; i++) for (let j = i + 1; j < S.length && !cambio; j++) {
        const [a, b] = S[i], [c, d] = S[j];
        if (!enLinea(a, b, c) || !enLinea(a, b, d)) continue;
        const Ln = dist(a, b), u = mul(sub(b, a), 1 / Ln), t1 = G.dot(sub(c, a), u), t2 = G.dot(sub(d, a), u);
        const lo = Math.min(t1, t2), hi = Math.max(t1, t2);
        if (hi < -1e-6 || lo > Ln + 1e-6) continue;
        const m = Math.min(0, lo), M = Math.max(Ln, hi);
        S[i] = [m === 0 ? a : (t1 < t2 ? c : d), M === Ln ? b : (t1 < t2 ? d : c)]; S.splice(j, 1); cambio = true;
      }
    }
    return S.map(([a, b]) => seg(a, b));
  };
  const tinta = (id, k) => unir(deLista((T2[id] || {})[k] || []));
  // Paso 1 de las losetas cuadradas: circunferencia dentro de un cuadrado y dividida en ocho (o doce) partes
  const inicioCuadro = n => {
    const ls = [seg(P(-1, 0), P(1, 0)), seg(P(0, -1), P(0, 1))];
    if (n === 8) ls.push(seg(P(-1, -1), P(1, 1)), seg(P(-1, 1), P(1, -1)));
    else for (const a of [30, 60, 120, 150]) ls.push(enCuadro(P(0, 0), cp(a)));
    return { txt: `A lápiz, traza un cuadrado y, dentro, una circunferencia que toque sus cuatro lados. Divídela en ${n === 8 ? 'ocho' : 'doce'} partes iguales: ${n === 8 ? 'una línea horizontal, una vertical y las dos diagonales del cuadrado' : 'una línea horizontal, una vertical y cuatro más, de forma que todos los ángulos sean iguales'}. Todas llegan hasta el borde del cuadrado.`, cons: [poli(CUADRADO, true), circ(P(0, 0), 1), ...ls], inicio: true };
  };
  // Paso 1 de las losetas hexagonales: circunferencia dividida en doce partes (como en el primer libro)
  const inicioDoce = a0 => ({ txt: 'Traza una circunferencia y divídela en doce partes iguales con seis diámetros. Uno de ellos, horizontal.', cons: [circ(P(0, 0), 1), ...G.diametros(12, a0)], inicio: true });

  // ---------- 1 · Gran Mezquita de Córdoba ----------
  (function () {
    const p = k => cp(45 * k), l = (i, j) => enCuadro(p(i), p(j));
    const paso2 = [l(3, 0), l(5, 0), l(4, 1), l(4, 7)], paso3 = [l(6, 3), l(6, 1), l(2, 5), l(2, 7)];
    L.push({ id: 'cordoba', libro: 2, n: 1, nivel: 1, nombre: 'Estrellas de ocho de Córdoba', lugar: 'Mezquita-catedral', ciudad: 'Córdoba, España', fecha: '784-987', div: 8, giro: 90, marco: 'cuadrado', paginas: '27-29',
      intro: 'Una estrella de ocho puntas en una loseta cuadrada. Al repetir la loseta, las estrellas quedan unidas por cruces. Es el primer patrón del libro y solo lleva líneas rectas.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Traza cuatro líneas que pasen por los cruces marcados de la circunferencia: dos salen del punto de la izquierda y dos llegan al de la derecha. Prolóngalas hasta el borde. Fíjate en que ninguna va a una esquina del cuadrado.', cons: paso2, cuadros: [p(3), p(0), p(4), p(1), p(5), p(7)] },
        { txt: 'Traza otras cuatro líneas iguales, pero giradas un cuarto de vuelta: dos salen del punto de arriba y dos del de abajo.', cons: paso3, cuadros: [p(2), p(6), p(1), p(3), p(5), p(7)] },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: cuatro uves, una junto a cada lado del cuadrado. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('cordoba', 0) },
        { txt: 'Repasa ahora la estrella de cuatro puntas del centro, con las puntas en los cuatro puntos de la circunferencia que tocan el cuadrado.', tinta: tinta('cordoba', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 2 · Gran Mezquita de Kairuán ----------
  (function () {
    const p = k => cp(45 * k);
    const octo = [...Array(8)].map((_, k) => enCuadro(p(k), p(k + 1)));
    const r4 = Math.SQRT1_2 / Math.cos(22.5 * G.R);              // cruce de los dos cuadrados
    const radios = [22.5, 67.5, 112.5, 157.5].map(a => enCuadro(P(0, 0), pol(1, a)));
    const C5 = P(-1, Math.tan(22.5 * G.R)), r5 = dist(C5, p(3));   // arco con centro en el borde
    const r6 = G.len(C5) - r5, T6 = pol(r6, 157.5);              // circunferencia que toca el arco
    const Q = a => pol(r6, a);
    const d = r6 * Math.sin(22.5 * G.R);                          // distancia de las paralelas al centro
    const par = a => [G.recta(a, d), G.recta(a, -d)].map(s => enCuadro(s.a, s.b));
    L.push({ id: 'kairuan', libro: 2, n: 2, nivel: 1, nombre: 'Rosetón de Kairuán', lugar: 'Gran Mezquita', ciudad: 'Kairuán, Túnez', fecha: '836', div: 8, giro: 90, marco: 'cuadrado', paginas: '30-33',
      intro: 'Una estrella de ocho puntas rodeada de ocho hexágonos alargados. Un arco desde el borde da la medida clave.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Traza ocho líneas que unan, uno tras otro, los ocho puntos marcados de la circunferencia y prolóngalas hasta el borde. Forman un octógono grande.', cons: octo, cuadros: [p(1), p(3), p(5), p(7)] },
        { txt: 'Dibuja dos cuadrados dentro de la circunferencia: uno con los vértices arriba, abajo y a los lados, y otro con los vértices en las diagonales.', cons: [...cadena([0, 2, 4, 6].map(p), true), ...cadena([1, 3, 5, 7].map(p), true)] },
        { txt: 'Traza cuatro líneas por el centro que pasen por los cruces marcados de los dos cuadrados, y llévalas hasta el borde.', cons: radios, cuadros: [...Array(8)].map((_, k) => pol(r4, 22.5 + 45 * k)) },
        { txt: 'Pincha el compás donde una de las líneas del paso anterior llega al borde izquierdo y ábrelo hasta el cruce marcado de la circunferencia. Traza un arco.', cons: [arco(C5, r5, -90, 90)], compas: [C5], cuadros: [p(3)] },
        { txt: 'Pincha el compás en el centro y ábrelo hasta tocar el arco, por el cruce marcado. Traza la circunferencia.', cons: [circ(P(0, 0), r6)], compas: [P(0, 0)], cuadros: [T6] },
        { txt: 'Traza cuatro parejas de líneas paralelas (una vertical, una horizontal y dos en diagonal) que pasen por los cruces marcados de esa circunferencia con las líneas del paso 4. Llévalas hasta el borde.', cons: [90, 0, 45, 135].flatMap(par), cuadros: [...Array(8)].map((_, k) => Q(22.5 + 45 * k)) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados, junto al borde de la loseta.', tinta: tinta('kairuan', 0) },
        { txt: 'Repasa los tramos marcados: la estrella del centro y los ocho hexágonos alargados que la rodean.', tinta: tinta('kairuan', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 3 · Mezquita de Ibn Tulun ----------
  (function () {
    const B = hexBorde(30), V = a => pol(1 / Math.sqrt(3), a), cuerda = (a, b) => recorte(a, b, B);
    const tri = (a, b, c) => cadena([cp(a), cp(b), cp(c)], true);
    // Rotulador: seis líneas, perpendiculares al radio en cada cruce de los triángulos, de borde a borde
    const y0 = X(seg(V(0), V(120)), seg(cp(90), cp(150))).y, chords = giros(seg(P(-1 / Math.sqrt(3), y0), P(-1 / Math.sqrt(3), -y0)), 6, 60);
    L.push({ id: 'ibn-tulun', libro: 2, n: 3, nivel: 1, nombre: 'Hexágonos de Ibn Tulun', lugar: 'Mezquita de Ibn Tulun', ciudad: 'El Cairo, Egipto', fecha: '876-879', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '34-36',
      intro: 'Seis líneas rectas que, al repetir la loseta hexagonal, forman hexágonos y estrellas de seis puntas entrelazados. Solo hay que unir cruces.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de la circunferencia de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Dibuja un triángulo equilátero con la punta hacia abajo: une los puntos de la circunferencia de cuatro en cuatro.', cons: tri(150, 30, 270) },
        { txt: 'Dibuja otro triángulo, con la punta hacia arriba.', cons: tri(90, 210, 330) },
        { txt: 'Los dos triángulos se cortan en seis puntos. Con tres de ellos, los marcados, traza tres líneas que formen un triángulo con la punta a la derecha, y prolóngalas hasta el borde del hexágono.', cons: [cuerda(V(120), V(240)), cuerda(V(120), V(0)), cuerda(V(240), V(0))], cuadros: [V(0), V(120), V(240)] },
        { txt: 'Con los otros tres cruces, traza tres líneas más: forman un triángulo con la punta a la izquierda. Prolóngalas también hasta el borde.', cons: [cuerda(V(60), V(300)), cuerda(V(60), V(180)), cuerda(V(300), V(180))], cuadros: [V(60), V(180), V(300)] },
        { libre: true, txt: 'Ya están todas las líneas de construcción. Esta vez el rotulador no repasa ninguna línea de lápiz: traza seis líneas nuevas. Cada una va de un cruce marcado del borde (donde llegan las líneas de los pasos 5 y 6) al de enfrente, pasando por uno de los seis cruces de los triángulos.', tinta: chords, cuadros: chords.flatMap(c => [c.a, c.b]) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 4 · Mezquita de Eşrefoğlu ----------
  (function () {
    const B = hexBorde(30), V = a => pol(1 / Math.sqrt(3), a), cuerda = (a, b) => recorte(a, b, B);
    const tri = (a, b, c) => cadena([cp(a), cp(b), cp(c)], true);
    L.push({ id: 'esrefoglu', libro: 2, n: 4, nivel: 1, nombre: 'Estrellas de seis de Eşrefoğlu', lugar: 'Mezquita de Eşrefoğlu', ciudad: 'Beyşehir, Turquía', fecha: '1297', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '37-40',
      intro: 'Una estrella de seis puntas abierta, hecha con tres parejas de paralelas. Al repetir la loseta salen hexágonos entrelazados por todas partes.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Dibuja un triángulo equilátero con la punta hacia abajo: une los puntos de la circunferencia de cuatro en cuatro.', cons: tri(150, 30, 270) },
        { txt: 'Dibuja otro triángulo, con la punta hacia arriba.', cons: tri(90, 210, 330) },
        { txt: 'Los dos triángulos forman en el centro un hexágono pequeño. Con sus esquinas traza la primera pareja de paralelas: dos líneas verticales por las esquinas marcadas, de borde a borde del hexágono grande.', cons: [cuerda(V(60), V(300)), cuerda(V(120), V(240))], cuadros: [V(60), V(300), V(120), V(240)] },
        { txt: 'Traza otra pareja de paralelas por las esquinas marcadas del hexágono pequeño, inclinadas hacia abajo a la derecha.', cons: [cuerda(V(120), V(0)), cuerda(V(180), V(300))], cuadros: [V(120), V(0), V(180), V(300)] },
        { txt: 'Traza la tercera pareja de paralelas, inclinada hacia arriba a la derecha, también por las esquinas del hexágono pequeño.', cons: [cuerda(V(180), V(60)), cuerda(V(240), V(0))], cuadros: [V(180), V(60), V(240), V(0)] },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: tres figuras en forma de «Y». Vas repasando trozos de las líneas de lápiz.', tinta: tinta('esrefoglu', 0) },
        { txt: 'Repasa las otras tres «Y», que completan la estrella de seis puntas abierta.', tinta: tinta('esrefoglu', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 5 · Capilla Palatina ----------
  (function () {
    const p = k => cp(45 * k), r4 = Math.SQRT1_2 / Math.cos(22.5 * G.R);
    const estrella = poli([...Array(16)].map((_, k) => k % 2 ? pol(r4, 22.5 * k) : p(k / 2)), true);
    L.push({ id: 'palatina', libro: 2, n: 5, nivel: 1, nombre: 'Estrellas de Palermo', lugar: 'Capilla Palatina', ciudad: 'Palermo, Italia', fecha: '1132-1143', div: 8, giro: 90, marco: 'cuadrado', paginas: '41-42',
      intro: 'El patrón más corto del libro: una estrella de ocho puntas hecha con dos cuadrados. Repetida, las estrellas se tocan por las puntas y dejan cruces entre ellas.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Dibuja dos cuadrados dentro de la circunferencia: uno con los vértices arriba, abajo y a los lados, y otro con los vértices en las diagonales.', cons: [...cadena([0, 2, 4, 6].map(p), true), ...cadena([1, 3, 5, 7].map(p), true)] },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa el contorno de la estrella de ocho puntas que forman los dos cuadrados.', tinta: [estrella] },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 6 · Ak Medrese de Niğde ----------
  (function () {
    const p = k => cp(45 * k), rc = Math.SQRT2 - 1, q = a => pol(rc, a);
    const octo = [...Array(8)].map((_, k) => enCuadro(p(k), p(k + 1)));
    const C3 = P(-1, -1);
    const l = (a, b) => enCuadro(q(a), q(b));
    L.push({ id: 'ak-medrese', libro: 2, n: 6, nivel: 1, nombre: 'Estrella de Ak Medrese', lugar: 'Ak Medrese', ciudad: 'Niğde, Turquía', fecha: '1409', div: 8, giro: 90, marco: 'cuadrado', paginas: '43-46',
      intro: 'Una estrella de ocho puntas rodeada de cuatro flechas. El compás, desde una esquina, da la medida clave.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Traza ocho líneas que unan, uno tras otro, los ocho puntos de la circunferencia y prolóngalas hasta el borde. Forman un octógono grande.', cons: octo, cuadros: [p(1), p(3), p(5), p(7)] },
        { txt: 'Pincha el compás en la esquina de abajo a la izquierda y ábrelo hasta el cruce marcado, donde la diagonal corta la circunferencia. Traza un arco.', cons: [arco(C3, rc, -5, 95)], compas: [C3], cuadros: [p(5)] },
        { txt: 'Con la misma abertura del compás, pincha en el centro y traza una circunferencia pequeña.', cons: [circ(P(0, 0), rc)], compas: [P(0, 0)] },
        { txt: 'Usa los cruces marcados de la circunferencia pequeña: traza cuatro líneas casi verticales que unan el cruce de arriba con los dos de abajo en diagonal, y el de abajo con los dos de arriba en diagonal. Llévalas hasta el borde.', cons: [l(90, 225), l(90, 315), l(270, 135), l(270, 45)], cuadros: [90, 270, 45, 135, 225, 315].map(q) },
        { txt: 'Traza cuatro líneas más, iguales pero tumbadas: unen el cruce de la izquierda y el de la derecha con los cruces en diagonal del lado contrario.', cons: [l(0, 135), l(0, 225), l(180, 45), l(180, 315)], cuadros: [0, 180, 45, 135, 225, 315].map(q) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados, junto al borde de la loseta. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('ak-medrese', 0) },
        { txt: 'Repasa los tramos marcados: la estrella de ocho puntas del centro y las cuatro flechas.', tinta: tinta('ak-medrese', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 7 · Complejo de ʿAbd al-Samad ----------
  (function () {
    const B = hexBorde(30), M = a => pol(Math.sqrt(3) / 2, a);
    const tri = (a, b, c, f) => cadena([f(a), f(b), f(c)], true);
    L.push({ id: 'abd-al-samad', libro: 2, n: 7, nivel: 1, nombre: 'Rueda de seis de ʿAbd al-Samad', lugar: 'Complejo de ʿAbd al-Samad', ciudad: 'Natanz, Irán', fecha: '1304-1325', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '47-49',
      intro: 'Un hexágono de cintas con seis cometas alrededor. Solo hacen falta un hexágono y cuatro triángulos.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Dibuja dos triángulos dentro del hexágono, con los vértices en la mitad de sus lados (los cruces marcados, donde los diámetros cortan los lados): uno con una punta a la derecha y otro con una punta a la izquierda.', cons: [...tri(0, 120, 240, M), ...tri(60, 180, 300, M)], cuadros: [0, 60, 120, 180, 240, 300].map(M) },
        { txt: 'Dibuja dos triángulos más, ahora con los vértices en la circunferencia: uno con la punta arriba y otro con la punta abajo. Son un poco más grandes que los del paso anterior.', cons: [...tri(90, 210, 330, cp), ...tri(270, 30, 150, cp)] },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('abd-al-samad', 0) },
        { txt: 'Repasa el resto de tramos marcados: el hexágono de cintas y las seis cometas.', tinta: tinta('abd-al-samad', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 8 · Mezquita de los Omeyas ----------
  (function () {
    const B = hexBorde(30), M = a => pol(Math.sqrt(3) / 2, a);
    const grupo = g => [seg(cp(150 + g), M(g)), seg(cp(210 + g), M(g)), seg(M(180 + g), cp(30 + g)), seg(M(180 + g), cp(330 + g))];
    const marcas = g => [cp(150 + g), cp(210 + g), M(180 + g), cp(30 + g), cp(330 + g), M(g)];
    L.push({ id: 'omeyas', libro: 2, n: 8, nivel: 1, nombre: 'Estrella de seis de los Omeyas', lugar: 'Mezquita de los Omeyas', ciudad: 'Damasco, Siria', fecha: '706-715', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '50-53',
      intro: 'Una estrella de seis puntas afilada que toca los lados del hexágono. Al repetirla, entre las estrellas aparecen pentágonos.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Traza cuatro líneas que unan los cruces marcados: de los dos vértices del hexágono de la izquierda al centro del lado derecho, y del centro del lado izquierdo a los dos vértices de la derecha.', cons: grupo(0), cuadros: marcas(0) },
        { txt: 'Traza otras cuatro líneas iguales, giradas una sexta parte de vuelta (en sentido contrario a las agujas del reloj).', cons: grupo(60), cuadros: marcas(60) },
        { txt: 'Traza las cuatro últimas, giradas otra sexta parte.', cons: grupo(120), cuadros: marcas(120) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa la punta marcada. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('omeyas', 0) },
        { txt: 'Repasa el resto de la estrella de seis puntas.', tinta: tinta('omeyas', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ================= Nivel 2 · Intermedio =================

  // ---------- 9 · Gran Mezquita de Herat ----------
  (function () {
    const B = hexBorde(30), M = a => pol(Math.sqrt(3) / 2, a), cuerda = (a, b) => recorte(a, b, B);
    const tri = (a, b, c) => cadena([M(a), M(b), M(c)], true);
    const largo = (a, b, c) => [cuerda(M(a), M(b)), cuerda(M(b), M(c)), cuerda(M(c), M(a))];
    L.push({ id: 'herat', libro: 2, n: 9, nivel: 2, nombre: 'Estrella de doce de Herat', lugar: 'Gran Mezquita', ciudad: 'Herat, Afganistán', fecha: '1200', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '54-56',
      intro: 'Dos estrellas de seis puntas que se cruzan y forman una de doce. Todo sale de dos hexágonos y cuatro triángulos.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja dos hexágonos dentro de la circunferencia, uniendo los puntos de dos en dos: uno con un vértice arriba (será el borde de la loseta) y otro con un vértice a la derecha.', cons: [poli(B, true), poli(hexBorde(0), true)] },
        { txt: 'Dibuja dos triángulos que encajen en el hexágono con el vértice arriba: sus vértices son los cruces marcados, en la mitad de sus lados. Uno tiene una punta a la derecha y el otro a la izquierda. Fíjate en que no tocan la circunferencia.', cons: [...tri(0, 120, 240), ...tri(60, 180, 300)], cuadros: [0, 60, 120, 180, 240, 300].map(M) },
        { txt: 'Dibuja otros dos triángulos, ahora con los vértices en la mitad de los lados del otro hexágono (los cruces marcados): uno con la punta arriba y otro con la punta abajo. Esta vez prolonga las líneas más allá de los vértices, hasta el borde de la loseta.', cons: [...largo(90, 210, 330), ...largo(270, 30, 150)], cuadros: [30, 90, 150, 210, 270, 330].map(M) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: forman una estrella de seis puntas. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('herat', 0) },
        { txt: 'Repasa los tramos marcados para formar otra estrella de seis puntas, girada respecto a la primera.', tinta: tinta('herat', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // ---------- 10 · Necrópolis de Chella ----------
  (function () {
    const sq = (r, a0) => poli([0, 1, 2, 3].map(k => pol(r, a0 + 90 * k)), true);
    const C = circ(P(0, 0), 1), cuerda = l => { const [a, b] = XC(l, C); return seg(a, b); };
    const v = Math.SQRT1_2 / 2 / Math.cos(22.5 * G.R), d = v * Math.cos(67.5 * G.R);   // octógono más pequeño
    const par = a => [d, -d].map(o => cuerda(G.recta(a, o)));
    const oct = [...Array(8)].map((_, k) => pol(v, 22.5 + 45 * k));
    L.push({ id: 'chella', libro: 2, n: 10, nivel: 2, nombre: 'Rosetón de Chella', lugar: 'Necrópolis de Chella', ciudad: 'Rabat, Marruecos', fecha: '1310-1339', div: 8, giro: 90, marco: 'circulo', paginas: '57-60',
      intro: 'Una estrella de ocho puntas entre ocho cuadrados. No es una loseta: va sola.',
      pasos: [
        { txt: 'Traza una circunferencia y divídela en ocho partes iguales con cuatro diámetros: uno horizontal, uno vertical y dos en diagonal.', cons: [C, ...G.diametros(8, 0)], inicio: true },
        { txt: 'Dibuja dos cuadrados dentro de la circunferencia: uno con los vértices arriba, abajo y a los lados, y otro con los vértices en las diagonales. Fíjate en el octógono que forman.', cons: [sq(1, 0), sq(1, 45)] },
        { txt: 'Dibuja dos cuadrados más que encajen en ese octógono: sus vértices son los puntos donde los diámetros cortan los lados del octógono. Se forma un octógono más pequeño.', cons: [sq(Math.SQRT1_2, 0), sq(Math.SQRT1_2, 45)] },
        { txt: 'Repite lo mismo dentro del octógono nuevo: dos cuadrados con los vértices donde los diámetros cortan sus lados. Se forma un octógono aún más pequeño.', cons: [sq(0.5, 0), sq(0.5, 45)] },
        { txt: 'Con los vértices del octógono más pequeño (los cruces marcados), traza dos parejas de paralelas, una vertical y otra horizontal, de lado a lado de la circunferencia.', cons: [...par(90), ...par(0)], cuadros: oct },
        { txt: 'Con los mismos cruces, traza otras dos parejas de paralelas, ahora en diagonal.', cons: [...par(45), ...par(135)], cuadros: oct },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa la estrella de ocho puntas que forman los dos cuadrados medianos del paso 3.', tinta: tinta('chella', 0) },
        { txt: 'Dibuja con el rotulador los cuatro cuadrados marcados, uno en cada esquina, siguiendo las líneas de lápiz.', tinta: tinta('chella', 1) },
        { txt: 'Dibuja otros cuatro cuadrados, ahora girados, con una punta arriba, abajo y a cada lado.', tinta: tinta('chella', 2) },
        { fin: true, txt: 'El rosetón está terminado. Este no se repite como una loseta: es una figura que va sola.' }]
    });
  })();

  // ---------- 11 · La Alhambra ----------
  (function () {
    const B = hexBorde(30), M = a => pol(Math.sqrt(3) / 2, a);
    const tri = (a, b, c) => cadena([M(a), M(b), M(c)], true);
    // Arco k: centro en el cruce de los triángulos a 210° + 60°·k (radio 0,5), del centro de la loseta a la mitad de un lado
    const C = k => pol(0.5, 210 + 60 * k), A = k => arco(C(k), 0.5, 30 + 60 * k, 150 + 60 * k);
    const paso = (ks, txt) => ({ libre: true, txt, tinta: ks.map(A), compas: ks.map(C), cuadros: ks.map(k => M(180 + 60 * k)) });
    L.push({ id: 'alhambra', libro: 2, n: 11, nivel: 2, nombre: 'Molinillo de la Alhambra', lugar: 'La Alhambra', ciudad: 'Granada, España', fecha: '1302-1391', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '61-63', colores: 3,
      intro: 'Seis arcos que giran alrededor del centro como un molinillo. Es el único patrón del libro en el que el rotulador va con el compás.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Dibuja dos triángulos que encajen en el hexágono: sus vértices son los cruces marcados, en la mitad de sus lados. Uno tiene una punta a la derecha y el otro a la izquierda.', cons: [...tri(0, 120, 240), ...tri(60, 180, 300)], cuadros: [0, 60, 120, 180, 240, 300].map(M) },
        paso([0, 3], 'Ya están todas las líneas de construcción. Ahora el rotulador va con el compás. Pincha en el cruce de los triángulos marcado con un círculo, abajo a la izquierda, y ábrelo hasta el centro del dibujo. Traza el arco por encima de la línea horizontal, del centro hasta el lado izquierdo del hexágono. Luego pincha en el otro cruce marcado (arriba a la derecha) y traza, con la misma abertura, el arco por debajo de la línea horizontal.'),
        paso([5, 2], 'Pincha en los dos cruces marcados, uno después del otro, y traza con la misma abertura un arco a cada lado de la diagonal: del centro hasta la mitad de un lado del hexágono.'),
        paso([4, 1], 'Haz lo mismo con los dos últimos cruces marcados. Ya tienes los seis arcos del molinillo.'),
        { fin: true, txt: 'La loseta está terminada. Repetida, los arcos de losetas vecinas se unen en curvas en forma de «S».' }]
    });
  })();

  // ---------- 12 · Torre este de Jarraqán ----------
  (function () {
    const s = Math.SQRT1_2, t = 1 - s, sq = (r, a0) => poli([0, 1, 2, 3].map(k => pol(r, a0 + 90 * k)), true);
    const m = [P(-t, s), P(t, s), P(t, -s), P(-t, -s)];   // cruces de los pasos 4 y 5
    L.push({ id: 'jarraqan', libro: 2, n: 12, nivel: 2, nombre: 'Torre de Jarraqán', lugar: 'Torre este', ciudad: 'Jarraqán, Irán', fecha: '1067', div: 8, giro: 180, marco: 'cuadrado', paginas: '64-67',
      intro: 'Dos figuras en zigzag que se cruzan en el centro. Al repetir la loseta aparecen estrellas de ocho puntas alargadas, como en los ladrillos de la torre.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Dibuja dos cuadrados dentro de la circunferencia: uno con los vértices arriba, abajo y a los lados, y otro con los vértices en las diagonales.', cons: [sq(1, 0), sq(1, 45)] },
        { txt: 'Traza cuatro líneas, dos verticales y dos horizontales, que pasen por los cruces marcados (donde las diagonales cortan el cuadrado con las puntas arriba y abajo). Llévalas de lado a lado de la loseta.', cons: [seg(P(-0.5, -1), P(-0.5, 1)), seg(P(0.5, -1), P(0.5, 1)), seg(P(-1, 0.5), P(1, 0.5)), seg(P(-1, -0.5), P(1, -0.5))], cuadros: [P(-0.5, 0.5), P(0.5, 0.5), P(0.5, -0.5), P(-0.5, -0.5)] },
        { txt: 'Traza dos líneas que unan los cuatro cruces marcados, en cruz por el centro: cada una va de un cruce de arriba al de abajo del lado contrario.', cons: [seg(m[0], m[2]), seg(m[1], m[3])], cuadros: m },
        { txt: 'Traza cuatro líneas que salgan de las esquinas de la loseta y lleguen a los cruces del paso anterior: de la esquina de arriba a la izquierda al cruce de abajo a la izquierda, de la de abajo a la izquierda al de arriba a la izquierda, y lo mismo a la derecha.', cons: [seg(P(-1, 1), m[3]), seg(P(-1, -1), m[0]), seg(P(1, 1), m[2]), seg(P(1, -1), m[1])], cuadros: m },
        { txt: 'Traza cuatro líneas desde los puntos donde la circunferencia toca los lados izquierdo y derecho hasta los vértices marcados del otro lado del cuadrado con los lados horizontales y verticales.', cons: [seg(P(-1, 0), pol(1, 45)), seg(P(-1, 0), pol(1, -45)), seg(P(1, 0), pol(1, 135)), seg(P(1, 0), pol(1, 225))], cuadros: [P(-1, 0), P(1, 0), pol(1, 45), pol(1, -45), pol(1, 135), pol(1, 225)] },
        { txt: 'Traza cuatro líneas más: desde el punto donde la circunferencia toca el lado de arriba hasta los dos vértices de arriba del cuadrado con los lados horizontales y verticales, y lo mismo abajo.', cons: [seg(P(0, 1), pol(1, 45)), seg(P(0, 1), pol(1, 135)), seg(P(0, -1), pol(1, 225)), seg(P(0, -1), pol(1, 315))], cuadros: [P(0, 1), P(0, -1), pol(1, 45), pol(1, 135), pol(1, 225), pol(1, 315)] },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: una cruz en el centro y cuatro tramos que llegan a las esquinas. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('jarraqan', 0) },
        { txt: 'Repasa los tramos marcados: dos figuras en zigzag, una arriba y otra abajo, que tocan los lados de la loseta.', tinta: tinta('jarraqan', 1) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  L.forEach(p => { if (p.marco !== 'circulo') p.borde = p.marco === 'cuadrado' ? CUADRADO : hexBorde(p.hex0 || 0); });
  return L;
})();
if (typeof module !== 'undefined') module.exports = LOSETAS;

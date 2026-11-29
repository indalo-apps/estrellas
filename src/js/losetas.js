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


  // ================= Nivel 3 · Difícil =================

  // ---------- 13 · Mezquita de Shah Jahan ----------
  (function () {
    const B = hexBorde(30), r3 = Math.sqrt(3) / 2, M = a => pol(r3, a), cuerda = (a, b) => recorte(a, b, B);
    // Paso 4: doce líneas desde la mitad de cada lado del hexágono por los cruces de la circunferencia pequeña con los diámetros
    const doce = [0, 60, 120, 180, 240, 300].flatMap(a => [cuerda(M(a), M(a + 30)), cuerda(M(a), M(a - 30))]);
    const fin = (a, q) => { const s = cuerda(M(a), M(q)); return dist(s.a, M(a)) < 1e-9 ? s.b : s.a; };   // donde la línea llega al borde
    const par5 = [seg(fin(60, 90), fin(300, 270)), seg(fin(120, 90), fin(240, 270))];
    const x0 = -fin(60, 90).x, r6 = 2 * x0, Q = a => pol(r6, a);
    const par7 = a => [cuerda(Q(a - 60), Q(a + 60)), cuerda(Q(a + 120), Q(a + 240))];
    L.push({ id: 'shah-jahan', libro: 2, n: 13, nivel: 3, nombre: 'Estrella de doce de Shah Jahan', lugar: 'Mezquita de Shah Jahan', ciudad: 'Thatta, Pakistán', fecha: '1647', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '68-71',
      intro: 'Una estrella de doce puntas rodeada de cintas, en una loseta hexagonal. Seis parejas de paralelas hacen casi todo el trabajo.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja un hexágono dentro de la circunferencia, con un vértice arriba y otro abajo: une los puntos de dos en dos. Será el borde de la loseta.', cons: [poli(B, true)] },
        { txt: 'Traza una circunferencia que quepa justa dentro del hexágono: pincha en el centro y abre el compás hasta la mitad de un lado.', cons: [circ(P(0, 0), r3)], compas: [P(0, 0)], cuadros: [M(0)] },
        { txt: 'Traza doce líneas: desde la mitad de cada lado del hexágono hasta los dos cruces marcados más cercanos de la circunferencia pequeña con los diámetros. Prolóngalas hasta el borde del hexágono.', cons: doce, cuadros: [30, 90, 150, 210, 270, 330].map(M) },
        { txt: 'Las líneas del paso anterior llegan al borde en doce cruces nuevos (los marcados). Únelos con tres parejas de paralelas: una vertical y dos inclinadas.', cons: giros(par5, 3, 60), cuadros: [0, 60, 120].flatMap(g => [fin(60, 90), fin(120, 90), fin(300, 270), fin(240, 270)].map(q => rotP(q, g))) },
        { txt: 'Las paralelas se cortan cerca del centro. Pincha el compás en el centro, ábrelo hasta el cruce marcado y traza una circunferencia.', cons: [circ(P(0, 0), r6)], compas: [P(0, 0)], cuadros: [Q(120)] },
        { txt: 'Traza tres parejas de paralelas más por los cruces marcados de esa circunferencia con los diámetros: una horizontal y dos inclinadas. Llévalas de borde a borde del hexágono.', cons: [...par7(90), ...par7(30), ...par7(150)], cuadros: [30, 90, 150, 210, 270, 330].map(Q) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: una cruz con los brazos de borde a borde. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('shah-jahan', 0) },
        { txt: 'Repasa los tramos marcados: la misma cruz, girada una sexta parte de vuelta.', tinta: tinta('shah-jahan', 1) },
        { txt: 'Repasa la tercera cruz, girada otra sexta parte.', tinta: tinta('shah-jahan', 2) },
        { fin: true, txt: 'La loseta está terminada: las tres cruces forman una estrella de doce puntas rodeada de cintas. Repetida, cubre la superficie que quieras.' }]
    });
  })();


  // ---------- 14 · Barrio histórico de Al Fahidi ----------
  (function () {
    const e = Math.sqrt(3) - 1, h = (1 - e) / Math.sqrt(3);   // donde las líneas de los pasos 3 y 4 llegan al borde; reflejo junto a la esquina
    const esquina = [seg(P(-e, 1), P(-1, 1 - h)), seg(P(-1, e), P(-1 + h, 1))];
    L.push({ id: 'al-fahidi', libro: 2, n: 14, nivel: 3, nombre: 'Estrella de ocho de Al Fahidi', lugar: 'Barrio histórico de Al Fahidi', ciudad: 'Dubái, Emiratos Árabes Unidos', fecha: 'finales del siglo XIX', div: 12, giro: 90, marco: 'cuadrado', paginas: '72-75',
      intro: 'Una estrella de ocho puntas en una loseta cuadrada dividida en doce partes. En las esquinas, las cintas forman octógonos.',
      pasos: [
        inicioCuadro(12),
        { txt: 'Traza cuatro líneas por los cruces marcados de la circunferencia con los diámetros: dos verticales y dos horizontales, de lado a lado de la loseta.', cons: [seg(P(-0.5, -1), P(-0.5, 1)), seg(P(0.5, -1), P(0.5, 1)), seg(P(-1, 0.5), P(1, 0.5)), seg(P(-1, -0.5), P(1, -0.5))], cuadros: [30, 60, 120, 150, 210, 240, 300, 330].map(cp) },
        { txt: 'Traza cuatro líneas más: salen de los puntos donde la circunferencia toca los lados izquierdo y derecho y pasan por los cruces marcados de la circunferencia. Llévalas hasta el borde.', cons: [enCuadro(P(-1, 0), cp(60)), enCuadro(P(-1, 0), cp(300)), enCuadro(P(1, 0), cp(120)), enCuadro(P(1, 0), cp(240))], cuadros: [P(-1, 0), P(1, 0), cp(60), cp(300), cp(120), cp(240)] },
        { txt: 'Haz lo mismo desde los puntos donde la circunferencia toca los lados de arriba y de abajo: cuatro líneas por los cruces marcados, hasta el borde.', cons: [enCuadro(P(0, -1), cp(150)), enCuadro(P(0, -1), cp(30)), enCuadro(P(0, 1), cp(210)), enCuadro(P(0, 1), cp(330))], cuadros: [P(0, 1), P(0, -1), cp(30), cp(150), cp(210), cp(330)] },
        { txt: 'Junto a cada esquina, traza dos líneas cortas. Cada una sale de un cruce marcado del borde, donde llega una línea de los pasos 3 o 4, y es su reflejo: la misma línea doblada en el borde, como si siguiera en la loseta de al lado. Llega hasta el otro lado de la esquina.', cons: giros(esquina, 4, 90), cuadros: [0, 90, 180, 270].flatMap(g => [P(-e, 1), P(-1, e)].map(q => rotP(q, g))) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: la estrella de ocho puntas del centro. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('al-fahidi', 0) },
        { txt: 'Repasa los tramos marcados, entre la estrella y el borde.', tinta: tinta('al-fahidi', 1) },
        { txt: 'Repasa los últimos tramos: los trozos de octógono de las esquinas.', tinta: tinta('al-fahidi', 2) },
        { fin: true, txt: 'La loseta está terminada. Repetida, las esquinas de cuatro losetas forman un octógono. El libro traza aquí una circunferencia grande y líneas que salen de la loseta; en la app basta con las líneas cortas del paso 5.' }]
    });
  })();


  // ---------- 15 · Madrasa al-Mustansiriya ----------
  (function () {
    const p = k => cp(45 * k), l = (a, b) => enCuadro(a, b);
    const b = Math.SQRT2 - 1;                                   // donde las líneas del paso 2 llegan al borde: a 1 − b del centro
    const c = 1 - b, a3 = Math.atan2(c, 1) / G.R;               // ángulo de las líneas del paso 3
    const q = a => pol(0.5, a), v = (x, y) => P(0.5 * x, 0.5 * y);
    L.push({ id: 'mustansiriya', libro: 2, n: 15, nivel: 3, nombre: 'Estrella de ocho de Mustansiriya', lugar: 'Madrasa al-Mustansiriya', ciudad: 'Bagdad, Irak', fecha: '1227', div: 8, giro: 90, marco: 'cuadrado', paginas: '76-80',
      intro: 'Una estrella de ocho puntas rodeada de ocho más pequeñas que se entrelazan con las de las losetas vecinas. Lleva muchas líneas: ve despacio.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Traza ocho líneas que formen un octógono grande: salen de los puntos donde la circunferencia toca el cuadrado y pasan por los cruces marcados de la circunferencia con las diagonales. Prolóngalas hasta el borde.', cons: [0, 2, 4, 6].flatMap(k => [l(p(k), p(k + 1)), l(p(k), p(k - 1))]), cuadros: [1, 3, 5, 7].map(p) },
        { txt: 'Traza cuatro líneas por el centro que unan los cruces marcados del borde, donde llegan las líneas del paso anterior: cada una va de un lado al de enfrente.', cons: [l(P(-c, 1), P(c, -1)), l(P(c, 1), P(-c, -1)), l(P(-1, c), P(1, -c)), l(P(-1, -c), P(1, c))], cuadros: [P(-c, 1), P(c, 1), P(-c, -1), P(c, -1), P(-1, c), P(1, c), P(-1, -c), P(1, -c)] },
        { txt: 'Traza una línea horizontal que una los dos cruces marcados de arriba, donde las diagonales cortan la circunferencia.', cons: [seg(p(3), p(1))], cuadros: [p(3), p(1)] },
        { txt: 'Pincha el compás en el centro y ábrelo hasta tocar la línea del paso anterior. Traza una circunferencia.', cons: [circ(P(0, 0), Math.SQRT1_2)], compas: [P(0, 0)], cuadros: [P(0, Math.SQRT1_2)] },
        { txt: 'Dibuja un cuadrado dentro de esa circunferencia, con los vértices en las diagonales (los cruces marcados).', cons: [poli([v(1, 1), v(-1, 1), v(-1, -1), v(1, -1)], true)], cuadros: [v(1, 1), v(-1, 1), v(-1, -1), v(1, -1)] },
        { txt: 'Traza una circunferencia que quepa justa dentro de ese cuadrado: pincha en el centro y abre el compás hasta la mitad de un lado.', cons: [circ(P(0, 0), 0.5)], compas: [P(0, 0)], cuadros: [P(0, 0.5)] },
        { txt: 'Traza cuatro líneas casi horizontales, de lado a lado de la loseta. Cada una pasa por una esquina del cuadrado y por un cruce marcado de la circunferencia pequeña con las líneas del paso 3, al otro lado del dibujo.', cons: [l(v(-1, 1), q(a3)), l(v(1, 1), q(180 - a3)), l(v(-1, -1), q(-a3)), l(v(1, -1), q(180 + a3))], cuadros: [v(-1, 1), v(1, 1), v(-1, -1), v(1, -1), q(a3), q(180 - a3), q(-a3), q(180 + a3)] },
        { txt: 'Traza otras cuatro líneas iguales, pero casi verticales: cada una pasa por una esquina del cuadrado y por un cruce marcado de la circunferencia pequeña, al otro lado.', cons: [l(v(-1, -1), q(90 + a3)), l(v(-1, 1), q(270 - a3)), l(v(1, -1), q(90 - a3)), l(v(1, 1), q(270 + a3))], cuadros: [v(-1, 1), v(1, 1), v(-1, -1), v(1, -1), q(90 + a3), q(270 - a3), q(90 - a3), q(270 + a3)] },
        { txt: 'Traza cuatro líneas en diagonal que unan los cruces marcados de la circunferencia pequeña (arriba, abajo y a los lados) y llévalas hasta el borde.', cons: [l(q(90), q(180)), l(q(90), q(0)), l(q(270), q(180)), l(q(270), q(0))], cuadros: [0, 90, 180, 270].map(q) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados en las cuatro esquinas. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('mustansiriya', 0) },
        { txt: 'Repasa los tramos marcados: la estrella de ocho puntas del centro y las cintas que salen de ella.', tinta: tinta('mustansiriya', 1) },
        { txt: 'Repasa los últimos tramos marcados, que unen las cintas con las esquinas.', tinta: tinta('mustansiriya', 2) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();


  // ---------- 16 · Madrasa de Ben Yusuf ----------
  (function () {
    const r3 = (Math.sqrt(3) - 1) / 2, q = a => pol(r3, a), l = (a, b) => enCuadro(a, b);
    const par = g => [l(rotP(q(60), g), rotP(q(300), g)), l(rotP(q(120), g), rotP(q(240), g)), l(rotP(q(30), g), rotP(q(150), g)), l(rotP(q(330), g), rotP(q(210), g))];
    const t = Math.tan(30 * G.R), C0 = P(-t, 1);                 // centro del primer arco: donde el diámetro de 120° llega al borde
    const rA = (3 + Math.sqrt(3)) / 6 - t;                       // las paralelas del paso 6 llegan al borde en x = −t ± rA
    const centros = [0, 90, 180, 270].flatMap(g => [P(-t, 1), P(t, 1)].map(c => rotP(c, g)));
    const arcoDe = c => { const a = Math.atan2(-c.y, -c.x) / G.R; return arco(c, rA, a - 90, a + 90); };
    const s7 = [0, 90, 180, 270].flatMap(g => [seg(P(0, 1), cp(120)), seg(P(0, 1), cp(60))].map(e => rotE(e, g)));
    const k10 = add(C0, pol(rA, -60)), h = k10.y;              // donde el diámetro de 120° corta el arco
    // Rotulador junto al borde: del cruce del arco con la línea del paso 10 al punto donde el arco llega al borde, en línea recta (como en el libro)
    const cuerdas = [0, 90, 180, 270].flatMap(g => [seg(k10, P(-t + rA, 1)), seg(P(-h, -k10.x), P(-1, t - rA))].map(e => Object.assign(rotE(e, g), { libre: true })));
    L.push({ id: 'ben-yusuf', libro: 2, n: 16, nivel: 3, nombre: 'Estrella de doce de Ben Yusuf', lugar: 'Madrasa de Ben Yusuf', ciudad: 'Marrakech, Marruecos', fecha: '1564', div: 12, giro: 90, marco: 'cuadrado', paginas: '82-85',
      intro: 'Una estrella de doce puntas en una loseta cuadrada. Lleva ocho arcos pequeños de compás junto a los lados, que dan la medida de las cintas.',
      pasos: [
        inicioCuadro(12),
        { txt: 'Traza una línea que pase por los dos cruces marcados de la circunferencia y llévala hasta el borde. No pasa por el centro.', cons: [l(cp(210), cp(60))], cuadros: [cp(210), cp(60)] },
        { txt: 'Pincha el compás en el centro y ábrelo hasta el cruce marcado de esa línea con el diámetro vertical. Traza una circunferencia.', cons: [circ(P(0, 0), r3)], compas: [P(0, 0)], cuadros: [P(0, r3)] },
        { txt: 'Traza dos parejas de paralelas, una vertical y otra horizontal, por los cruces marcados de la circunferencia pequeña con los diámetros. Llévalas de lado a lado de la loseta.', cons: par(0), cuadros: [30, 60, 120, 150, 210, 240, 300, 330].map(q) },
        { txt: 'Traza dos parejas más de paralelas por los cruces marcados de la circunferencia pequeña: son las del paso anterior giradas una doceava parte de vuelta en el sentido de las agujas del reloj.', cons: par(-30), cuadros: [0, 30, 90, 120, 180, 210, 270, 300].map(q) },
        { txt: 'Traza las dos últimas parejas de paralelas, giradas ahora hacia el otro lado.', cons: par(30), cuadros: [0, 60, 90, 150, 180, 240, 270, 330].map(q) },
        { txt: 'Traza ocho líneas cortas: desde cada punto donde la circunferencia toca el cuadrado hasta los dos cruces marcados más cercanos de la circunferencia con los diámetros.', cons: s7, cuadros: [30, 60, 120, 150, 210, 240, 300, 330].map(cp) },
        { txt: 'Pincha el compás en el cruce marcado del borde de arriba, donde llega un diámetro, y ábrelo hasta donde llegan al borde las paralelas inclinadas más cercanas: queda a la misma distancia de las dos. Traza un arco hacia dentro.', cons: [arcoDe(C0)], compas: [C0], cuadros: [P(-t + rA, 1), P(-t - rA, 1)] },
        { txt: 'Con la misma abertura del compás, traza siete arcos iguales, uno en cada cruce marcado del borde donde llega un diámetro. Comprueba la abertura cada vez.', cons: centros.slice(1).map(arcoDe), compas: centros.slice(1) },
        { txt: 'Traza cuatro líneas, dos horizontales y dos verticales, de lado a lado de la loseta. Pasan por los cruces marcados de los arcos con los diámetros.', cons: [seg(P(-1, h), P(1, h)), seg(P(-1, -h), P(1, -h)), seg(P(h, -1), P(h, 1)), seg(P(-h, -1), P(-h, 1))], cuadros: [0, 90, 180, 270].flatMap(g => [k10, P(-k10.x, k10.y)].map(c => rotP(c, g))) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados: una cruz. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('ben-yusuf', 0) },
        { libre: true, txt: 'Repasa los tramos marcados junto al borde: cuatro esquinas en ángulo recto sobre las líneas del paso 10. Desde cada extremo, una línea recta corta sube hasta el borde: va del cruce marcado de la línea con el arco hasta el punto donde ese arco llega al borde. Es la única línea del rotulador que no repasa una de lápiz.', tinta: [...tinta('ben-yusuf', 1), ...cuerdas], cuadros: cuerdas.flatMap(c => [c.a, c.b]) },
        { txt: 'Repasa los tramos marcados: cuatro líneas largas en diagonal.', tinta: tinta('ben-yusuf', 2) },
        { txt: 'Repasa los últimos tramos marcados, que completan la estrella de doce puntas.', tinta: tinta('ben-yusuf', 3) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();


  // ---------- 17 · Tumba de Itimad ud-Daula ----------
  (function () {
    const s = Math.SQRT1_2, a = 1 - s, b = Math.SQRT2 - 1, c5 = 1 - b;   // c5: donde las diagonales del paso 5 llegan al borde
    const y6 = 1 + c5 - s, e6 = y6 - s;                    // cruce de la línea corta de la esquina con x = −√2/2; paralelas x ± y = ±e6
    const par = (sg, c) => [enCuadro(P(-1, sg * (-1) + c), P(1, sg * 1 + c)), enCuadro(P(-1, sg * (-1) - c), P(1, sg * 1 - c))];
    L.push({ id: 'itimad', libro: 2, n: 17, nivel: 3, nombre: 'Octógonos de Itimad ud-Daula', lugar: 'Tumba de Itimad ud-Daula', ciudad: 'Agra, India', fecha: '1622-1628', div: 8, giro: 90, marco: 'cuadrado', paginas: '86-89',
      intro: 'Cintas que forman octógonos y cruces, todas horizontales, verticales o en diagonal. Muchas líneas paralelas: cuenta bien los cruces.',
      pasos: [
        inicioCuadro(8),
        { txt: 'Traza cuatro líneas, dos verticales y dos horizontales, por los cruces marcados de la circunferencia con las diagonales. Llévalas de lado a lado.', cons: [seg(P(-s, -1), P(-s, 1)), seg(P(s, -1), P(s, 1)), seg(P(-1, s), P(1, s)), seg(P(-1, -s), P(1, -s))], cuadros: [1, 3, 5, 7].map(k => cp(45 * k)) },
        { txt: 'Dibuja un cuadrado con los vértices en los cuatro puntos donde la circunferencia toca el borde: arriba, abajo y a los lados.', cons: [poli([P(0, 1), P(-1, 0), P(0, -1), P(1, 0)], true)], cuadros: [P(0, 1), P(-1, 0), P(0, -1), P(1, 0)] },
        { txt: 'Traza dos parejas de paralelas, una vertical y otra horizontal, por los cruces marcados del cuadrado con las líneas del paso 2. Llévalas de lado a lado.', cons: [seg(P(-a, -1), P(-a, 1)), seg(P(a, -1), P(a, 1)), seg(P(-1, a), P(1, a)), seg(P(-1, -a), P(1, -a))], cuadros: [P(-a, s), P(a, s), P(-a, -s), P(a, -s), P(-s, a), P(s, a), P(-s, -a), P(s, -a)] },
        { txt: 'Traza dos parejas de paralelas en diagonal por los mismos cruces marcados del paso anterior, de borde a borde. Luego une sus extremos junto a cada esquina con una línea corta, también en diagonal.', cons: [...par(1, b), ...par(-1, b), ...giros(seg(P(-c5, 1), P(-1, c5)), 4, 90)], cuadros: [P(-a, s), P(a, s), P(-a, -s), P(a, -s), P(-s, a), P(s, a), P(-s, -a), P(s, -a)] },
        { txt: 'Traza dos parejas más de paralelas en diagonal, más cerca del centro. Pasan por los cruces marcados de las líneas cortas del paso anterior con las líneas del paso 2.', cons: [...par(1, e6), ...par(-1, e6)], cuadros: [0, 90, 180, 270].flatMap(g => [P(-s, y6), P(-y6, s)].map(q => rotP(q, g))) },
        { txt: 'Traza cuatro líneas, dos horizontales y dos verticales, por los mismos cruces marcados. Llévalas de lado a lado de la loseta.', cons: [seg(P(-y6, -1), P(-y6, 1)), seg(P(y6, -1), P(y6, 1)), seg(P(-1, y6), P(1, y6)), seg(P(-1, -y6), P(1, -y6))], cuadros: [0, 90, 180, 270].flatMap(g => [P(-s, y6), P(-y6, s)].map(q => rotP(q, g))) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa los tramos marcados, junto al borde. Vas repasando trozos de las líneas de lápiz.', tinta: tinta('itimad', 0) },
        { txt: 'Repasa los tramos marcados: la cruz en diagonal del centro.', tinta: tinta('itimad', 1) },
        { txt: 'Repasa los últimos tramos marcados, que unen la cruz con el borde.', tinta: tinta('itimad', 2) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();


  // ---------- 18 · Real Alcázar de Sevilla ----------
  (function () {
    const B = hexBorde(30), r3 = Math.sqrt(3) / 2, c = 1 - r3;
    const sq = a0 => poli([0, 1, 2, 3].map(k => cp(a0 + 90 * k)), true);
    const par4 = [seg(P(-r3, c), P(r3, c)), seg(P(-r3, -c), P(r3, -c))];
    const u = c / r3, A = P(-r3 + r3 * u, 0.5 + 0.5 * u);          // cruce de una paralela del paso 5 con un lado del hexágono del borde
    const lado6 = seg(A, P(A.x, -A.y));
    const M = k => pol(r3, 60 * k), rc = dist(P(-r3, 0), P(A.x, c));   // centros de los círculos (mitad de cada lado del borde) y radio
    // Rotulador (escrito a mano con la geometría; las fotos no dan los extremos con precisión)
    const top = 1 - c * Math.tan(30 * G.R), xg = -r3 + (rc - c), v = rc - c;     // fin del brazo vertical en el borde; brazo horizontal y muesca en el cuadradito
    const brazo = [seg(P(-c, top), P(-c, c)), seg(P(-c, c), P(xg, c)), seg(P(xg, c), P(-r3, rc))];
    const cruz = g => [0, 1].flatMap(m => brazo.map(e => m ? G.espE(e, 90) : e)).flatMap(e => [e, rotE(e, 180)]).map(e => rotE(e, g));
    const lado = [seg(A, P(A.x, v)), seg(P(A.x, v), P(-r3 + rc, 0)), seg(P(-r3 + rc, 0), P(A.x, -v)), seg(P(A.x, -v), P(A.x, -A.y))];
    const cuadrito = k => poli([0, 1, 2, 3].map(j => add(M(k), pol(rc, 60 * k + 90 * j))), true);
    L.push({ id: 'alcazar', libro: 2, n: 18, nivel: 3, nombre: 'Estrella de doce del Alcázar', lugar: 'Real Alcázar', ciudad: 'Sevilla, España', fecha: '1364', div: 12, giro: 60, marco: 'hexagono', hex0: 30, paginas: '90-94',
      intro: 'Una estrella de doce puntas mudéjar, en una loseta hexagonal. En la mitad de cada lado, un cuadradito da forma a las muescas de las cintas.',
      pasos: [
        inicioDoce(0),
        { txt: 'Dibuja dos hexágonos dentro de la circunferencia, uniendo los puntos de dos en dos: uno con un vértice arriba (será el borde de la loseta) y otro con un vértice a la derecha.', cons: [poli(B, true), poli(hexBorde(0), true)] },
        { txt: 'Dibuja tres cuadrados dentro de la circunferencia, uniendo los puntos de tres en tres: uno con un vértice arriba, otro girado una doceava parte de vuelta y otro girado dos.', cons: [sq(0), sq(30), sq(60)] },
        { txt: 'Traza tres parejas de paralelas que unan los cruces marcados: una horizontal y dos inclinadas. Cada línea va de un lado al de enfrente del hexágono del borde, por donde lo cortan los cuadrados.', cons: giros(par4, 3, 60), cuadros: [0, 60, 120].flatMap(g => [P(-r3, c), P(r3, c), P(-r3, -c), P(r3, -c)].map(q => rotP(q, g))) },
        { txt: 'Traza tres parejas de paralelas más, iguales pero giradas un cuarto de vuelta: una vertical y dos inclinadas. Van de lado a lado del otro hexágono.', cons: giros(par4, 3, 60).map(e => rotE(e, 90)), cuadros: [90, 150, 210].flatMap(g => [P(-r3, c), P(r3, c), P(-r3, -c), P(r3, -c)].map(q => rotP(q, g))) },
        { txt: 'Traza seis líneas que formen un hexágono, con un lado vertical a cada lado. Cada línea une dos cruces marcados: donde las paralelas del paso anterior cortan el hexágono del borde. Pasan un poco de las esquinas.', cons: giros(lado6, 6, 60), cuadros: [0, 60, 120, 180, 240, 300].flatMap(g => [A, P(A.x, -A.y)].map(q => rotP(q, g))) },
        { txt: 'Traza seis circunferencias pequeñas, con el compás pinchado en la mitad de cada lado del borde (los círculos marcados). Ajusta la abertura para que pase por el cruce marcado de una línea del paso anterior con una paralela del paso 4.', cons: [0, 1, 2, 3, 4, 5].map(k => circ(M(k), rc)), compas: [0, 1, 2, 3, 4, 5].map(M), cuadros: [P(A.x, c)] },
        { txt: 'Dibuja un cuadrado dentro de cada circunferencia pequeña, con un vértice hacia el centro del dibujo.', cons: [0, 1, 2, 3, 4, 5].map(cuadrito) },
        { txt: 'Ya están todas las líneas de construcción. Con el rotulador, repasa el hexágono del paso 6. En la mitad de cada lado, en vez de seguir recto, entra en el cuadradito hasta su punta y vuelve: es la muesca. Vas repasando trozos de las líneas de lápiz.', tinta: giros(lado, 6, 60) },
        { txt: 'Repasa una cruz con las paralelas de los pasos 4 y 5. Los brazos de arriba y de abajo llegan rectos al borde; los de los lados, al llegar al cuadradito, siguen su lado hasta la punta que toca el borde.', tinta: cruz(0) },
        { txt: 'Repasa la misma cruz, girada una sexta parte de vuelta.', tinta: cruz(-60) },
        { txt: 'Repasa la tercera cruz, girada otra sexta parte. Se forma la estrella de doce puntas.', tinta: cruz(60) },
        { fin: true, txt: 'La loseta está terminada. Repetida, cubre la superficie que quieras.' }]
    });
  })();

  // Cómo dividir la circunferencia en ocho o doce partes dentro del cuadrado (libro, «Squares», págs. 10-12), y en ocho para Chella
  function divCuadro(n, cuadro) {
    const O = P(0, 0), A = P(1, 0), B = P(-1, 0), C = P(0, 1), D = P(0, -1), c0 = circ(O, 1);
    const k = Math.sqrt(1.5 * 1.5 - 1), V1 = P(0, k), V2 = P(0, -k);
    const AB = [G.rotulo(A, 'A', -45), G.rotulo(B, 'B', 225)], CD = [G.rotulo(C, 'C', 45), G.rotulo(D, 'D', -45)];
    const esq = [P(1, 1), P(-1, 1), P(-1, -1), P(1, -1)];
    const fin = cuadro ? inicioCuadro(n).cons.filter(e => e.t === 'l') : G.diametros(8, 0);
    const D8 = [
      { txt: 'Pincha el compás en un punto (será el centro) y traza la circunferencia. Con la regla, traza una recta que pase por el centro: un diámetro. Corta la circunferencia en A y B.', cons: [c0, seg(P(-1.1, 0), P(1.1, 0)), ...AB], compas: [O], cuadros: [A, B] },
      { txt: 'Ahora la perpendicular por el centro. Abre el compás bastante más que la mitad de AB y, pinchando en A y luego en B, traza dos arcos que se crucen a un lado y a otro. Une los dos cruces con la regla: esa línea pasa por el centro y corta la circunferencia en C y D.', cons: [G.marca(A, 1.5, V1, 10), G.marca(A, 1.5, V2, 10), G.marca(B, 1.5, V1, 10), G.marca(B, 1.5, V2, 10), seg(V1, V2), ...CD], compas: [A, B], cuadros: [V1, V2] },
      { txt: 'Con el compás abierto con el radio, pincha en A, en B, en C y en D y traza cuatro circunferencias. Todas pasan por el centro, y se cortan de dos en dos en cuatro puntos, en diagonal.', cons: [A, B, C, D].map(q => circ(q, 1)), compas: [A, B, C, D], cuadros: esq }];
    if (cuadro) D8.push({ txt: 'Une esos cuatro puntos: es el cuadrado de la loseta, y la circunferencia toca justo sus cuatro lados.', cons: [poli(CUADRADO, true)], cuadros: esq });
    if (n === 8) D8.push({ txt: `Une cada esquina con la de enfrente pasando por el centro: dos diagonales. Con el diámetro horizontal y el vertical, la circunferencia queda dividida en ocho partes iguales. Ya has hecho el paso 1.`, cons: fin, cuadros: esq });
    else D8.push({ txt: 'Las cuatro circunferencias cortan la primera en ocho puntos más (los marcados). Une cada uno con el de enfrente pasando por el centro y lleva las líneas hasta el borde del cuadrado: cuatro diagonales. Con el diámetro horizontal y el vertical, son doce partes iguales. Ya has hecho el paso 1.', cons: fin, cuadros: [30, 60, 120, 150, 210, 240, 300, 330].map(cp) });
    return D8;
  }
  L.forEach(p => { if (p.marco === 'cuadrado') p.division = divCuadro(p.div, true); else if (p.marco === 'circulo') p.division = divCuadro(8, false); });
  L.forEach(p => { if (p.marco !== 'circulo') p.borde = p.marco === 'cuadrado' ? CUADRADO : hexBorde(p.hex0 || 0); });
  return L;
})();
if (typeof module !== 'undefined') module.exports = LOSETAS;

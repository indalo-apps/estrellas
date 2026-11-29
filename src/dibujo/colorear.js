/* ===== Kit de dibujo · la etapa Colorear (© 2026 Carlos Moreno Otto) =====
   Paletas en grupos que pintan todo el dibujo (y cambian los colores de sitio), retocar pieza a pieza, cartas de acuarela,
   «Con qué pintar» y la lista de la compra, color de las líneas, deshacer, teclado, zoom, guardar la imagen y, si la app
   lo quiere, «Otro color» con miniaturas para comparar.
   DIBUJO.colorear(o) pinta la etapa en o.cont. Lo que pone la app:
     st, prefs, guardar   estado del dibujo (colores, paleta, giro, color, igual, lineas), estado general (carta) y guardar()
     caras, ngrupos       las piezas para colorear ({ v, g, A }) y cuántos grupos de piezas iguales hay
     nombre, app          nombre del dibujo y { nombre, web } de la app (para la lista de la compra)
     textos               { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' }
     aria                 descripción del dibujo para el lector de pantalla
     svg(cols, lineas, sel, aqui), vb()   el dibujo coloreado y su viewBox
     imagen()             { cuerpo, vb, nombre, trazo } para «Guardar imagen»
     papel                enlace de «Siguiente: en papel»
     nav                  (opcional) { inicio(), vecina(sel, aqui, [dx, dy]) } para ir con las flechas a la pieza de al lado
     otroColor, mini(cols) (opcional) el botón «Otro color» y la miniatura de cada opción
     masOpciones, alPintar (opcional) html al principio de «Más opciones» y lo que hacer cada vez que se repinta
   Devuelve { pintar, deseleccionar }. */
DIBUJO.colorear = function (o) {
  const $ = id => document.getElementById(id), { esc, anunciar } = DIBUJO;
  const st = o.st, prefs = o.prefs, caras = o.caras, ng = Math.max(1, o.ngrupos || 1), T = o.textos;
  st.colores = st.colores || {};
  let pal = PALETAS[st.paleta] ? st.paleta : 0, sel = -1, aqui = null, deshacer = [];
  const carta = () => (CARTAS[prefs.carta] ? prefs.carta : '');
  const aPintura = h => { const r = ACUARELA.pintura(carta(), h); return r ? r[0][3].toLowerCase() : h; };
  // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro
  const pincel = () => carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS[pal].c;
  let col = st.color || PALETAS[pal].c[1][1];
  const igual = () => st.igual !== false;
  const tira = c => `<span class="pal-tira" aria-hidden="true">${c.map(x => `<i style="background:${x[1]}"></i>`).join('')}</span>`;
  const grupos = GRUPOS_PAL.filter(([g]) => PALETAS.some(p => p.g === g));
  o.cont.innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${o.vb()}" role="application" tabindex="0" aria-label="${esc(o.aria)}" aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 6px">Toca una paleta y se pinta ${T.todo}: el primer color de la tira va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. Vuelve a tocarla para cambiar los mismos colores de sitio.</p>
            <div id="paletas">${grupos.map(([g, t], k) => `<p class="grupo-pal" id="gp-${k}">${t}</p><div class="paletas" role="group" aria-labelledby="gp-${k}">${PALETAS.map((p, i) => p.g === g ? `<button data-p="${i}"><span class="pal-n">${esc(p.n)}</span>${tira(p.c)}</button>` : '').join('')}</div>`).join('')}</div>
            <p class="muted mt" id="pal-nota" aria-live="polite" style="margin-bottom:0"></p>
            <details class="mt"><summary>Consejos para elegir los colores</summary><ol class="consejos-color">
              <li>Empieza con un fondo claro, un color dominante y un acento, y repite el dominante siempre en las mismas piezas para que se lea el ritmo del patrón.</li>
              <li>Usa de 3 a 5 colores: la riqueza la pone la geometría.</li>
              <li>Que el color siga la simetría: cada familia de piezas, siempre del mismo color.</li>
              <li>Dos piezas que se tocan no van del mismo color (la regla del alicatado).</li>
              <li>Deja la cinta del lazo en blanco o muy clara.</li>
              <li>Mejor contraste de claro y oscuro que de color: si se lee en blanco y negro, funciona.</li>
              <li>Con acuarela, pinta primero los huecos más oscuros y reserva la cinta con el blanco del papel (o con líquido de enmascarar si es muy fina). El oro, al final.</li></ol></details>
            <div class="ops mt"><button id="girar">🔄 Cambiar los colores de sitio</button><button id="probar">🎲 Otra combinación</button>${o.otroColor ? '<button id="otro">🎨 Otro color</button>' : ''}<button id="borrar">Borrar colores</button></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Retocar pieza a pieza</h3>
            <p class="muted" id="col-estado" aria-live="polite" style="margin:0 0 8px"></p>
            <div class="muestras" role="group" aria-label="Colores del pincel" id="muestras"></div>
            <label class="fila mt"><input type="checkbox" id="igual"> Pintar a la vez todas las piezas iguales</label>
          </section>
          <section class="tarj"><h3 style="margin-top:0" id="h-carta">Carta de acuarela</h3>
            <div class="ops" role="group" aria-labelledby="h-carta" id="cartas"><button data-cv="">Ninguna</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${v.nombre}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
            <p class="muted mt" style="margin-bottom:0">Elige la marca con la que vas a pintar: los colores pasan a sus pinturas, con el nombre y la referencia de cada una, y el pincel muestra su carta. En pantalla los colores son aproximados.</p>
            <div id="con-que" hidden><h4 class="mt" style="margin-bottom:4px">Con qué pintar</h4><p class="muted" id="carta-marca" style="margin:0 0 6px"></p><ul class="pinturas" id="lista-pint"></ul>
              <div class="ops"><button id="compra">🛒 Lista de la compra</button></div></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Más opciones</h3>
            ${o.masOpciones || ''}
            <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div>
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
  const guardar = () => o.guardar();
  const dib = $('dib'), lz = $('lz'); DIBUJO.fijar(lz); DIBUJO.zoomable(lz);
  $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
  const nombreDe = hex => {
    const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    for (const p of [PALETAS[pal], ...PALETAS]) for (const [n, h] of p.c) if (h === hex) return n; return 'color';
  };
  // Pinturas que usa el coloreado: [pintura, exacta, piezas]
  function lista() {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const r = ACUARELA.pintura(carta(), h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], exacta: true, n: 0 }; e.n++; if (!r[1]) e.exacta = false; M.set(r[0][3], e); }
    return [...M.values()].sort((a, b) => b.n - a.n);
  }
  function muestras() {
    $('paletas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === pal && Object.keys(st.colores).length > 0));
    $('pal-nota').textContent = PALETAS[pal].d ? `${PALETAS[pal].n}: ${PALETAS[pal].d}` : '';
    const P = pincel(); if (!P.some(x => x[1] === col)) col = st.color = P[Math.min(1, P.length - 1)][1];
    const caja = $('muestras'), sc = caja.scrollTop;
    caja.classList.toggle('carta', !!carta());
    caja.setAttribute('aria-label', carta() ? 'Colores de la carta ' + CARTAS[carta()].nombre : 'Colores de la paleta ' + PALETAS[pal].n);
    caja.innerHTML = P.map(([n, h]) => `<button data-c="${h}" aria-pressed="${h === col}"><i style="background:${h}"></i>${esc(n)}</button>`).join('');
    caja.scrollTop = sc;
    $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
    $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
  }
  function pintar() {
    dib.setAttribute('viewBox', o.vb());
    dib.innerHTML = o.svg(st.colores, st.lineas, sel, aqui); const n = Object.keys(st.colores).length;
    $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
    $('con-que').hidden = !carta();
    if (carta()) {
      const K = CARTAS[carta()], L = lista();
      $('carta-marca').textContent = `${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · ${K.colores.length} colores. ≈ quiere decir que es la pintura más parecida.`;
      $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}</span></li>`).join('') : `<li class="muted">${T.pinta} y aquí saldrán las pinturas que usas.</li>`;
      $('compra').disabled = !L.length;
    }
    if (o.alPintar) o.alPintar();
  }
  const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
  function pintarPieza(i) {
    recordar();
    st.giro = null; const g = caras[i].g; caras.forEach((c, k) => { if (k === i || (igual() && c.g === g)) st.colores[k] = col; });
    guardar(); pintar();
  }

  // ---- Repartir los colores de una paleta por los grupos de piezas iguales (de Rosetas y Mosaicos) ----
  // Cada grupo un color, de las piezas más grandes a las más pequeñas, procurando que dos grupos que se tocan no lleven el mismo.
  const vecinos = (function () {
    const k = p => p.x.toFixed(4) + ',' + p.y.toFixed(4), lados = new Map(), area = [], vec = [];
    caras.forEach(x => { area[x.g] = (area[x.g] || 0) + x.A; vec[x.g] = vec[x.g] || new Set(); x.v.forEach((p, i) => { const q = x.v[(i + 1) % x.v.length], e = [k(p), k(q)].sort().join('|'); (lados.get(e) || lados.set(e, []).get(e)).push(x.g); }); });
    for (const gs of lados.values()) for (const a of gs) for (const b of gs) if (a !== b) vec[a].add(b);
    const orden = area.map((A, g) => g).filter(g => area[g] !== undefined).sort((a, b) => area[b] - area[a]);
    return { vec, orden };
  })();
  function porGrupos(c) {
    const porG = [], usos = c.map(() => 0);
    for (const g of vecinos.orden) {
      const cerca = new Set([...vecinos.vec[g]].filter(h => porG[h] !== undefined).map(h => c.indexOf(porG[h])));
      let i = c.findIndex((x, j) => !cerca.has(j) && usos[j] === Math.min(...usos.filter((u, m) => !cerca.has(m))));
      if (i < 0) i = usos.indexOf(Math.min(...usos));
      porG[g] = c[i]; usos[i]++;
    }
    return porG;
  }
  const colores = porG => { const r = {}; caras.forEach((x, n) => r[n] = aPintura(porG[x.g])); return r; };
  const conPaleta = c => colores(porGrupos(c));
  // Los repartos distintos de los colores de una paleta: primero en el orden de la paleta, luego alternando claros y oscuros,
  // los giros de ese orden y el resto de órdenes en un orden fijo. Se quitan los que se verían igual.
  const REP = {};
  function repartos(p) {
    if (REP[p]) return REP[p];
    const base = PALETAS[p].c.map(c => c[1]), cl = [...PALETAS[p].c].sort((a, b) => ACUARELA.claridad(b[1]) - ACUARELA.claridad(a[1])).map(c => c[1]);
    const alt = []; for (let i = 0, j = cl.length - 1; i <= j; i++, j--) { alt.push(cl[i]); if (i !== j) alt.push(cl[j]); }
    const perms = [], per = (a, r) => { if (!r.length) { perms.push(a); return; } r.forEach((x, i) => per(a.concat(x), r.slice(0, i).concat(r.slice(i + 1)))); };
    per([], base);
    let s = 7 + p * 131; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const giros = alt.map((_, i) => alt.slice(i).concat(alt.slice(0, i))), resto = perms.map(a => [azar(), a]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const vistos = new Set(), L = [];
    for (const a of [base].concat(giros, resto)) { const g = porGrupos(a), clave = g.join(); if (!vistos.has(clave)) { vistos.add(clave); L.push(g); } }
    return (REP[p] = L);
  }
  const pulsada = () => Object.keys(st.colores).length > 0 && st.giro != null;
  function girar(n) {
    const L = repartos(pal); st.giro = ((n % L.length) + L.length) % L.length;
    recordar(); st.colores = colores(L[st.giro]); guardar(); muestras(); pintar();
    $('girar').disabled = L.length < 2;
    return L.length;
  }
  // Combinación al azar: pocos colores de la paleta repartidos por grupos de piezas; así aparecen figuras nuevas
  function alAzar() {
    const P = [...new Set(PALETAS[pal].c.map(x => x[1]))], n = Math.min(P.length, 2 + Math.floor(Math.random() * 3));
    const el = P.sort(() => Math.random() - .5).slice(0, n), porG = []; for (let g = 0; g < ng; g++) porG[g] = el[Math.floor(Math.random() * n)];
    if (ng >= 2 && new Set(porG).size < 2) porG[0] = el.find(x => x !== porG[1]) || porG[0];
    return colores(porG);
  }
  $('paletas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
    if (p === pal && pulsada()) { const t = girar(st.giro + 1); anunciar(`Colores de ${PALETAS[pal].n} cambiados de sitio: combinación ${st.giro + 1} de ${t}`); return; }
    pal = st.paleta = p; col = st.color = aPintura(PALETAS[pal].c[1][1]); girar(0);
    anunciar(`${T.pintada} con la paleta ${PALETAS[pal].n}. Puedes deshacerlo.`);
  };
  $('girar').onclick = () => { const t = girar(pulsada() ? st.giro + 1 : 0); $('col-msg').textContent = `${PALETAS[pal].n}: combinación ${st.giro + 1} de ${t}.`; };
  $('probar').onclick = () => { recordar(); st.giro = null; st.colores = alAzar(); guardar(); muestras(); pintar(); $('col-msg').textContent = `Una combinación al azar con los colores de ${PALETAS[pal].n}.`; };
  $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
  $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
  $('cartas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; prefs.carta = b.dataset.cv;
    if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); anunciar(`Colores pasados a la carta ${CARTAS[carta()].nombre}.`); }
    guardar(); muestras(); pintar();
  };
  // Lista de la compra: se comparte (móvil) o se copia, con casillas para ir marcando
  $('compra').onclick = async () => {
    const K = CARTAS[carta()], L = lista();
    const t = `🛒 Lista de la compra · ${o.app.nombre}\n${o.nombre}\n${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · acuarela · ${L.length} ${L.length === 1 ? 'tubo' : 'tubos'}\n\n` +
      L.map(e => `☐ ${ACUARELA.nombre(e.c)}${e.exacta ? '' : ' (≈)'} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n') + `\n\nColores aproximados · ${o.app.web}`;
    $('col-msg').textContent = await DIBUJO.compartirTexto('Lista de la compra', t);
  };
  // ---- Otro color: el mismo dibujo pintado de varias maneras, para comparar y elegir ----
  if (o.otroColor) {
    let OPC = [];
    const opciones = nuevas => {
      if (!nuevas || !OPC.length) OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...PALETAS.map(p => ({ n: p.n, cols: conPaleta(p.c.map(x => x[1])) }))];
      OPC = OPC.filter(x => !x.azar); for (let i = 1; i <= 4; i++) OPC.push({ n: 'Combinación ' + i, cols: alAzar(), azar: true });
      $('cmp-grid').innerHTML = OPC.map((x, i) => `<button class="cmp-op" data-i="${i}" aria-pressed="${i === 0}">${o.mini(x.cols)}<small>${esc(x.n)}</small></button>`).join('');
    };
    $('otro').onclick = () => { $('cmp-sub').textContent = `Las combinaciones al azar usan los colores de la paleta ${PALETAS[pal].n}${carta() ? ', pasados a la carta ' + CARTAS[carta()].nombre : ''}.`; opciones(false); abrirDlg('dlg-comparar'); };
    $('cmp-otras').onclick = () => opciones(true);
    $('cmp-x').onclick = $('cmp-cerrar').onclick = () => cerrarDlg('dlg-comparar');
    $('cmp-grid').onclick = e => {
      const b = e.target.closest('.cmp-op'); if (!b) return; const x = OPC[+b.dataset.i];
      recordar(); st.giro = null; st.colores = { ...x.cols }; guardar(); muestras(); pintar();
      $('cmp-grid').querySelectorAll('.cmp-op').forEach(y => y.setAttribute('aria-pressed', y === b));
      anunciar(`Elegido: ${x.n}.`);
    };
  }
  // ---- Teclado: con «nav», las flechas llevan a la pieza de al lado; si no, a la siguiente o la anterior ----
  const decir = () => anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`);
  dib.addEventListener('click', e => { const p = e.target.closest('.cara'); if (p && p.dataset.i != null) { sel = -1; aqui = null; pintarPieza(+p.dataset.i); } });
  dib.addEventListener('keydown', e => {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault();
      if (o.nav) { if (sel < 0) [sel, aqui] = o.nav.inicio(); else { const v = o.nav.vecina(sel, aqui, dir); if (!v) { anunciar('No hay más piezas en esa dirección.'); return; } [sel, aqui] = v; } }
      else sel = sel < 0 ? 0 : (sel + (dir[0] + dir[1] > 0 ? 1 : -1) + caras.length) % caras.length;
      pintar(); decir();
    } else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); pintarPieza(sel); anunciar(`Pieza ${sel + 1} pintada de ${nombreDe(col)}`); }
  });
  dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; aqui = null; pintar(); } });
  $('desh').onclick = () => { if (!deshacer.length) return; st.giro = null; st.colores = JSON.parse(deshacer.pop()); guardar(); muestras(); pintar(); };
  $('borrar').onclick = () => { recordar(); st.giro = null; st.colores = {}; guardar(); muestras(); pintar(); };
  $('bajar').onclick = async () => {
    $('col-msg').textContent = 'Preparando la imagen…';
    try { const im = o.imagen(), b = await DIBUJO.imagen(im.cuerpo, im.vb, { trazo: im.trazo }); $('col-msg').textContent = await DIBUJO.entregar(b, im.nombre); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
  };
  $('a-papel').onclick = () => { location.hash = o.papel; };
  $('girar').disabled = ng < 2; muestras(); pintar();
  return { pintar, deseleccionar() { sel = -1; aqui = null; } };
};

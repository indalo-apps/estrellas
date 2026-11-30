/* ===== Estrellas · pantallas (© 2026 Carlos Moreno Otto) ===== */
(function () {
  const $ = id => document.getElementById(id), main = $('principal');
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const EST = store.get('estrellas-v1', {}); EST.p = EST.p || {};
  const guardar = () => store.set('estrellas-v1', EST);
  const PP = id => EST.p[id] || (EST.p[id] = { paso: 0, colores: {}, lineas: 'tinta' });
  // Los dos libros: las siete estrellas (PATRONES) y los patrones en loseta (LOSETAS)
  const TODOS = PATRONES.concat(LOSETAS);
  const porId = id => TODOS.find(p => p.id === id);
  const esLoseta = p => p.libro === 2 && p.marco !== 'circulo';   // Chella (nivel 2) es un rosetón suelto, no una loseta
  const obra = p => esLoseta(p) ? 'loseta' : 'estrella';
  LOSETAS.forEach(p => { if (p.marco === 'hexagono') p.division = PATRONES.division(12, 0); });   // las cuadradas y Chella la traen de losetas.js
  const LIBROS = {
    1: { boton: 'Estrellas', h2: 'Las siete estrellas', texto: 'Siete estrellas islámicas de Bagdad, El Cairo, Konya, Delhi, Damasco y Fez, paso a paso, con regla y compás. Del libro «Draw Islamic Geometric Star Patterns» de Eric Broug.' },
    2: { boton: 'Patrones en loseta', h2: 'Patrones en loseta', texto: 'Patrones de al-Ándalus, el Magreb, Egipto, Siria, Turquía, Irán, Irak, la India y Pakistán en losetas que se repiten, paso a paso, con regla y compás, en tres niveles. Del libro «Islamic Geometric Patterns» de Eric Broug.' }
  };
  const DIF = ['', 'Fácil', 'Media', 'Difícil'], PUN = ['', '●○○', '●●○', '●●●'];
  // Lo común de las apps de dibujo (src/dibujo, el kit de dibujo)
  const { REDUCIR, TACTIL, esc, cm, anunciar, f, el, capasDe, tintaFinal } = DIBUJO;
  window.ESTRELLAS = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const VB = '-1.17 -1.17 2.34 2.34';
  // Borde de la figura: la circunferencia (estrellas) o el cuadrado o el hexágono (losetas)
  const bordeSVG = (p, attrs) => esLoseta(p) ? `<polygon points="${p.borde.map(q => f(q.x) + ',' + f(-q.y)).join(' ')}" ${attrs}/>` : `<circle cx="0" cy="0" r="1" ${attrs}/>`;
  // La loseta repetida: la del centro es la de verdad (se puede tocar); las de alrededor son copias
  let usos = 0;
  // En las copias (<use>) no llegan las reglas de la hoja de estilos: las líneas llevan sus atributos
  const ESTILO = {
    t0: 'fill="none" stroke="var(--d-tinta)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"',
    c0: 'fill="none" stroke="var(--d-cons)" stroke-width="1" vector-effect="non-scaling-stroke"'
  };
  const enAtributos = t => t.replace(/class="(t0|c0)"( style="[^"]*")?/g, (m, c) => ESTILO[c]).replace(/class="cara[^"]*"/g, '');
  const RED = p => p.marco === 'cuadrado' ? [GEO.P(2, 0), GEO.P(0, 2)] : [GEO.pol(Math.sqrt(3), (p.hex0 || 0) - 30), GEO.pol(Math.sqrt(3), (p.hex0 || 0) + 30)];
  // ---------- Teselado: columnas × filas de losetas (Teselar, Colorear y En papel) ----------
  const TES = pat => { const st = PP(pat.id); if (!st.tes) st.tes = { c: 3, r: 3 }; return st.tes; };
  // Centros de las losetas (en unidades del dibujo; la primera, arriba a la izquierda). Hexágonos con un vértice arriba: filas desplazadas medio hexágono
  function centros(pat, c, r) {
    const o = [], s3 = Math.sqrt(3);
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++)
      o.push(pat.marco === 'cuadrado' ? GEO.P(2 * i, -2 * j) : (pat.hex0 || 0) === 30 ? GEO.P(s3 * (i + (j % 2) / 2), -1.5 * j) : GEO.P(1.5 * i, -s3 * (j + (i % 2) / 2)));
    return o;
  }
  // Caja del teselado: los bordes de las losetas y, con «conCirc», también la circunferencia de partida de las hexagonales, que sobresale
  function caja(pat, cs, conCirc) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const pts = pat.borde.concat(conCirc && pat.marco !== 'cuadrado' ? [0, 90, 180, 270].map(a => GEO.pol(1.1, a)) : []);
    cs.forEach(c => pts.forEach(q => { const x = c.x + q.x, y = c.y + q.y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
  }
  const vbTes = (pat, cs) => { const k = caja(pat, cs, false), pad = 0.06 * Math.max(k.w, k.h); return [k.x0 - pad, -k.y1 - pad, k.w + 2 * pad, k.h + 2 * pad].map(f).join(' '); };
  // Cada loseta en su sitio; con «marcar», el borde de cada loseta a rayas y la primera resaltada
  const enSitio = (c, t) => `<g transform="translate(${f(c.x)} ${f(-c.y)})">${t}</g>`;
  function teselado(pat, cs, cuerpo, marcar) {
    return cs.map((c, k) => enSitio(c, cuerpo(k))).join('') + (marcar ? cs.map((c, k) => enSitio(c, bordeSVG(pat, `class="${k ? 'ts-borde' : 'ts-primera'}"`))).join('') : '');
  }
  const contador = (k, t, u) => `<div class="contador" role="group" aria-label="${t}"><span class="ct-t">${t}</span><button data-tc="${k}" data-d="-1" aria-label="Una ${u} menos">−</button><b data-tv="${k}" aria-live="polite">3</b><button data-tc="${k}" data-d="1" aria-label="Una ${u} más">+</button></div>`;
  function pintarContadores(pat) { const T = TES(pat); document.querySelectorAll('[data-tv]').forEach(b => b.textContent = T[b.dataset.tv]); document.querySelectorAll('[data-tc]').forEach(b => b.disabled = (+b.dataset.d < 0 && T[b.dataset.tc] <= 1) || (+b.dataset.d > 0 && T[b.dataset.tc] >= 10)); }
  // Pantalla encendida mientras se traza (kit de dibujo), si se ha pedido
  DIBUJO.encendida.iniciar({ quiere: () => pantalla === 'trazar' && !!EST.encendida && location.hash.indexOf('#e/') === 0 });
  function mosaico(p, centro, copia) {
    const id = 'loseta-' + (++usos), s = 0.36, [a, b] = RED(p), o = [], lim = 1.17 / s + 1.05;
    for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const c = GEO.add(GEO.mul(a, i), GEO.mul(b, j)); if ((i || j) && Math.abs(c.x) < lim && Math.abs(c.y) < lim) o.push(c); }
    return `<defs><g id="${id}">${enAtributos(copia === undefined ? centro : copia)}</g></defs><g transform="scale(${s})">${o.map(c => `<use href="#${id}" x="${f(c.x)}" y="${f(-c.y)}"/>`).join('')}${centro}</g>`;
  }
  function capas(pat, i, o) { return capasDe(pat.pasos, i, o); }
  const miniCache = {};
  function mini(pat) {
    if (!miniCache[pat.id]) miniCache[pat.id] = `<svg class="dib" viewBox="${VB}" aria-hidden="true" style="--d-tinta:currentColor">${bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"')}${tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.6"')}</svg>`;
    return miniCache[pat.id];
  }

  // ---------- Cabecera y rutas ----------
  const cab = $('cab');
  try { new ResizeObserver(() => document.documentElement.style.setProperty('--cab', cab.offsetHeight + 'px')).observe(cab); } catch (e) { }
  function cabecera(volver) {
    $('volver').hidden = !volver; $('marca').hidden = !!volver; $('mudanza').hidden = !!volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { location.hash = volver.h; }; }
  }
  function ruta() {
    const h = location.hash.replace(/^#/, ''), m = h.match(/^e\/([\w-]+)(?:\/(trazar|teselar|colorear|papel))?$/);
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] === 'teselar' && !esLoseta(porId(m[1])) ? 'trazar' : m[2] || 'trazar'); else verInicio();
    DIBUJO.encendida.aplicar();
    const h1 = main.querySelector('h1'); if (h1) { h1.tabIndex = -1; if (ruta.antes) h1.focus({ preventScroll: true }); }
    ruta.antes = true;
  }
  addEventListener('hashchange', () => { window.scrollTo(0, 0); ruta(); });

  // ---------- Inicio ----------
  function hechos(id) {
    const p = EST.p[id] || {}, o = [];
    if (p.trazada) o.push('✓ Trazada'); if (pintado(id)) o.push('✓ Coloreada'); if (p.enPapel) o.push('✓ En papel');
    return o.length ? `<span class="hechos">${o.map(x => `<span>${x}</span>`).join('')}</span>` : '';
  }
  const pintado = id => { const p = EST.p[id]; return !!(p && p.colores && Object.keys(p.colores).length); };
  function verInicio() {
    cabecera(null); document.title = 'Estrellas'; pantalla = null;
    const u = EST.ultimo && porId(EST.ultimo.id), libro = EST.libro === 2 ? 2 : 1, LB = LIBROS[libro], lista = TODOS.filter(p => (p.libro || 1) === libro);
    const ETAPA = { trazar: 'Trazar', colorear: 'Colorear', papel: 'En papel' };
    main.innerHTML = `
      <section class="banda"><div><h1>Estrellas</h1><p>${esc(LB.texto)}</p></div>${mini(lista[0]).replace('class="dib"', 'class="dib" style="--d-tinta:var(--accent-t);color:var(--accent-t)"')}</section>
      ${u ? `<a class="seguir" href="#e/${u.id}/${EST.ultimo.etapa}">${mini(u)}<span><small>Seguir donde lo dejaste</small><b>${esc(u.nombre)}</b> · ${ETAPA[EST.ultimo.etapa] || 'Trazar'}${EST.ultimo.etapa === 'trazar' && PP(u.id).paso ? `, paso ${PP(u.id).paso} de ${u.pasos.length}` : ''}</span></a>` : ''}
      <div class="libros-sel mt" role="group" aria-label="Libro">${[1, 2].map(k => `<button data-libro="${k}" aria-pressed="${k === libro}"><span class="lb-n">${LIBROS[k].boton}</span><span class="lb-c">${TODOS.filter(p => (p.libro || 1) === k).length} dibujos</span></button>`).join('')}</div>
      ${(libro === 2 ? [1, 2, 3].map(nv => [`Nivel ${nv} · ${DIF[nv]}`, lista.filter(p => p.nivel === nv)]).filter(g => g[1].length) : [[LB.h2, lista]]).map(([tit, gr]) => `<h2>${tit}</h2>
      <ul class="galeria">${gr.map(p => `<li><a class="tarjeta" href="#e/${p.id}/trazar">${mini(p)}<span><b><span class="num">${p.n}</span>${esc(p.nombre)}</b><span class="lugar">${esc(p.lugar)}, ${esc(p.ciudad)} · ${esc(p.fecha)}</span>
        <span class="datos"><span>${p.pasos.length} pasos</span>${esLoseta(p) ? `<span>Loseta ${p.marco === 'cuadrado' ? 'cuadrada' : 'hexagonal'}</span><span><span aria-hidden="true">${PUN[p.nivel]}</span> Nivel ${p.nivel} · ${DIF[p.nivel]}</span>` : `<span>${p.libro === 2 ? 'Rosetón suelto' : `Círculo en ${p.div} partes`}</span><span><span aria-hidden="true">${PUN[p.nivel || p.dificultad]}</span> ${p.nivel ? `Nivel ${p.nivel} · ` : ''}${DIF[p.nivel || p.dificultad]}</span>`}</span>${hechos(p.id)}</span></a></li>`).join('')}</ul>`).join('')}
      ${libro === 2 && lista.length < 23 ? `<p class="muted mt">Del nivel 3 (difícil) están ${lista.filter(p => p.nivel === 3).length} de los once patrones del libro. Los demás llegarán en las próximas versiones.</p>` : ''}
      <section class="consejos"><h2>Antes de empezar</h2>
        <ul><li><b>Qué necesitas:</b> compás, regla, lápiz, goma y un rotulador o lápiz de color para el dibujo final.</li>
        <li><b>Cada dibujo tiene tres etapas</b> (cuatro en las losetas, con Teselar): trazarlo paso a paso, colorearlo en la pantalla y pasarlo al papel con las medidas de tu hoja.</li>
        <li><b>Líneas de lápiz y de rotulador:</b> primero se hacen las líneas de construcción, finas y a lápiz; luego se repasan con rotulador los tramos que forman el dibujo.</li>
        <li><b>Todo se hace uniendo cruces:</b> ninguna línea va «a ojo»; siempre va de un cruce a otro. Los cuadraditos marcan los cruces importantes y el círculo con punto, dónde pinchar el compás.</li>
        <li><b>Si no quieres dividir la circunferencia a mano,</b> imprime la plantilla del paso 1 desde «En papel».</li>
        ${libro === 2 ? '<li><b>Las losetas se repiten:</b> cada patrón se dibuja en un cuadrado o un hexágono que, repetido, cubre una pared entera (salvo el rosetón de Chella, que va solo). En «Teselar» eliges cuántas losetas quieres, y «En papel» ajusta la medida para que te quepan en la hoja.</li>' : ''}</ul></section>`;
    main.querySelectorAll('[data-libro]').forEach(b => b.onclick = () => { EST.libro = +b.dataset.libro; guardar(); verInicio(); main.querySelector(`[data-libro="${EST.libro}"]`).focus(); });
  }

  // ---------- Una estrella ----------
  let pantalla = null;
  function verEstrella(pat, etapa) {
    cabecera({ t: 'Inicio', h: '#inicio' }); document.title = pat.nombre + ' · Estrellas';
    EST.ultimo = { id: pat.id, etapa }; EST.libro = pat.libro || 1; guardar();
    const ET = [['trazar', 'Trazar'], ...(esLoseta(pat) ? [['teselar', 'Teselar']] : []), ['colorear', 'Colorear'], ['papel', 'En papel']];
    main.innerHTML = `
      <div class="ficha">${mini(pat)}<div><h1>${esc(pat.nombre)}</h1><a class="mapa" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(pat.lugar + ', ' + pat.ciudad)}" target="_blank" rel="noopener"><span class="pin" aria-hidden="true">📍</span><span><u>${esc(pat.lugar)}, ${esc(pat.ciudad)}</u> · ${esc(pat.fecha)}<span class="sr-only"> (ver en Google Maps)</span></span></a></div></div>
      ${etapa === 'trazar' ? `<p class="intro">${esc(pat.intro)}</p>` : ''}
      <div class="etapas" role="tablist" aria-label="Etapas">${ET.map(([k, t], i) => `<button role="tab" aria-selected="${k === etapa}" data-et="${k}"><span class="n">${i + 1}</span>${t}</button>`).join('')}</div>
      <div id="etapa" role="tabpanel"></div>`;
    main.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { if (b.dataset.et !== etapa) { history.replaceState(null, '', '#e/' + pat.id + '/' + b.dataset.et); verEstrella(pat, b.dataset.et); main.querySelector('[aria-selected="true"]').focus(); } });
    pantalla = etapa;
    if (etapa === 'trazar') trazar(pat); else if (etapa === 'teselar') teselar(pat); else if (etapa === 'colorear') colorear(pat); else papel(pat);
  }

  const fijar = DIBUJO.fijar;

  // ---------- 1 · Trazar ----------
  function trazar(pat) {
    const st = PP(pat.id), N = pat.pasos.length;
    let pos = Math.min(st.paso || 0, N), lapiz = st.lapiz !== false, dv = -1;
    const DV = pat.division || [];
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${VB}" role="img"></svg></div>
        <div class="panel">
          <section class="tarj" aria-labelledby="paso-t">
            <div class="cuenta"><h2 id="paso-t" tabindex="-1" style="margin:0"></h2><span id="paso-n"></span></div>
            <div class="puntos" id="puntos" aria-hidden="true">${'<i></i>'.repeat(N + 1)}</div>
            <p class="texto-paso" id="paso-txt" aria-live="polite"></p>
            <div class="nav"><button id="ant">‹ Anterior</button><button class="prim" id="sig">Siguiente ›</button></div>
            <button id="como-div" class="mt" style="width:100%" hidden>📐 Cómo dividir la circunferencia en ${{ 8: 'ocho', 10: 'diez', 12: 'doce' }[pat.div]} partes</button>
            ${TACTIL ? '<p class="muted" style="margin:8px 0 0">También puedes deslizar el dibujo a un lado o al otro.</p>' : ''}
          </section>
          <section class="tarj" id="pap-rap" hidden aria-labelledby="pr-t"><h3 style="margin-top:0" id="pr-t">¿En qué papel vas a dibujar?</h3>
            <p class="muted" style="margin:0 0 8px">Elige el papel y la app te da la medida con la que empezar${esLoseta(pat) ? ' para que quepan las losetas que pongas en Teselar' : ''}.</p>
            <div class="ops" role="group" aria-labelledby="pr-t" id="pr-p">${['A5', 'A4', 'A3'].map(k => `<button data-pr="${k}">${k}</button>`).join('')}</div>
            <p id="pr-res" class="mt" aria-live="polite" style="margin-bottom:0"></p>
            <div class="ops mt"><button id="pr-mas">Más opciones en «En papel» ›</button></div>
          </section>
          <section class="tarj" id="ley-t"><h3 style="margin-top:0">Cómo leer el dibujo</h3>
            <ul class="leyenda">
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-cons)" stroke-width="1"/></svg>Líneas de lápiz ya trazadas (finas y grises)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-tinta)" stroke-width="3"/></svg>Tramos ya repasados con rotulador (gruesos)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-act)" stroke-width="4"/></svg>Lo de este paso (en azul y más grueso)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="10" y="1" width="14" height="14" fill="none" stroke="var(--d-marca)" stroke-width="2"/></svg>Cruce importante por donde pasa la línea</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><circle cx="17" cy="8" r="7" fill="none" stroke="var(--d-marca)" stroke-width="2"/><circle cx="17" cy="8" r="2" fill="var(--d-marca)"/></svg>Dónde pinchar el compás</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="12" y="3" width="10" height="10" fill="var(--d-marca)"/></svg>Dónde empieza o acaba un tramo de rotulador</li>
            </ul>
            <label class="fila mt" id="fila-lapiz" hidden><input type="checkbox" id="ver-lapiz"> Ver las líneas de lápiz</label>
            <label class="fila" id="fila-mos" hidden><input type="checkbox" id="ver-mos"> Ver el mosaico (la loseta repetida)</label>
            <label class="fila" id="fila-hecho" hidden><input type="checkbox" id="hecho-papel"> Lo he dibujado en papel</label>
            ${DIBUJO.encendida.html}
          </section>
          <section class="tarj" id="med-paso" hidden></section>
        </div>
      </div>`;
    const dib = $('dib'), lz = $('lz'); fijar(lz); DIBUJO.zoomable(lz);
    $('ver-lapiz').checked = lapiz;
    $('ver-lapiz').onchange = e => { lapiz = st.lapiz = e.target.checked; guardar(); pintar(false); };
    $('ver-mos').checked = !!st.mosaico; $('ver-mos').onchange = e => { st.mosaico = e.target.checked; guardar(); pintar(false); };
    $('hecho-papel').checked = !!st.enPapel; $('hecho-papel').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.encendida.casilla($('encendida'), { valor: () => EST.encendida, poner: v => { EST.encendida = v; guardar(); } });
    // ¿En qué papel vas a dibujar? (en el objetivo): la medida de partida antes del primer paso
    function papelRapido() {
      const Q = papelElegido();
      $('pr-p').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!EST.papel && b.dataset.pr === Q.p));
      if (!EST.papel) { $('pr-res').textContent = ''; return; }
      const M = medidas(pat), T = esLoseta(pat) ? TES(pat) : null;
      $('pr-res').innerHTML = M.R > 0.5 ? `Empieza con una circunferencia de <b>radio ${cm(M.R)}</b>${T ? ` (caben ${T.c} × ${T.r} losetas)` : ''}. Papel ${Q.p === 'medida' ? `a medida de ${cm(M.w).replace(' cm', '')} × ${cm(M.h)}` : `${Q.p} ${Q.o === 'h' ? 'horizontal' : 'vertical'}`}, con ${cm(M.m)} de margen.` : 'No cabe: prueba un papel más grande o un margen menor en «En papel».';
    }
    $('pr-p').onclick = e => { const b = e.target.closest('[data-pr]'); if (!b) return; EST.papel = Object.assign(papelElegido(), { p: b.dataset.pr }); guardar(); papelRapido(); };
    $('pr-mas').onclick = () => { location.hash = '#e/' + pat.id + '/papel'; };
    function pintarDivision(anim) {
      const p = DV[dv];
      dib.innerHTML = capasDe(DV, dv, { anim });
      dib.setAttribute('aria-label', `Cómo dividir la circunferencia, paso ${dv + 1} de ${DV.length}: ${p.txt}`);
      $('paso-t').textContent = `Dividir · ${dv + 1}`; $('paso-n').textContent = `${dv + 1} de ${DV.length}`;
      $('paso-txt').textContent = p.txt;
      $('puntos').innerHTML = '<i></i>'.repeat(DV.length); $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === dv ? 'a' : k < dv ? 'y' : '');
      $('ant').disabled = false; $('ant').textContent = dv === 0 ? '‹ Volver al paso 1' : '‹ Anterior';
      $('sig').textContent = dv === DV.length - 1 ? 'Volver al paso 1 ›' : 'Siguiente ›';
      $('como-div').hidden = true; $('fila-lapiz').hidden = true; $('fila-mos').hidden = true; $('fila-hecho').hidden = true; $('med-paso').hidden = true;
    }
    function pintar(anim) {
      if (dv >= 0) return pintarDivision(anim);
      $('ant').textContent = '‹ Anterior';
      if ($('puntos').children.length !== N + 1) $('puntos').innerHTML = '<i></i>'.repeat(N + 1);
      $('como-div').hidden = !(pos === 1 && DV.length);
      const objetivo = pos === 0, p = pat.pasos[pos - 1] || {}, fin = !!p.fin, mos = esLoseta(pat) && (objetivo || fin) && st.mosaico;
      const borde = bordeSVG(pat, 'fill="none" stroke="var(--d-cons)" stroke-width="1" vector-effect="non-scaling-stroke"');
      dib.innerHTML = mos ? mosaico(pat, (fin && lapiz ? capas(pat, pos - 1, { lapiz: true }) : borde + tintaFinal(pat)), borde + tintaFinal(pat)) : objetivo ? `${borde}${tintaFinal(pat)}` : capas(pat, pos - 1, { anim, lapiz: fin ? lapiz : true });
      dib.setAttribute('aria-label', objetivo ? `${pat.nombre} terminada: el objetivo${mos ? ', con la loseta repetida' : ''}` : `Paso ${pos} de ${N}: ${p.txt}${mos ? ' Se ve la loseta repetida.' : ''}`);
      $('paso-t').textContent = objetivo ? '★ El objetivo' : fin ? '✓ Terminado' : `Paso ${pos}`;
      $('paso-n').textContent = objetivo ? `${N} pasos` : `${pos} de ${N}`;
      $('paso-txt').textContent = objetivo ? `Así queda la ${obra(pat)} terminada. Ten a mano compás, regla, lápiz y un rotulador, y pulsa «Empezar».` : p.txt;
      $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === pos ? 'a' : k < pos ? 'y' : '');
      $('ant').disabled = pos === 0;
      $('sig').textContent = objetivo ? 'Empezar ›' : fin ? (esLoseta(pat) ? 'Siguiente: teselar ›' : 'Siguiente: colorear ›') : 'Siguiente ›';
      $('pap-rap').hidden = !objetivo; if (objetivo) papelRapido();
      $('fila-lapiz').hidden = !fin; $('fila-hecho').hidden = !fin; $('fila-mos').hidden = !(esLoseta(pat) && (objetivo || fin));
      // Medidas en cm de este paso, si se ha elegido papel
      const m = medidasPaso(pat, pos - 1);
      $('med-paso').hidden = !m; if (m) $('med-paso').innerHTML = `<h3 style="margin-top:0">Medidas para tu papel</h3><ul class="medidas">${m}</ul><p class="muted" style="margin:6px 0 0">Con el papel elegido en «En papel».</p>`;
      if (fin && !st.trazada) { st.trazada = true; }
      st.paso = pos; guardar();
    }
    const ir = (d, foco) => {
      if (dv >= 0) { dv += d; if (dv < 0 || dv >= DV.length) { dv = -1; pintar(false); } else pintar(d > 0); verTexto(foco); return; }
      if (d > 0 && pos === N) { location.hash = '#e/' + pat.id + (esLoseta(pat) ? '/teselar' : '/colorear'); return; }
      const n = Math.max(0, Math.min(N, pos + d)); if (n === pos) return; pos = n; pintar(d > 0);
      verTexto(foco);
    };
    // Que el texto del paso nuevo quede a la vista (bajo el dibujo fijo)
    const verTexto = foco => {
      const t = $('paso-t'), r = t.getBoundingClientRect(), fijo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fijo')) || 0;
      if (r.top < (cab.offsetHeight + fijo) || r.bottom > innerHeight) t.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' });
      if (foco) t.focus({ preventScroll: true });
    };
    $('ant').onclick = () => ir(-1); $('sig').onclick = () => ir(1);
    $('como-div').onclick = () => { dv = 0; pintar(true); verTexto(true); };
    let x0 = null, y0 = null;
    lz.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else x0 = null; }, { passive: true });
    lz.addEventListener('touchend', e => { if (x0 == null || lz.classList.contains('ampliado')) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(dx < 0 ? 1 : -1); }, { passive: true });
    teclas = e => { if (pantalla !== 'trazar' || document.querySelector('.dlg:not([hidden])') || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); } };
    pintar(false);
  }
  let teclas = null; addEventListener('keydown', e => teclas && teclas(e));

  // ---------- Teselar (losetas) ----------
  function teselar(pat) {
    const st = PP(pat.id), T = TES(pat);
    const cuadrada = pat.marco === 'cuadrado';
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" role="img"></svg></div>
        <div class="panel">
          <section class="tarj" aria-labelledby="ts-t"><h2 id="ts-t" style="margin-top:0">Teselar</h2>
            <p style="margin:0 0 10px">Elige cuántas losetas quieres. La loseta se repite ${cuadrada ? 'en filas y columnas, una junto a otra' : 'en filas; cada fila va desplazada medio hexágono'}, y las líneas siguen de una loseta a la de al lado.</p>
            <div class="contadores" id="ts-cont">${contador('c', 'Columnas', 'columna')}${contador('r', 'Filas', 'fila')}</div>
            <p id="ts-info" class="mt" aria-live="polite"></p>
            <label class="fila"><input type="checkbox" id="ts-marcar"> Marcar las losetas (la primera, con el borde grueso)</label>
            <div class="ops mt"><button class="prim" id="ts-sig">Siguiente: colorear ›</button></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">En el papel</h3>
            <p class="muted" style="margin:0">En «En papel» la app ajusta el radio para que te quepan estas losetas en tu hoja y te dice dónde pinchar el compás en cada una. Dibuja primero la loseta de arriba a la izquierda y repite los pasos en las demás.</p></section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz')); DIBUJO.zoomable($('lz'));
    $('ts-marcar').checked = st.marcar !== false;
    function pintar() {
      const cs = centros(pat, T.c, T.r), marcar = st.marcar !== false, n = T.c * T.r;
      dib.setAttribute('viewBox', vbTes(pat, cs));
      const una = bordeSVG(pat, 'fill="none" stroke="var(--d-cons)" stroke-width="1" vector-effect="non-scaling-stroke"') + tintaFinal(pat);
      dib.innerHTML = teselado(pat, cs, () => una, marcar);
      dib.setAttribute('aria-label', `${pat.nombre}: ${T.c} × ${T.r} losetas repetidas${marcar ? ', con el borde de cada loseta marcado y la primera resaltada' : ''}`);
      $('ts-info').textContent = `${T.c} × ${T.r} = ${n} ${n === 1 ? 'loseta' : 'losetas'}.`;
      pintarContadores(pat);
    }
    $('ts-cont').onclick = e => { const b = e.target.closest('[data-tc]'); if (!b) return; T[b.dataset.tc] = Math.max(1, Math.min(10, T[b.dataset.tc] + +b.dataset.d)); guardar(); pintar(); };
    $('ts-marcar').onchange = e => { st.marcar = e.target.checked; guardar(); pintar(); };
    $('ts-sig').onclick = () => { st.mosaico = true; guardar(); location.hash = '#e/' + pat.id + '/colorear'; };
    pintar();
  }

  // ---------- 2 · Colorear (la etapa entera es del kit de dibujo) ----------
  function svgColor(pat, cols, lin, sel, mos) {
    const { caras } = CARAS.calcular(pat), L = LINEAS[lin] || LINEAS.tinta;
    // En el mosaico, el borde de la loseta no se dibuja y cada pieza lleva un trazo fino de su color para que no se vean costuras
    const pieza = (i, c, real) => { const col = cols[i] || '#fffdf8', cos = mos && !(real && i === sel) ? ` style="stroke:${col};stroke-width:.8px;vector-effect:non-scaling-stroke"` : ''; return `<path class="cara${real && i === sel ? (mos && esLoseta(pat) ? ' sel' : ' sel aqui') : ''}"${real ? ` data-i="${i}"` : ''} d="M${c.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${col}"${cos}/>`; };
    const lineas = `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>` + ((pat.marco === 'hexagono' && !esLoseta(pat)) || (mos && esLoseta(pat)) ? '' : bordeSVG(pat, `fill="none" stroke="${L[1]}" stroke-width="1.5" vector-effect="non-scaling-stroke"`));
    const fondo = `<rect x="-1.17" y="-1.17" width="2.34" height="2.34" fill="none"/>`;
    if (mos && esLoseta(pat)) { const T = TES(pat), una = caras.map((c, i) => pieza(i, c, true)).join('') + `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>`; return teselado(pat, centros(pat, T.c, T.r), () => una, false); }
    return fondo + caras.map((c, i) => pieza(i, c, true)).join('') + lineas;
  }
  function colorear(pat) {
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), los = esLoseta(pat);
    const tes = () => los && !!st.mosaico, vbCol = () => tes() ? vbTes(pat, centros(pat, TES(pat).c, TES(pat).r)) : VB;
    const api = DIBUJO.colorear({
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: 'Estrellas', web: 'indalo-apps.github.io/estrellas' },
      textos: los ? { todo: 'toda la loseta', pinta: 'Pinta la loseta', pintada: 'Loseta pintada' } : { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' },
      aria: `Dibujo para colorear: ${caras.length} piezas. Toca una pieza para pintarla con el color elegido. Con el teclado, flechas para elegir pieza e Intro para pintarla.`,
      svg: (cols, lin, sel) => svgColor(pat, cols, lin, sel, st.mosaico),
      vb: vbCol,
      imagen: () => ({ cuerpo: svgColor(pat, st.colores, st.lineas, -1, st.mosaico), vb: vbCol(), trazo: 0.012, nombre: `${obra(pat)}-${pat.id}${tes() ? `-${TES(pat).c}x${TES(pat).r}` : ''}.png` }),
      papel: '#e/' + pat.id + '/papel',
      masOpciones: los ? `<label class="fila" style="margin-top:0"><input type="checkbox" id="col-mos"> Colorear el mosaico en filas y columnas. Al tocar una pieza se pinta en todas las losetas.</label>
            <div id="col-tes" hidden><div class="contadores mt" id="col-cont">${contador('c', 'Columnas', 'columna')}${contador('r', 'Filas', 'fila')}</div>
              <p class="muted mt" id="col-tes-info" aria-live="polite" style="margin-bottom:10px"></p></div>` : '',
      alPintar() { if (!$('col-tes')) return; $('col-tes').hidden = !tes(); if (tes()) { const T = TES(pat), n = T.c * T.r; $('col-tes-info').textContent = `${T.c} × ${T.r} = ${n} ${n === 1 ? 'loseta' : 'losetas'}. Son las mismas de «Teselar» y «En papel».`; pintarContadores(pat); } }
    });
    if ($('col-mos')) {
      $('col-mos').checked = !!st.mosaico; $('col-mos').onchange = e => { st.mosaico = e.target.checked; api.deseleccionar(); guardar(); api.pintar(); };
      // Columnas × filas del mosaico, también desde aquí (las mismas que en Teselar)
      $('col-cont').onclick = e => { const b = e.target.closest('[data-tc]'); if (!b) return; const T = TES(pat); T[b.dataset.tc] = Math.max(1, Math.min(10, T[b.dataset.tc] + +b.dataset.d)); api.deseleccionar(); guardar(); api.pintar(); };
    }
  }

  // ---------- 3 · En papel (el papel, la plantilla y las hojas A4 son del kit de dibujo) ----------
  const papelElegido = () => DIBUJO.papelElegido(EST);
  // Dónde va todo en el papel. En las estrellas, una circunferencia centrada; en las losetas, el teselado de Teselar
  // (columnas × filas) con el radio más grande que cabe dentro de los márgenes. cs: centros de cada loseta en cm.
  function medidas(pat) {
    const P = papelElegido(), { w, h, m } = DIBUJO.tamPapel(P);
    if (!esLoseta(pat)) { const R = Math.max(0, (Math.min(w, h) - 2 * m) / 2 / 1.1); return { w, h, m, R, cx: w / 2, cy: h / 2, P, cs: [{ x: w / 2, y: h / 2 }] }; }
    const T = TES(pat), cs = centros(pat, T.c, T.r), k = caja(pat, cs, true), kb = caja(pat, cs, false);
    const R = Math.max(0, Math.min((w - 2 * m) / k.w, (h - 2 * m) / k.h));
    const ox = m + ((w - 2 * m) - k.w * R) / 2 - k.x0 * R, oy = m + ((h - 2 * m) - k.h * R) / 2 + k.y1 * R;
    const C = cs.map(c => ({ x: ox + c.x * R, y: oy - c.y * R }));
    return { w, h, m, R, cx: C[0].x, cy: C[0].y, P, cs: C, T, ancho: kb.w * R, alto: kb.h * R, izq: ox + kb.x0 * R, arr: oy - kb.y1 * R };
  }
  // Aberturas del compás de cada paso (las circunferencias y arcos de los pasos, salvo la de partida; también los arcos de rotulador de la Alhambra)
  function compases(pat) {
    const o = [];
    pat.pasos.forEach((p, k) => { if (k === 0) return; const rs = [...new Set((p.cons || []).concat(p.tinta || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r.toFixed(6)))]; rs.forEach(r => o.push([k + 1, +r])); });
    return o;
  }
  function medidasPaso(pat, k) {
    if (!EST.papel || k < 0) return '';
    const M = medidas(pat), p = pat.pasos[k];
    if (M.R <= 0.5) return '';
    if (k === 0) return `<li><span>Radio de la circunferencia</span><b>${cm(M.R)}</b></li><li><span>Centro${esLoseta(pat) ? ' de la primera loseta' : ''}: desde el borde izquierdo</span><b>${cm(M.cx)}</b></li><li><span>Centro${esLoseta(pat) ? ' de la primera loseta' : ''}: desde el borde de arriba</span><b>${cm(M.cy)}</b></li>`;
    const rs = [...new Set((p.cons || []).concat(p.tinta || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r.toFixed(6)))];
    return rs.map(r => `<li><span>Abertura del compás</span><b>${cm(+r * M.R)}</b></li>`).join('');
  }
  // Dibuja la plantilla en el PDF (en cm del papel): cada loseta en su sitio, la red de losetas a rayas y el centro de cada una
  function dibujarPlantilla(doc, pat, M, que) {
    const ps = pat.pasos;
    for (const C of M.cs) {
      const X = p => C.x + p.x * M.R, Y = p => C.y - p.y * M.R, poner = (e, g, w, rayas) => DIBUJO.poner(doc, e, X, Y, M.R, g, w, rayas);
      if (que === 'inicio') (ps[0].cons || []).forEach(e => poner(e, 0.45, 0.25));
      else if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      if (esLoseta(pat)) poner(GEO.poli(pat.borde, true), 0.35, 0.2, [2, 2]);
      doc.linea(C.x - 0.3, C.y, C.x + 0.3, C.y, 0, 0.3); doc.linea(C.x, C.y - 0.3, C.x, C.y + 0.3, 0, 0.3);
    }
  }
  function papel(pat) {
    const st = PP(pat.id), los = esLoseta(pat);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel(los ? `<p class="mt" style="margin-bottom:4px" id="pt-t">Losetas</p><div class="contadores" id="pt">${contador('c', 'Columnas', 'columna')}${contador('r', 'Filas', 'fila')}</div><p class="muted" style="margin:6px 0 0">Son las mismas de Teselar. El radio se ajusta para que quepan todas dentro de los márgenes.</p>` : '')}
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul>
            ${los ? '<details class="mt" id="donde"><summary>Dónde pinchar el compás en cada loseta</summary><p class="muted" style="margin:6px 0">El centro de cada loseta, medido desde el borde izquierdo y el de arriba del papel.</p><ul class="medidas" id="lista-c"></ul></details>' : ''}</section>
          ${DIBUJO.tarjetaPlantilla([['inicio', 'Circunferencia dividida (paso 1)'], ['lapiz', 'Todas las líneas de lápiz'], ['dibujo', 'Dibujo terminado en gris']], los ? ', el borde de cada loseta a rayas y su centro con una cruz' : '')}
        </div>
        <div class="lienzo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    let que = st.plantilla || 'inicio';
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    if (los) $('pt').onclick = e => { const b = e.target.closest('[data-tc]'); if (!b) return; const T = TES(pat); T[b.dataset.tc] = Math.max(1, Math.min(10, T[b.dataset.tc] + +b.dataset.d)); guardar(); pintar(); anunciar(`${T.c} × ${T.r} losetas`); };
    function pintar() {
      const M = medidas(pat), Q = M.P;
      DIBUJO.pintarPapel(Q);
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      if (los) pintarContadores(pat);
      const ok = M.R > 0.5;
      const filas = !ok ? [] : los ? [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        ['Losetas', `${M.T.c} × ${M.T.r}`],
        ['Radio de la circunferencia de partida', cm(M.R)],
        pat.marco === 'cuadrado' ? ['Lado de cada loseta (el doble del radio)', cm(2 * M.R)] : ['Lado del hexágono de cada loseta (igual al radio)', cm(M.R)],
        ...(pat.marco === 'cuadrado' ? [['Distancia entre centros (a lo ancho y a lo alto)', cm(2 * M.R)]] : [['Distancia entre centros de una fila', cm(Math.sqrt(3) * M.R)], ['Distancia entre filas', cm(1.5 * M.R)], ['Desplazamiento de las filas pares', cm(Math.sqrt(3) / 2 * M.R)]]),
        ['Tamaño del teselado', `${cm(M.ancho).replace(' cm', '')} × ${cm(M.alto)}`],
        ['Centro de la primera loseta (arriba a la izquierda): desde el borde izquierdo', cm(M.cx)],
        ['Centro de la primera loseta: desde el borde de arriba', cm(M.cy)],
        ...compases(pat).map(([k, r]) => [`Paso ${k}: abertura del compás`, cm(r * M.R)])
      ] : [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        ['Radio de la circunferencia de partida', cm(M.R)],
        ['Centro: desde el borde izquierdo', cm(M.cx)],
        ['Centro: desde el borde de arriba', cm(M.cy)],
        ...(pat.marco === 'hexagono' ? [['Lado del hexágono del borde (igual al radio)', cm(M.R)]] : []),
        ...compases(pat).map(([k, r]) => [`Paso ${k}: abertura del compás`, cm(r * M.R)])
      ];
      $('lista').innerHTML = ok ? filas.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      if (los) { $('donde').hidden = !ok; if (ok) $('lista-c').innerHTML = M.cs.map((c, i) => `<li><span>Fila ${Math.floor(i / M.T.c) + 1}, columna ${i % M.T.c + 1}</span><b>${cm(c.x)} · ${cm(c.y)}</b></li>`).join(''); }
      $('pdf').disabled = !ok; DIBUJO.avisoA4(M, ok);
      // Vista del papel a escala
      const g = ok ? capasPapel(pat, que) : '';
      $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}${los ? `, con ${M.T.c} × ${M.T.r} losetas` : ''} y la circunferencia de partida de radio ${cm(M.R)}`, s => !ok ? '' :
        M.cs.map(c => `<g transform="translate(${c.x * s} ${c.y * s}) scale(${M.R * s})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}${los ? bordeSVG(pat, 'fill="none" stroke="#c98a1b" stroke-width="1" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"') : ''}</g><path d="M${c.x * s - 4} ${c.y * s}h8M${c.x * s} ${c.y * s - 4}v8" stroke="#b3261e" stroke-width="1.2"/>`).join('') +
        DIBUJO.radioEnVista(M.cx * s, M.cy * s, M.R * s, `R ${cm(M.R)}`));
    }
    const titulo = M => `${pat.nombre}${esLoseta(pat) ? ` · ${M.T.c} × ${M.T.r} losetas` : ''} · radio ${cm(M.R)} · Estrellas (libro de Eric Broug)`;
    $('pdf').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfPapel(M, doc => dibujarPlantilla(doc, pat, M, que), titulo(M)), `${obra(pat)}-${pat.id}-${M.P.p}.pdf`); };
    $('pdf-a4').onclick = async () => { const M = medidas(pat); $('pdf-msg').textContent = await DIBUJO.entregar(DIBUJO.pdfA4(M, doc => dibujarPlantilla(doc, pat, M, que), titulo(M)), `${obra(pat)}-${pat.id}-${M.P.p}-hojas-A4.pdf`); };
    pintar();
  }
  function capasPapel(pat, que) {
    const ps = pat.pasos, ch = s => s.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
    if (que === 'inicio') return (ps[0].cons || []).map(e => el(e, 'c0')).join('');
    if (que === 'lapiz') return ps.flatMap(p => (p.cons || []).map(e => el(e, 'c0'))).join('');
    return (ps[0].cons || []).map(e => el(e, 'c0')).join('') + ch(tintaFinal(pat));
  }

  window.ESTRELLAS.ocupado = () => false;
  window.ESTRELLAS.ruta = ruta;
  ruta.antes = false; ruta();
})();

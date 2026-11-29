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
  const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)');
  const TACTIL = matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cm = v => v.toFixed(1).replace('.', ',') + ' cm';
  const anunciar = t => { const a = $('anuncio'); a.textContent = ''; setTimeout(() => a.textContent = t, 40); };
  window.ESTRELLAS = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const f = v => (+v).toFixed(4);
  function el(e, cls, extra) {
    extra = extra || '';
    if (e.t === 'l') return `<line class="${cls}" x1="${f(e.a.x)}" y1="${f(-e.a.y)}" x2="${f(e.b.x)}" y2="${f(-e.b.y)}"${extra}/>`;
    if (e.t === 'c') return `<circle class="${cls}" cx="${f(e.c.x)}" cy="${f(-e.c.y)}" r="${f(e.r)}"${extra}/>`;
    if (e.t === 'k') { const R = Math.PI / 180, p1 = GEO.pol(e.r, e.a1), p2 = GEO.pol(e.r, e.a2); return `<path class="${cls}" d="M${f(e.c.x + p1.x)} ${f(-(e.c.y + p1.y))}A${f(e.r)} ${f(e.r)} 0 ${e.a2 - e.a1 > 180 ? 1 : 0} 0 ${f(e.c.x + p2.x)} ${f(-(e.c.y + p2.y))}"${extra}/>`; }
    if (e.t === 'x') { const q = GEO.add(e.p, GEO.pol(0.1, e.d)); return `<text class="rot" x="${f(q.x)}" y="${f(-q.y + 0.04)}" font-size=".11" text-anchor="middle">${e.s}</text>`; }
    return `<${e.z ? 'polygon' : 'polyline'} class="${cls}" points="${e.v.map(p => f(p.x) + ',' + f(-p.y)).join(' ')}"${extra}/>`;
  }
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
  // Pantalla encendida mientras se traza (Wake Lock), si el navegador lo permite
  let bloqueo = null;
  async function encender(si) {
    try {
      if (!('wakeLock' in navigator)) return;
      if (si && !bloqueo && document.visibilityState === 'visible') { bloqueo = await navigator.wakeLock.request('screen'); bloqueo.addEventListener('release', () => { bloqueo = null; }); }
      else if (!si && bloqueo) { const b = bloqueo; bloqueo = null; await b.release(); }
    } catch (e) { bloqueo = null; }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') encender(pantalla === 'trazar' && !!EST.encendida); });
  function mosaico(p, centro, copia) {
    const id = 'loseta-' + (++usos), s = 0.36, [a, b] = RED(p), o = [], lim = 1.17 / s + 1.05;
    for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const c = GEO.add(GEO.mul(a, i), GEO.mul(b, j)); if ((i || j) && Math.abs(c.x) < lim && Math.abs(c.y) < lim) o.push(c); }
    return `<defs><g id="${id}">${enAtributos(copia === undefined ? centro : copia)}</g></defs><g transform="scale(${s})">${o.map(c => `<use href="#${id}" x="${f(c.x)}" y="${f(-c.y)}"/>`).join('')}${centro}</g>`;
  }
  function capas(pat, i, o) { return capasDe(pat.pasos, i, o); }
  function capasDe(pasos, i, o) {
    o = o || {};
    const cur = pasos[i] || {}, anim = o.anim && !REDUCIR.matches ? ' pathLength="1"' : '';
    let c = '', t = '';
    for (let k = 0; k < i; k++) { if (o.lapiz !== false) (pasos[k].cons || []).forEach(e => c += el(e, 'c0')); (pasos[k].tinta || []).forEach(e => t += el(e, 't0')); }
    if (cur.fin) { if (o.lapiz === false) c = ''; return c + t; }
    let c1 = '', t1 = '';
    (cur.cons || []).forEach(e => c1 += el(e, 'c1' + (anim ? ' nuevo' : ''), anim));
    (cur.tinta || []).forEach(e => t1 += el(e, 't1' + (anim ? ' nuevo' : ''), anim));
    let m = '';
    // Dónde empieza y acaba cada tramo de rotulador de este paso (extremos que no siguen en otro tramo del mismo paso)
    const ext = [];
    const extK = e => [GEO.add(e.c, GEO.pol(e.r, e.a1)), GEO.add(e.c, GEO.pol(e.r, e.a2))];
    (cur.tinta || []).forEach(e => { if (e.t === 'l') ext.push(e.a, e.b); else if (e.t === 'k') ext.push(...extK(e)); else if (e.t === 'p' && !e.z) ext.push(e.v[0], e.v[e.v.length - 1]); });
    const usos = q => (cur.tinta || []).reduce((n, e) => n + (e.t === 'l' ? [e.a, e.b] : e.t === 'k' ? extK(e) : e.t === 'p' ? (e.z ? e.v.concat(e.v) : e.v.slice(1, -1).concat(e.v.slice(1, -1), [e.v[0], e.v[e.v.length - 1]])) : []).filter(p => GEO.dist(p, q) < 1e-4).length, 0);
    const vistos = [];
    ext.forEach(q => { if (vistos.some(v => GEO.dist(v, q) < 1e-4)) return; vistos.push(q); if (usos(q) === 1) m += `<rect class="mt" x="${f(q.x - .02)}" y="${f(-q.y - .02)}" width=".04" height=".04"/>`; });
    (cur.cuadros || []).forEach(q => m += `<rect class="mc" x="${f(q.x - .028)}" y="${f(-q.y - .028)}" width=".056" height=".056"/>`);
    (cur.compas || []).forEach(q => m += `<circle class="mc" cx="${f(q.x)}" cy="${f(-q.y)}" r=".04"/><circle class="mp" cx="${f(q.x)}" cy="${f(-q.y)}" r=".012"/>`);
    return c + c1 + t + t1 + m;
  }
  const tintaFinal = pat => { let t = ''; pat.pasos.forEach(p => (p.tinta || []).forEach(e => t += el(e, 't0'))); return t; };
  const miniCache = {};
  function mini(pat) {
    if (!miniCache[pat.id]) miniCache[pat.id] = `<svg class="dib" viewBox="${VB}" aria-hidden="true" style="--d-tinta:currentColor">${bordeSVG(pat, 'fill="none" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"')}${tintaFinal(pat).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.6"')}</svg>`;
    return miniCache[pat.id];
  }

  // ---------- Cabecera y rutas ----------
  const cab = $('cab');
  try { new ResizeObserver(() => document.documentElement.style.setProperty('--cab', cab.offsetHeight + 'px')).observe(cab); } catch (e) { }
  function cabecera(volver) {
    $('volver').hidden = !volver; $('marca').hidden = !!volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { location.hash = volver.h; }; }
  }
  function ruta() {
    const h = location.hash.replace(/^#/, ''), m = h.match(/^e\/([\w-]+)(?:\/(trazar|teselar|colorear|papel))?$/);
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] === 'teselar' && !esLoseta(porId(m[1])) ? 'trazar' : m[2] || 'trazar'); else verInicio();
    encender(pantalla === 'trazar' && !!EST.encendida && location.hash.indexOf('#e/') === 0);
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

  // Dibujo fijo arriba en el móvil (como mucho un tercio de la pantalla)
  function fijar(lz) {
    const poner = () => document.documentElement.style.setProperty('--fijo', (lz.classList.contains('fijo') && getComputedStyle(lz).position === 'sticky' ? lz.offsetHeight : 0) + 'px');
    try { new ResizeObserver(poner).observe(lz); } catch (e) { } poner();
  }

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
            <label class="fila mt" id="fila-enc" hidden><input type="checkbox" id="encendida"> Mantener la pantalla encendida mientras trazo</label>
          </section>
          <section class="tarj" id="med-paso" hidden></section>
        </div>
      </div>`;
    const dib = $('dib'), lz = $('lz'); fijar(lz);
    $('ver-lapiz').checked = lapiz;
    $('ver-lapiz').onchange = e => { lapiz = st.lapiz = e.target.checked; guardar(); pintar(false); };
    $('ver-mos').checked = !!st.mosaico; $('ver-mos').onchange = e => { st.mosaico = e.target.checked; guardar(); pintar(false); };
    $('hecho-papel').checked = !!st.enPapel; $('hecho-papel').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    $('fila-enc').hidden = !('wakeLock' in navigator); $('encendida').checked = !!EST.encendida;
    $('encendida').onchange = e => { EST.encendida = e.target.checked; guardar(); encender(EST.encendida); anunciar(EST.encendida ? 'La pantalla se queda encendida mientras trazas' : 'La pantalla se apaga como siempre'); };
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
    lz.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(dx < 0 ? 1 : -1); }, { passive: true });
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
    const dib = $('dib'); fijar($('lz'));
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

  // ---------- 2 · Colorear ----------
  // Paletas de los dos PDF del usuario: «Paletas de color para patrones geométricos islámicos» (1.5) y «Paletas para patrones geométricos islámicos» (1.8)
  const PALETAS = [
    { n: 'Nazarí', d: 'Alicatados de la Alhambra. La que más encaja con la lacería andalusí: cinta en blanco y huecos en verde, azul, melado y negro.', c: [['Blanco cal', '#f2ebdd'], ['Negro manganeso', '#2b1e2a'], ['Verde', '#2e6e4e'], ['Azul cobalto', '#24418f'], ['Melado', '#c08a2e']] },
    { n: 'Otomana', d: 'Azulejo de İznik. Va mejor si el dibujo tiene también motivos vegetales; el rojo coral levanta cualquier composición.', c: [['Blanco', '#f7f5ef'], ['Cobalto', '#1f3f95'], ['Turquesa', '#2a9da0'], ['Rojo coral', '#b8322a'], ['Verde esmeralda', '#2f7a4a']] },
    { n: 'Persa', d: 'Isfahán y Mashhad. Luce en estrellas grandes y rosetones: fondo lapislázuli y la estrella central en turquesa u ocre.', c: [['Lapislázuli', '#1b2f6b'], ['Turquesa', '#2e8fa6'], ['Ocre amarillo', '#d9b15a'], ['Blanco', '#f1ecdf'], ['Verde', '#5e8c47']] },
    { n: 'Marroquí', d: 'Zellige de Fez.', c: [['Verde Fez', '#1f6b4f'], ['Azul', '#22408a'], ['Terracota', '#b6573a'], ['Amarillo', '#e0b53f'], ['Blanco', '#f2eee4'], ['Negro', '#1c1c1c']] },
    { n: 'Manuscrito', d: 'Corán mameluco iluminado. Oro sobre azul y negro; muy bien para piezas pequeñas y preciosistas, como un medallón.', c: [['Oro', '#c9a24a'], ['Lapislázuli', '#21367d'], ['Bermellón', '#a8322d'], ['Tinta negra', '#161616'], ['Pergamino', '#efe4c8']] },
    { n: 'Tierra', d: 'Yesería y taracea. La más fácil de dominar: elegante casi en monocromo y útil para estudiar claros y oscuros antes de meter color.', c: [['Estuco', '#eadbc0'], ['Ocre', '#c9a26b'], ['Siena tostada', '#9a5b34'], ['Nogal', '#5a3a26'], ['Ébano', '#2c2420']] },
    { n: 'Cobalto y turquesa', d: 'Empieza con estrellas cobalto sobre marfil y usa el turquesa en las piezas de enlace. Inspirada en el azulejo estrellado de Kashan.', c: [['Cobalto', '#234492'], ['Turquesa', '#168b87'], ['Marfil', '#f5efe1'], ['Marino', '#172946']] },
    { n: 'Alhambra', d: 'Para un aire nazarí: blanco cálido en la trama y alterna verde, azul y melado. Inspirada en los alicatados de la Sala de la Barca.', c: [['Verde', '#166b51'], ['Azul', '#2556a0'], ['Melado', '#c68b39'], ['Blanco cálido', '#f3ecdd'], ['Negro', '#242521']] },
    { n: 'Terracota y arena', d: 'Una combinación cálida y suave. Coloca el oliva en las piezas pequeñas.', c: [['Terracota', '#b35840'], ['Arena', '#e9d5b4'], ['Oliva', '#677048'], ['Marrón', '#523b32']] },
    { n: 'Añil y oro', d: 'Reserva el dorado para los perfiles y el centro de las estrellas.', c: [['Añil', '#304579'], ['Oro', '#d5ad56'], ['Azul noche', '#131c35'], ['Marfil', '#ede4ce']] }];
  const LINEAS = { tinta: ['Negras', '#1f1d1a'], blanca: ['Blancas', '#ffffff'], oro: ['Doradas', '#b8902f'] };
  function svgColor(pat, cols, lin, sel, mos) {
    const { caras } = CARAS.calcular(pat), L = LINEAS[lin] || LINEAS.tinta;
    // En el mosaico, el borde de la loseta no se dibuja y cada pieza lleva un trazo fino de su color para que no se vean costuras
    const pieza = (i, c, real) => { const col = cols[i] || '#fffdf8', cos = mos && !(real && i === sel) ? ` style="stroke:${col};stroke-width:.8px;vector-effect:non-scaling-stroke"` : ''; return `<path class="cara${real && i === sel ? ' sel' : ''}"${real ? ` data-i="${i}"` : ''} d="M${c.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${col}"${cos}/>`; };
    const lineas = `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>` + ((pat.marco === 'hexagono' && !esLoseta(pat)) || (mos && esLoseta(pat)) ? '' : bordeSVG(pat, `fill="none" stroke="${L[1]}" stroke-width="1.5" vector-effect="non-scaling-stroke"`));
    const fondo = `<rect x="-1.17" y="-1.17" width="2.34" height="2.34" fill="none"/>`;
    if (mos && esLoseta(pat)) { const T = TES(pat), una = caras.map((c, i) => pieza(i, c, true)).join('') + `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>`; return teselado(pat, centros(pat, T.c, T.r), () => una, false); }
    return fondo + caras.map((c, i) => pieza(i, c, true)).join('') + lineas;
  }
  function colorear(pat) {
    const st = PP(pat.id), { caras } = CARAS.calcular(pat), ng = CARAS.calcular(pat).ngrupos;
    st.colores = st.colores || {}; let pal = st.paleta < PALETAS.length ? st.paleta : 0, sel = -1, deshacer = [];
    const carta = () => (CARTAS[EST.carta] ? EST.carta : '');
    const aPintura = h => { const r = ACUARELA.pintura(carta(), h); return r ? r[0][3] : h; };
    // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro
    const pincel = () => carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3]]) : PALETAS[pal].c;
    let col = st.color || PALETAS[pal].c[1][1];
    const igual = () => st.igual !== false;
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${VB}" role="application" tabindex="0" aria-label="Dibujo para colorear: ${caras.length} piezas. Toca una pieza para pintarla con el color elegido. Con el teclado, flechas para elegir pieza e Intro para pintarla." aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 8px">Toca una paleta y se pinta toda la ${obra(pat)}. Los colores van de claro a oscuro. Vuelve a tocarla para cambiar los mismos colores de sitio.</p>
            <div class="paletas" role="group" aria-label="Paletas" id="paletas">${PALETAS.map((p, i) => `<button data-p="${i}"><span class="pal-n">${p.n}</span><span class="pal-tira" aria-hidden="true">${ordenarClaros(p.c).map(c => `<i style="background:${c[1]}"></i>`).join('')}</span></button>`).join('')}</div>
            <p class="muted mt" id="pal-nota" aria-live="polite" style="margin-bottom:0"></p>
            <details class="mt"><summary>Consejos para elegir los colores</summary><ol class="consejos">
              <li>Empieza con un fondo claro, un color dominante y un acento, y repite el dominante siempre en las mismas piezas para que se lea el ritmo del patrón.</li>
              <li>Usa de 3 a 5 colores: la riqueza la pone la geometría.</li>
              <li>Que el color siga la simetría: cada familia de piezas, siempre del mismo color.</li>
              <li>Dos piezas que se tocan no van del mismo color (la regla del alicatado).</li>
              <li>Deja la cinta del lazo en blanco o muy clara.</li>
              <li>Mejor contraste de claro y oscuro que de color: si se lee en blanco y negro, funciona.</li>
              <li>Con acuarela, pinta primero los huecos más oscuros y reserva la cinta con el blanco del papel (o con líquido de enmascarar si es muy fina). El oro, al final.</li></ol></details>
            <div class="ops mt"><button id="girar">🔄 Cambiar los colores de sitio</button><button id="probar">🎲 Otra combinación</button><button id="borrar">Borrar colores</button></div>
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
              <div class="ops"><button id="copiar-lista">📋 Copiar la lista</button></div></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Más opciones</h3>
            ${esLoseta(pat) ? `<label class="fila" style="margin-top:0"><input type="checkbox" id="col-mos"> Colorear el mosaico en filas y columnas. Al tocar una pieza se pinta en todas las losetas.</label>
            <div id="col-tes" hidden><div class="contadores mt" id="col-cont">${contador('c', 'Columnas', 'columna')}${contador('r', 'Filas', 'fila')}</div>
              <p class="muted mt" id="col-tes-info" aria-live="polite" style="margin-bottom:10px"></p></div>` : ''}
            <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div>
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz'));
    $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
    const nombreDe = hex => {
      const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
      for (const p of PALETAS) for (const [n, h] of p.c) if (h === hex) return n; return 'color';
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
      caja.innerHTML = P.map(([n, h]) => `<button data-c="${h}" aria-pressed="${h === col}"><i style="background:${h}"></i>${esc(n)}</button>`).join('');
      caja.scrollTop = sc;
      $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
      $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
    }
    function pintar() {
      const tes = esLoseta(pat) && st.mosaico; dib.setAttribute('viewBox', tes ? vbTes(pat, centros(pat, TES(pat).c, TES(pat).r)) : VB);
      if ($('col-tes')) { $('col-tes').hidden = !tes; if (tes) { const T = TES(pat), n = T.c * T.r; $('col-tes-info').textContent = `${T.c} × ${T.r} = ${n} ${n === 1 ? 'loseta' : 'losetas'}. Son las mismas de «Teselar» y «En papel».`; pintarContadores(pat); } }
      dib.innerHTML = svgColor(pat, st.colores, st.lineas, sel, st.mosaico); const n = Object.keys(st.colores).length;
      $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
      $('con-que').hidden = !carta();
      if (carta()) {
        const K = CARTAS[carta()], L = lista();
        $('carta-marca').textContent = `${K.nombre} (${K.marca}) · ${K.colores.length} colores.`;
        $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}</span></li>`).join('') : `<li class="muted">Pinta la ${obra(pat)} y aquí saldrán las pinturas que usas.</li>`;
        $('copiar-lista').disabled = !L.length;
      }
    }
    const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
    function pintarPieza(i) {
      recordar();
      st.giro = null; const g = caras[i].g; caras.forEach((c, k) => { if (k === i || (igual() && c.g === g)) st.colores[k] = col; });
      guardar(); pintar();
    }
    // Reparte los colores por los grupos de piezas iguales y pinta toda la estrella
    function repartir(cols) {
      recordar(); st.colores = {};
      caras.forEach((x, k) => st.colores[k] = aPintura(cols[x.g % cols.length]));
      guardar(); muestras(); pintar();
    }
    // Repartos distintos de los mismos colores de la paleta por los grupos de piezas (2.1).
    // El primero alterna claros y oscuros (el más claro, el más oscuro, el segundo más claro…);
    // luego, los giros de ese orden y después el resto de permutaciones en un orden fijo. Se quitan los que se verían igual.
    function repartos(p) {
      const o = ordenarClaros(PALETAS[p].c).map(c => c[1]), alt = []; for (let i = 0, j = o.length - 1; i <= j; i++, j--) { alt.push(o[i]); if (i !== j) alt.push(o[j]); }
      const k = alt.length, perms = [], per = (a, r) => { if (!r.length) { perms.push(a); return; } r.forEach((x, i) => per(a.concat(x), r.slice(0, i).concat(r.slice(i + 1)))); };
      per([], alt);
      let s = 7 + p * 131; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const giros = alt.map((_, i) => alt.slice(i).concat(alt.slice(0, i))), resto = perms.map(a => [azar(), a]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      const vistos = new Set(), L = [];
      for (const a of giros.concat(resto)) { const clave = Array.from({ length: Math.max(1, ng) }, (_, g) => a[g % k]).join(); if (!vistos.has(clave)) { vistos.add(clave); L.push(a); } }
      return L;
    }
    const pulsada = () => Object.keys(st.colores).length > 0 && st.giro != null;
    function girar(n) {
      const L = repartos(pal); st.giro = ((n % L.length) + L.length) % L.length; repartir(L[st.giro]);
      $('girar').disabled = L.length < 2;
      return L.length;
    }
    $('paletas').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
      if (p === pal && pulsada()) { const t = girar(st.giro + 1); anunciar(`Colores de ${PALETAS[pal].n} cambiados de sitio: combinación ${st.giro + 1} de ${t}`); return; }
      pal = st.paleta = p; girar(0); anunciar(`${esLoseta(pat) ? 'Loseta pintada' : 'Estrella pintada'} con la paleta ${PALETAS[pal].n}`);
    };
    $('girar').onclick = () => { const t = girar(pulsada() ? st.giro + 1 : 0); $('col-msg').textContent = `${PALETAS[pal].n}: combinación ${st.giro + 1} de ${t}.`; };
    $('probar').onclick = () => { st.giro = null; repartir(PALETAS[pal].c.map(x => x[1]).sort(() => Math.random() - .5).slice(0, Math.max(2, Math.min(ng, 3 + Math.floor(Math.random() * 3))))); };
    $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
    $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
    $('cartas').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; EST.carta = b.dataset.cv;
      if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); }
      guardar(); muestras(); pintar();
    };
    $('copiar-lista').onclick = async () => {
      const K = CARTAS[carta()], t = `Pinturas para ${pat.nombre} · ${K.nombre} (${K.marca})\n` + lista().map(e => `${e.exacta ? '' : '≈ '}${ACUARELA.nombre(e.c)} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n');
      try { await navigator.clipboard.writeText(t); $('col-msg').textContent = 'Lista copiada.'; } catch (err) { $('col-msg').textContent = 'No se ha podido copiar la lista.'; }
    };
    dib.addEventListener('click', e => { const p = e.target.closest('.cara'); if (p) { sel = -1; pintarPieza(+p.dataset.i); } });
    dib.addEventListener('keydown', e => {
      if (/^Arrow/.test(e.key)) { e.preventDefault(); sel = sel < 0 ? 0 : (sel + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + caras.length) % caras.length; pintar(); anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`); }
      else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); pintarPieza(sel); anunciar(`Pieza ${sel + 1} pintada de ${nombreDe(col)}`); }
    });
    dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; pintar(); } });
    $('desh').onclick = () => { if (!deshacer.length) return; st.giro = null; st.colores = JSON.parse(deshacer.pop()); guardar(); muestras(); pintar(); };
    $('borrar').onclick = () => { recordar(); st.giro = null; st.colores = {}; guardar(); muestras(); pintar(); };
    $('bajar').onclick = async () => {
      $('col-msg').textContent = 'Preparando la imagen…';
      const tes = esLoseta(pat) && st.mosaico;
      try { const b = await imagen(pat, svgColor(pat, st.colores, st.lineas, -1, st.mosaico), tes ? vbTes(pat, centros(pat, TES(pat).c, TES(pat).r)) : VB); $('col-msg').textContent = await entregar(b, `${obra(pat)}-${pat.id}${tes ? `-${TES(pat).c}x${TES(pat).r}` : ''}.png`); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
    };
    $('a-papel').onclick = () => { location.hash = '#e/' + pat.id + '/papel'; };
    if ($('col-mos')) {
      $('col-mos').checked = !!st.mosaico; $('col-mos').onchange = e => { st.mosaico = e.target.checked; sel = -1; guardar(); pintar(); };
      // Columnas × filas del mosaico, también desde aquí (las mismas que en Teselar)
      $('col-cont').onclick = e => { const b = e.target.closest('[data-tc]'); if (!b) return; const T = TES(pat); T[b.dataset.tc] = Math.max(1, Math.min(10, T[b.dataset.tc] + +b.dataset.d)); sel = -1; guardar(); pintar(); };
    }
    $('girar').disabled = ng < 2; muestras(); pintar();
  }
  const ordenarClaros = L => [...L].sort((a, b) => ACUARELA.claridad(b[1]) - ACUARELA.claridad(a[1]));
  // SVG → PNG de 2000 px (con los colores escritos, sin variables)
  function imagen(pat, cuerpo, vb) {
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    const [bx, by, bw, bh] = (vb || VB).split(' ').map(Number), k = 2000 / Math.max(bw, bh), W = Math.round(bw * k), H = Math.round(bh * k);
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${W}" height="${H}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#fffdf8"/>` +
      cuerpo.replace(/var\(--d-tinta\)/g, v('--d-tinta')).replace(/class="t0"/g, 'fill="none" stroke-width="0.012" stroke-linejoin="round" stroke="currentColor" class="t0"')
        .replace(/<g style="--d-tinta:([^"]+)">/g, '<g style="color:$1">').replace(/vector-effect="non-scaling-stroke"/g, '').replace(/stroke-width="1.5"/g, 'stroke-width="0.008"') + '</svg>';
    return new Promise((ok, mal) => {
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); c.toBlob(b => b ? ok(b) : mal(), 'image/png'); };
      img.onerror = mal; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  async function entregar(blob, nombre) {
    const file = new File([blob], nombre, { type: blob.type });
    if (TACTIL && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'Listo.'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.textContent = nombre; a.hidden = true; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return 'Descargado: ' + nombre;
  }

  // ---------- 3 · En papel ----------
  const PAPELES = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] };
  const papelElegido = () => Object.assign({ p: 'A4', o: 'v', m: 2, w: 30, h: 30 }, EST.papel || {});
  // Dónde va todo en el papel. En las estrellas, una circunferencia centrada; en las losetas, el teselado de Teselar
  // (columnas × filas) con el radio más grande que cabe dentro de los márgenes. cs: centros de cada loseta en cm.
  function medidas(pat) {
    const P = papelElegido(); let [w, h] = P.p === 'medida' ? [+P.w || 30, +P.h || 30] : PAPELES[P.p];
    if (P.p !== 'medida' && P.o === 'h') [w, h] = [h, w];
    const m = Math.max(0, +P.m || 0);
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
  // ¿Cabe el papel en una hoja A4? Si no, la plantilla se puede trocear en hojas A4
  const cabeEnA4 = M => (M.w <= 21.05 && M.h <= 29.75) || (M.w <= 29.75 && M.h <= 21.05);
  // Dibuja la plantilla en el PDF (en cm del papel): cada loseta en su sitio, la red de losetas a rayas y el centro de cada una
  function dibujarPlantilla(doc, pat, M, que) {
    const ps = pat.pasos;
    for (const C of M.cs) {
      const X = p => C.x + p.x * M.R, Y = p => C.y - p.y * M.R;
      const poner = (e, g, w, rayas) => {
        if (e.t === 'l') doc.linea(X(e.a), Y(e.a), X(e.b), Y(e.b), g, w, rayas);
        else if (e.t === 'c') doc.circulo(X(e.c), Y(e.c), e.r * M.R, g, w, rayas);
        else if (e.t === 'k') { const n = 24; for (let i = 0; i < n; i++) { const a = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)), b = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * (i + 1) / n)); doc.linea(X(a), Y(a), X(b), Y(b), g, w); } }
        else if (e.t === 'x') return;
        else for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) { const a = e.v[i], b = e.v[(i + 1) % e.v.length]; doc.linea(X(a), Y(a), X(b), Y(b), g, w, rayas); }
      };
      if (que === 'inicio') (ps[0].cons || []).forEach(e => poner(e, 0.45, 0.25));
      else if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      if (esLoseta(pat)) poner(poli(pat.borde, true), 0.35, 0.2, [2, 2]);
      doc.linea(C.x - 0.3, C.y, C.x + 0.3, C.y, 0, 0.3); doc.linea(C.x, C.y - 0.3, C.x, C.y + 0.3, 0, 0.3);
    }
  }
  const poli = (v, z) => GEO.poli(v, z);
  function pieDePlantilla(doc, pat, M, x0, y0, w, h) {
    const yb = y0 + h - Math.max(0.6, Math.min(M.m, 2) / 2);
    doc.linea(x0 + 1, yb, x0 + 6, yb, 0, 0.4); doc.linea(x0 + 1, yb - 0.15, x0 + 1, yb + 0.15, 0, 0.4); doc.linea(x0 + 6, yb - 0.15, x0 + 6, yb + 0.15, 0, 0.4);
    doc.texto(x0 + 6.3, yb + 0.12, '5 cm', 8);
  }
  function papel(pat) {
    const P = papelElegido(), st = PP(pat.id), los = esLoseta(pat);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          <section class="tarj"><h2 style="margin-top:0">Tu papel</h2>
            <p style="margin:0 0 4px">Tamaño</p><div class="ops" role="group" aria-label="Tamaño del papel" id="pp">${['A5', 'A4', 'A3', 'medida'].map(k => `<button data-v="${k}">${k === 'medida' ? 'A medida' : k}</button>`).join('')}</div>
            <div class="campos mt" id="pmed"><label class="campo">Ancho (cm)<input type="number" id="pw" min="5" max="200" step="0.1" inputmode="decimal"></label><label class="campo">Alto (cm)<input type="number" id="ph" min="5" max="200" step="0.1" inputmode="decimal"></label></div>
            <div id="pori"><p class="mt" style="margin-bottom:4px">Orientación</p><div class="ops" role="group" aria-label="Orientación" id="po"><button data-v="v">Vertical</button><button data-v="h">Horizontal</button></div></div>
            <label class="campo mt">Margen alrededor (cm)<input type="number" id="pm" min="0" max="20" step="0.5" inputmode="decimal"></label>
            ${los ? `<p class="mt" style="margin-bottom:4px" id="pt-t">Losetas</p><div class="contadores" id="pt">${contador('c', 'Columnas', 'columna')}${contador('r', 'Filas', 'fila')}</div><p class="muted" style="margin:6px 0 0">Son las mismas de Teselar. El radio se ajusta para que quepan todas dentro de los márgenes.</p>` : ''}
          </section>
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul>
            ${los ? '<details class="mt" id="donde"><summary>Dónde pinchar el compás en cada loseta</summary><p class="muted" style="margin:6px 0">El centro de cada loseta, medido desde el borde izquierdo y el de arriba del papel.</p><ul class="medidas" id="lista-c"></ul></details>' : ''}</section>
          <section class="tarj"><h2 style="margin-top:0">Plantilla a tamaño real</h2>
            <p class="muted" style="margin-top:0">Un PDF de tu papel para imprimir al 100 % (sin «ajustar a la página»). Lleva una raya de 5 cm para comprobar la escala${los ? ', el borde de cada loseta a rayas y su centro con una cruz' : ''}.</p>
            <div class="ops" role="group" aria-label="Qué lleva la plantilla" id="pq"><button data-v="inicio">Circunferencia dividida (paso 1)</button><button data-v="lapiz">Todas las líneas de lápiz</button><button data-v="dibujo">Dibujo terminado en gris</button></div>
            <div class="ops mt"><button class="prim" id="pdf">📄 Descargar el PDF</button><button id="pdf-a4" hidden>🧩 En hojas A4 para pegar</button></div>
            <p class="muted" id="a4-nota" hidden style="margin:6px 0 0"></p>
            <p class="msg" id="pdf-msg" role="status" aria-live="polite"></p>
            <label class="fila"><input type="checkbox" id="hecho"> Lo he dibujado en papel</label>
          </section>
        </div>
        <div class="lienzo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    let que = st.plantilla || 'inicio';
    $('pw').value = P.w; $('ph').value = P.h; $('pm').value = P.m;
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    const cambiar = (k, v) => { EST.papel = Object.assign(papelElegido(), { [k]: v }); guardar(); pintar(); };
    $('pp').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('p', b.dataset.v); };
    $('po').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('o', b.dataset.v); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    if (los) $('pt').onclick = e => { const b = e.target.closest('[data-tc]'); if (!b) return; const T = TES(pat); T[b.dataset.tc] = Math.max(1, Math.min(10, T[b.dataset.tc] + +b.dataset.d)); guardar(); pintar(); anunciar(`${T.c} × ${T.r} losetas`); };
    [['pw', 'w'], ['ph', 'h'], ['pm', 'm']].forEach(([id, k]) => $(id).oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v)) cambiar(k, v); });
    function pintar() {
      const M = medidas(pat), Q = M.P;
      $('pp').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === Q.p));
      $('po').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === Q.o));
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      $('pmed').hidden = Q.p !== 'medida'; $('pori').hidden = Q.p === 'medida';
      if (los) pintarContadores(pat);
      const ok = M.R > 0.5, a4 = ok && !cabeEnA4(M);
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
      $('pdf').disabled = !ok; $('pdf-a4').hidden = !a4; $('a4-nota').hidden = !a4;
      if (a4) { const H = hojasA4(M); $('a4-nota').textContent = `Tu papel no cabe en una hoja A4: la plantilla se puede imprimir en ${H.nx * H.ny} hojas A4 (${H.ny} ${H.ny === 1 ? 'fila' : 'filas'} × ${H.nx} ${H.nx === 1 ? 'columna' : 'columnas'}), con 1 cm de solape para pegarlas.`; }
      // Vista del papel a escala
      const s = 300 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s, cx = M.cx * s, cy = M.cy * s, R = M.R * s;
      const g = ok ? capasPapel(pat, que) : '';
      $('vista').innerHTML = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${W + 8}" height="${H + 8}" role="img" aria-label="Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}${los ? `, con ${M.T.c} × ${M.T.r} losetas` : ''} y la circunferencia de partida de radio ${cm(M.R)}">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#8a8478"/>
        <rect x="${M.m * s}" y="${M.m * s}" width="${Math.max(0, W - 2 * M.m * s)}" height="${Math.max(0, H - 2 * M.m * s)}" fill="none" stroke="#b9b2a5" stroke-dasharray="4 3"/>
        ${ok ? M.cs.map(c => `<g transform="translate(${c.x * s} ${c.y * s}) scale(${R})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}${los ? bordeSVG(pat, 'fill="none" stroke="#c98a1b" stroke-width="1" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"') : ''}</g><path d="M${c.x * s - 4} ${c.y * s}h8M${c.x * s} ${c.y * s - 4}v8" stroke="#b3261e" stroke-width="1.2"/>`).join('') + `
        <line x1="${cx}" y1="${cy}" x2="${cx - R * 0.7071}" y2="${cy - R * 0.7071}" stroke="#b3261e" stroke-width="1.5"/>
        <text x="${cx - R * 0.36}" y="${cy - R * 0.36 - 8}" font-size="13" font-family="Inter,sans-serif" fill="#b3261e" text-anchor="middle" transform="rotate(45 ${cx - R * 0.36} ${cy - R * 0.36 - 8})" paint-order="stroke" stroke="#fff" stroke-width="4">R ${cm(M.R)}</text>` : ''}
      </svg>`;
    }
    const titulo = M => `${pat.nombre}${esLoseta(pat) ? ` · ${M.T.c} × ${M.T.r} losetas` : ''} · radio ${cm(M.R)} · Estrellas (libro de Eric Broug)`;
    $('pdf').onclick = async () => {
      const M = medidas(pat), doc = PDFS.pagina(M.w, M.h);
      dibujarPlantilla(doc, pat, M, que); pieDePlantilla(doc, pat, M, 0, 0, M.w, M.h);
      doc.texto(1, Math.max(0.7, Math.min(M.m, 2) / 2 + 0.2), titulo(M), 8);
      $('pdf-msg').textContent = await entregar(doc.blob(), `${obra(pat)}-${pat.id}-${M.P.p}.pdf`);
    };
    // La misma plantilla troceada en hojas A4 (1 cm de margen en cada hoja y 1 cm de solape entre hojas)
    $('pdf-a4').onclick = async () => {
      const M = medidas(pat), H = hojasA4(M), doc = PDFS.pagina(H.sw, H.sh);
      for (let j = 0; j < H.ny; j++) for (let i = 0; i < H.nx; i++) {
        if (i || j) doc.nuevaPagina();
        const X = i * H.px, Y = j * H.py, w = Math.min(H.uw, M.w - X), h = Math.min(H.uh, M.h - Y);
        doc.recortar(1, 1, w, h, 1 - X, 1 - Y);
        dibujarPlantilla(doc, pat, M, que);
        // bordes del papel grande
        doc.linea(0, 0, M.w, 0, 0.5, 0.2); doc.linea(0, M.h, M.w, M.h, 0.5, 0.2); doc.linea(0, 0, 0, M.h, 0.5, 0.2); doc.linea(M.w, 0, M.w, M.h, 0.5, 0.2);
        if (i === 0 && j === H.ny - 1) pieDePlantilla(doc, pat, M, 0, 0, M.w, M.h);
        doc.finRecorte();
        doc.linea(1, 1, 1 + w, 1, 0.75, 0.15, [1, 1]); doc.linea(1, 1 + h, 1 + w, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1, 1, 1, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1 + w, 1, 1 + w, 1 + h, 0.75, 0.15, [1, 1]);
        doc.texto(1, 0.7, `Hoja fila ${j + 1}, columna ${i + 1} (de ${H.ny} × ${H.nx}) · ${titulo(M)}`, 7);
        doc.texto(1, H.sh - 0.4, i < H.nx - 1 || j < H.ny - 1 ? 'Recorta por la línea de puntos y pega cada hoja sobre el centímetro de solape de la siguiente (a la derecha y abajo).' : 'Última hoja.', 7);
      }
      $('pdf-msg').textContent = await entregar(doc.blob(), `${obra(pat)}-${pat.id}-${M.P.p}-hojas-A4.pdf`);
    };
    pintar();
  }
  // Hojas A4 (en la orientación que necesite menos hojas): zona útil uw × uh y paso px, py (con 1 cm de solape)
  function hojasA4(M) {
    const prueba = (sw, sh) => { const uw = sw - 2, uh = sh - 2, px = uw - 1, py = uh - 1, nx = M.w <= uw ? 1 : Math.ceil((M.w - uw) / px) + 1, ny = M.h <= uh ? 1 : Math.ceil((M.h - uh) / py) + 1; return { sw, sh, uw, uh, px, py, nx, ny }; };
    const a = prueba(21, 29.7), b = prueba(29.7, 21);
    return a.nx * a.ny <= b.nx * b.ny ? a : b;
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

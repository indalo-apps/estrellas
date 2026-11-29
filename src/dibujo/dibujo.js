/* ===== Kit de dibujo · lo común de las apps de dibujo geométrico (© 2026 Carlos Moreno Otto) =====
   Un solo código para Estrellas y Rosetas (y la app que las una): dibujar en SVG, guardar la imagen, el dibujo fijo
   arriba en el móvil, la pantalla encendida, el zoom, «Tu papel», la plantilla en PDF (también en hojas A4).
   La fuente buena está en estrellas/src/dibujo; las demás apps llevan una copia (ver LEEME.md). */
const DIBUJO = (function () {
  const $ = id => document.getElementById(id);
  const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)');
  const TACTIL = matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cm = v => v.toFixed(1).replace('.', ',') + ' cm';
  const anunciar = t => { const a = $('anuncio'); if (!a) return; a.textContent = ''; setTimeout(() => a.textContent = t, 40); };

  // ---------- Dibujo en SVG (coordenadas matemáticas: la y hacia arriba) ----------
  const f = v => (+v).toFixed(4);
  function el(e, cls, extra) {
    extra = extra || '';
    if (e.t === 'l') return `<line class="${cls}" x1="${f(e.a.x)}" y1="${f(-e.a.y)}" x2="${f(e.b.x)}" y2="${f(-e.b.y)}"${extra}/>`;
    if (e.t === 'c') return `<circle class="${cls}" cx="${f(e.c.x)}" cy="${f(-e.c.y)}" r="${f(e.r)}"${extra}/>`;
    if (e.t === 'k') { const p1 = GEO.pol(e.r, e.a1), p2 = GEO.pol(e.r, e.a2); return `<path class="${cls}" d="M${f(e.c.x + p1.x)} ${f(-(e.c.y + p1.y))}A${f(e.r)} ${f(e.r)} 0 ${e.a2 - e.a1 > 180 ? 1 : 0} 0 ${f(e.c.x + p2.x)} ${f(-(e.c.y + p2.y))}"${extra}/>`; }
    if (e.t === 'x') { const q = GEO.add(e.p, GEO.pol(0.1, e.d)); return `<text class="rot" x="${f(q.x)}" y="${f(-q.y + 0.04)}" font-size=".11" text-anchor="middle">${e.s}</text>`; }
    return `<${e.z ? 'polygon' : 'polyline'} class="${cls}" points="${e.v.map(p => f(p.x) + ',' + f(-p.y)).join(' ')}"${extra}/>`;
  }
  // Los pasos hasta el i: lápiz y rotulador ya hechos (c0, t0), lo de este paso (c1, t1) y sus marcas.
  // o.anim: dibujar lo nuevo poco a poco; o.lapiz === false: sin las líneas de lápiz; o.rotulosAntes === false: las letras solo en su paso
  function capasDe(pasos, i, o) {
    o = o || {};
    const cur = pasos[i] || {}, anim = o.anim && !REDUCIR.matches ? ' pathLength="1"' : '';
    let c = '', t = '';
    for (let k = 0; k < i; k++) { if (o.lapiz !== false) (pasos[k].cons || []).forEach(e => { if (e.t !== 'x' || o.rotulosAntes !== false) c += el(e, 'c0'); }); (pasos[k].tinta || []).forEach(e => t += el(e, 't0')); }
    if (cur.fin) { if (o.lapiz === false) c = ''; return c + t; }
    let c1 = '', t1 = '';
    (cur.cons || []).forEach(e => c1 += el(e, 'c1' + (anim ? ' nuevo' : ''), anim));
    (cur.tinta || []).forEach(e => t1 += el(e, 't1' + (anim ? ' nuevo' : ''), anim));
    let m = '';
    // Dónde empieza y acaba cada tramo de rotulador de este paso (extremos que no siguen en otro tramo del mismo paso)
    const ext = [], extK = e => [GEO.add(e.c, GEO.pol(e.r, e.a1)), GEO.add(e.c, GEO.pol(e.r, e.a2))];
    (cur.tinta || []).forEach(e => { if (e.t === 'l') ext.push(e.a, e.b); else if (e.t === 'k') ext.push(...extK(e)); else if (e.t === 'p' && !e.z) ext.push(e.v[0], e.v[e.v.length - 1]); });
    const usos = q => (cur.tinta || []).reduce((n, e) => n + (e.t === 'l' ? [e.a, e.b] : e.t === 'k' ? extK(e) : e.t === 'p' ? (e.z ? e.v.concat(e.v) : e.v.slice(1, -1).concat(e.v.slice(1, -1), [e.v[0], e.v[e.v.length - 1]])) : []).filter(p => GEO.dist(p, q) < 1e-4).length, 0);
    const vistos = [];
    ext.forEach(q => { if (vistos.some(v => GEO.dist(v, q) < 1e-4)) return; vistos.push(q); if (usos(q) === 1) m += `<rect class="mt" x="${f(q.x - .02)}" y="${f(-q.y - .02)}" width=".04" height=".04"/>`; });
    (cur.cuadros || []).forEach(q => m += `<rect class="mc" x="${f(q.x - .028)}" y="${f(-q.y - .028)}" width=".056" height=".056"/>`);
    (cur.compas || []).forEach(q => m += `<circle class="mc" cx="${f(q.x)}" cy="${f(-q.y)}" r=".04"/><circle class="mp" cx="${f(q.x)}" cy="${f(-q.y)}" r=".012"/>`);
    return c + c1 + t + t1 + m;
  }
  const tintaFinal = pat => { let t = ''; pat.pasos.forEach(p => (p.tinta || []).forEach(e => t += el(e, 't0'))); return t; };

  // ---------- Guardar la imagen: SVG → PNG de 2000 px por el lado largo, con los colores escritos ----------
  // o.trazo: grosor de las líneas de rotulador en unidades del dibujo (por defecto, proporcional a la vista)
  function imagen(cuerpo, vb, o) {
    o = o || {};
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    const [bx, by, bw, bh] = vb.split(' ').map(Number), k = 2000 / Math.max(bw, bh), W = Math.round(bw * k), H = Math.round(bh * k);
    const trazo = o.trazo || 0.012 * Math.max(bw, bh) / 2.34;
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${W}" height="${H}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#fffdf8"/>` +
      cuerpo.replace(/var\(--d-tinta\)/g, v('--d-tinta')).replace(/class="t0"/g, `fill="none" stroke-width="${f(trazo)}" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" class="t0"`)
        .replace(/<g style="--d-tinta:([^"]+)">/g, '<g style="color:$1">').replace(/vector-effect="non-scaling-stroke"/g, '').replace(/stroke-width="1.5"/g, `stroke-width="${f(trazo * 2 / 3)}"`) + '</svg>';
    return new Promise((ok, mal) => {
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); c.toBlob(b => b ? ok(b) : mal(), 'image/png'); };
      img.onerror = mal; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  // Un archivo para el usuario: en el móvil se comparte; en el ordenador se descarga
  async function entregar(blob, nombre) {
    const file = new File([blob], nombre, { type: blob.type });
    if (TACTIL && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'Listo.'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.textContent = nombre; a.hidden = true; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return 'Descargado: ' + nombre;
  }
  // Un texto para el usuario (la lista de la compra): en el móvil se comparte; si no, se copia
  async function compartirTexto(titulo, t) {
    if (TACTIL && navigator.share) { try { await navigator.share({ title: titulo, text: t }); return 'Listo.'; } catch (err) { if (err.name === 'AbortError') return ''; } }
    try { await navigator.clipboard.writeText(t); return 'Lista copiada: pégala en una nota o un mensaje.'; } catch (err) { return 'No se ha podido copiar la lista.'; }
  }

  // ---------- Dibujo fijo arriba en el móvil (como mucho un tercio de la pantalla) ----------
  function fijar(lz) {
    const poner = () => document.documentElement.style.setProperty('--fijo', (lz.classList.contains('fijo') && getComputedStyle(lz).position === 'sticky' ? lz.offsetHeight : 0) + 'px');
    try { new ResizeObserver(poner).observe(lz); } catch (e) { } poner();
  }

  // ---------- Pantalla encendida mientras se traza (Wake Lock), si el navegador lo permite ----------
  // DIBUJO.encendida.iniciar({ quiere: () => si ahora debe estar encendida }) una vez; luego .aplicar() al cambiar de pantalla
  // y .casilla(input, { valor, poner }) para la casilla «Mantener la pantalla encendida mientras trazo».
  const encendida = (function () {
    let bloqueo = null, quiere = () => false;
    const disponible = 'wakeLock' in navigator;
    async function encender(si) {
      try {
        if (!disponible) return;
        if (si && !bloqueo && document.visibilityState === 'visible') { bloqueo = await navigator.wakeLock.request('screen'); bloqueo.addEventListener('release', () => { bloqueo = null; }); }
        else if (!si && bloqueo) { const b = bloqueo; bloqueo = null; await b.release(); }
      } catch (e) { bloqueo = null; }
    }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') encender(quiere()); });
    return {
      disponible,
      html: '<label class="fila mt" id="fila-enc" hidden><input type="checkbox" id="encendida"> Mantener la pantalla encendida mientras trazo</label>',
      iniciar(o) { quiere = o.quiere; },
      aplicar() { encender(quiere()); },
      casilla(input, o) {
        const fila = input.closest('label'); if (fila) fila.hidden = !disponible;
        input.checked = !!o.valor();
        input.onchange = e => { o.poner(e.target.checked); encender(quiere()); anunciar(e.target.checked ? 'La pantalla se queda encendida mientras trazas' : 'La pantalla se apaga como siempre'); };
      }
    };
  })();

  // ---------- Zoom (de Mosaicos 2.8): ampliar el dibujo con dos dedos, Ctrl + rueda (o pellizco en el panel táctil) o los botones ----------
  // Dos dedos amplían y mueven; ya ampliado, un dedo mueve el dibujo (y deslizar no cambia de paso). Un toque sigue pintando.
  // Se amplía el svg.dib que hay dentro de «caja» (el lienzo); los botones van en la esquina de abajo. «Tamaño normal» lo devuelve a su sitio.
  const zooms = new Set();
  function zoomable(caja, o) {
    o = o || {}; const activo = o.activo || (() => true), MAX = 5;
    let s = 1, tx = 0, ty = 0; const P = new Map(); let ini = null, movido = false, ultimo = 0;
    const dib = () => caja.querySelector('svg.dib'), rect = () => caja.getBoundingClientRect();
    const barra = document.createElement('div'); barra.className = 'zoom-ui';
    barra.innerHTML = '<button type="button" data-z="mas" aria-label="Ampliar el dibujo">+</button><button type="button" data-z="menos" aria-label="Reducir el dibujo" hidden>−</button><button type="button" data-z="normal" hidden>Tamaño normal</button>';
    caja.appendChild(barra);
    const ui = { mas: barra.querySelector('[data-z=mas]'), menos: barra.querySelector('[data-z=menos]'), normal: barra.querySelector('[data-z=normal]') };
    function aplicar() {
      const d = dib(); if (!d) return; const r = rect(), w = r.width, h = r.height;
      s = Math.min(MAX, Math.max(1, s)); tx = Math.min(0, Math.max(w - w * s, tx)); ty = Math.min(0, Math.max(h - h * s, ty));
      if (s < 1.01) { s = 1; tx = 0; ty = 0; }
      // el svg se mueve dentro del lienzo: el origen es la esquina del lienzo, no la del svg
      const ox = d.offsetLeft, oy = d.offsetTop;
      d.style.transformOrigin = `${-ox}px ${-oy}px`; d.style.transform = s === 1 ? '' : `translate(${tx}px,${ty}px) scale(${s})`;
      caja.dataset.zoom = s > 1 ? s.toFixed(2) : ''; caja.classList.toggle('ampliado', s > 1);
      ui.normal.hidden = s === 1; ui.menos.hidden = s === 1;
    }
    function zoomEn(k, cx, cy) { const r = rect(), x = cx - r.left, y = cy - r.top, s1 = Math.min(MAX, Math.max(1, s * k)), q = s1 / s; tx = x - (x - tx) * q; ty = y - (y - ty) * q; s = s1; aplicar(); }
    function reset() { s = 1; tx = 0; ty = 0; aplicar(); }
    barra.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const r = rect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (b.dataset.z === 'mas') zoomEn(1.6, cx, cy); else if (b.dataset.z === 'menos') zoomEn(1 / 1.6, cx, cy); else { reset(); ui.mas.focus(); }
      anunciar(s > 1 ? `Dibujo ampliado ${s.toFixed(1).replace('.', ',')} veces` : 'Dibujo a tamaño normal');
    });
    const enBarra = e => e.target.closest && e.target.closest('.zoom-ui, .sobre');
    caja.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !activo() || enBarra(e)) return; P.set(e.pointerId, [e.clientX, e.clientY]); movido = false;
      if (P.size === 2) { const [a, b] = [...P.values()]; ini = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s, tx, ty }; }
      else if (P.size === 1) ini = { p: [e.clientX, e.clientY], tx, ty };
    });
    caja.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !ini) return; P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size >= 2 && ini.d) {
        const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = rect();
        const s1 = Math.min(MAX, Math.max(1, ini.s * d / ini.d)), k = s1 / ini.s, x = ini.m[0] - r.left, y = ini.m[1] - r.top;
        s = s1; tx = x - (x - ini.tx) * k + (m[0] - ini.m[0]); ty = y - (y - ini.ty) * k + (m[1] - ini.m[1]); movido = true; aplicar(); e.preventDefault();
      } else if (P.size === 1 && s > 1 && ini.p) {
        const dx = e.clientX - ini.p[0], dy = e.clientY - ini.p[1]; if (Math.hypot(dx, dy) > 6) movido = true;
        if (movido) { tx = ini.tx + dx; ty = ini.ty + dy; aplicar(); e.preventDefault(); }
      }
    });
    const fin = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (movido) ultimo = Date.now(); if (P.size === 1) { const p = [...P.values()][0]; ini = { p, tx, ty }; } else if (!P.size) ini = null; };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => caja.addEventListener(t, fin));
    // después de mover o pellizcar, el dedo al soltarse no pinta
    caja.addEventListener('click', e => { if (Date.now() - ultimo < 350 && !enBarra(e)) { e.stopPropagation(); e.preventDefault(); } }, true);
    caja.addEventListener('wheel', e => { if (!e.ctrlKey || !activo()) return; e.preventDefault(); zoomEn(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY); }, { passive: false });
    // el dibujo se rehace a menudo (cada paso, cada pieza pintada): se le vuelve a aplicar el zoom
    const obs = new MutationObserver(() => { if (s > 1) aplicar(); }); const d0 = dib(); if (d0) obs.observe(d0, { childList: true, attributes: true, attributeFilter: ['viewBox'] });
    const z = { caja, reset, aplicar, ampliado: () => s > 1 };
    for (const v of zooms) if (!v.caja.isConnected) zooms.delete(v);
    zooms.add(z); return z;
  }
  addEventListener('hashchange', () => { zooms.forEach(z => z.reset()); zooms.clear(); });
  addEventListener('resize', () => zooms.forEach(z => z.ampliado() && z.aplicar()));

  // ---------- En papel ----------
  const PAPELES = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] };
  const papelElegido = prefs => Object.assign({ p: 'A4', o: 'v', m: 2, w: 30, h: 30 }, prefs.papel || {});
  // Ancho, alto y margen (cm) del papel elegido
  function tamPapel(P) {
    let [w, h] = P.p === 'medida' ? [+P.w || 30, +P.h || 30] : PAPELES[P.p] || PAPELES.A4;
    if (P.p !== 'medida' && P.o === 'h') [w, h] = [h, w];
    return { w, h, m: Math.max(0, +P.m || 0) };
  }
  const nombrePapel = (P, w, h) => P.p === 'medida' ? `papel de ${String(+w.toFixed(1)).replace('.', ',')} × ${cm(h)}` : `${P.p} ${P.o === 'h' ? 'horizontal' : 'vertical'}`;
  // Tarjeta «Tu papel» (tamaño, a medida, orientación y margen); «extra»: lo que la app quiera poner debajo
  const tarjetaPapel = extra => `<section class="tarj"><h2 style="margin-top:0">Tu papel</h2>
            <p style="margin:0 0 4px">Tamaño</p><div class="ops" role="group" aria-label="Tamaño del papel" id="pp">${['A5', 'A4', 'A3', 'medida'].map(k => `<button data-v="${k}">${k === 'medida' ? 'A medida' : k}</button>`).join('')}</div>
            <div class="campos mt" id="pmed"><label class="campo">Ancho (cm)<input type="number" id="pw" min="5" max="200" step="0.1" inputmode="decimal"></label><label class="campo">Alto (cm)<input type="number" id="ph" min="5" max="200" step="0.1" inputmode="decimal"></label></div>
            <div id="pori"><p class="mt" style="margin-bottom:4px">Orientación</p><div class="ops" role="group" aria-label="Orientación" id="po"><button data-v="v">Vertical</button><button data-v="h">Horizontal</button></div></div>
            <label class="campo mt">Margen alrededor (cm)<input type="number" id="pm" min="0" max="20" step="0.5" inputmode="decimal"></label>
            ${extra || ''}
          </section>`;
  // Los botones y campos de «Tu papel»: cada cambio se guarda en prefs.papel y llama a alCambiar()
  function enlazarPapel(prefs, guardar, alCambiar) {
    const P = papelElegido(prefs);
    $('pw').value = P.w; $('ph').value = P.h; $('pm').value = P.m;
    const cambiar = (k, v) => { prefs.papel = Object.assign(papelElegido(prefs), { [k]: v }); guardar(); alCambiar(); };
    $('pp').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('p', b.dataset.v); };
    $('po').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('o', b.dataset.v); };
    [['pw', 'w'], ['ph', 'h'], ['pm', 'm']].forEach(([id, k]) => $(id).oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v)) cambiar(k, v); });
  }
  function pintarPapel(P) {
    $('pp').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.p));
    $('po').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.o));
    $('pmed').hidden = P.p !== 'medida'; $('pori').hidden = P.p === 'medida';
  }
  // Tarjeta «Plantilla a tamaño real»: opciones [[valor, texto]], una nota y el botón de las hojas A4
  const tarjetaPlantilla = (opciones, nota, extra) => `<section class="tarj"><h2 style="margin-top:0">Plantilla a tamaño real</h2>
            <p class="muted" style="margin-top:0">Un PDF de tu papel para imprimir al 100 % (sin «ajustar a la página»). Lleva una raya de 5 cm para comprobar la escala${nota || ''}.</p>
            <div class="ops" role="group" aria-label="Qué lleva la plantilla" id="pq">${opciones.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>
            ${extra || ''}
            <div class="ops mt"><button class="prim" id="pdf">📄 Descargar el PDF</button><button id="pdf-a4" hidden>🧩 En hojas A4 para pegar</button></div>
            <p class="muted" id="a4-nota" hidden style="margin:6px 0 0"></p>
            <p class="msg" id="pdf-msg" role="status" aria-live="polite"></p>
            <label class="fila"><input type="checkbox" id="hecho"> Lo he dibujado en papel</label>
          </section>`;
  // Vista del papel a escala (300 px por el lado largo): el papel, el margen a rayas y lo que dibuje la app (en px, con s px por cm)
  function vistaPapel(M, aria, dentro) {
    const s = 300 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s;
    return `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${W + 8}" height="${H + 8}" role="img" aria-label="${esc(aria)}">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#8a8478"/>
        <rect x="${M.m * s}" y="${M.m * s}" width="${Math.max(0, W - 2 * M.m * s)}" height="${Math.max(0, H - 2 * M.m * s)}" fill="none" stroke="#b9b2a5" stroke-dasharray="4 3"/>
        ${dentro(s)}</svg>`;
  }
  // La circunferencia de partida en la vista: el radio en rojo con su medida
  const radioEnVista = (cx, cy, R, texto) => `<line x1="${cx}" y1="${cy}" x2="${cx - R * 0.7071}" y2="${cy - R * 0.7071}" stroke="#b3261e" stroke-width="1.5"/>
        <text x="${cx - R * 0.36}" y="${cy - R * 0.36 - 8}" font-size="13" font-family="Inter,sans-serif" fill="#b3261e" text-anchor="middle" transform="rotate(45 ${cx - R * 0.36} ${cy - R * 0.36 - 8})" paint-order="stroke" stroke="#fff" stroke-width="4">${texto}</text>`;
  // Un elemento del dibujo en el PDF (cm del papel): X, Y pasan de unidades del dibujo a cm
  function poner(doc, e, X, Y, R, g, w, rayas) {
    if (e.t === 'l') doc.linea(X(e.a), Y(e.a), X(e.b), Y(e.b), g, w, rayas);
    else if (e.t === 'c') doc.circulo(X(e.c), Y(e.c), e.r * R, g, w, rayas);
    else if (e.t === 'k') { const n = 24; for (let i = 0; i < n; i++) { const a = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)), b = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * (i + 1) / n)); doc.linea(X(a), Y(a), X(b), Y(b), g, w); } }
    else if (e.t === 'x') return;
    else for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) { const a = e.v[i], b = e.v[(i + 1) % e.v.length]; doc.linea(X(a), Y(a), X(b), Y(b), g, w, rayas); }
  }
  // La raya de 5 cm para comprobar la escala (abajo a la izquierda)
  function raya5(doc, M) {
    const yb = M.h - Math.max(0.6, Math.min(M.m, 2) / 2);
    doc.linea(1, yb, 6, yb, 0, 0.4); doc.linea(1, yb - 0.15, 1, yb + 0.15, 0, 0.4); doc.linea(6, yb - 0.15, 6, yb + 0.15, 0, 0.4);
    doc.texto(6.3, yb + 0.12, '5 cm', 8);
  }
  // ¿Cabe el papel en una hoja A4? Si no, la plantilla se puede trocear en hojas A4
  const cabeEnA4 = M => (M.w <= 21.05 && M.h <= 29.75) || (M.w <= 29.75 && M.h <= 21.05);
  // Hojas A4 (en la orientación que necesite menos hojas): zona útil uw × uh y paso px, py (con 1 cm de solape)
  function hojasA4(M) {
    const prueba = (sw, sh) => { const uw = sw - 2, uh = sh - 2, px = uw - 1, py = uh - 1, nx = M.w <= uw ? 1 : Math.ceil((M.w - uw) / px) + 1, ny = M.h <= uh ? 1 : Math.ceil((M.h - uh) / py) + 1; return { sw, sh, uw, uh, px, py, nx, ny }; };
    const a = prueba(21, 29.7), b = prueba(29.7, 21);
    return a.nx * a.ny <= b.nx * b.ny ? a : b;
  }
  // El botón «En hojas A4» y su nota, según el papel
  function avisoA4(M, ok) {
    const a4 = ok && !cabeEnA4(M); $('pdf-a4').hidden = !a4; $('a4-nota').hidden = !a4;
    if (a4) { const H = hojasA4(M); $('a4-nota').textContent = `Tu papel no cabe en una hoja A4: la plantilla se puede imprimir en ${H.nx * H.ny} hojas A4 (${H.ny} ${H.ny === 1 ? 'fila' : 'filas'} × ${H.nx} ${H.nx === 1 ? 'columna' : 'columnas'}), con 1 cm de solape para pegarlas.`; }
  }
  // La plantilla en PDF del tamaño del papel. dibujar(doc) dibuja en cm del papel; titulo va arriba
  function pdfPapel(M, dibujar, titulo) {
    const doc = PDFS.pagina(M.w, M.h);
    dibujar(doc); raya5(doc, M);
    doc.texto(1, Math.max(0.7, Math.min(M.m, 2) / 2 + 0.2), titulo, 8);
    return doc.blob();
  }
  // La misma plantilla troceada en hojas A4 (1 cm de margen en cada hoja y 1 cm de solape entre hojas)
  function pdfA4(M, dibujar, titulo) {
    const H = hojasA4(M), doc = PDFS.pagina(H.sw, H.sh);
    for (let j = 0; j < H.ny; j++) for (let i = 0; i < H.nx; i++) {
      if (i || j) doc.nuevaPagina();
      const X = i * H.px, Y = j * H.py, w = Math.min(H.uw, M.w - X), h = Math.min(H.uh, M.h - Y);
      doc.recortar(1, 1, w, h, 1 - X, 1 - Y);
      dibujar(doc);
      // bordes del papel grande
      doc.linea(0, 0, M.w, 0, 0.5, 0.2); doc.linea(0, M.h, M.w, M.h, 0.5, 0.2); doc.linea(0, 0, 0, M.h, 0.5, 0.2); doc.linea(M.w, 0, M.w, M.h, 0.5, 0.2);
      if (i === 0 && j === H.ny - 1) raya5(doc, M);
      doc.finRecorte();
      doc.linea(1, 1, 1 + w, 1, 0.75, 0.15, [1, 1]); doc.linea(1, 1 + h, 1 + w, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1, 1, 1, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1 + w, 1, 1 + w, 1 + h, 0.75, 0.15, [1, 1]);
      doc.texto(1, 0.7, `Hoja fila ${j + 1}, columna ${i + 1} (de ${H.ny} × ${H.nx}) · ${titulo}`, 7);
      doc.texto(1, H.sh - 0.4, i < H.nx - 1 || j < H.ny - 1 ? 'Recorta por la línea de puntos y pega cada hoja sobre el centímetro de solape de la siguiente (a la derecha y abajo).' : 'Última hoja.', 7);
    }
    return doc.blob();
  }

  return {
    REDUCIR, TACTIL, esc, cm, anunciar, f, el, capasDe, tintaFinal, imagen, entregar, compartirTexto, fijar, encendida, zoomable,
    PAPELES, papelElegido, tamPapel, nombrePapel, tarjetaPapel, enlazarPapel, pintarPapel, tarjetaPlantilla, vistaPapel, radioEnVista,
    poner, raya5, cabeEnA4, hojasA4, avisoA4, pdfPapel, pdfA4
  };
})();

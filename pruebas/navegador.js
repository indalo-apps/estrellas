// Prueba en el navegador (Playwright + axe-core): todas las pantallas en claro y oscuro, móvil y ordenador,
// sin errores ni avisos de accesibilidad; recorre los pasos, pinta una pieza y prepara la plantilla en PDF.
// Uso: node pruebas/con-servidor.js pruebas/navegador.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = 'http://127.0.0.1:8765/';
global.GEO = require('../src/dibujo/geometria.js'); global.TRAZOS = require('../src/js/trazos.js');
global.TRAZOS2 = require('../src/js/trazos2.js');
const TODOS_N = require('../src/js/patrones.js').concat(require('../src/js/losetas.js'));
const IDS = TODOS_N.map(p => p.id), LOS_IDS = TODOS_N.filter(p => p.libro === 2 && p.marco !== 'circulo').map(p => p.id);
const PATRONES_LUGAR = Object.fromEntries(TODOS_N.map(p => [p.id, p.lugar]));
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); };
async function axe(p, donde) {
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', '))));
  if (r.length) fallo(`axe en ${donde}: ${r.join(' | ')}`); else ok++;
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [w, h, nombre] of [[390, 844, 'móvil'], [1280, 800, 'ordenador']]) for (const tema of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, hasTouch: w < 700, isMobile: w < 700 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
    await axe(p, `inicio (${nombre}, ${tema})`);
    // 2.1.1: todas las letras de nombres y lugares (ş, ğ, ʿ…) las tienen la Cormorant y la Inter de la app (antes la ş y la ğ salían con otra letra)
    if (tema === 'light' && w < 700) {
      const r = await p.evaluate(async () => {
        const texto = [...new Set(PATRONES.concat(LOSETAS).map(x => [x.nombre, x.lugar, x.ciudad].join('')).join(''))].join(''), mal = [];
        for (const fam of ['600 32px "Cormorant Garamond"', '500 16px "Inter"']) { await document.fonts.load(fam, texto); if (!document.fonts.check(fam, texto)) mal.push(fam); }
        const faces = [...document.fonts].filter(f => f.status === 'loaded' && /latin-ext|0?100-/i.test(f.unicodeRange)).length;
        return { mal, faces };
      });
      if (r.mal.length || r.faces < 2) fallo(`faltan letras en los tipos de la app: ${r.mal.join(', ')} (${r.faces} tipos latin-ext cargados)`); else ok++;
    }
    // Selector de libro: el segundo libro enseña sus doce patrones; se recuerda
    await p.click('[data-libro="2"]'); await p.waitForTimeout(150);
    const nl = await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length);
    if (nl !== TODOS_N.filter(p => p.libro === 2).length) fallo(`inicio: el segundo libro enseña ${nl} patrones`); else ok++;
    await axe(p, `inicio, segundo libro (${nombre}, ${tema})`);
    await p.click('[data-libro="1"]'); await p.waitForTimeout(100);
    if (await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length) !== 7) fallo('inicio: el primer libro no enseña las siete estrellas'); else ok++;
    await p.click('#btn-ajustes'); await p.waitForTimeout(250); await axe(p, `ajustes (${nombre}, ${tema})`); await p.keyboard.press('Escape');
    for (const id of IDS) for (const et of LOS_IDS.includes(id) ? ['trazar', 'teselar', 'colorear', 'papel'] : ['trazar', 'colorear', 'papel']) {
      if (et === 'teselar' && tema === 'light') {
        await p.goto(URL0 + `#e/${id}/teselar`); await p.waitForTimeout(150);
        await p.click('#ts-cont [data-tc="c"][data-d="1"]');
        const n = await p.evaluate(() => ({ g: document.querySelectorAll('#dib .ts-borde, #dib .ts-primera').length, t: document.getElementById('ts-info').textContent }));
        if (n.g !== 12 || !/4 × 3 = 12/.test(n.t)) fallo(`${id}/teselar: con 4 × 3 no salen 12 losetas (${n.g}, ${n.t})`); else ok++;
        await p.click('#ts-cont [data-tc="c"][data-d="-1"]');
      }
      await p.goto(URL0 + `#e/${id}/${et}`); await p.waitForTimeout(150);
      if (tema === 'light' || id === 'fez') await axe(p, `${id}/${et} (${nombre}, ${tema})`);
      if (et === 'trazar' && tema === 'light') {
        const los = LOS_IDS.includes(id);
        if (id === 'bagdad' || id === 'cordoba') {
          await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('estrellas-v1') || '{}'); delete e.papel; localStorage.setItem('estrellas-v1', JSON.stringify(e)); }); await p.reload(); await p.waitForTimeout(150);
          if (await p.isHidden('#pap-rap')) fallo(`${id}: en el objetivo no sale «¿En qué papel vas a dibujar?»`); else ok++;
          await p.click('#pr-p button[data-pr="A3"]');
          const t = await p.textContent('#pr-res');
          if (!/radio \d+,\d cm/.test(t) || (los && !/losetas/.test(t))) fallo(`${id}: el papel rápido no da el radio (${t})`); else ok++;
          await p.click('#sig'); if (!(await p.isHidden('#pap-rap'))) fallo(`${id}: «¿En qué papel?» sigue en el paso 1`); else ok++;
          await p.click('#ant');
        }
        if (los) {
          if (await p.isHidden('#fila-mos')) fallo(`${id}: en el objetivo no sale «Ver el mosaico»`); else ok++;
          await p.check('#ver-mos'); const nu = await p.evaluate(() => document.querySelectorAll('#dib use').length);
          if (nu < 6) fallo(`${id}: el mosaico no repite la loseta (${nu})`); else ok++;
          // Las copias llevan el estilo en atributos (las reglas de la hoja no llegan a las copias de <use>)
          const cp = await p.evaluate(() => document.querySelector('#dib defs g').innerHTML);
          if (/class="(t0|c0)"/.test(cp) || !/stroke="var\(--d-tinta\)"/.test(cp)) fallo(`${id}: en el mosaico, las copias no llevan el estilo de las líneas`); else ok++;
          if (id === LOS_IDS[0] || id === 'omeyas') await axe(p, `${id}/mosaico (${nombre})`);
          await p.uncheck('#ver-mos');
        }
        await p.click('#sig');
        const nd = await p.evaluate(i => (PATRONES.concat(LOSETAS).find(x => x.id === i).division || []).length, id);
        if (nd) {
          const dv = await p.evaluate(i => PATRONES.concat(LOSETAS).find(x => x.id === i).div, id), bt = await p.textContent('#como-div');
          if (!bt.includes({ 8: 'ocho', 10: 'diez', 12: 'doce' }[dv] + ' partes')) fallo(`${id}: el botón de dividir no dice en cuántas partes (${bt.trim()})`); else ok++;   // 2.4: las de ocho partes decían «diez»
          await p.click('#como-div');
          await axe(p, `${id}/dividir (${nombre})`);
          for (let k = 0; k < nd; k++) await p.click('#sig');
          if (!/^Paso 1$/.test((await p.textContent('#paso-t')).trim())) fallo(`${id}: al acabar «Cómo dividir» no vuelve al paso 1`); else ok++;
        } else if (!(await p.isHidden('#como-div'))) fallo(`${id}: sale «Cómo dividir» sin división`); else ok++;
        await p.click('#ant');
        const n = await p.evaluate(i => PATRONES.concat(LOSETAS).find(x => x.id === i).pasos.length, id);
        for (let k = 0; k < n; k++) await p.click('#sig');
        const t = await p.textContent('#paso-t'), s = await p.textContent('#sig');
        if (!/Terminado/.test(t) || !(LOS_IDS.includes(id) ? /teselar/ : /colorear/).test(s)) fallo(`${id}: al final de Trazar no sale «Terminado» y el siguiente destino (${s})`); else ok++;
      }
      if (et === 'trazar' && tema === 'light') {
        const h = await p.getAttribute('.ficha a.mapa', 'href');
        if (!h || !h.startsWith('https://www.google.com/maps/search/?api=1&query=') || !decodeURIComponent(h).includes(PATRONES_LUGAR[id])) fallo(`${id}: falta el enlace a Google Maps del lugar (${h})`); else ok++;
      }
      // 2.5 · Kit de dibujo: zoom en Trazar, Teselar y Colorear (botones +, − y «Tamaño normal»)
      if (tema === 'light' && (id === IDS[0] || id === LOS_IDS[0]) && et !== 'papel') {
        await p.click('#lz [data-z="mas"]'); await p.waitForTimeout(50);
        const z1 = await p.evaluate(() => ({ a: document.getElementById('lz').classList.contains('ampliado'), t: getComputedStyle(document.getElementById('dib')).transform, n: !document.querySelector('#lz [data-z="normal"]').hidden }));
        await p.click('#lz [data-z="normal"]'); await p.waitForTimeout(50);
        const z2 = await p.evaluate(() => ({ a: document.getElementById('lz').classList.contains('ampliado'), t: getComputedStyle(document.getElementById('dib')).transform }));
        if (!(z1.a && z1.n && z1.t !== 'none' && !z2.a && z2.t === 'none')) fallo(`${id}/${et}: el zoom no amplía o no vuelve al tamaño normal (${JSON.stringify([z1, z2])})`); else ok++;
        if (et === 'trazar' && (await p.$$('#fila-enc')).length !== 1) fallo(`${id}: falta «Mantener la pantalla encendida»`); else if (et === 'trazar') ok++;
      }
      if (et === 'colorear' && tema === 'light') {
        const antes = await p.getAttribute('#dib path.cara', 'fill');
        await p.evaluate(() => document.querySelector('#dib path.cara').dispatchEvent(new MouseEvent('click', { bubbles: true })));
        const despues = await p.getAttribute('#dib path.cara', 'fill');
        if (antes === despues) fallo(`${id}: al tocar una pieza no se pinta`); else ok++;
        await p.click('#desh'); if (await p.getAttribute('#dib path.cara', 'fill') !== antes) fallo(`${id}: Deshacer no devuelve el color`); else ok++;
        // 1.3: tocar una paleta pinta toda la estrella; con una carta, todo pasa a sus pinturas
        await p.click('#paletas button[data-p="1"]');
        const r = await p.evaluate(() => { const f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { sin: f.filter(x => x === '#fffdf8').length, n: new Set(f).size }; });
        if (r.sin || r.n < 2) fallo(`${id}: la paleta no pinta toda la estrella (${r.sin} sin pintar, ${r.n} colores)`); else ok++;
        // 2.1: volver a tocar la paleta (o «Cambiar los colores de sitio») cambia de sitio los mismos colores
        {
          const fills = () => p.evaluate(() => [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')).join());
          const f0 = await fills(); await p.click('#paletas button[data-p="1"]'); const f1 = await fills();
          await p.click('#girar'); const f2 = await fills();
          const fuera = await p.evaluate(() => { const P = new Set(['#f7f5ef', '#1f3f95', '#2a9da0', '#b8322a', '#2f7a4a']); return [...document.querySelectorAll('#dib path.cara')].filter(x => !P.has(x.getAttribute('fill'))).length; });
          const grupos = await p.evaluate(id => CARAS.calcular(PATRONES.concat(LOSETAS).find(x => x.id === id)).ngrupos, id);
          if (grupos > 1 && (f0 === f1 || f1 === f2 || fuera)) fallo(`${id}: volver a tocar la paleta no cambia los colores de sitio (${fuera} fuera de la paleta)`); else ok++;
        }
        await p.click('#cartas button[data-cv="vg"]');
        const c = await p.evaluate(() => { const V = new Set(CARTAS.vg.colores.map(x => x[3])), f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { fuera: f.filter(x => !V.has(x)).length, lista: document.querySelectorAll('#lista-pint li b').length, pincel: document.querySelectorAll('#muestras button').length }; });
        if (c.fuera || !c.lista || c.pincel !== 60) fallo(`${id}: la carta Van Gogh no se aplica (${c.fuera} colores fuera, ${c.lista} en la lista, ${c.pincel} en el pincel)`); else ok++;
        if (id === IDS[0]) await axe(p, `${id}/colorear con la carta (${nombre})`);
        // 2.5 · Kit de dibujo: paletas en tres grupos, «Lista de la compra» y sin «Otro color» (descartado en Estrellas)
        const kd = await p.evaluate(() => ({ g: document.querySelectorAll('#paletas .grupo-pal').length, t: [...document.querySelectorAll('#paletas button')].every(b => b.querySelectorAll('.pal-tira i').length >= 4), compra: !!document.getElementById('compra') && !document.getElementById('compra').disabled, otro: !!document.getElementById('otro') }));
        if (kd.g !== 3 || !kd.t || !kd.compra || kd.otro) fallo(`${id}: colorear del kit (${JSON.stringify(kd)})`); else ok++;
        await p.click('#cartas button[data-cv=""]');
        if (LOS_IDS.includes(id)) {
          await p.check('#col-mos');
          const m = await p.evaluate(() => ({ u: document.querySelectorAll('#dib path.cara[data-i="0"]').length, c: document.querySelectorAll('#dib path.cara[data-i]').length }));
          if (m.u < 9 || !m.c) fallo(`${id}: colorear el teselado (${m.u} copias de la pieza 0, ${m.c} piezas tocables)`); else ok++;
          const a0 = await p.getAttribute('#dib path.cara[data-i="0"]', 'fill');
          await p.click('#muestras button:nth-child(1)');
          await p.evaluate(() => document.querySelector('#dib path.cara[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
          const pint = await p.evaluate(() => { const c = document.querySelector('#muestras button').dataset.c; return [...document.querySelectorAll('#dib path.cara[data-i="0"]')].every(x => x.getAttribute('fill') === c); });
          if (!pint) fallo(`${id}: en el teselado, la pieza no se pinta en todas las losetas`); else ok++;
          // Filas y columnas desde Colorear: 4 × 3 → 12 copias de cada pieza, ya pintadas
          await p.click('#col-cont [data-tc="c"][data-d="1"]');
          const m4 = await p.evaluate(() => { const c = document.querySelector('#muestras button').dataset.c, L = [...document.querySelectorAll('#dib path.cara[data-i="0"]')]; return { n: L.length, pint: L.every(x => x.getAttribute('fill') === c), v: document.querySelector('#col-cont [data-tv="c"]').textContent }; });
          if (m4.n !== 12 || !m4.pint || m4.v !== '4') fallo(`${id}: columnas en Colorear (${m4.n} copias, valor ${m4.v}, pintadas ${m4.pint})`); else ok++;
          await p.click('#col-cont [data-tc="c"][data-d="-1"]');
          if (id === LOS_IDS[0]) await axe(p, `${id}/colorear el teselado (${nombre})`);
          await p.uncheck('#col-mos');
          if (!(await p.isHidden('#col-tes'))) fallo(`${id}: los contadores de Colorear siguen a la vista sin el mosaico`); else ok++;
        }
        await p.click('#borrar');
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador' && LOS_IDS.includes(id)) {
        await p.click('#pq button[data-v="lapiz"]');
        // Más losetas → radio más pequeño; la lista de centros tiene una fila por loseta
        const r0 = await p.evaluate(() => document.querySelector('#lista li:nth-child(3) b').textContent);
        await p.click('#pt [data-tc="c"][data-d="1"]');
        const r1 = await p.evaluate(() => ({ r: document.querySelector('#lista li:nth-child(3) b').textContent, n: document.querySelectorAll('#lista-c li').length }));
        if (r1.r === r0 || r1.n !== 12) fallo(`${id}: en papel, con 4 × 3 losetas no cambia el radio (${r0} → ${r1.r}) o no salen 12 centros (${r1.n})`); else ok++;
        await p.click('#pt [data-tc="c"][data-d="-1"]');
        if (id === 'kairuan') {
          // En A3 sale la plantilla en hojas A4, con varias páginas
          await p.click('#pp button[data-v="A3"]');
          if (await p.isHidden('#pdf-a4')) fallo('kairuan: en A3 no sale «En hojas A4»'); else ok++;
          const pags = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok((t.match(/\/Type \/Page /g) || []).length)); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf-a4').click(); }));
          if (pags < 2) fallo(`kairuan: la plantilla en hojas A4 tiene ${pags} páginas`); else ok++;
          await p.click('#pp button[data-v="A4"]');
          if (!(await p.isHidden('#pdf-a4'))) fallo('kairuan: en A4 sale «En hojas A4»'); else ok++;
        }
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador') {
        const tam = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { ok(b.size); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
        if (!(tam > 500)) fallo(`${id}: la plantilla en PDF sale vacía`); else ok++;
      }
    }
    if (errs.length) fallo(`errores en la consola (${nombre}, ${tema}): ${errs.slice(0, 3).join(' | ')}`); else ok++;
    await ctx.close();
  }
  await b.close();
  console.log(`Navegador: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();

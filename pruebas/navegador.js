// Prueba en el navegador (Playwright + axe-core): todas las pantallas en claro y oscuro, móvil y ordenador,
// sin errores ni avisos de accesibilidad; recorre los pasos, pinta una pieza y prepara la plantilla en PDF.
// Uso: node pruebas/con-servidor.js pruebas/navegador.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = 'http://127.0.0.1:8765/';
global.GEO = require('../src/js/geometria.js'); global.TRAZOS = require('../src/js/trazos.js');
global.TRAZOS2 = require('../src/js/trazos2.js');
const TODOS_N = require('../src/js/patrones.js').concat(require('../src/js/losetas.js'));
const IDS = TODOS_N.map(p => p.id), LOS_IDS = TODOS_N.filter(p => p.libro === 2).map(p => p.id);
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
    // Selector de libro: el segundo libro enseña sus ocho losetas; se recuerda
    await p.click('[data-libro="2"]'); await p.waitForTimeout(150);
    const nl = await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length);
    if (nl !== LOS_IDS.length) fallo(`inicio: el segundo libro enseña ${nl} patrones`); else ok++;
    await axe(p, `inicio, segundo libro (${nombre}, ${tema})`);
    await p.click('[data-libro="1"]'); await p.waitForTimeout(100);
    if (await p.evaluate(() => document.querySelectorAll('.galeria .tarjeta').length) !== 7) fallo('inicio: el primer libro no enseña las siete estrellas'); else ok++;
    await p.click('#btn-ajustes'); await p.waitForTimeout(250); await axe(p, `ajustes (${nombre}, ${tema})`); await p.keyboard.press('Escape');
    for (const id of IDS) for (const et of ['trazar', 'colorear', 'papel']) {
      await p.goto(URL0 + `#e/${id}/${et}`); await p.waitForTimeout(150);
      if (tema === 'light' || id === 'fez') await axe(p, `${id}/${et} (${nombre}, ${tema})`);
      if (et === 'trazar' && tema === 'light') {
        const los = LOS_IDS.includes(id);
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
          await p.click('#como-div');
          await axe(p, `${id}/dividir (${nombre})`);
          for (let k = 0; k < nd; k++) await p.click('#sig');
          if (!/^Paso 1$/.test((await p.textContent('#paso-t')).trim())) fallo(`${id}: al acabar «Cómo dividir» no vuelve al paso 1`); else ok++;
        } else if (!(await p.isHidden('#como-div'))) fallo(`${id}: sale «Cómo dividir» sin división`); else ok++;
        await p.click('#ant');
        const n = await p.evaluate(i => PATRONES.concat(LOSETAS).find(x => x.id === i).pasos.length, id);
        for (let k = 0; k < n; k++) await p.click('#sig');
        const t = await p.textContent('#paso-t'), s = await p.textContent('#sig');
        if (!/Terminado/.test(t) || !/colorear/.test(s)) fallo(`${id}: al final de Trazar no sale «Terminado» y «Siguiente: colorear»`); else ok++;
      }
      if (et === 'trazar' && tema === 'light') {
        const h = await p.getAttribute('.ficha a.mapa', 'href');
        if (!h || !h.startsWith('https://www.google.com/maps/search/?api=1&query=') || !decodeURIComponent(h).includes(PATRONES_LUGAR[id])) fallo(`${id}: falta el enlace a Google Maps del lugar (${h})`); else ok++;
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
        await p.click('#cartas button[data-cv="vg"]');
        const c = await p.evaluate(() => { const V = new Set(CARTAS.vg.colores.map(x => x[3])), f = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return { fuera: f.filter(x => !V.has(x)).length, lista: document.querySelectorAll('#lista-pint li b').length, pincel: document.querySelectorAll('#muestras button').length }; });
        if (c.fuera || !c.lista || c.pincel !== 60) fallo(`${id}: la carta Van Gogh no se aplica (${c.fuera} colores fuera, ${c.lista} en la lista, ${c.pincel} en el pincel)`); else ok++;
        if (id === IDS[0]) await axe(p, `${id}/colorear con la carta (${nombre})`);
        await p.click('#cartas button[data-cv=""]');
        if (LOS_IDS.includes(id)) {
          await p.check('#col-mos');
          const m = await p.evaluate(() => ({ u: document.querySelectorAll('#dib use').length, c: document.querySelectorAll('#dib path.cara[data-i]').length }));
          if (m.u < 6 || !m.c) fallo(`${id}: colorear con el mosaico (${m.u} copias, ${m.c} piezas tocables)`); else ok++;
          const a0 = await p.getAttribute('#dib path.cara[data-i="0"]', 'fill');
          await p.click('#muestras button:nth-child(1)');
          await p.evaluate(() => document.querySelector('#dib path.cara[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
          if (await p.getAttribute('#dib path.cara[data-i="0"]', 'fill') === a0 && a0 !== (await p.evaluate(() => document.querySelector('#muestras button').dataset.c))) fallo(`${id}: con el mosaico no se pinta la loseta del centro`); else ok++;
          if (id === LOS_IDS[0]) await axe(p, `${id}/colorear con el mosaico (${nombre})`);
          await p.uncheck('#col-mos');
        }
        await p.click('#borrar');
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador' && LOS_IDS.includes(id)) await p.click('#pq button[data-v="lapiz"]');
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

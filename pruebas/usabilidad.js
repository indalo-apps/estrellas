// Prueba de usabilidad en el móvil (lo que axe no ve), en 375×667 y 390×844, como quien entra por primera vez
// y con el aviso amarillo de instalar puesto: dibujo fijo como mucho un tercio, texto del paso a la vista tras «Siguiente»,
// nada de menos de 44 px, nada que se salga por la derecha (también con letra «Muy grande») y el aviso no tapa los botones.
const { chromium } = require('playwright');
const URL0 = 'http://localhost:8765/';
global.GEO = require('../src/dibujo/geometria.js'); global.TRAZOS = require('../src/js/trazos.js');
global.TRAZOS2 = require('../src/js/trazos2.js');
const PAT = require('../src/js/patrones.js').concat(require('../src/js/losetas.js'));
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, comprobar = (c, m) => c ? ok++ : fallo(m);
const pequenos = p => p.evaluate(() => [...document.querySelectorAll('button, a, input, select, label.fila')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== 'hidden' && !e.closest('[hidden]') && !e.classList.contains('saltar') && !(e.type === 'checkbox' && e.closest('label.fila')) && (r.height < 43.5 || (r.width < 43.5 && e.tagName !== 'INPUT')); }).map(e => (e.id || e.textContent.trim().slice(0, 20) || e.tagName) + ` ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`));
const desborda = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [w, h] of [[375, 667], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, userAgent: UA });
    const p = await ctx.newPage();
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(1700);
    comprobar(await p.$('#ik-banner'), `${w}×${h}: no sale el aviso de instalar`);
    comprobar(!(await pequenos(p)).length, `${w}×${h} inicio: botones de menos de 44 px: ${(await pequenos(p)).join(', ')}`);
    comprobar(!(await desborda(p)), `${w}×${h} inicio: algo se sale por la derecha`);
    for (const pat of PAT) {
      await p.goto(URL0 + `#e/${pat.id}/trazar`); await p.waitForTimeout(150);
      // Las etapas y el principio del dibujo se ven al entrar
      const et = await p.evaluate(() => document.querySelector('.etapas').getBoundingClientRect().bottom);
      comprobar(et < h * 0.6, `${pat.id}: las etapas quedan muy abajo al entrar (${Math.round(et)} px)`);
      for (let k = 0; k < pat.pasos.length; k++) {
        const tapado = await p.evaluate(() => { const s = document.getElementById('sig'); s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(e && (e === s || s.contains(e))); });
        comprobar(!tapado, `${pat.id} paso ${k}: «Siguiente» está tapado`);
        await p.click('#sig'); await p.waitForTimeout(REDUCIR ? 50 : 450);
        const r = await p.evaluate(() => { const lz = document.getElementById('lz').getBoundingClientRect(), t = document.getElementById('paso-t').getBoundingClientRect(), x = document.getElementById('paso-txt').getBoundingClientRect(); return { lz: lz.height, lzb: lz.bottom, t: t.top, xb: Math.min(x.bottom, x.top + 60) }; });
        comprobar(r.lz <= h * 0.36 + 2, `${pat.id} paso ${k + 1}: el dibujo fijo ocupa ${Math.round(r.lz / h * 100)} % de la pantalla`);
        comprobar(r.t >= r.lzb - 2 && r.xb <= h, `${pat.id} paso ${k + 1}: el texto del paso no queda a la vista tras «Siguiente»`);
      }
      if (pat.id === 'fez' || pat.id === 'bagdad' || pat.id === 'kairuan' || pat.id === 'omeyas') for (const et2 of pat.libro === 2 ? ['trazar', 'teselar', 'colorear', 'papel'] : ['trazar', 'colorear', 'papel']) {
        await p.goto(URL0 + `#e/${pat.id}/${et2}`); await p.waitForTimeout(150);
        const peq = await pequenos(p); comprobar(!peq.length, `${pat.id}/${et2}: botones de menos de 44 px: ${peq.join(', ')}`);
        comprobar(!(await desborda(p)), `${pat.id}/${et2}: algo se sale por la derecha`);
        if (et2 === 'colorear' || et2 === 'teselar') { const lz = await p.evaluate(() => document.getElementById('lz').getBoundingClientRect().height); comprobar(lz <= h * 0.36 + 2, `${pat.id}/colorear: el dibujo fijo ocupa ${Math.round(lz / h * 100)} %`); }
      }
    }
    // Letra «Muy grande»: nada se sale
    await p.evaluate(() => { localStorage.setItem('estrellas-pref-v1', JSON.stringify({ letra: 'muy-grande' })); });
    for (const r of ['#inicio', '#e/fez/trazar', '#e/fez/colorear', '#e/fez/papel', '#e/kairuan/trazar', '#e/kairuan/teselar', '#e/kairuan/colorear', '#e/kairuan/papel']) { await p.goto(URL0 + r); await p.reload(); await p.waitForTimeout(200); comprobar(!(await desborda(p)), `letra muy grande ${r}: algo se sale por la derecha`); }
    // La cabecera cabe en una fila
    const hc = await p.evaluate(() => document.getElementById('cab').offsetHeight); comprobar(hc < 70, `${w}: la cabecera no cabe en una fila (${hc} px)`);
    await ctx.close();
  }
  await b.close(); console.log(`Usabilidad: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
const REDUCIR = false;

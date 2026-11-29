// Kit de dibujo: el código común de las apps de dibujo geométrico (src/dibujo/). La fuente buena está en Estrellas;
// las demás apps llevan una copia exacta, que se trae con esta misma herramienta. Ver src/dibujo/LEEME.md.
//   node herramientas/kit-dibujo.js --ver          comprueba que src/dibujo no se ha tocado a mano (huella al día)
//   node herramientas/kit-dibujo.js sellar [x.y]   (solo en Estrellas) apunta la huella después de cambiar el kit
//   node herramientas/kit-dibujo.js copiar ../rosetas [..]   (solo en Estrellas) copia el kit a otras apps y las reconstruye
//   node herramientas/kit-dibujo.js traer [../estrellas]     (en las copias) trae el kit de Estrellas si ha cambiado
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..'), app = n => path.basename(path.resolve(n));
const dirKit = r => path.join(r, 'src', 'dibujo'), fHuella = r => path.join(dirKit(r), 'HUELLA.json');
const archivos = r => fs.readdirSync(dirKit(r)).filter(n => n !== 'HUELLA.json').sort();
const sha = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
const calcular = r => Object.fromEntries(archivos(r).map(n => [n, sha(fs.readFileSync(path.join(dirKit(r), n)))]).concat([['kit-dibujo.js', sha(fs.readFileSync(path.join(r, 'herramientas', 'kit-dibujo.js')))]]));
const leer = r => { try { return JSON.parse(fs.readFileSync(fHuella(r), 'utf8')); } catch (e) { return null; } };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const [, , orden, ...args] = process.argv;
function ver(r) {
  const h = leer(r); if (!h) { console.error('Falta src/dibujo/HUELLA.json'); return false; }
  const ahora = calcular(r), mal = Object.keys({ ...ahora, ...h.archivos }).filter(n => ahora[n] !== h.archivos[n]);
  if (mal.length) { console.error(`Kit de dibujo ${h.version}: cambiado a mano en ${app(r)} (${mal.join(', ')}). ` + (h.fuente === app(r) ? 'Si el cambio es bueno: node herramientas/kit-dibujo.js sellar' : 'Los cambios se hacen en estrellas/src/dibujo y se traen con: node herramientas/kit-dibujo.js traer')); return false; }
  console.log(`Kit de dibujo ${h.version} al día (${h.fuente === app(r) ? 'fuente' : 'copia de ' + h.fuente})`); return true;
}
function copiarA(desde, a) {
  fs.mkdirSync(dirKit(a), { recursive: true });
  for (const n of fs.readdirSync(dirKit(a))) if (!fs.existsSync(path.join(dirKit(desde), n))) fs.unlinkSync(path.join(dirKit(a), n));
  for (const n of fs.readdirSync(dirKit(desde))) fs.copyFileSync(path.join(dirKit(desde), n), path.join(dirKit(a), n));
  fs.copyFileSync(path.join(desde, 'herramientas', 'kit-dibujo.js'), path.join(a, 'herramientas', 'kit-dibujo.js'));
  execFileSync('node', [path.join(a, 'herramientas', 'construir.js')], { stdio: 'inherit' });
}
if (orden === '--ver') process.exit(ver(raiz) ? 0 : 1);
else if (orden === 'sellar') {
  const h = leer(raiz) || { version: '1.0', fuente: app(raiz) };
  if (h.fuente !== app(raiz)) { console.error(`Esto es una copia del kit: los cambios se hacen en ${h.fuente}.`); process.exit(1); }
  const nueva = { version: args[0] || h.version, fuente: h.fuente, archivos: calcular(raiz) };
  fs.writeFileSync(fHuella(raiz), JSON.stringify(nueva, null, 1) + '\n'); console.log(`Kit de dibujo ${nueva.version} sellado.`);
} else if (orden === 'copiar') {
  if (!ver(raiz)) process.exit(1);
  if ((leer(raiz) || {}).fuente !== app(raiz)) { console.error('Solo se copia desde la fuente del kit.'); process.exit(1); }
  for (const a of args) { copiarA(raiz, path.resolve(a)); console.log(`Kit copiado a ${app(a)}.`); }
} else if (orden === 'traer') {
  const desde = path.resolve(args[0] || path.join(raiz, '..', 'estrellas'));
  if (!fs.existsSync(fHuella(desde))) { console.log(`No encuentro el kit en ${desde}: se deja el que hay.`); process.exit(0); }
  if (!ver(desde)) process.exit(1);
  const h0 = leer(raiz), h1 = leer(desde);
  if (h0 && igual(h0, h1)) { console.log(`El kit de dibujo ${h1.version} ya estaba al día.`); process.exit(0); }
  copiarA(desde, raiz); console.log(`Kit de dibujo ${h1.version} traído de ${app(desde)}${h0 ? ` (antes ${h0.version})` : ''}.`);
} else { console.error('Uso: node herramientas/kit-dibujo.js --ver | sellar [versión] | copiar ../app | traer [../estrellas]'); process.exit(1); }

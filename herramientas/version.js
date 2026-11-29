// Saca una versión nueva cambiando los tres sitios a la vez y reconstruye index.html:
//   node herramientas/version.js 1.1 "🔆 Novedad" "✅ Otra"
// 1) <meta name="app-version"> en src/plantilla.html   2) CACHE en sw.js
// 3) una entrada al principio de NOVEDADES (src/js/ajustes.js)
// Antes, el kit de dibujo (src/dibujo): si esta app lleva una copia, se trae de ../estrellas si ha cambiado; y tiene que estar al día.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const raiz = path.join(__dirname, "..");
const [, , ver, ...resto] = process.argv;
const es = [], en = []; let a = null;
for (const x of resto) es.push(x);
if (!/^\d+(\.\d+){1,2}$/.test(ver || "") || !es.length) {
  console.error("Uso: node herramientas/version.js <versión> \"novedad 1\" [\"novedad 2\" …]"); process.exit(1);
}
const cambiar = (rel, re, por) => {
  const f = path.join(raiz, rel), t = fs.readFileSync(f, "utf8");
  if (!re.test(t)) { console.error("No encuentro dónde cambiar la versión en " + rel); process.exit(1); }
  fs.writeFileSync(f, t.replace(re, por));
};
const entrada = L => `    [${JSON.stringify(ver)},[${L.map(n => JSON.stringify(n)).join(",")}]],\n`;
if (fs.readFileSync(path.join(raiz, "src/js/ajustes.js"), "utf8").includes(`[${JSON.stringify(ver)},[`)) { console.error("La versión " + ver + " ya está en NOVEDADES."); process.exit(1); }
const kit = path.join(__dirname, "kit-dibujo.js");
try { if (JSON.parse(fs.readFileSync(path.join(raiz, "src/dibujo/HUELLA.json"), "utf8")).fuente !== path.basename(raiz)) execFileSync("node", [kit, "traer"], { stdio: "inherit" }); } catch (e) { }
try { execFileSync("node", [kit, "--ver"], { stdio: "inherit" }); } catch (e) { process.exit(1); }
cambiar("src/plantilla.html", /<meta name="app-version" content="[^"]*">/, `<meta name="app-version" content="${ver}">`);
cambiar("sw.js", /const CACHE = "estrellas-[^"]*";/, `const CACHE = "estrellas-${ver}";`);
cambiar("src/js/ajustes.js", /(const NOVEDADES=\[\n)/, (m, c) => c + entrada(es));
execFileSync("node", [path.join(__dirname, "construir.js")], { stdio: "inherit" });
console.log("Versión " + ver + " lista. Antes de publicar: npm test");

/* ===== Kit de dibujo · PDF vectorial sin librerías (funciona sin conexión) =====
   PDFS.pagina(anchoCm, altoCm) devuelve un lienzo con linea(), circulo(), texto(), nuevaPagina(), recortar() y blob(). Unidades en cm, origen arriba a la izquierda. */
const PDFS = (function () {
  const PT = 72 / 2.54;
  // Varias páginas del mismo tamaño (nuevaPagina) y un desplazamiento y un recorte (para trocear en hojas A4)
  function pagina(wcm, hcm) {
    const paginas = [], W = wcm * PT, H = hcm * PT;
    let ops = [], ox = 0, oy = 0;
    const X = x => ((x + ox) * PT).toFixed(2), Y = y => (H - (y + oy) * PT).toFixed(2);
    let gris = -1, ancho = -1, tr = null;
    const estilo = (g, w, rayas) => {
      if (g !== gris) { ops.push(`${g} G`); gris = g; }
      if (w !== ancho) { ops.push(`${(w * PT / 10).toFixed(2)} w`); ancho = w; }
      const t = rayas ? `[${rayas.map(v => (v * PT / 10).toFixed(1)).join(' ')}] 0 d` : '[] 0 d';
      if (t !== tr) { ops.push(t); tr = t; }
    };
    return {
      nuevaPagina() { paginas.push(ops); ops = []; gris = -1; ancho = -1; tr = null; },
      // Todo lo que se dibuje después va desplazado (dx, dy) cm y recortado al rectángulo (x, y, w, h) de la página
      recortar(x, y, w, h, dx, dy) { ops.push(`q ${(x * PT).toFixed(2)} ${(H - (y + h) * PT).toFixed(2)} ${(w * PT).toFixed(2)} ${(h * PT).toFixed(2)} re W n`); ox = dx; oy = dy; },
      finRecorte() { ops.push('Q'); ox = 0; oy = 0; gris = -1; ancho = -1; tr = null; },
      // g: gris de 0 (negro) a 1 (blanco); w: grosor en mm
      linea(x1, y1, x2, y2, g = 0, w = 0.25, rayas) { estilo(g, w, rayas); ops.push(`${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S`); },
      circulo(cx, cy, r, g = 0, w = 0.25, rayas) {
        estilo(g, w, rayas); const k = 0.5523 * r;
        ops.push(`${X(cx + r)} ${Y(cy)} m ` +
          `${X(cx + r)} ${Y(cy + k)} ${X(cx + k)} ${Y(cy + r)} ${X(cx)} ${Y(cy + r)} c ` +
          `${X(cx - k)} ${Y(cy + r)} ${X(cx - r)} ${Y(cy + k)} ${X(cx - r)} ${Y(cy)} c ` +
          `${X(cx - r)} ${Y(cy - k)} ${X(cx - k)} ${Y(cy - r)} ${X(cx)} ${Y(cy - r)} c ` +
          `${X(cx + k)} ${Y(cy - r)} ${X(cx + r)} ${Y(cy - k)} ${X(cx + r)} ${Y(cy)} c S`);
      },
      // Texto en Helvetica (WinAnsi: vale para las letras del español)
      texto(x, y, t, pt = 9, g = 0.25) {
        const s = Array.from(t).map(ch => { const c = ch.charCodeAt(0); if (ch === '(' || ch === ')' || ch === '\\') return '\\' + ch; if (c < 128) return ch; if (c < 256) return '\\' + c.toString(8).padStart(3, '0'); return ch === '·' ? '\\267' : '?'; }).join('');
        ops.push(`BT /F1 ${pt} Tf ${g} g ${X(x)} ${Y(y)} Td (${s}) Tj ET`);
      },
      blob() {
        const todas = paginas.concat([ops]), n = todas.length, objs = [
          '<< /Type /Catalog /Pages 2 0 R >>',
          `<< /Type /Pages /Kids [${todas.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] /Count ${n} >>`,
          '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
        todas.forEach((o, i) => { const cont = o.join('\n'); objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`, `<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`); });
        let out = '%PDF-1.4\n', off = [];
        objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        return new Blob([out], { type: 'application/pdf' });
      }
    };
  }
  return { pagina };
})();

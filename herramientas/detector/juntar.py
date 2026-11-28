# Uso: python3 juntar.py id final.json paso1.json [paso2.json ...]  → escribe el patrón en trazos2.js
import sys,json,re
pid,fin,*ps=sys.argv[1:]
K=lambda t:tuple(round(v,7) for v in t)
F={K(t):t for t in json.load(open(fin))['tinta']}
pasos=[];usado=set()
for p in ps:
    d={K(t) for t in json.load(open(p))['tinta']}
    fuera=d-set(F); 
    if fuera: print('aviso: %d tramos del paso no están en el final'%len(fuera),file=sys.stderr)
    nue=[F[k] for k in F if k in d and k not in usado]; usado|={K(t) for t in nue}; pasos.append(nue)
pasos.append([F[k] for k in F if k not in usado])
print(pid,[len(p) for p in pasos],file=sys.stderr)
import os
ruta=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/js/trazos2.js'); s=open(ruta).read()
m=re.search(r'const TRAZOS2 = (\{.*?\});\n',s,re.S); D=json.loads(m.group(1)) if m.group(1).strip()!='{}' else {}
D[pid]=[[[round(v,9) for v in t] for t in p] for p in pasos]
cuerpo='{\n'+',\n'.join('  %s: [\n%s\n  ]'%(json.dumps(k),',\n'.join('    '+json.dumps(p,separators=(',',':')) for p in v)) for k,v in D.items())+'\n}'
open(ruta,'w').write('/* Tramos de rotulador del segundo libro, por patrón y paso (x1, y1, x2, y2), sacados de las figuras del libro con un detector\n   y comprobados: cada extremo es un cruce exacto de líneas de lápiz (pruebas/geometria.js). */\nconst TRAZOS2 = '+cuerpo+';\nif (typeof module !== \'undefined\') module.exports = TRAZOS2;\n')

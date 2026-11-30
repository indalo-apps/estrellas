/* ===== Ajustes, novedades y actualización automática (Guía común de indalo-apps) ===== */
(function(){
  const q=s=>document.querySelector(s);
  const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const VERSION=(q('meta[name="app-version"]')||{}).content||'dev';
  const NOVEDADES=[
    ["2.6",["🏛️ Estrellas ya está dentro de Mosaicos, con el Alcázar, la Alhambra y las Rosetas de Samira Mian: indalo-apps.github.io/mosaicos. Esta app ya no se actualiza; tus colores y tu progreso siguen allí"]],
    ["2.5",["🎨 Colorear, igual que en Rosetas (kit de dibujo común): las paletas van en tres grupos con su tira de colores (históricas, de Mosaicos y sencillas); el primer color va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. Volver a tocar la paleta sigue cambiando los colores de sitio","🛒 «Con qué pintar»: lista de la compra de acuarelas, para compartir o copiar, con casillas para ir marcando","🔍 Zoom en Trazar, Teselar y Colorear: con dos dedos, con Ctrl y la rueda o con los botones + y −; «Tamaño normal» lo deja como estaba"]],
    ["2.4",["🧩 Nivel 3 (difícil) del segundo libro, primera parte: Shah Jahan, Al Fahidi, Mustansiriya, Ben Yusuf, Itimad ud-Daula y el Alcázar de Sevilla","📐 «Cómo dividir la circunferencia» también en las losetas cuadradas (en ocho y en doce partes, dentro del cuadrado, como en el libro) y en Chella","📚 La lista del segundo libro, agrupada por niveles"]],
    ["2.3",["🧩 Nivel 2 (medio) del segundo libro: Herat, Chella, la Alhambra y Jarraqán","🌀 La Alhambra: el rotulador va con el compás (seis arcos) y al colorear salen las «pajaritas» nazaríes en tres colores","🌸 Chella es un rosetón suelto: se traza, se colorea y se pasa al papel, sin teselar"]],
    ["2.2",["🎨 Colorear las losetas: casilla «Colorear el mosaico en filas y columnas», con los botones de columnas y filas ahí mismo (de 1 a 10); al tocar una pieza se pinta en todas las losetas"]],
    ["2.1.1",["🔤 Los nombres con letras turcas o árabes (Eşrefoğlu, Beyşehir, ʿAbd al-Samad…) salen ya con la misma letra que el resto"]],
    ["2.1",["🔄 Colorear: vuelve a tocar la paleta (o el botón «Cambiar los colores de sitio») y los mismos colores se reparten de otra forma por las piezas, para ver cómo queda"]],
    ["2.0",["🧩 Losetas: nueva etapa «Teselar». Eliges cuántas losetas quieres (columnas × filas); la primera sale resaltada","🎨 Colorear el teselado: al tocar una pieza se pinta en todas las losetas, y la imagen sale con el teselado","📐 En papel: el radio se ajusta para que quepa el teselado en tu hoja, con dónde pinchar el compás en cada loseta; plantilla con la red de losetas","🗂️ Plantilla en hojas A4 para pegar, si el papel es mayor que A4 (1 cm de solape)","📄 En el objetivo de Trazar: «¿En qué papel vas a dibujar?» te da el radio con el que empezar","🔆 Trazar: casilla para mantener la pantalla encendida"]],
    ["1.9.1",["🩹 Rosetón de Kairuán: quitados ocho palitos sueltos que el rotulador marcaba dentro de los hexágonos"]],
    ["1.9",["📘 Segundo libro: «Islamic Geometric Patterns» de Eric Broug. En el inicio eliges el libro: «Estrellas» o «Patrones en loseta»","🧩 Los ocho patrones del nivel 1 (Córdoba, Kairuán, Ibn Tulun, Eşrefoğlu, Palermo, Ak Medrese, ʿAbd al-Samad y los Omeyas), en losetas cuadradas o hexagonales","🔁 «Ver el mosaico»: la loseta repetida, en el objetivo, al terminar y al colorear (se pinta en la del centro)"]],
    ["1.8",["🎨 Cuatro paletas más: Cobalto y turquesa, Alhambra, Terracota y arena, y Añil y oro, cada una con su consejo","💡 Nuevo consejo: fondo claro, un color dominante y un acento"]],
    ["1.7",["📍 El enlace al mapa pasa a ser el propio nombre del lugar, subrayado, debajo del título"]],
    ["1.6",["📍 Cada estrella tiene un enlace «Ver en Google Maps» al edificio de donde es"]],
    ["1.5",["🎨 Colorear: quedan solo las seis paletas históricas (Nazarí, Otomana, Persa, Marroquí, Manuscrito y Tierra), con los nombres de sus colores"]],
    ["1.4",["🕌 Seis paletas históricas nuevas: Nazarí (Alhambra), Otomana (İznik), Persa, Marroquí (zellige de Fez), Manuscrito y Yesería, con una nota de cuándo usar cada una","💡 Colorear: «Consejos para elegir los colores»"]],
    ["1.3",["🎨 Colorear: cada paleta muestra sus colores y, al tocarla, pinta toda la estrella (alternando claros y oscuros)","🖌️ Carta de acuarela: Van Gogh, Daniel Smith o Cotman (W&N); los colores pasan a sus pinturas, el pincel muestra la carta con nombre y referencia, y «Con qué pintar» dice qué pinturas usas","🎲 «Probar colores» pasa a llamarse «Otra combinación»"]],
    ["1.2",["📍 Trazar: un cuadrado relleno marca dónde empieza y dónde acaba cada tramo de rotulador","🧭 Más cruces marcados (parejas de Konya, dodecágono, estrellas y uves del sultán Hasán) y en cada polígono se dice de cuántos en cuántos se unen los puntos","📏 Fez, paso 12: cómo coger la abertura del compás para las circunferencias pequeñas"]],
    ["1.1",["📐 Paso 1: nuevo botón «Cómo dividir la circunferencia» en doce partes (con el radio) o en diez (con el lado del pentágono), paso a paso y con las letras de cada punto"]],
    ["1.0",["⭐ Siete estrellas islámicas paso a paso con regla y compás, del libro de Eric Broug: Bagdad, El Cairo (dos), Konya, Delhi, Damasco y Fez","✏️ Trazar: primero el objetivo; en cada paso, lo nuevo en azul y más grueso, con los cruces importantes y dónde pinchar el compás","🎨 Colorear: toca las piezas; las piezas iguales se pintan a la vez, con cuatro paletas con nombre y «Probar colores»","📐 En papel: medidas en centímetros para A5, A4, A3 o a medida y plantilla en PDF a tamaño real"]],
  ];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto'},store.get('estrellas-pref-v1',{}));
  function aplicarPref(){
    const r=document.documentElement;
    if(PREF.letra==='normal')r.removeAttribute('data-letra');else r.setAttribute('data-letra',PREF.letra);
    // Tamaño de texto del sistema (Dynamic Type en iPhone/iPad): 17 pt por defecto
    try{const t=document.createElement('span');t.style.font='-apple-system-body';if(t.style.font){t.style.position='absolute';t.style.visibility='hidden';document.body.appendChild(t);const fs=parseFloat(getComputedStyle(t).fontSize);t.remove();
      if(fs>0)r.style.setProperty('--esc-sis',Math.min(1.9,Math.max(1.2,fs/14.2)).toFixed(3));}}catch(e){}
    if(PREF.tema==='auto')r.removeAttribute('data-tema');else r.setAttribute('data-tema',PREF.tema);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.setAttribute('content',PREF.tema==='claro'?'#24466e':PREF.tema==='oscuro'?'#13171d':(i?'#13171d':'#24466e')));
    document.querySelectorAll('[data-op]').forEach(g=>g.querySelectorAll('button').forEach(b=>{const on=b.dataset.val===PREF[g.dataset.op];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  }
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set('estrellas-pref-v1',PREF);aplicarPref();
    void antes;}));
  aplicarPref();
  // ---- Ventanas ----
  let foco=null;
  window.abrirDlg=id=>abrir(id);window.cerrarDlg=id=>cerrar(id);
  function abrir(id){foco=document.activeElement;q('#'+id).hidden=false;q('#'+id+' .x').focus()}
  function cerrar(id){q('#'+id).hidden=true;if(foco&&foco.focus)try{foco.focus()}catch(e){}}
  q('#aj-ver').textContent=VERSION;q('#aj-ver2').textContent=VERSION;
  q('#btn-version').textContent='Ajustes · Versión '+VERSION+' · Novedades';
  q('#btn-ajustes').onclick=()=>abrir('dlg-ajustes');
  q('#btn-version').onclick=()=>abrir('dlg-ajustes');
  ['aj-x','aj-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-ajustes'));
  ['nov-x','nov-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-novedades'));
  q('#aj-instalar').onclick=()=>IK.abrirInstalar();
  q('#aj-buscar').onclick=()=>IK.buscar(q('#aj-buscar'),q('#aj-upd-msg'));
  q('#aj-novedades').onclick=()=>{cerrar('dlg-ajustes');verNovedades(null)};
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/estrellas/issues','_blank','noopener')}catch(e){}};
  q('#aj-privacidad').onclick=()=>{cerrar('dlg-ajustes');abrir('dlg-privacidad')};
  ['priv-x','priv-cerrar'].forEach(id=>q('#'+id).onclick=()=>{cerrar('dlg-privacidad');abrir('dlg-ajustes')});
  document.querySelectorAll('.dlg').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)cerrar(d.id)}));
  document.addEventListener('keydown',e=>{
    const d=[...document.querySelectorAll('.dlg')].find(x=>!x.hidden);if(!d)return;
    if(e.key==='Escape'){cerrar(d.id);return}
    if(e.key!=='Tab')return;const f=[...d.querySelectorAll('button:not([hidden]),input')].filter(x=>!x.closest('[hidden]'));const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
  // Arrastrar la ventana hacia abajo para cerrarla
  document.querySelectorAll('.hoja').forEach(h=>{let y0=null;
    h.addEventListener('touchstart',e=>{y0=h.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
    h.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0)h.style.transform=`translateY(${dy}px)`},{passive:true});
    h.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;h.style.transform='';y0=null;if(dy>90)cerrar(h.parentNode.id)});
  });
  // ---- Novedades ----
  function verNovedades(desde){
    const todas=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(!todas.length)return;
    const lista=todas.slice(0,4),mas=todas.length-lista.length;
    q('#nov-titulo').textContent=desde?tr('¡La app se ha actualizado!','The app has been updated!'):tr('Novedades','What’s new');
    q('#nov-lista').innerHTML=lista.map(([v,items])=>`<h4>${tr('Versión','Version')} ${v}</h4><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')
      +(mas>0?`<p class="muted">${tr(`…y ${mas} ${mas===1?'versión':'versiones'} más.`,`…and ${mas} more ${mas===1?'version':'versions'}.`)}</p>`:'');
    abrir('dlg-novedades');
  }
  (function(){const vista=store.get('estrellas-version',null);store.set('estrellas-version',VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>verNovedades(vista),700)})();
  // ---- Actualización automática ----
  // No se recarga con una ventana abierta; el coloreado y el paso ya están guardados en el móvil
  let pulsando=false;
  addEventListener('pointerdown',()=>pulsando=true,true);addEventListener('pointerup',()=>pulsando=false,true);addEventListener('pointercancel',()=>pulsando=false,true);
  const seguroRecargar=()=>!document.querySelector('.dlg:not([hidden])')&&!document.getElementById('ik-sheet')&&!pulsando&&!(document.activeElement&&document.activeElement.type==='color');
  let pendiente=false;
  function actualizar(){
    if(!seguroRecargar()){pendiente=true;return}
    pendiente=false;q('#barra-act').hidden=false;
    setTimeout(()=>location.replace(location.pathname+'?u='+Date.now()+location.hash),900);
  }
  if(/[?&]u=\d/.test(location.search))history.replaceState(null,'',location.pathname+location.search.replace(/[?&]u=\d+/,'').replace(/^&/,'?')+location.hash);
  async function buscarVersion(){const v=await IK.versionPublicada();if(v&&verCmp(v,VERSION)>0)actualizar()}
  new MutationObserver(()=>{if(pendiente&&seguroRecargar())actualizar()}).observe(document.body,{subtree:true,attributes:true,childList:true,attributeFilter:['hidden']});
  addEventListener('pointerup',()=>setTimeout(()=>{if(pendiente&&seguroRecargar())actualizar()},300));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')buscarVersion()});
  addEventListener('focus',buscarVersion);
  setInterval(buscarVersion,90*1000);
  setTimeout(buscarVersion,3000);
  IK.init({nombre:'Estrellas',clave:'estrellas',version:VERSION,onNueva:()=>actualizar(),esInicio:()=>!document.querySelector('.dlg:not([hidden])')});
  if(EN_WEB&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
})();

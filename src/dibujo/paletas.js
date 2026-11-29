/* ===== Kit de dibujo · paletas para colorear, en grupos (© 2026 Carlos Moreno Otto) =====
   Cada paleta: grupo (g), nombre (n), consejo (d, si lo tiene) y colores [nombre, color]. El primer color va a las piezas más grandes. */
const GRUPOS_PAL = [
  ['historicas', 'Paletas históricas'],
  ['mosaicos', 'Paletas de Mosaicos'],
  ['sencillas', 'Paletas sencillas']];
const PALETAS = [
  // De los dos PDF del usuario: «Paletas de color para patrones geométricos islámicos» y «Paletas para patrones geométricos islámicos» (Estrellas 1.5 y 1.8)
  { g: 'historicas', n: 'Nazarí', d: 'Alicatados de la Alhambra. La que más encaja con la lacería andalusí: cinta en blanco y huecos en verde, azul, melado y negro.', c: [['Blanco cal', '#f2ebdd'], ['Negro manganeso', '#2b1e2a'], ['Verde', '#2e6e4e'], ['Azul cobalto', '#24418f'], ['Melado', '#c08a2e']] },
  { g: 'historicas', n: 'Otomana', d: 'Azulejo de İznik. Va mejor si el dibujo tiene también motivos vegetales; el rojo coral levanta cualquier composición.', c: [['Blanco', '#f7f5ef'], ['Cobalto', '#1f3f95'], ['Turquesa', '#2a9da0'], ['Rojo coral', '#b8322a'], ['Verde esmeralda', '#2f7a4a']] },
  { g: 'historicas', n: 'Persa', d: 'Isfahán y Mashhad. Luce en estrellas grandes y rosetones: fondo lapislázuli y la estrella central en turquesa u ocre.', c: [['Lapislázuli', '#1b2f6b'], ['Turquesa', '#2e8fa6'], ['Ocre amarillo', '#d9b15a'], ['Blanco', '#f1ecdf'], ['Verde', '#5e8c47']] },
  { g: 'historicas', n: 'Marroquí', d: 'Zellige de Fez.', c: [['Verde Fez', '#1f6b4f'], ['Azul', '#22408a'], ['Terracota', '#b6573a'], ['Amarillo', '#e0b53f'], ['Blanco', '#f2eee4'], ['Negro', '#1c1c1c']] },
  { g: 'historicas', n: 'Manuscrito', d: 'Corán mameluco iluminado. Oro sobre azul y negro; muy bien para piezas pequeñas y preciosistas, como un medallón.', c: [['Oro', '#c9a24a'], ['Lapislázuli', '#21367d'], ['Bermellón', '#a8322d'], ['Tinta negra', '#161616'], ['Pergamino', '#efe4c8']] },
  { g: 'historicas', n: 'Tierra', d: 'Yesería y taracea. La más fácil de dominar: elegante casi en monocromo y útil para estudiar claros y oscuros antes de meter color.', c: [['Estuco', '#eadbc0'], ['Ocre', '#c9a26b'], ['Siena tostada', '#9a5b34'], ['Nogal', '#5a3a26'], ['Ébano', '#2c2420']] },
  { g: 'historicas', n: 'Cobalto y turquesa', d: 'Empieza con estrellas cobalto sobre marfil y usa el turquesa en las piezas de enlace. Inspirada en el azulejo estrellado de Kashan.', c: [['Cobalto', '#234492'], ['Turquesa', '#168b87'], ['Marfil', '#f5efe1'], ['Marino', '#172946']] },
  { g: 'historicas', n: 'Alhambra', d: 'Para un aire nazarí: blanco cálido en la trama y alterna verde, azul y melado. Inspirada en los alicatados de la Sala de la Barca.', c: [['Verde', '#166b51'], ['Azul', '#2556a0'], ['Melado', '#c68b39'], ['Blanco cálido', '#f3ecdd'], ['Negro', '#242521']] },
  { g: 'historicas', n: 'Terracota y arena', d: 'Una combinación cálida y suave. Coloca el oliva en las piezas pequeñas.', c: [['Terracota', '#b35840'], ['Arena', '#e9d5b4'], ['Oliva', '#677048'], ['Marrón', '#523b32']] },
  { g: 'historicas', n: 'Añil y oro', d: 'Reserva el dorado para los perfiles y el centro de las estrellas.', c: [['Añil', '#304579'], ['Oro', '#d5ad56'], ['Azul noche', '#131c35'], ['Marfil', '#ede4ce']] },
  // Las de Mosaicos (con nombre para cada color)
  { g: 'mosaicos', n: 'Alcázar', c: [['Blanco roto', '#f6f3ec'], ['Negro', '#171615'], ['Verde azulado', '#2a5c62'], ['Melado', '#b8772f'], ['Verde', '#2d6a51'], ['Azul', '#2c55a8']] },
  { g: 'mosaicos', n: 'Alhambra (Mosaicos)', c: [['Blanco roto', '#f6f3ec'], ['Azul cobalto', '#2f4fa3'], ['Melado', '#c98b2b'], ['Negro', '#161616'], ['Verde', '#3d7a62']] },
  { g: 'mosaicos', n: 'Cobalto', c: [['Blanco roto', '#f2efe8'], ['Azul noche', '#1d2a55'], ['Cobalto', '#2f4fa3'], ['Melado', '#c98b2b']] },
  { g: 'mosaicos', n: 'Azul y blanco', c: [['Blanco', '#ffffff'], ['Azul oscuro', '#1e3a78'], ['Azul medio', '#3d63a8'], ['Azul claro', '#9ab6dc']] },
  { g: 'mosaicos', n: 'Terracota', c: [['Crema', '#fbf4ec'], ['Terracota oscura', '#7a3b26'], ['Terracota', '#b8694d'], ['Rosa teja', '#d98e6e'], ['Salmón', '#e8b49a']] },
  { g: 'mosaicos', n: 'Verde y oro', c: [['Crema', '#f8f3e6'], ['Verde botella', '#0f3b36'], ['Verde agua', '#2f7a6d'], ['Oro', '#d4a83c']] },
  { g: 'mosaicos', n: 'Verde y melado', c: [['Crema', '#fbf4ec'], ['Verde azulado', '#1f5f5b'], ['Negro', '#161616'], ['Melado', '#c98b2b']] },
  { g: 'mosaicos', n: 'Yesería', c: [['Yeso', '#efe4cc'], ['Arena clara', '#e0cfa8'], ['Arena', '#d6c398'], ['Ocre claro', '#cdb88a']] },
  { g: 'mosaicos', n: 'Grises', c: [['Blanco', '#ffffff'], ['Gris claro', '#e8e8e8'], ['Gris medio', '#9a9a9a'], ['Gris oscuro', '#555555']] },
  // Las primeras de Estrellas (Rosetas 1.5)
  { g: 'sencillas', n: 'Azulejo', c: [['Blanco hueso', '#f4eddc'], ['Azul cobalto', '#1f4e9c'], ['Turquesa', '#2a9d8f'], ['Ocre', '#d9a441'], ['Verde', '#3f7d3a'], ['Negro', '#222120']] },
  { g: 'sencillas', n: 'Tierra y granate', c: [['Marfil', '#f2e8d0'], ['Arena', '#d8b98a'], ['Terracota', '#b85a35'], ['Oliva', '#7a7a3a'], ['Marrón', '#5b3a24'], ['Granate', '#7d2330']] },
  { g: 'sencillas', n: 'Noche', c: [['Crema', '#efe3c2'], ['Oro', '#c9a13b'], ['Azul noche', '#1b2a4a'], ['Pizarra', '#4a5866'], ['Azul cielo', '#7fa7d6'], ['Granate', '#8a2a3a']] },
  { g: 'sencillas', n: 'Claros y oscuros', c: [['Blanco', '#ffffff'], ['Gris muy claro', '#dcdcdc'], ['Gris claro', '#b0b0b0'], ['Gris medio', '#7d7d7d'], ['Gris oscuro', '#4a4a4a'], ['Negro', '#1a1a1a']] }];
// Colores de las líneas del dibujo terminado
const LINEAS = { tinta: ['Negras', '#1f1d1a'], blanca: ['Blancas', '#ffffff'], oro: ['Doradas', '#b8902f'] };
if (typeof module !== 'undefined') module.exports = { GRUPOS_PAL, PALETAS, LINEAS };

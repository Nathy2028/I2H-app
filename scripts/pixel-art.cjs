// Convierte el pixel art de assets/ en datos que la app dibuja nítidos (src/components/PixelArt.tsx).
// Ejecútalo cada vez que cambie un PNG de Nooby:  node scripts/pixel-art.cjs
// Los PNG originales no se modifican. pngjs ya viene instalado con Expo.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { PNG } = require('pngjs');

const assets = path.join(__dirname, '..', 'assets');
const leer = (archivo) => PNG.sync.read(fs.readFileSync(path.join(assets, archivo)));
const hex = (n) => n.toString(16).padStart(2, '0');

// Lee una zona como cuadrícula de colores (null = transparente). escala = píxeles de archivo por píxel de arte.
// Comprueba que cada bloque de escala × escala sea de un solo color: así no se pierde nada al reducirlo.
function cuadricula(png, escala, x0, y0, ancho, alto) {
  const color = (x, y) => {
    const i = (y * png.width + x) * 4;
    const [r, g, b, a] = png.data.subarray(i, i + 4);
    assert(a === 0 || a === 255, 'El pixel art no debe tener píxeles semitransparentes');
    return a ? `#${hex(r)}${hex(g)}${hex(b)}` : null;
  };
  return Array.from({ length: alto }, (_, y) =>
    Array.from({ length: ancho }, (_, x) => {
      const c = color(x0 + x * escala, y0 + y * escala);
      for (let j = 0; j < escala; j++)
        for (let i = 0; i < escala; i++)
          assert.strictEqual(color(x0 + x * escala + i, y0 + y * escala + j), c, 'Bloque de varios colores');
      return c;
    }),
  );
}

// Recorta las filas y columnas vacías de los bordes (para las frutas).
function recortar(celdas) {
  const filas = celdas.map((f, y) => (f.some((c) => c) ? y : -1)).filter((y) => y >= 0);
  const cols = celdas[0].map((_, x) => (celdas.some((f) => f[x]) ? x : -1)).filter((x) => x >= 0);
  const [y0, y1, x0, x1] = [filas[0], filas[filas.length - 1], cols[0], cols[cols.length - 1]];
  return celdas.slice(y0, y1 + 1).map((f) => f.slice(x0, x1 + 1));
}

// Junta píxeles vecinos del mismo color en rectángulos: [[color, [x, y, ancho, alto, …]], …]
function capas(celdas) {
  const usado = celdas.map((fila) => fila.map((c) => c === null));
  const porColor = new Map();
  celdas.forEach((fila, y) =>
    fila.forEach((color, x) => {
      if (usado[y][x]) return;
      let w = 1;
      while (x + w < fila.length && !usado[y][x + w] && fila[x + w] === color) w++;
      let h = 1;
      const cabe = (f) => celdas[f].slice(x, x + w).every((c, i) => c === color && !usado[f][x + i]);
      while (y + h < celdas.length && cabe(y + h)) h++;
      for (let j = y; j < y + h; j++) usado[j].fill(true, x, x + w);
      porColor.set(color, [...(porColor.get(color) ?? []), x, y, w, h]);
    }),
  );
  // Comprobación: al volver a pintar los rectángulos sale exactamente el dibujo original.
  const copia = celdas.map((fila) => fila.map(() => null));
  for (const [color, r] of porColor)
    for (let i = 0; i < r.length; i += 4)
      for (let j = r[i + 1]; j < r[i + 1] + r[i + 3]; j++) copia[j].fill(color, r[i], r[i] + r[i + 2]);
  assert.deepStrictEqual(copia, celdas);
  return [...porColor];
}

const dibujo = (celdas) => ({ ancho: celdas[0].length, alto: celdas.length, capas: capas(celdas) });
const dibujos = {};

// Íconos de diversión y cariño: 4 píxeles de archivo por píxel de arte.
for (const n of ['diversion', 'carino']) {
  const png = leer(`nooby/icono-${n}@4x.png`);
  dibujos[n] = dibujo(cuadricula(png, 4, 0, 0, png.width / 4, png.height / 4));
}

// Nooby del splash y los vacíos: 16 por píxel de arte; la cuadrícula empieza en (12, 2).
const quieto = leer('nooby-pixel.png');
dibujos.nooby = dibujo(
  cuadricula(quieto, 16, 12, 2, Math.floor((quieto.width - 12) / 16), Math.floor((quieto.height - 2) / 16)),
);

// Sprite sheet de Aseprite: nooby-final.json da la posición de cada cuadro en nooby-final.png (65 × 60).
// Se lee de nooby-final@2x.png, así que la posición y el tamaño se multiplican por 2.
// Los cuadros se guardan por su nombre («Nooby final #idle 0.aseprite»); la app arma las animaciones con esos nombres.
const FRUTAS = { banano: 'banano', blueberry: 'arandano', fresa: 'fresa', pina: 'pina' };
const hojaJson = JSON.parse(fs.readFileSync(path.join(assets, 'nooby/nooby-final.json'), 'utf8'));
const hoja = leer('nooby/nooby-final@2x.png');
// (meta.size del JSON no coincide con el PNG exportado, así que se compara con el PNG.)
const original = leer('nooby/nooby-final.png');
assert(hoja.width === original.width * 2 && hoja.height === original.height * 2, 'nooby-final@2x.png debe medir el doble');
const cuadros = {};
for (const [nombre, { frame: f }] of Object.entries(hojaJson.frames)) {
  const celdas = cuadricula(hoja, 2, f.x * 2, f.y * 2, f.w, f.h);
  const etiqueta = /#(.+?)(?: \d+)?\.aseprite$/.exec(nombre)[1];
  if (etiqueta in FRUTAS) dibujos[FRUTAS[etiqueta]] = dibujo(recortar(celdas));
  else cuadros[nombre] = dibujo(celdas);
}
for (const n of Object.values(FRUTAS)) assert(dibujos[n], `Falta la fruta ${n} en el sheet`);

fs.writeFileSync(path.join(assets, 'nooby/pixeles.json'), JSON.stringify({ dibujos, cuadros }));

// El cuarto tiene cientos de colores: se queda como imagen, ampliada ×4 sin suavizar (960 px = 240 puntos a @4x).
const cuarto = leer('nooby/cuarto@2x.png');
const grande = new PNG({ width: cuarto.width * 4, height: cuarto.height * 4 });
for (let y = 0; y < grande.height; y++)
  for (let x = 0; x < grande.width; x++) {
    const i = ((y >> 2) * cuarto.width + (x >> 2)) * 4;
    cuarto.data.copy(grande.data, (y * grande.width + x) * 4, i, i + 4);
  }
fs.writeFileSync(path.join(assets, 'nooby/cuarto-nitido@4x.png'), PNG.sync.write(grande));

console.log(`${Object.keys(cuadros).length} cuadros y ${Object.keys(dibujos).length} dibujos. Todo coincide con los PNG.`);
console.log('Trazos por cuadro (máximo):', Math.max(...Object.values(cuadros).map((c) => c.capas.length)));
for (const n of Object.values(FRUTAS)) console.log(`${n}:`, dibujos[n].ancho, 'x', dibujos[n].alto);

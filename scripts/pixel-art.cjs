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
function cuadricula(png, escala, x0, y0, ancho, alto) {
  return Array.from({ length: alto }, (_, y) =>
    Array.from({ length: ancho }, (_, x) => {
      const i = ((y0 + y * escala) * png.width + x0 + x * escala) * 4;
      const [r, g, b, a] = png.data.subarray(i, i + 4);
      assert(a === 0 || a === 255, 'El pixel art no debe tener píxeles semitransparentes');
      return a ? `#${hex(r)}${hex(g)}${hex(b)}` : null;
    }),
  );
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
const datos = {};

// Frutas e íconos: 4 píxeles de archivo por píxel de arte.
for (const n of ['arandano', 'pina', 'banano', 'fresa', 'icono-comida', 'icono-diversion', 'icono-carino']) {
  const png = leer(`nooby/${n}@4x.png`);
  datos[n.replace('icono-', '')] = dibujo(cuadricula(png, 4, 0, 0, png.width / 4, png.height / 4));
}

// Nooby del splash y los vacíos: 16 por píxel de arte; la cuadrícula empieza en (12, 2).
const quieto = leer('nooby-pixel.png');
datos.nooby = dibujo(
  cuadricula(quieto, 16, 12, 2, Math.floor((quieto.width - 12) / 16), Math.floor((quieto.height - 2) / 16)),
);

// Animaciones: cada cuadro de la hoja.
const anim = JSON.parse(fs.readFileSync(path.join(assets, 'nooby/nooby-animaciones.json'), 'utf8'));
const hoja = leer('nooby/nooby-sheet@4x.png');
const lado = anim.cuadro / 4;
const cuadros = Array.from({ length: anim.totalCuadros }, (_, i) =>
  dibujo(
    cuadricula(hoja, 4, (i % anim.columnas) * anim.cuadro, Math.floor(i / anim.columnas) * anim.cuadro, lado, lado),
  ),
);

fs.writeFileSync(path.join(assets, 'nooby/pixeles.json'), JSON.stringify({ dibujos: datos, cuadros }));

// El cuarto tiene cientos de colores: se queda como imagen, ampliada ×4 sin suavizar (960 px = 240 puntos a @4x).
const cuarto = leer('nooby/cuarto@4x.png');
const grande = new PNG({ width: cuarto.width * 4, height: cuarto.height * 4 });
for (let y = 0; y < grande.height; y++)
  for (let x = 0; x < grande.width; x++) {
    const i = ((y >> 2) * cuarto.width + (x >> 2)) * 4;
    cuarto.data.copy(grande.data, (y * grande.width + x) * 4, i, i + 4);
  }
fs.writeFileSync(path.join(assets, 'nooby/cuarto-nitido@4x.png'), PNG.sync.write(grande));

console.log(`${cuadros.length} cuadros y ${Object.keys(datos).length} dibujos. Todo coincide con los PNG.`);
console.log('Trazos por cuadro (máximo):', Math.max(...cuadros.map((c) => c.capas.length)));
console.log('Nooby quieto:', datos.nooby.ancho, 'x', datos.nooby.alto);

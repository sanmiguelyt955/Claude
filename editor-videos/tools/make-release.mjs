#!/usr/bin/env node
// Publica una versión del editor: sube el número en sw.js y app.js y escribe release.json
// (versión, fecha, novedades, SHA-256 y tamaño de cada archivo).
//   node tools/make-release.mjs 5.13 "Novedad uno" "Novedad dos"
// Después: probar (pruebas/test_actualizar.js), commit y push. Nunca repitas un número ya publicado.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const [version, ...novedades] = process.argv.slice(2);
if (!/^\d+(\.\d+){1,2}$/.test(version || '')) { console.error('Uso: node tools/make-release.mjs <versión> "novedad" ["otra"]'); process.exit(1); }
const previa = JSON.parse(readFileSync(join(raiz, 'release.json'), 'utf8')).version;
const num = (v) => v.split('.').map(Number);
const cmp = (a, b) => { for (let i = 0; i < 3; i++) { const d = (num(a)[i] || 0) - (num(b)[i] || 0); if (d) return d; } return 0; };
if (cmp(version, previa) <= 0) { console.error(`La versión ${version} no es mayor que la publicada (${previa}).`); process.exit(1); }

const cambiar = (archivo, de, a) => {
  const t = readFileSync(join(raiz, archivo), 'utf8'); if (!de.test(t)) throw new Error(`No encuentro la versión en ${archivo}`);
  writeFileSync(join(raiz, archivo), t.replace(de, a));
};
cambiar('sw.js', /const VERSION = 'editor-v[\d.]+';/, `const VERSION = 'editor-v${version}';`);
cambiar('app.js', /const VERSION_APP = '[\d.]+';/, `const VERSION_APP = '${version}';`);

const ARCHIVOS = ['index.html', 'style.css', 'app.js', 'extras.js', 'separador.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'fuentes.css', 'v521.js', 'lib/mp4-muxer.js'];
const archivos = {};
for (const a of ARCHIVOS) { const b = readFileSync(join(raiz, a)); archivos[a] = { sha256: createHash('sha256').update(b).digest('hex'), bytes: b.length }; }
writeFileSync(join(raiz, 'release.json'), JSON.stringify({ version, fecha: new Date().toISOString().slice(0, 10), novedades, archivos }, null, 2) + '\n');
console.log(`Publicada ${version} (antes ${previa}): ${ARCHIVOS.length} archivos con SHA-256.`);
